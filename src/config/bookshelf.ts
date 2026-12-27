import type { DexBookId } from './dex.js';

/** 책 한 권의 색: 겉면, 띠와 글씨 칸 둘레의 어두운 색 */
export interface BookLook {
  cover: string;
  dark: string;
}

/** 도감 책의 색. 두께는 모두 같다 */
export const bookLooks: Readonly<Record<DexBookId, BookLook>> = {
  monster: { cover: '#4aa36f', dark: '#2f7a50' },
  skill: { cover: '#4a86d8', dark: '#2f62a8' },
  item: { cover: '#e79a3c', dark: '#b86f1f' },
};

/** 도서관 책장과 종이의 색 */
export const shelfLook = { frame: '#c68a52', light: '#dba46b', dark: '#96602f', back: '#7a4c29', paper: '#fff7e2', line: '#e3d3ae', shade: '#3b2a17' } as const;

/**
 * 책을 꺼내 펼치는 연출. 초로 적고, 단계는 전체에서 차지하는 구간(0~1)이다.
 * 볼 때마다 기다리게 하지 않으려고 짧게 두고, 누르면 건너뛴다.
 */
export const bookShow = {
  openSec: 0.62,
  closeSec: 0.45,
  /** 책장에서 빠져나오기, 표지가 보이게 돌아서며 다가오기, 표지 넘기기 */
  pull: [0, 0.3],
  turn: [0.2, 0.62],
  cover: [0.62, 1],
  /** 빠져나올 때 올라오는 높이(px)와 커지는 비율 */
  lift: 16,
  grow: 0.07,
} as const;
