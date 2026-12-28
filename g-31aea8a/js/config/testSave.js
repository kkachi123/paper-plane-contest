/**
 * 개발하는 동안 쓰는 테스트용 저장. 켜면 게임이 진짜 저장과 다른 칸을 열어, 골드를 가득 채우고 unlock에 적은 것을 얻은 채로 시작한다.
 * 진짜 저장은 읽기만 하므로, 끄면 원래 데이터로 그대로 돌아간다. 출시 전에는 on을 false로 바꾼다.
 */
export const testSave = {
    on: true,
    prefix: 'note-pilot-test:',
    /** 처음 보는 표시면 테스트용 저장만 비우고 처음부터 시작한다. 다시 처음부터 시험할 때 새 값으로 바꾼다 */
    mark: '2026-12-27',
    /** 게임을 켤 때마다 이만큼까지 채운다 */
    gold: 9999999,
    /** 미리 열어 두는 것: 골드로 사는 것(gold), 조건으로 얻는 것(record) */
    unlock: ['gold', 'record'],
    /** 켜면 강화, 비행기 능력, 도감을 모두 끝까지 채운다. 다 키웠을 때를 시험할 때 쓴다 */
    full: true,
    /** 처음 열 때 진짜 저장에서 가져오는 것. */
    bring: ['settings', 'tipsSeen', 'bestMeters', 'career', 'closetWorn', 'planeLook', 'dex'],
};
