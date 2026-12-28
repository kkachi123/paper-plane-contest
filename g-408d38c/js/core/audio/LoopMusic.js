/** 미리 만든 곡을 되풀이해 튼다. 곡을 바꾸면 앞 곡은 잦아들고 새 곡이 이어진다. */
export class LoopMusic {
    constructor(def, renderer, device) {
        this.def = def;
        this.renderer = renderer;
        this.device = device;
        this.waves = new Map();
        this.buffers = new Map();
        this.wanted = null;
        /** 곡을 바꿀 때마다 올라간다. 만드는 사이에 바뀐 옛 요청을 버리는 데 쓴다 */
        this.turn = 0;
        this.playing = null;
        this.master = null;
        this.ducked = false;
    }
    play(id, delaySec = 0) {
        if (id === this.wanted)
            return;
        this.wanted = id;
        const turn = ++this.turn;
        this.fadeOut();
        if (id === null)
            return;
        this.prepare(id);
        this.device.whenReady((ctx) => {
            const startAt = ctx.currentTime + delaySec;
            void this.load(ctx, id).then((buffer) => {
                if (turn === this.turn)
                    this.start(ctx, buffer, startAt);
            });
        });
    }
    prepare(id) {
        if (!this.buffers.has(id))
            void this.wave(id);
    }
    duck(on) {
        this.ducked = on;
        this.refreshVolume();
    }
    /** 환경설정으로 크기가 바뀌면 흐르는 곡에도 바로 반영한다. */
    refreshVolume() {
        if (this.master)
            this.master.gain.value = this.def.volume * (this.ducked ? this.def.duckRatio : 1);
    }
    wave(id) {
        let wave = this.waves.get(id);
        if (!wave)
            this.waves.set(id, (wave = this.renderer.render(id)));
        return wave;
    }
    /** 틀 수 있게 옮긴 곡. 옮기고 나면 만들 때 쓴 원본은 버려, 같은 곡이 메모리를 두 번 차지하지 않게 한다. */
    async load(ctx, id) {
        const samples = this.buffers.has(id) ? null : await this.wave(id);
        let buffer = this.buffers.get(id);
        if (!buffer && samples) {
            buffer = ctx.createBuffer(1, samples.length, this.def.sampleRate);
            buffer.copyToChannel(samples, 0);
            this.buffers.set(id, buffer);
            this.waves.delete(id);
        }
        if (!buffer)
            throw new Error(`Music is missing: '${id}'`);
        return buffer;
    }
    start(ctx, buffer, startAt) {
        const at = Math.max(ctx.currentTime, startAt);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(1, at + this.def.fadeInSec);
        source.connect(gain).connect(this.output(ctx));
        source.start(at);
        this.playing = { source, gain };
    }
    fadeOut() {
        const { playing } = this;
        if (!playing)
            return;
        this.playing = null;
        const { source, gain } = playing;
        const now = gain.context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, this.def.fadeOutSec / 4);
        source.stop(now + this.def.fadeOutSec);
        source.onended = () => gain.disconnect();
    }
    output(ctx) {
        if (!this.master) {
            this.master = ctx.createGain();
            this.master.connect(ctx.destination);
            this.refreshVolume();
        }
        return this.master;
    }
}
