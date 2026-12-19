let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') {
        return null;
    }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
        return null;
    }
    if (!sharedAudioCtx) {
        sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
}

export function unlockPageFlipSound(): void {
    getAudioContext();
}

export function playPageFlipSound(direction: 'next' | 'prev' = 'next'): void {
    try {
        const ctx = getAudioContext();
        if (!ctx) {
            return;
        }
        const duration = 0.22;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < sampleCount; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.06 * white) / 1.06;
            const t = i / sampleCount;
            const env = Math.sin(Math.PI * Math.pow(t, 0.72));
            data[i] = (white * 0.55 + lastOut * 2.4) * env;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        const now = ctx.currentTime;
        const startFreq = direction === 'next' ? 950 : 1650;
        const endFreq = direction === 'next' ? 2100 : 880;
        filter.frequency.setValueAtTime(startFreq, now);
        filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        filter.Q.setValueAtTime(1.1, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        source.start(now);
        source.stop(now + duration);
    } catch {
        return;
    }
}
