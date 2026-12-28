import { readScore } from './score.js';
const TAU = Math.PI * 2;
/** 화면이 끊기지 않게 한 번에 계산하는 시간(ms) */
const SLICE_MS = 4;
const NOISE_WIDTH = 0.7;
const breathe = () => new Promise((r) => setTimeout(r, 0));
/** 곡 하나를 끊김 없이 되풀이할 수 있는 파형으로 미리 만든다. 브라우저 소리 기능을 쓰지 않아 어디서나 같은 결과가 나온다. */
export class TrackRenderer {
    constructor(def) {
        this.def = def;
    }
    async render(id) {
        const track = this.def.tracks[id];
        if (!track)
            throw new Error(`Unknown track: '${id}'`);
        const { sec, events } = readScore(track);
        const out = new Float32Array(Math.round(sec * this.def.sampleRate));
        const made = new Map();
        let sliceAt = performance.now();
        for (const e of events) {
            const key = `${e.voice}/${e.freq?.toFixed(2)}/${e.sec.toFixed(3)}`;
            let wave = made.get(key);
            if (!wave)
                made.set(key, (wave = this.voice(e)));
            this.mix(out, wave, Math.round(e.at * this.def.sampleRate), e.gain);
            if (performance.now() - sliceAt < SLICE_MS)
                continue;
            await breathe();
            sliceAt = performance.now();
        }
        this.level(out);
        return out;
    }
    /** 끝을 넘어가는 여운은 곡의 처음에 이어 붙여 반복 이음매를 없앤다. */
    mix(out, wave, start, gain) {
        let at = start % out.length;
        for (let i = 0; i < wave.length; i++) {
            out[at] += wave[i] * gain;
            if (++at === out.length)
                at = 0;
        }
    }
    level(out) {
        let sum = 0;
        let max = 1e-6;
        for (const v of out) {
            sum += v * v;
            max = Math.max(max, Math.abs(v));
        }
        const scale = Math.min(this.def.loudness / Math.max(1e-6, Math.sqrt(sum / out.length)), this.def.peak / max);
        for (let i = 0; i < out.length; i++)
            out[i] *= scale;
    }
    voice(e) {
        if (e.freq === undefined)
            return this.drum(e.voice);
        const instrument = this.def.instruments[e.voice];
        if (!instrument)
            throw new Error(`Unknown instrument: '${e.voice}'`);
        return this.tone(instrument, e.freq, e.sec);
    }
    tone(d, freq, sec) {
        const rate = this.def.sampleRate;
        const wave = new Float32Array(Math.ceil((sec + d.release) * rate));
        const partials = d.partials.filter((p) => p.ratio * freq < rate / 2);
        const fall = d.halfLife ? 0.5 ** (1 / (d.halfLife * rate)) : 1;
        let phase = 0;
        let body = 1;
        for (let i = 0; i < wave.length; i++) {
            const t = i / rate;
            const bend = d.vibrato ? 1 + d.vibrato.depth * Math.sin(TAU * d.vibrato.hz * t) : 1;
            phase += (TAU * freq * bend) / rate;
            body *= fall;
            const edge = Math.min(1, t / d.attack) * (t > sec ? Math.max(0, 1 - (t - sec) / d.release) : 1);
            let v = 0;
            for (const p of partials)
                v += p.gain * Math.sin(phase * p.ratio);
            wave[i] = v * body * edge;
        }
        return wave;
    }
    drum(id) {
        const layers = this.def.drums[id];
        if (!layers)
            throw new Error(`Unknown drum: '${id}'`);
        const wave = new Float32Array(Math.ceil(Math.max(...layers.map((l) => (l.at ?? 0) + l.sec)) * this.def.sampleRate));
        for (const l of layers)
            this.layer(wave, l);
        return wave;
    }
    /** 효과음과 같은 정의를 파형으로 계산한다. 높이는 from에서 to로 미끄러지고 크기는 끝까지 줄어든다. */
    layer(wave, l) {
        const rate = this.def.sampleRate;
        const start = Math.round((l.at ?? 0) * rate);
        const n = Math.min(Math.floor(l.sec * rate), wave.length - start);
        let phase = 0;
        let low = 0;
        let band = 0;
        for (let i = 0; i < n; i++) {
            const u = i / n;
            const freq = l.from * ((l.to ?? l.from) / l.from) ** u;
            let v;
            if (l.wave === 'noise') {
                const f = 2 * Math.sin((Math.PI * Math.min(freq, rate / 6)) / rate);
                low += f * band;
                band += f * (Math.random() * 2 - 1 - low - NOISE_WIDTH * band);
                v = band;
            }
            else {
                phase += (TAU * freq) / rate;
                v = Math.sin(phase);
            }
            wave[start + i] += v * l.gain * 0.001 ** u;
        }
    }
}
