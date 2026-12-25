import type { SettingDef } from '../core/settings/SettingsStore.js';
import { look } from './look.js';
import type { GameConfig } from './types.js';

const bag = (o: object): Record<string, unknown> => o as Record<string, unknown>;

const volume = [0, 0.3, 0.65, 1, 1.25, 1.5];
const onOff = [0, 1];

/** 플레이어가 바꿀 수 있는 항목. 추가하면 환경설정 창에 줄이 하나 늘어난다. 진동이 안 되는 기기에는 진동 줄을 보이지 않는다. */
export const createSettings = (c: GameConfig, device: { haptics: boolean }): SettingDef[] => [
  { id: 'music', label: '배경음', steps: volume, initial: 3, target: bag(c.music), key: 'volume' },
  { id: 'sound', label: '효과음', steps: volume, initial: 3, target: bag(c.sound), key: 'volume' },
  { id: 'drag', label: '드래그 감도', steps: [0.6, 0.8, 1, 1.3, 1.7], initial: 2, target: bag(c.player), key: 'dragSensitivity' },
  { id: 'shake', label: '화면 흔들림', steps: onOff, initial: 1, target: bag(look), key: 'shakePx' },
  ...(device.haptics ? [{ id: 'haptics', label: '진동', steps: onOff, initial: 1, target: bag(c.haptics), key: 'strength' }] : []),
];
