import { boostFlair } from '../../config/flairs.js';
import { flight } from '../../config/flight.js';
import { stageText } from '../../config/text.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { DexRecorder } from '../dex/DexRecorder.js';
import { Crowd } from '../crowd/Crowd.js';
import { PlaneMotion } from '../flight/PlaneMotion.js';
import { Run } from '../Run.js';
import { calmScreen } from '../stage/StageFrame.js';
import { ItemToast } from '../view/ItemToast.js';
import { Banner } from '../view/Banner.js';
import { DexToast } from '../view/DexToast.js';
import { CheerView } from '../view/CheerView.js';
import { GroupBars } from '../view/GroupBars.js';
import { GuideView } from '../view/GuideView.js';
import { Hud } from '../view/Hud.js';
import { LevelUpOverlay } from '../view/LevelUpOverlay.js';
import { CountdownWindow } from '../windows/CountdownWindow.js';
import { PauseWindow } from '../windows/PauseWindow.js';
import { pauseIcon } from '../view/icons.js';
import { SceneKeys } from './SceneKeys.js';
/** 한 판의 흐름: 던지기 → 비행(레벨업 때 멈춤) → 추락 → 결과. 규칙은 Run이, 모습은 각 view가 맡는다. */
export class PlayScene {
    constructor(ctx) {
        this.ctx = ctx;
        this.phase = 'launch';
        /** 지금 단계에 들어선 뒤 지난 시간 */
        this.phaseTime = 0;
        this.time = 0;
        this.threw = false;
        /** 던지기를 시작한 때 */
        this.startedAt = 0;
        /** 이번 판을 정산했는지. 정산한 뒤에는 더 적어 두지 않는다 */
        this.settled = false;
        this.saveDue = false;
        /** 떼를 모두 잡았다고 마지막으로 칭찬한 때 */
        this.praisedAt = -Infinity;
        /** 마지막으로 최고 속도라고 말한 때 */
        this.cheeredAt = -Infinity;
        /** 이번 판 비행기의 겉모습 */
        this.flair = {};
        const { config, layout, text } = ctx;
        this.buttons = new ButtonGroup(ctx.cues).add(new CanvasButton(() => layout().hud.pause, { icon: pauseIcon }, layout().secondaryButton), 'open', () => this.pause());
        this.pauseWindow = new PauseWindow(ctx, { resume: () => this.resume(), retry: () => this.leave(SceneKeys.play), quit: () => this.leave(SceneKeys.result) }, () => ({ sec: this.run.log.time, hits: this.run.recorder.hits }));
        this.countdown = new CountdownWindow(ctx, () => ctx.music.duck(false));
        this.hud = new Hud(config.theme, text, layout);
        this.overlay = new LevelUpOverlay(config.theme, text, layout, config.level, new GroupBars(config.theme, layout, config.skillRule.stagePoints), () => ctx.cues.play('pick'), () => ctx.cues.play('cards'));
        this.cheerView = new CheerView(config.theme, layout);
        this.banner = new Banner(config.theme, layout);
        this.toast = new ItemToast(config.theme, layout);
        this.dexToast = new DexToast(config.theme, text, layout);
        this.guide = new GuideView(config.theme, text, layout);
        this.crowd = new Crowd(config.intro, () => ctx.hangar.model(ctx.closet.lookPlane));
    }
    enter() {
        const { config, text } = this.ctx;
        this.run = new Run(this.ctx, this.ctx.renderer.height);
        this.motion = new PlaneMotion(config.intro);
        this.cheeredAt = -Infinity;
        this.flair = this.ctx.hangar.flair(this.ctx.closet.lookPlane);
        const { events } = this.run;
        events.on('shotFired', () => this.motion.kick());
        events.on('planeEvolved', () => this.motion.evolve());
        events.on('biomeEntered', ({ name, home }) => this.banner.show(home ? text.lap : text.arrived, name));
        events.on('itemTaken', ({ def }) => this.toast.show(text.itemTaken.replace('{name}', def.name)));
        this.dexRecorder = new DexRecorder(events, this.ctx.dex);
        this.dexToast.clear();
        events.on('dexAdded', ({ entry }) => this.dexToast.show(entry.name));
        events.on('squadSwept', () => {
            if (this.time - this.praisedAt < config.squads.praiseEverySec)
                return;
            this.praisedAt = this.time;
            this.toast.show(text.swept);
        });
        events.on('momentumRaised', ({ top }) => this.pickUp(top));
        events.on('momentumBroken', () => this.stall());
        events.on('buildRaised', ({ group, stage }) => this.banner.show(stage === 1 ? text.buildOn : text.buildUp, `${group.build.name} ${stageText(text, stage)}`));
        events.on('ultimateGained', ({ group }) => this.banner.show(`${text.ultimate}!`, group.ultimate.name));
        events.on('revived', () => this.banner.show('', text.revived));
        events.on('itemAppeared', () => {
            if (this.ctx.tips.take('item'))
                this.banner.show('', text.tips.item);
        });
        // 다른 시스템이 골드까지 센 뒤에 적으려고 프레임 끝으로 미룬다
        events.on('bossDefeated', () => (this.saveDue = true));
        this.settled = this.saveDue = false;
        this.guide.start();
        this.threw = false;
        this.overlay.close();
        this.go('launch');
        this.startedAt = this.time;
        this.ctx.input.consumeTap();
        this.ctx.input.consumeDragDelta();
    }
    exit() {
        this.run.dispose();
    }
    update(dt) {
        const { input, renderer } = this.ctx;
        const tap = input.consumeTap();
        const drag = input.consumeDragDelta();
        this.run.resize(renderer.height);
        this.time += dt;
        if (this.overlay.isOpen) {
            const chosen = this.overlay.update(dt, tap);
            if (chosen) {
                if (chosen !== 'skip')
                    this.run.skills.learn(chosen.def);
                this.openLevelUpIfPending();
                if (!this.overlay.isOpen)
                    this.run.cruise.dash();
            }
            return;
        }
        if (this.phase === 'fly' && this.buttons.update(tap, input.pressing))
            return;
        this.phaseTime += dt;
        this.banner.update(dt);
        this.toast.update(dt);
        this.dexToast.update(dt);
        this.guide.update(dt);
        if (this.phase === 'launch')
            this.updateLaunch(dt);
        else if (this.phase === 'fly') {
            const moved = this.run.update(dt, drag);
            this.motion.lean(moved, dt);
            this.guide.moved(moved);
            this.warnFirstCharge();
            if (this.saveDue)
                this.keepSafe();
            if (this.run.isOver)
                this.go('crash');
            else
                this.openLevelUpIfPending();
        }
        else
            this.updateCrash(dt);
    }
    /** 다른 앱으로 가면 번 것을 적어 두고 하던 판을 멈춘다. 카드를 고르는 중이면 이미 멈춰 있다. */
    onHide() {
        this.keepSafe();
        if (this.settled)
            return;
        if (this.phase !== 'crash' && !this.overlay.isOpen && !this.ctx.windows.has(this.pauseWindow))
            this.pause();
    }
    /** 하던 판을 멈춘다(다시 셋을 세는 중에도). 카드를 고르거나 떨어지는 중에는 아무 일도 하지 않는다. */
    onBack() {
        if (this.phase !== 'crash' && !this.settled && !this.overlay.isOpen) {
            this.ctx.cues.play('open');
            this.pause();
        }
        return true;
    }
    /** 도중에 꺼져도 잃지 않게 지금까지 번 것을 적어 둔다. */
    keepSafe() {
        this.saveDue = false;
        this.ctx.dex.save();
        if (!this.settled)
            this.ctx.checkpoint.save(this.result());
    }
    /** 난생처음 돌진 예고를 만나면 무엇을 해야 하는지 알려 준다. */
    warnFirstCharge() {
        const { tips, text } = this.ctx;
        if (tips.isNew('charge') && this.run.world.enemies.some((e) => e.warning) && tips.take('charge'))
            this.banner.show('', text.tips.charge);
    }
    /** 맞아서 느려진 순간: 비행기가 덜컥한다. 거리가 멈춘 보스전에는 초속이 없어 말하지 않는다. */
    stall() {
        this.motion.stall();
        if (!this.run.boss.active)
            this.toast.show(this.ctx.text.slowed);
    }
    /** 더 빨라진 순간: 비행기가 치고 나간다. 처음이면 왜 빨라졌는지 알려 준다. */
    pickUp(top) {
        const { config, text, tips } = this.ctx;
        this.motion.thrust();
        if (tips.take('momentum'))
            this.banner.show('', text.tips.momentum);
        if (!top || this.time - this.cheeredAt < config.momentum.sayEverySec)
            return;
        this.cheeredAt = this.time;
        this.toast.show(text.topSpeed);
    }
    pause() {
        const { windows, music } = this.ctx;
        music.duck(true);
        windows.clear();
        windows.open(this.pauseWindow);
    }
    resume() {
        const { windows } = this.ctx;
        windows.clear();
        windows.open(this.countdown);
    }
    /** 판을 여기서 끝내고 다른 화면으로 간다. */
    leave(to) {
        const { windows, music, scenes, settlement } = this.ctx;
        windows.clear();
        music.duck(false);
        this.settled = true;
        this.ctx.dex.save();
        scenes.change(to, settlement.settle(this.result()));
    }
    go(phase) {
        this.phase = phase;
        this.phaseTime = 0;
    }
    updateLaunch(dt) {
        const u = this.motion.launchProgress(this.phaseTime);
        if (u >= 0 && !this.threw) {
            this.threw = true;
            this.run.feedback.play('launch');
        }
        // 던진 직후에는 힘차게 나아가다 제 속도로 잦아든다
        if (u > 0)
            this.run.log.advance(dt, 1 + (flight.launch.boost - 1) * (1 - Math.min(1, u)));
        if (u >= 1) {
            this.go('fly');
            this.run.events.emit('departed', {});
            this.run.cheer.say('start');
        }
    }
    updateCrash(dt) {
        const { crashSec } = this.ctx.config.intro;
        this.run.crash(dt, Math.max(0, 1 - this.phaseTime / crashSec));
        if (this.phaseTime >= crashSec)
            this.leave(SceneKeys.result);
    }
    result() {
        const { log, skills, gold, boss, recorder } = this.run;
        return {
            meters: log.meters, distance: log.distance, kills: log.kills, gold: gold.total, bosses: boss.defeated, record: recorder.record, sec: log.time, hits: recorder.hits, dexAdded: this.dexRecorder.added, skills: skills.summary(),
        };
    }
    /** 고를 레벨업이 남았으면 카드를 띄운다. 더 배울 스킬이 없으면 그냥 넘긴다. */
    openLevelUpIfPending() {
        while (this.run.level.takePending()) {
            const { text, tips } = this.ctx;
            this.overlay.open(this.run.draft, this.run.level.level === 1 ? text.headStart : text.levelUp);
            if (!this.overlay.isOpen)
                continue;
            if (tips.take('card'))
                this.overlay.hint(text.tips.card);
            else if (tips.take('group'))
                this.overlay.hint(text.tips.group);
            this.ctx.cues.play('cards');
            return;
        }
    }
    planeLook() {
        const look = this.posedPlane(this.ctx.hangar.model(this.ctx.closet.lookPlane));
        // 돌진이 기세보다, 기세가 평소 모습보다 앞선다
        const over = this.phase !== 'fly' ? {} : this.run.cruise.isSurging ? boostFlair : this.run.momentum.current?.flair;
        return look && { ...look, parts: this.run.evolution.parts, flair: { ...this.flair, ...over } };
    }
    /** 옆에서 같이 나는 분신들. 고른 비행기와 같은 모양이다. */
    wingmen() {
        const { run } = this;
        if (this.phase !== 'fly')
            return [];
        const model = this.ctx.hangar.model(this.ctx.closet.lookPlane);
        return run.items.wingmen.map(({ x, y }) => ({ model, x, y, bank: 0, climb: 0, roll: 0, lift: 0, scale: 1, visible: true }));
    }
    posedPlane(model) {
        const p = this.run.world.player;
        if (this.phase === 'crash')
            return this.motion.crash(this.phaseTime, p, model);
        if (this.phase === 'fly') {
            const blink = p.health.invincibleLeft > 0 && Math.floor(this.time / this.ctx.config.hit.playerBlinkSec) % 2 === 0;
            return this.motion.fly(p, model, blink && !this.overlay.isOpen ? this.ctx.config.hit.playerBlinkAlpha : 1);
        }
        return this.motion.launchProgress(this.phaseTime) < 0 ? null : this.motion.launch(this.phaseTime, this.crowd.hand(this.ctx.layout().title.hero), p, model);
    }
    actor() {
        if (this.overlay.isOpen)
            return this.overlay.actor();
        if (this.phase === 'launch')
            return null;
        return this.cheerView.actor(this.run.cheer.state);
    }
    /** 출발점(또는 한 바퀴 돌아온 자리)에 서 있는 아이들. */
    bystanders() {
        const { hero, crowd } = this.ctx.layout().title;
        const { distance } = this.run.log;
        const { lap } = this.run.scenery;
        const laps = Math.round(distance / lap);
        const scrolled = distance - laps * lap;
        const h = this.ctx.renderer.height;
        return laps === 0 ? this.crowd.left(this.time - this.startedAt, scrolled, h, hero, crowd) : this.crowd.greeting(this.time, scrolled, h, hero, crowd);
    }
    render(r) {
        const { run } = this;
        const { hero, crowd } = this.ctx.layout().title;
        const p = run.world.player;
        this.ctx.stage.render({
            time: this.time,
            distance: run.log.distance,
            scenery: run.scenery,
            crowd: this.bystanders(),
            flock: [...this.crowd.flock(this.time - this.startedAt, hero, crowd), ...this.wingmen()],
            plane: this.planeLook(),
            enemies: run.world.enemies,
            projectiles: run.world.projectiles,
            orbs: this.phase === 'fly' ? run.skills.orbs() : [],
            balloon: this.phase === 'fly' ? run.items.balloon : null,
            boons: this.phase === 'fly' ? run.items.active : [],
            fx: run.fx.list,
            screen: this.overlay.isOpen ? calmScreen : run.fx.screen,
            wind: run.wind,
            rush: this.phase === 'fly' ? run.rush : 0,
            swarm: this.overlay.isOpen ? this.overlay.swarm : 0,
            dim: this.overlay.isOpen ? this.ctx.config.theme.dim : 0,
            actor: this.actor(),
        });
        if (this.overlay.isOpen) {
            this.overlay.render(r);
            return;
        }
        this.guide.render(r);
        if (this.phase === 'launch')
            return;
        this.hud.render(r, { hp: Math.max(0, p.hp), maxHp: p.maxHp, meters: run.log.meters, sec: run.log.time, level: run.level.level, speed: this.phase === 'fly' && run.speed !== null ? { value: run.speed, color: run.momentum.current?.color } : null, xpProgress: run.level.progress, gold: run.gold.total, bosses: run.boss.current.map((b) => ({ name: b.def.name, hpRatio: b.hpRatio })), hurt: run.fx.screen.edge, goldPop: run.fx.screen.goldPop, skills: run.skills.summary() });
        if (this.phase === 'fly')
            this.buttons.render(r);
        if (this.phase === 'fly')
            this.toast.render(r, p);
        this.dexToast.render(r);
        this.banner.render(r);
        this.cheerView.render(r, run.cheer.state);
    }
}
