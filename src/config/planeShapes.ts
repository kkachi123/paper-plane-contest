export type P3 = readonly [number, number, number];

/** 접힌 종이 한 장. 오른쪽 절반만 적으면 왼쪽은 대칭으로 만든다. */
export interface PanelDef {
  points: P3[];
  color: string;
  /** 종이 두께(여러 겹 접힌 곳일수록 두껍다) */
  thick: number;
}

/** 접힌 기수를 따라 씌운 왕관. 종이 면의 기울기를 그대로 따라가서 몸통과 한 몸으로 보인다. 원점은 테두리 한가운데. */
export const noseCrown = (width: number, slope: number): PanelDef[] => {
  const at = (pts: readonly (readonly [number, number])[], up: number): P3[] => pts.map(([u, z]) => [u * width, u * width * slope + up, z]);
  // 오목한 점은 목록의 처음과 끝 세 점의 가운데에 두지 않는다(면의 방향을 그 점들로 잰다)
  return [
    { points: at([[1.12, -8.5], [1.06, 3], [0, 3], [0, -10], [0.32, -3.4], [0.6, -8.6], [0.84, -3.2]], 0.6), color: '#ffc21a', thick: 0.9 },
    { points: at([[0, -0.6], [1.09, -0.6], [1.06, 3], [0, 3]], 1.4), color: '#ff5d73', thick: 0.4 },
  ];
};

/** 면 위에 붙인 다섯 꼭지 별. rise는 x가 1 늘 때 면이 높아지는 정도. */
export const starMark = (x: number, y: number, z: number, r: number, rise: number, color: string): PanelDef[] => {
  const at = (k: number, len: number): P3 => {
    const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
    const dx = Math.cos(a) * len;
    return [x + dx, y + dx * rise, z + Math.sin(a) * len];
  };
  return Array.from({ length: 5 }, (_, i) => ({ points: [[x, y, z], at(i * 2 - 1, r * 0.45), at(i * 2, r), at(i * 2 + 1, r * 0.45)], color, thick: 0.3 }));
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

/** 날개 가장자리를 따라 두른 띠. inward는 안쪽으로 띠가 넓어지는 방향(x, z), slope는 x가 1 늘 때 면이 높아지는 정도. */
export const rim = (line: readonly P3[], [dx, dz]: readonly [number, number], slope: number, color: string): PanelDef[] => {
  const inner = ([x, y, z]: P3): P3 => {
    const nx = Math.max(0, x + dx);
    return [nx, y + (nx - x) * slope, z + dz];
  };
  return line.slice(1).map((b, i) => ({ points: [line[i], b, inner(b), inner(line[i])], color, thick: 1 }));
};
