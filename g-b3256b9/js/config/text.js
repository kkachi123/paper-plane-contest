/** 날고 있는 동안의 시간 표시(분:초). clock과 똑같이 올림해, 화면에 5:00이 보이면 아직 5분 안이다 */
export const timer = (sec) => {
    const whole = Math.ceil(sec);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};
/** 시간(초)을 글자로. 제한 시간을 넘긴 기록이 제한과 같아 보이지 않게 올림한다 */
export const clock = (sec) => {
    const whole = Math.ceil(sec);
    const [min, rest] = [Math.floor(whole / 60), whole % 60];
    return [min > 0 ? `${min}분` : '', rest > 0 || min === 0 ? `${rest}초` : ''].filter((w) => w !== '').join(' ');
};
/** 빌드 스킬의 단계: 2단계 */
export const stageText = (def, stage) => def.stage.replace('{n}', String(stage));
/** 이번 판에 도감에 등록한 수. 없으면 빈 글자 */
export const dexText = (def, added) => (added > 0 ? ` · ${def.dex.run.replace('{n}', String(added))}` : '');
/** 이번 판에 새로 얻은 코디의 수. 없으면 빈 글자 */
export const earnedText = (def, count) => (count > 0 ? ` · ${def.closet.earned.replace('{n}', String(count))}` : '');
/** 새 기록으로 오른 순위. 모르면 빈 글자 */
export const placeText = (def, place) => (place ? ` · ${def.rank.placed.replace('{n}', place.toLocaleString('ko-KR'))}` : '');
/** 이번 판의 비행 시간과 맞은 횟수. 코디 조건을 채웠는지 견줘 볼 수 있다 */
export const flightText = (def, sec, hits) => def.flight.replace('{time}', timer(sec)).replace('{hits}', String(hits));
/** 화면에 적는 버전: v0.27, v0.27 수정 1 */
export const versionText = (def, { major, minor, fix }) => def.version.replace('{major}', String(major)).replace('{minor}', String(minor)) + (fix > 0 ? def.fixed.replace('{fix}', String(fix)) : '');
/** 화면에 나오는 문구. 코드에 문자열을 박지 않는다. 다른 언어의 문구는 이 뼈대에 맞춰 따로 둔다(config/languages.ts). */
export const text = {
    titleTop: '천하제일',
    titleBottom: '비행기 대회',
    question: ['나는 천하제일로 비행기를', '저 멀리 날릴 수 있을까?'],
    version: 'v{major}.{minor}',
    /** 같은 버전을 고쳐서 다시 냈을 때 뒤에 붙인다 */
    fixed: ' 수정 {fix}',
    /** 게임을 열다가 멈췄을 때 */
    openFailed: '게임을 열지 못했어요. 새로고침해도 같으면 다른 브라우저에서 열어 주세요. ({why})',
    /** 비행기를 던질 때마다 */
    guide: '손가락으로 끌어서 움직이세요',
    /** 처음 한 번만 나오는 안내 */
    tips: {
        card: '마음에 드는 걸 하나 골라요',
        charge: '빨간 길을 피해요!',
        item: '풍선을 잡아 봐요!',
        momentum: '안 맞을수록 빨라져요!',
        group: '같은 분류를 모으면 빌드 스킬이 켜져요',
    },
    /** 도중에 꺼진 판에서 번 것을 넣어 준 뒤 */
    recovered: '지난번에 번 {n}골드, 챙겨 뒀어!',
    /** 처음 화면에서 뒤로 가기를 눌렀을 때 */
    leave: '한 번 더 누르면 꺼져요',
    start: '던지기',
    records: '내 기록',
    best: '최고 기록',
    meter: 'm',
    perSecond: '초속',
    time: '시간',
    /** 최고 기록일 때만 */
    finished: '해냈다!',
    newBest: '최고 기록이다!',
    toBest: '최고 기록까지',
    kills: '처치',
    /** 일시정지 창과 결과 화면에 적는 이번 판의 기록 */
    flight: '시간 {time} · 맞은 횟수 {hits}번',
    retry: '다시 던지기',
    toTitle: '처음으로',
    gold: '골드',
    bosses: '보스',
    lv: 'Lv',
    levelUp: '레벨 업!',
    /** 스킬을 고르고 출발하는 비행기 */
    headStart: '하나 골라 출발!',
    decided: '알겠다!',
    newSkill: '새 스킬',
    reroll: '다시',
    skip: '넘기기',
    /** 분류가 없는 스킬의 카드에 적는 말 */
    noGroup: '능력치',
    /** 빌드 스킬의 단계 */
    stage: '{n}단계',
    buildOn: '빌드 완성!',
    buildUp: '빌드 강화!',
    ultimate: '천하제일 기술',
    revived: '다시 일어났다!',
    arrived: '도착!',
    /** 아이템을 잡은 순간 비행기 위에 뜨는 말 */
    itemTaken: '{name}!',
    /** 떼를 모두 잡았을 때, 가장 빨라졌거나 맞아서 느려졌을 때 비행기 위에 뜨는 말 */
    swept: '싹쓸이!',
    slowed: '주춤!',
    topSpeed: '최고 속도!',
    lap: '지구 한 바퀴!',
    upgrade: {
        title: '종이 강화소',
        button: '강화소',
        /** 위에서 오가는 두 쪽 */
        pages: { basic: '기본 강화', ability: '특수 능력' },
        /** 특수 능력 설명 칸의 버튼: 키우기, 쓰기, 아직 없으면 그 비행기로 가기 */
        raise: '강화',
        use: '쓰기',
        toPlane: '보러 가기',
        buttonReady: '강화하기!',
        start: '던지러 가기',
        max: '최고 단계',
        chance: '성공',
        sureIn: '{n}번 안에 확정',
        sureNow: '이번에 확정!',
    },
    closet: {
        title: '출전 준비',
        button: '꾸미기',
        slots: { plane: '비행기', band: '모자', suit: '옷', hair: '머리', face: '얼굴', back: '등' },
        unlock: '해금',
        /** 비행기를 얻으면 열리는 능력, 능력을 열어 주는 비행기 */
        opens: '{name} 해금',
        /** 가진 비행기의 능력을 보러 강화소로 가는 버튼 */
        toAbility: '능력 보기',
        /** 설명 칸의 줄 이름 */
        lines: { ability: '능력', goal: '조건', next: '다음' },
        /** 조건에 얼마나 다가갔는지. 이름은 UnlockProgress의 unit. 거리는 채웠는데 다른 것이 모자라면 가장 잘한 기록과 목표를 함께 적는다 */
        now: { kills: '{v}/{goal}마리', steps: '{v}/{goal}단계', share: '{v}/{goal}%', meters: '{v}/{goal}m', time: '최고 {v} / 목표 {goal}', hits: '최소 {v}번 / 목표 {goal}번 이하', fightHits: '최소 {v}번 / 목표 {goal}번' },
        /** 칸에 적는 짧은 말. 한 판에 채우는 조건은 누르면 설명 칸에 나온다 */
        tile: { kills: '보스 {v}/{goal}', steps: '강화 {v}/{goal}', share: '도감 {v}/{goal}%', meters: '{v}/{goal}m', oneRun: '특수 조건' },
        /** 결과 화면에 적는 이번 판에 얻은 수 */
        earned: '새 코디 +{n}',
    },
    enhance: {
        success: '성공!',
        fail: '실패',
        stage: '{n}단계',
        kept: '단계는 그대로 {stage}',
        nextOdds: '다음 성공 확률 {v}',
        again: '한 번 더 {cost}',
        done: '확인',
    },
    dex: {
        title: '도감',
        button: '도감',
        books: { monster: '몬스터', skill: '스킬', item: '아이템' },
        toShelf: '책장으로',
        build: '빌드 스킬',
        item: '아이템',
        /** 아직 등록하지 못한 것의 이름 */
        unknown: '???',
        next: '{n}% 보상: {name}',
        done: '도감 완성!',
        /** 날고 있을 때 이름 앞에 붙이는 말과, 결과 화면에 적는 이번 판에 등록한 수 */
        added: '도감 등록!',
        run: '도감 +{n}',
    },
    confirmAgain: '한 번 더 누르면 끝나요',
    pause: {
        title: '잠깐 쉬는 중',
        resume: '계속하기',
        retry: '다시 던지기',
        quit: '그만두기',
        settings: '환경설정',
    },
    settings: {
        title: '환경설정',
        language: '언어 / Language',
        /** 줄의 이름. 키는 config/settings.ts의 id */
        labels: { music: '배경음', sound: '효과음', drag: '드래그 감도', shake: '화면 흔들림', haptics: '진동' },
        on: '켬',
        off: '끔',
        less: '−',
        more: '+',
    },
    rank: {
        title: '랭킹',
        loading: '불러오는 중…',
        offline: ['랭킹을 불러오지 못했어요', '인터넷이 연결되면 다시 열어 주세요'],
        empty: '아직 아무도 없어요. 첫 번째가 되어 보세요!',
        noPlace: '-',
        /** 새 기록을 세웠을 때 기록 옆에 적는 순위 */
        placed: '랭킹 {n}위',
        name: {
            title: '별명 정하기',
            change: '별명 바꾸기',
            about: '칸을 누르면 직접 쓸 수 있어요',
            typedAbout: '{min}~{max}자, 한글과 영어와 숫자만 쓸 수 있어요',
            redraw: '다른 이름',
            join: '참가하기',
            rename: '바꾸기',
            sends: '별명, 최고 거리, 비행기 모양만 올라가요',
            pause: '바꾸고 나면 {n}일 뒤에 또 바꿀 수 있어요',
            wait: '{n}일 뒤에 바꿀 수 있어요',
            notes: {
                busy: '확인하는 중…',
                drawn: '이미 있는 이름이라 새로 뽑았어요',
                numbered: '이미 있는 이름이라 숫자를 붙였어요',
                offline: '연결되지 않았어요. 잠시 뒤에 다시 해 주세요',
                early: '아직 바꿀 수 없어요',
                lost: '별명을 다시 정해 주세요',
                short: '{min}글자부터 쓸 수 있어요',
                long: '{max}글자까지만 쓸 수 있어요',
                letters: '한글과 영어와 숫자만 쓸 수 있어요',
                banned: '쓸 수 없는 이름이에요',
            },
        },
        /** 신고한 사람의 이름 자리 */
        hidden: '가려진 이름',
        report: {
            title: '이 이름을 신고할까요?',
            lines: ['신고하면 내 순위표에서', '이 이름이 바로 가려져요'],
            send: '신고하기',
            busy: '보내는 중…',
            failed: ['연결되지 않았어요', '잠시 뒤에 다시 해 주세요'],
        },
    },
    login: {
        google: 'Google로 계속하기',
        guest: '게스트로 시작하기',
        note: '게스트는 이 기기에만 저장돼요',
    },
    account: {
        guest: '게스트',
        noName: '별명 없음',
        connect: 'Google 연결',
        logout: '로그아웃',
        remove: '계정 삭제',
        /** 구글에 연결한 사람의 저장 상태 */
        state: { kept: '저장됨', sending: '저장하는 중…', offline: '연결 안 됨', old: '새 버전 필요' },
        leaving: '저장하는 중…',
        leaveFailed: '저장 못 함',
        link: {
            title: 'Google 연결',
            busy: ['연결하는 중…'],
            failed: ['연결하지 못했어요', '잠시 뒤에 다시 해 주세요'],
        },
        pick: {
            title: '어느 걸로 이어서 할까요?',
            device: '이 기기',
            cloud: '구글에 저장된 것',
            best: '최고',
            gold: '골드',
            planes: '비행기',
            plane: '{n}대',
            dex: '도감',
            use: '이걸로 하기',
            again: '한 번 더 누르기',
            busy: '옮기는 중…',
            note: '고르지 않은 쪽은 사라져요',
            failed: '연결되지 않았어요. 다시 눌러 주세요',
        },
        removal: {
            title: '계정을 삭제할까요?',
            lines: ['기록, 골드, 강화, 코디, 도감과', '랭킹의 내 기록이 모두 지워져요.'],
            note: '되돌릴 수 없어요',
            ask: 'Google 로그인을 한 번 더 해 주세요',
            other: '다른 Google 계정이에요',
            failed: '연결되지 않았어요. 다시 눌러 주세요',
            remove: '모두 삭제',
            confirm: 'Google로 확인',
            busy: '지우는 중…',
        },
        /** 마지막으로 한 때 */
        when: { now: '방금 전', today: '오늘', yesterday: '어제', days: '{n}일 전' },
    },
    career: {
        title: '내 기록',
        best: '최고 거리',
        runs: '던진 횟수',
        total: '지금까지 날아간 거리',
        bosses: '처치한 보스',
        unknown: '???',
        /** 던진 횟수와 보스마다 이긴 횟수 */
        throws: '{n}번',
        beaten: '{n}번',
    },
    close: '닫기',
};
