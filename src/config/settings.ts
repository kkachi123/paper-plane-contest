import type { SettingDef } from '../core/settings/SettingsStore.js';
import { look } from './look.js';
import type { TextDef } from './text.js';
import type { GameConfig } from './types.js';

const bag = (o: object): Record<string, unknown> => o as Record<string, unknown>;

const volume = [0, 0.3, 0.65, 1, 1.25, 1.5];
const onOff = [0, 1];

/** 플레이어가 바꿀 수 있는 항목. 추가하면 환경설정 창에 줄이 하나 늘어난다. 진동이 안 되는 기기에는 진동 줄을 보이지 않는다. */
export const createSettings = (c: GameConfig, device: { haptics: boolean }, labels: TextDef['settings']['labels']): SettingDef[] => [
  { id: 'music', label: () => labels.music, steps: volume, initial: 3, target: bag(c.music), key: 'volume' },
  { id: 'sound', label: () => labels.sound, steps: volume, initial: 3, target: bag(c.sound), key: 'volume' },
  { id: 'drag', label: () => labels.drag, steps: [0.6, 0.8, 1, 1.3, 1.7], initial: 2, target: bag(c.player), key: 'dragSensitivity' },
  { id: 'shake', label: () => labels.shake, steps: onOff, initial: 1, target: bag(look), key: 'shakePx' },
  ...(device.haptics ? [{ id: 'haptics', label: () => labels.haptics, steps: onOff, initial: 1, target: bag(c.haptics), key: 'strength' }] : []),
];
