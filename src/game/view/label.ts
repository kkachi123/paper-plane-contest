import type { Renderer, TextStyle } from '../../core/Renderer.js';
import type { ThemeDef } from '../../config/types.js';

/** 풍경 위에서도 읽히는 글자: 흰색(또는 강조색) 글자에 남색 테두리. */
export const label = (r: Renderer, t: ThemeDef, str: string, x: number, y: number, size: number, opt: Partial<TextStyle> = {}): void =>
  r.text(str, x, y, { size, color: t.white, align: 'center', outline: { color: t.navy, width: Math.max(4, size * 0.24) }, ...opt });
