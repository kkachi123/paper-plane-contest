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

/** 면 위에 붙인 톱니바퀴. 이가 teeth개이고 가운데에 축이 있다. */
export const gearMark = (x: number, y: number, z: number, r: number, teeth: number, slope: number, color: string, hub: string): PanelDef[] => {
  const ring = (n: number, len: (i: number) => number, up: number): P3[] =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const dx = Math.cos(a) * len(i);
      return [x + dx, y + up + dx * slope, z + Math.sin(a) * len(i)];
    });
  return [
    { points: ring(teeth * 4, (i) => (i % 4 < 2 ? r : r * 0.74), 0.4), color, thick: 0.8 },
    { points: ring(8, () => r * 0.36, 0.9), color: hub, thick: 0.4 },
  ];
};

/** 선을 따라 띄엄띄엄 붙인 조각들. width는 조각의 굵기 */
export const dashes = (from: P3, to: P3, count: number, width: number, color: string): PanelDef[] => {
  const at = (k: number, side: number): P3 => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k + side];
  return Array.from({ length: count }, (_, i) => {
    const [a, b] = [i / count, (i + 0.6) / count];
    return { points: [at(a, -width / 2), at(b, -width / 2), at(b, width / 2), at(a, width / 2)], color, thick: 0.3 };
  });
};
