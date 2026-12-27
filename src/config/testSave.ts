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
  gold: 9_999_999,
  /** 미리 열어 두는 것. 조건으로 얻는 것은 골드로 열 수 없어서 열어 두고, 골드로 사는 것은 직접 해금해 본다 */
  unlock: ['record'],
  /** 처음 열 때 진짜 저장에서 가져오는 것. 강화 단계는 가져오지 않아 0부터 시험한다 */
  bring: ['settings', 'tipsSeen', 'bestMeters', 'career', 'closetWorn', 'planeLook', 'dex'],
} as const;
