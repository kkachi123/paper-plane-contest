import { theme } from './theme.js';
import { world } from './world.js';
/** 글자 크기(논리 px). */
const type = { record: 76, hero: 60, title: 56, heading: 40, distance: 30, score: 25, emphasis: 22, body: 18, label: 16, small: 14 };
const outline = 7;
const rect = (x, y, w, h) => ({ x, y, w, h });
/**
 * 화면 배치. 너비는 항상 360, 높이는 기기 비율에 따라 달라지므로 높이를 받아 좌표를 만든다.
 * 위쪽 것은 위 끝에서, 아래쪽 것은 아래 끝(h)에서 잰다.
 */
export const createLayout = (h) => {
    const cx = world.width / 2;
    /** 가장 작은 화면보다 남는 높이. 사이 간격과 캐릭터 크기에 나눠 준다 */
    const spare = h - world.minHeight;
    return {
        type,
        outline,
        centerX: cx,
        primaryButton: { fill: theme.coral, stroke: theme.navy, textColor: theme.white, fontSize: 27, radius: 18, lift: 5 },
        secondaryButton: { fill: theme.white, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 4 },
        /** 살 수 있을 때 눈에 띄는 버튼 */
        goldButton: { fill: theme.gold, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 4 },
        mutedButton: { fill: theme.empty, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 0 },
        /** 여럿 가운데 하나를 고르는 버튼의 고른 모양과 고르지 않은 모양 */
        tabOn: { fill: theme.gold, stroke: theme.navy, textColor: theme.navy, fontSize: 15, radius: 11, lift: 0 },
        tabOff: { fill: theme.white, stroke: theme.navy, textColor: theme.muted, fontSize: 15, radius: 11, lift: 3 },
        title: {
            topY: 66 + spare * 0.12,
            bottomY: 124 + spare * 0.12,
            questionY: 156 + spare * 0.14,
            questionGap: 23,
            hero: { x: cx, y: h - 226 - spare * 0.12, size: 28 + spare * 0.07 },
            /** 아이들이 줄지어 서는 범위(발 위치) */
            crowd: { top: 252 + spare * 0.22, bottom: h - 196 - spare * 0.09 },
            start: rect(70, h - 186 - spare * 0.08, 220, 60),
            /** 아래쪽 버튼 줄. 왼쪽부터 꾸미기, 강화소, 도감, 내 기록 */
            menu: { x: 14, y: h - 108 - spare * 0.05, w: 77, h: 44, gap: 8 },
            settings: rect(304, 14, 42, 40),
            rank: rect(14, 14, 42, 40),
            bestY: h - 26,
            /** 한 번 더 누르면 꺼진다는 말: 최고 기록 자리에 잠깐 뜬다 */
            leave: { sec: 2, y: h - 46, h: 32, padX: 18, textY: 21 },
        },
        /** 로그인 화면. 풍경과 제목은 첫 화면의 배치를 쓴다 */
        login: {
            google: rect(50, h - 190 - spare * 0.08, 260, 54),
            guest: rect(50, h - 122 - spare * 0.08, 260, 50),
            noteY: h - 42 - spare * 0.08,
            fontSize: 19,
            /** 언어를 고르는 자리. 제목은 그만큼 내린다 */
            language: rect(206, 7, 142, 28),
            titleDrop: 14,
        },
        result: {
            headingY: 42 + spare * 0.08,
            distanceY: 114 + spare * 0.12,
            /** 최고 기록에 얼마나 다가갔는지 */
            bestBar: rect(60, 130 + spare * 0.14, 240, 13),
            bestY: 168 + spare * 0.15,
            hero: { x: cx, y: 308 + spare * 0.42, size: 33.5 + spare * 0.07 },
            /** 말풍선 높이(머리 반지름 배수). 머리카락을 가리지 않게 바로 위에 띄운다 */
            speechUp: 3.75,
            panel: { x: 20, y: 314 + spare * 0.45, w: 320, radius: 18, pad: 9 },
            /** 골드, 처치, 보스 칸 */
            cell: { h: 52, gap: 7, radius: 12, valueY: 27, labelY: 44 },
            /** 비행 시간과 맞은 횟수 줄 */
            flight: { h: 21, y: 17 },
            /** 배운 스킬: 아이콘과 그 아래 단계 */
            skills: { size: 28, gap: 6, top: 9, levelY: 44, h: 50 },
            retry: rect(70, h - 138 - spare * 0.08, 220, 60),
            upgrade: rect(54, h - 62 - spare * 0.05, 122, 42),
            toTitle: rect(184, h - 62 - spare * 0.05, 122, 42),
            /** 처음 안내할 때 강화소 버튼이 통통 튀는 높이(px)와 빠르기 */
            hop: { px: 7, speed: 5 },
            /** 말풍선이 기록 글자 자리를 쓰므로, 기록을 먼저 보여 주고 이 시간(초) 동안만 말한다 */
            tip: { from: 2, sec: 4.5 },
        },
        upgrade: {
            /** 골드가 많아도 겹치지 않게 왼쪽에 붙인다 */
            title: { x: 18, y: 32 + spare * 0.08 },
            gold: { x: 346, y: 28 + spare * 0.08 },
            /** 기본 강화와 특수 능력을 오가는 버튼 */
            tab: { x: 14, y: 45 + spare * 0.13, w: 163, h: 32, gap: 6 },
            card: { x: 14, y: 87 + spare * 0.17, w: 332, h: 78, gap: 5 + spare * 0.07, radius: 16 },
            /** 특수 능력: 위에는 고르는 칸, 아래는 큰 아이콘과 설명 */
            ability: {
                tile: { x: 14, y: 87 + spare * 0.17, w: 106, h: 78 + spare * 0.06, gap: 6, columns: 3, rows: 3, radius: 14, badge: { y: 9 + spare * 0.03, size: 42 }, nameUp: 9 + spare * 0.02, lockedAlpha: 0.55 },
                dots: { y: 340 + spare * 0.35, gap: 15, r: 3.6 },
                info: {
                    x: 14, y: 349 + spare * 0.4, w: 332, h: 144, radius: 16, padX: 14, lockedAlpha: 0.55, badge: { y: 14, size: 58, gap: 12 },
                    nameY: 39, nameOnlyY: 51, starY: 58, star: { gap: 21, r: 9 }, priceY: 28, lineY: 98, lineGap: 25, labelGap: 8,
                    /** 조건 앞에 놓는 비행기 그림의 크기와 차지하는 너비 */
                    plane: { scale: 0.3, w: 32 },
                },
                act: rect(242, 349 + spare * 0.4 + 36, 90, 36),
            },
            padX: 11,
            badge: { size: 50, gap: 10 },
            nameY: 22,
            effectY: 41,
            chanceY: 59,
            /** 단계 막대. 구간이 바뀌는 곳에 금을 긋는다 */
            bar: { y: 65, w: 146, h: 7 },
            buy: { w: 94, h: 38, right: 11, y: 10 },
            /** 확정까지 남은 횟수. 버튼 아래 */
            sureY: 68,
            start: rect(24, h - 78 - spare * 0.12, 200, 50),
            toTitle: rect(236, h - 78 - spare * 0.12, 100, 50),
        },
        /** 출전 준비: 위에는 주인공과 비행기, 가운데는 고르는 칸, 아래는 설명과 버튼 */
        closet: {
            titleY: 32 + spare * 0.08,
            gold: { x: 346, y: 28 + spare * 0.08 },
            hero: { x: 112, y: 188 + spare * 0.36, size: 29 + spare * 0.06 },
            plane: { x: 252, y: 134 + spare * 0.26, zoom: 1.3 + spare * 0.0027, bob: 5, bobSpeed: 2.2 },
            /** 갈아입고 좋아하는 시간 */
            moodSec: 1.1,
            tab: { x: 14, y: 219 + spare * 0.5, w: 51, h: 33, gap: 5.2 },
            tile: { x: 14, y: 261 + spare * 0.55, w: 106, h: 79, gap: 6, columns: 3, rows: 2, radius: 14, planeY: 31, planeScale: 0.56, nameUp: 7, lockedAlpha: 0.55, /** 비행기가 열어 주는 능력의 아이콘 */ badge: { at: 6, size: 23 } },
            /** 칸 안의 주인공: 발 위치와 크기. 머리에 쓰는 것은 머리만 크게, 등에 메는 것은 뒤돌아서 보여 준다 */
            fitting: { suit: { y: 57, size: 12.5 }, hair: { y: 70, size: 15 }, band: { y: 82, size: 19 }, face: { y: 101, size: 26 }, back: { y: 58, size: 12.5, turn: 2.75 } },
            pager: { width: world.width, turnPx: 46, settle: 14, edge: 0.3 },
            dots: { y: 433 + spare * 0.58, gap: 15, r: 3.6 },
            /** 설명 칸. rowY는 줄 수마다의 글자 높이. 첫 줄은 이름과 값(또는 진행도), 다음 줄부터 이름표와 내용 */
            info: { x: 14, y: 443 + spare * 0.62, w: 332, h: 70, radius: 14, padX: 14, labelGap: 8, rowY: [[42], [30, 53], [23, 43, 62]], /** 줄 수마다 능력 아이콘의 크기 */ badge: [0, 22, 17] },
            toAbility: rect(246, 443 + spare * 0.62 + 17, 90, 32),
            go: { fill: theme.coral, stroke: theme.navy, textColor: theme.white, fontSize: 21, radius: 14, lift: 4 },
            action: rect(40, h - 78 - spare * 0.12, 170, 50),
            toTitle: rect(222, h - 78 - spare * 0.12, 98, 50),
        },
        /** 도감: 위에는 모은 수와 다음 보상, 가운데는 묶음마다 한 줄, 아래는 설명 */
        dex: {
            titleY: 38 + spare * 0.1,
            head: { left: 16, right: 344, y: 64 + spare * 0.16 },
            bar: { x: 14, y: 72 + spare * 0.17, w: 332, h: 12, mark: 3 },
            /** 책장: 옆판, 윗판, 선반의 두께와 책의 크기. 책은 모두 같은 두께다 */
            shelf: {
                x: 16, y: 112 + spare * 0.28, w: 328, h: 382 + spare * 0.5, radius: 8, side: 13, top: 16, board: 16, shade: 12, nameY: 24,
                crown: { h: 16, out: 5 },
                book: { w: 88, h: 306 + spare * 0.36, gap: 9, radius: 7, bandY: 16, bandH: 9, plateX: 14, plateY: 38, letter: 31, letterGap: 38, /** 모은 수가 놓이는 높이와 글자 밑줄 */ countH: 40, countY: 29 },
            },
            /** 펼친 책. edge는 종이 둘레로 보이는 표지, hinge는 표지의 접히는 띠 */
            page: { x: 4, y: 10 + spare * 0.06, w: 352, h: 494 + spare * 0.82, radius: 13, edge: 7, paperRadius: 6, hinge: 26, titleH: 84, titleSize: 42 },
            /** 책 이름과 그 책에서 모은 수 */
            bookHead: { left: 24, right: 334, y: 45 + spare * 0.08 },
            /** 책마다 한 줄에 놓는 칸 수 */
            columns: { monster: 4, skill: 5, item: 3 },
            /** 몇 개뿐인 줄은 이만큼으로 나눠 넓게 쓴다 */
            few: 3,
            row: { x: 20, y: 56 + spare * 0.12, w: 318, h: 110 + spare * 0.19, titleY: 15, tileY: 22, perPage: 3 },
            tile: { h: 82 + spare * 0.13, gap: 6, radius: 13, padX: 4, artY: 35 + spare * 0.06, enemy: 15 + spare * 0.01, enemyDown: -1, badge: 41 + spare * 0.02, nameUp: 9, /** 이름을 이만큼까지 눌러 한 줄에 적고, 넘으면 두 줄로 */ squeeze: 0.8, twoLines: { size: 12, gap: 12, down: 4 } },
            dotsY: 398 + spare * 0.72,
            info: { x: 20, y: 412 + spare * 0.75, w: 318, h: 66, radius: 14, padX: 14, nameY: 28, lineY: 52, /** 소개가 없을 때의 이름 */ aloneY: 39 },
            toTitle: rect(110, h - 86 - spare * 0.12, 140, 50),
        },
        /** 날면서 도감에 등록했을 때의 작은 알림. 응원 말풍선 바로 아래 */
        dexToast: { sec: 1.5, y: 138, h: 24, padX: 12, gap: 6, textY: 17, drop: 12, alpha: 0.88 },
        /** 강화 연출 화면 */
        enhance: {
            nameY: 42 + spare * 0.1,
            hero: { x: cx, y: 164 + spare * 0.22, size: 26 + spare * 0.05 },
            planeY: 286 + spare * 0.4,
            /** 연출 글자는 결과가 나올 자리에 미리 뜬다 */
            wordY: 462 + spare * 0.55,
            wordSize: 60,
            resultY: 432 + spare * 0.55,
            lineY: 460 + spare * 0.56,
            lineGap: 25,
            goldY: 508 + spare * 0.6,
            again: rect(46, h - 82 - spare * 0.12, 170, 52),
            done: rect(228, h - 82 - spare * 0.12, 86, 52),
        },
        levelUp: {
            titleY: 46 + spare * 0.14,
            hero: { x: cx, y: 198 + spare * 0.4, size: 28.5 + spare * 0.06 },
            hintY: 230 + spare * 0.42,
            /** 빌드 스킬이 오르는 카드가 여럿이면 이 시간(초)마다 안내를 바꾼다 */
            previewSec: 1.8,
            cardX: 24,
            cardW: 312,
            firstCardY: 244 + spare * 0.43,
            cardRadius: 18,
            padX: 18,
            /** 아이콘은 이름 줄 왼쪽에 놓고, 종류와 이름은 그만큼 오른쪽으로 민다 */
            /** 카드에서 이름과 레벨 사이 */
            nameGap: 10,
            card: { h: 104, gap: 12, badge: { y: 13, size: 50, gap: 12 }, tagY: 26, nameY: 56, descY: 87 },
            /** 카드가 roomy장보다 많으면 납작한 카드로 바꾼다 */
            roomy: 3,
            flatCard: { h: 79 + spare * 0.07, gap: 8, badge: { y: 10, size: 41, gap: 11 }, tagY: 20, nameY: 45, descY: 69 },
            /** 카드 오른쪽 아래의 분류 점수: 글자 크기와, 설명 글자가 비워 두는 폭 */
            gainSize: 14,
            gainW: 84,
            /** 빌드 스킬이 오르는 카드의 바탕색 */
            raisedFill: '#fff2c2',
            /** 분류마다 모은 점수: 제목 아래에 가로로 */
            groups: { x: 24, y: 62 + spare * 0.16, w: 312, h: 13, gap: 12, nameW: 31, nameGap: 4, cellGap: 3, size: 15, baseline: 12 },
            /** 가진 스킬 칸: 주인공 왼쪽에 세로로 */
            slots: { x: 24, y: 86 + spare * 0.2, size: 22 + spare * 0.03, gap: 3 },
            again: rect(252, 92 + spare * 0.22, 84, 36),
            skip: rect(252, 137 + spare * 0.26, 84, 36),
            dotR: 4.5,
            dotGap: 14,
            /** 카드가 아래에서 차례로 올라온다 */
            enter: { rise: 40, sec: 0.2, gapSec: 0.07 },
            /** 이번에 채워질 점이 깜빡이는 빠르기와 가장 옅을 때의 선명함 */
            blink: { speed: 6, min: 0.2 },
            /** 고른 카드가 커졌다 돌아오는 폭(px)과 시간 */
            chosen: { grow: 9, sec: 0.28 },
        },
        hud: {
            pause: rect(306, 9, 42, 38),
            heartX: 24,
            heartY: 29,
            heartSize: 10,
            heartGap: 25,
            /** 이보다 최대 체력이 많으면 하트 하나와 숫자로 줄여 그린다 */
            heartsMax: 4,
            distanceX: cx,
            distanceY: 39,
            /** 거리 바로 아래의 초속 */
            speed: { x: cx, y: 92, size: 27, nameSize: 16, gap: 6 },
            /** 맞은 순간 하트가 떨리는 폭(px) */
            heartShake: 4,
            levelX: 14,
            levelY: 66,
            /** 레벨 아래의 비행 시간. 보스가 둘이면 그만큼 내려간다 */
            timeY: 88,
            xpBar: rect(56, 56, 290, 9),
            gold: { x: 346, y: 84 },
            /** 가진 스킬: 골드 아래 오른쪽 끝에 세로로 놓는다. levelY는 아이콘 위 끝에서 잰 단계 글자의 자리. 빌드 스킬은 column만큼 왼쪽 줄에 놓는다 */
            skills: { right: 346, y: 94, size: 26, gap: 10, levelY: 29, levelSize: 12, alpha: 0.92, column: 36, ringWidth: 4, corner: 0.26 },
            /** 튀어나온 동전이 빨려 드는 자리 */
            coinTo: { x: 322, y: 79 },
            /** 보스전에는 레벨 줄 자리에 보스 이름과 체력 막대가 들어간다 */
            bossBar: rect(116, 53, 230, 15),
            /** 보스가 둘이면 줄을 하나 더 쓰고, 아랫줄이 골드와 겹치지 않게 막대를 줄인다 */
            bossRow: { gap: 23, w: 150 },
        },
        /** 씬 위에 뜨는 창의 공통 모양 */
        window: { dim: 0.6, radius: 22, titleY: 40, popSec: 0.16, popFrom: 0.9 },
        pause: { panel: rect(48, h / 2 - 170, 264, 340), flightY: 66, button: { x: 74, y: h / 2 - 86, w: 212, h: 50, gap: 11 } },
        /** 언어마다 한 칸인 버튼 */
        languageSwitch: { radius: 11, fontSize: 15 },
        settings: {
            panel: { x: 18, y: h / 2, w: 324 },
            /** 줄은 창 위 끝에서 재고, 조작부는 창 오른쪽 끝에서 잰다 */
            row: { y: 60, h: 50, padX: 20 },
            languageW: 144,
            stepper: { button: 40, fontSize: 28, bar: { w: 9, h: 20, gap: 4 }, gap: 9 },
            switch: { w: 66, h: 34, knob: 13 },
            footer: 84,
            close: { w: 130, h: 42 },
            versionGap: 14,
            /** 계정 칸. 자리는 칸의 왼쪽 위에서 잰다 */
            account: {
                h: 118,
                card: { x: 16, y: 2, w: 292, h: 104, radius: 14 },
                textY: 28,
                padX: 12,
                mark: 16,
                /** 별명과 연필. name은 누르는 자리 */
                nameW: 148,
                pencil: 18,
                name: rect(4, 2, 188, 42),
                connect: rect(8, 46, 166, 40),
                logout: rect(8, 46, 130, 40),
                remove: rect(186, 46, 98, 40),
                removeWide: rect(150, 46, 134, 40),
                removeOnly: rect(8, 46, 276, 40),
                fontSize: 16,
            },
        },
        rank: {
            panel: rect(16, h / 2 - 296 + spare * 0.02, 328, 592),
            /** 순위 목록이 보이는 곳. 넘치는 줄은 위아래로 밀어서 본다 */
            list: { y: 58, h: 400 },
            row: { x: 14, w: 300, h: 46, gap: 5, radius: 13, textY: 29, placeX: 23, medalR: 14, planeX: 60, plane: 44, nameX: 86, nameW: 124, right: 10 },
            /** 내 순위. 목록 아래에 늘 보인다 */
            mine: { y: 470 },
            lineGap: 26,
            close: { w: 130, h: 40, bottom: 62 },
            scroll: { friction: 3.2 },
        },
        rankName: {
            panel: rect(24, h / 2 - 168, 312, 336),
            /** 키보드가 올라와 있는 동안 창의 위 끝 */
            typingY: 24,
            liftSec: 0.18,
            aboutY: 68,
            name: { x: 22, y: 88, w: 268, h: 62, radius: 16, textY: 40, textW: 196, pencilX: 26, pencil: 27, countX: 12, countY: 54 },
            noteW: 284,
            redraw: { y: 166, w: 150, h: 42 },
            noteY: 240,
            close: { x: 22, w: 84, h: 48, y: 260 },
            join: { x: 116, w: 174, h: 48, y: 260 },
        },
        rankReport: {
            panel: rect(24, h / 2 - 124, 312, 248),
            name: { x: 22, y: 58, w: 268, h: 50, radius: 14, textY: 32 },
            lineY: 134,
            lineGap: 22,
            close: rect(22, 176, 84, 48),
            send: rect(116, 176, 174, 48),
        },
        /** 짧은 말과 버튼 하나뿐인 창 */
        notice: { panel: rect(24, h / 2 - 100, 312, 200), lineY: 82, lineGap: 24, close: { w: 130, h: 44, bottom: 64 } },
        pick: {
            panel: rect(18, h / 2 - 256, 324, 512),
            card: { x: 18, y: [60, 258], w: 288, h: 184, radius: 16, pad: 16 },
            titleY: 30,
            mark: 18,
            /** 두 줄 두 칸 */
            cell: { y: 62, gapX: 130, gapY: 32, valueX: 52 },
            button: { x: 64, y: 122, w: 160, h: 42 },
            noteY: 476,
        },
        removal: {
            panel: rect(24, h / 2 - 130, 312, 260),
            lineY: 82,
            lineGap: 26,
            noteY: 152,
            close: rect(22, 184, 84, 48),
            remove: rect(116, 184, 174, 48),
        },
        career: {
            panel: rect(18, h / 2 - 264, 324, 528),
            row: { y: 68, gap: 27, padX: 22 },
            bossTitleY: 156,
            /** 보스 초상 칸: 한 줄에 넷 */
            boss: { y: 206, columns: 4, cellW: 77, cellH: 98, size: 17, nameY: 42, timesY: 58 },
            close: { w: 130, h: 42, bottom: 60 },
        },
        countdown: { y: h * 0.4, size: 110, popFrom: 1.6 },
        /** 응원하러 튀어나오는 자리(좌상단). hide는 숨을 때 움직이는 거리 */
        cheer: {
            spot: { x: 34, y: 160, size: 18, hideX: -90, hideY: 0 },
            bubble: { gap: 12, padX: 11, h: 31, tail: 7, radius: 12, margin: 6 },
        },
        /** 던질 때마다 나오는 조작 안내. 손가락이 좌우로 reach만큼 오간다 */
        guide: { x: cx, y: h - 78, handY: h - 50, reach: 58, size: 32 },
        /** 새 풍경을 알리는 큰 글자 */
        /** 아이템 이름: 비행기 위로 띄우는 높이와 떠오르는 거리, 화면 끝 여백 */
        itemToast: { sec: 1.1, up: 58, rise: 16, edge: 12 },
        banner: { y: h * 0.33, subGap: 32, showSec: 1.7 },
        coin: { gap: 5, ratio: 0.42, pop: 0.7 },
        mark: { dotR: 0.13, dotGap: 0.42, above: 3.75, bangAbove: 4.2, bangSize: 1.7 },
    };
};
