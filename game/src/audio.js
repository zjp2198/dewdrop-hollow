// audio.js — tiny synthesized sounds for Dewdrop Hollow, made with the
// Web Audio API. No audio files, no network: every blip is an oscillator.

export function makeSounds() {
  let ctx = null;
  function audio() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, when, dur, type, vol) {
    const ac = audio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  }

  return {
    plant() {
      tone(320, 0, 0.12, 'sine', 0.12);
      tone(480, 0.07, 0.14, 'sine', 0.1);
    },
    water() {
      tone(900, 0, 0.1, 'sine', 0.06);
      tone(700, 0.08, 0.1, 'sine', 0.06);
      tone(520, 0.16, 0.14, 'sine', 0.06);
    },
    harvest() {
      tone(523, 0, 0.12, 'triangle', 0.12);
      tone(659, 0.09, 0.12, 'triangle', 0.12);
      tone(784, 0.18, 0.2, 'triangle', 0.12);
    },
    coin() {
      tone(988, 0, 0.1, 'sine', 0.1);
      tone(1319, 0.08, 0.16, 'sine', 0.1);
    },
    dig() {
      tone(180, 0, 0.12, 'square', 0.05);
    },
    day() {
      tone(392, 0, 0.15, 'sine', 0.08);
      tone(523, 0.12, 0.22, 'sine', 0.08);
    },
  };
}
