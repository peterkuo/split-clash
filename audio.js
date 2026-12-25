'use strict';

(function (root) {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const Ctor = root.AudioContext || root.webkitAudioContext;
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, type, volume, endFreq) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + (startOffset || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (typeof endFreq === 'number') {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume || 0.14, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  const api = {
    unlock() {
      ensureContext();
    },
    setMuted(next) {
      muted = Boolean(next);
    },
    isMuted() {
      return muted;
    },
    tap() {
      tone(540, 0, 0.055, 'sine', 0.09, 460);
    },
    intro() {
      tone(392, 0, 0.07, 'triangle', 0.09);
      tone(523.25, 0.075, 0.11, 'triangle', 0.1);
    },
    decoy() {
      tone(300, 0, 0.09, 'sawtooth', 0.06, 260);
    },
    go() {
      tone(660, 0, 0.09, 'triangle', 0.16);
      tone(880, 0.045, 0.16, 'sine', 0.16);
    },
    lock() {
      tone(620, 0, 0.06, 'sine', 0.1, 720);
    },
    roundWin() {
      tone(523.25, 0, 0.09, 'triangle', 0.14);
      tone(659.25, 0.08, 0.12, 'triangle', 0.14);
      tone(783.99, 0.16, 0.2, 'sine', 0.15);
    },
    foul() {
      tone(220, 0, 0.14, 'sawtooth', 0.11, 140);
      tone(155, 0.11, 0.18, 'square', 0.07, 110);
    },
    draw() {
      tone(392, 0, 0.11, 'sine', 0.1, 370);
      tone(392, 0.13, 0.12, 'sine', 0.08, 340);
    },
    matchWin() {
      tone(523.25, 0, 0.11, 'triangle', 0.14);
      tone(659.25, 0.09, 0.11, 'triangle', 0.14);
      tone(783.99, 0.18, 0.14, 'triangle', 0.14);
      tone(1046.5, 0.28, 0.34, 'sine', 0.16);
    }
  };

  root.SplitClashAudio = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
