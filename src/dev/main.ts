import { startApp, type DevTools } from '../app.js';
import type { GameConfig } from '../config/types.js';
import type { IStorage } from '../core/storage/IStorage.js';
import { devText } from './devText.js';
import { SheetPanel } from './SheetPanel.js';
import { TuningPanel } from './TuningPanel.js';
import { TuningStore } from './TuningStore.js';
import { createTuningParams } from './tuningParams.js';

/** 밸런스 작업용 빌드의 시작점: 같은 게임에 수치 조절 판만 얹는다. */
const tools = (config: GameConfig, storage: IStorage): DevTools => {
  const store = new TuningStore(createTuningParams(config), storage);
  return {
    attach: (host, game) => {
      const panel = new TuningPanel(host, store, devText, (open) => game.setPaused(open));
      host.append(SheetPanel.button(devText.open, () => panel.open(), 'dev-open'));
    },
  };
};

startApp({ tools });
