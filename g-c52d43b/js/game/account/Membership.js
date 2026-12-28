import { AccountGone, LoginTooOld } from '../cloud/ICloud.js';
const STARTED = 'started';
/** 이 기기에서 누구로 하고 있는지를 맡는다: 게스트로 시작하기, 구글 이어 붙이기, 로그아웃, 계정 지우기. */
export class Membership {
    constructor(deps) {
        this.deps = deps;
        /** 고르기를 기다리는 구글 계정과 그 저장. session이 없으면 이미 이 기기의 계정이다 */
        this.pending = null;
        const { cloud, look, box } = deps;
        const now = look();
        // 로그인 화면이 생기기 전부터 하던 사람은 그대로 이어 간다
        if (!this.started && (cloud.account.id || now.runs > 0 || now.gold > 0))
            box.set(STARTED, true);
    }
    /** 로그인 화면을 지났다. 구글 로그인을 쓸 수 없는 곳이면 고를 것이 없으니 늘 지난 것으로 본다 */
    get started() {
        return !this.canGoogle || this.deps.box.get(STARTED, false);
    }
    get isGoogle() {
        return this.deps.cloud.account.isGoogle;
    }
    get canGoogle() {
        return this.deps.google !== null;
    }
    get name() {
        return this.deps.club.name;
    }
    get saveState() {
        return this.deps.keeper.state;
    }
    startAsGuest() {
        this.deps.box.set(STARTED, true);
    }
    /** 구글 로그인 창을 연다. 그만두었으면 null */
    ask(errand) {
        return this.deps.google?.ask(errand) ?? Promise.resolve(null);
    }
    /** 지금 계정에 구글을 이어 붙이거나, 그 구글의 계정으로 옮긴다. */
    async connect(key) {
        const { account, saves } = this.deps.cloud;
        if (account.id && !account.isGoogle && (await this.tryLink(key))) {
            this.startAsGuest();
            await this.deps.keeper.overwrite(null);
            return 'done';
        }
        const session = await account.open(key);
        const theirs = await saves.read(session);
        if (theirs && this.deps.look().runs > 0 && theirs.data !== this.deps.box.pack()) {
            this.pending = { theirs, session };
            return 'pick';
        }
        await this.move(session, theirs, theirs ? 'cloud' : 'device');
        return 'done';
    }
    /** 고를 두 저장 */
    get choices() {
        const { pending } = this;
        const { look, box } = this.deps;
        return pending && { device: { summary: look(), at: box.touchedAt }, cloud: { summary: look(pending.theirs.data), at: pending.theirs.at } };
    }
    async choose(side) {
        const { pending } = this;
        if (!pending)
            return;
        const { theirs, session } = pending;
        if (session)
            await this.move(session, theirs, side);
        else if (side === 'cloud')
            this.load(theirs);
        else
            await this.deps.keeper.overwrite(theirs);
        this.pending = null;
    }
    /** 고르지 않고 그만둔다. */
    cancel() {
        this.pending = null;
    }
    /** 다른 기기에서 이어 한 저장이 서버에 있는지 본다. 이 기기에서 한 것이 없으면 바로 불러오고, 있으면 골라야 하므로 true */
    meetsOther() {
        const { keeper } = this.deps;
        if (!keeper.waiting)
            return false;
        if (keeper.isClean) {
            this.load(keeper.waiting);
            return false;
        }
        this.pending = { theirs: keeper.waiting };
        return true;
    }
    /** 서버에 저장한 다음 이 기기를 비운다. 저장하지 못했으면 false */
    async logout() {
        if (!(await this.deps.keeper.flush()))
            return false;
        this.deps.google?.forget();
        this.leaveDevice();
        return true;
    }
    /** 서버와 기기에서 모두 지운다. 구글로 다시 로그인해야 하면 'ask'. key는 다시 로그인해서 받은 열쇠 */
    async remove(key) {
        const { cloud: { account, saves }, club, google } = this.deps;
        if (key) {
            const session = await account.open(key);
            if (session.id !== account.id)
                return 'other';
            account.adopt(session);
        }
        else if (account.isGoogle && !account.isFresh)
            return 'ask';
        try {
            if (account.isGoogle)
                await saves.remove();
            if (account.id) {
                await club.leave();
                await account.remove();
            }
        }
        catch (e) {
            if (e instanceof LoginTooOld && account.isGoogle)
                return 'ask';
            // 게스트의 계정에는 번호만 남아 있다. 이미 없는 계정이면 더 지울 것이 없다
            if (!(e instanceof LoginTooOld || e instanceof AccountGone))
                throw e;
        }
        google?.forget();
        this.leaveDevice();
        return 'done';
    }
    async tryLink(key) {
        try {
            return await this.deps.cloud.account.link(key);
        }
        catch (e) {
            if (!(e instanceof AccountGone))
                throw e;
            this.deps.cloud.account.forget();
            return false;
        }
    }
    /** 다른 계정으로 옮긴다. 순위표에 한 사람이 두 줄로 남지 않게, 게스트로 올린 것은 지운다. */
    async move(session, theirs, side) {
        const { cloud: { account }, club, keeper } = this.deps;
        const guestName = club.name;
        if (account.id)
            await this.dropGuest();
        account.adopt(session);
        this.startAsGuest();
        if (side === 'cloud' && theirs) {
            keeper.take(theirs);
            await this.rejoin(guestName, false);
            this.reopen();
            return;
        }
        await this.rejoin(guestName, theirs !== null);
        await keeper.overwrite(theirs);
    }
    async dropGuest() {
        const { cloud: { account }, club } = this.deps;
        try {
            await club.leave();
            await account.remove();
        }
        catch (e) {
            if (!(e instanceof LoginTooOld || e instanceof AccountGone))
                throw e;
            account.forget();
        }
    }
    /** 새 계정의 별명을 이어 쓰고, 없으면 게스트 때의 별명으로 참가한다. fresh면 이 기기의 기록으로 다시 올린다. */
    async rejoin(guestName, fresh) {
        const { club } = this.deps;
        try {
            await club.recall();
            const { name } = club;
            if (name && fresh)
                await club.leave();
            if (!club.name && (name || guestName))
                await club.join(name || guestName);
        }
        catch {
            /* 순위표에 닿지 않았다. 트로피에서 다시 정할 수 있다 */
        }
    }
    load(theirs) {
        this.deps.keeper.take(theirs);
        this.reopen();
    }
    leaveDevice() {
        this.deps.box.wipe();
        this.reopen();
    }
    reopen() {
        this.deps.box.close();
        this.deps.restart();
    }
}
