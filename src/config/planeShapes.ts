export type P3 = readonly [number, number, number];

/** 접힌 종이 한 장. 오른쪽 절반만 적으면 왼쪽은 대칭으로 만든다. */
export interface PanelDef {
  points: P3[];
  color: string;
  /** 종이 두께(여러 겹 접힌 곳일수록 두껍다) */
  thick: number;
}

/** 위에서 보아도 왕관으로 보이게 눕혀 그린 왕관: 테두리, 금관, 띠와 보석. 오목한 점은 목록의 처음과 끝 세 점의 가운데에 두지 않는다(면의 방향을 그 점들로 잰다). */
export const flatCrown = (y: number, z: number, size: number): PanelDef[] => {
  const at = (pts: readonly (readonly [number, number])[], up: number): P3[] => pts.map(([px, pz]) => [px * size, y + up, z + pz * size]);
  return [
    { points: at([[13.8, -13], [12, 10], [0, 10], [0, -15], [4.6, -5]], 0), color: '#1d3557', thick: 0.4 },
    { points: at([[11.4, -8.6], [10, 7.6], [0, 7.6], [0, -11.6], [5, -1.6]], 1), color: '#ffc21a', thick: 0.4 },
    { points: at([[0, 2.8], [10.6, 2.8], [10, 7.6], [0, 7.6]], 1.6), color: '#ff8f1a', thick: 0.3 },
    { points: at([[0, -4], [2.8, -0.6], [0, 2.4]], 2.2), color: '#ff4d63', thick: 0.3 },
  ];
};

/** 육각 통(로켓 몸통, 머리, 노즐)을 종이 여섯 장으로 만든다. */
export const tube = (x: number, y: number, z0: number, z1: number, r0: number, r1: number, color: string): PanelDef[] =>
  Array.from({ length: 6 }, (_, i) => {
    const at = (k: number, r: number, z: number): P3 => {
      const a = (k / 6) * Math.PI * 2;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
    };
    return { points: [at(i, r0, z0), at(i + 1, r0, z0), at(i + 1, r1, z1), at(i, r1, z1)], color, thick: 0.5 };
  });
