/**
 * Deep Web Audio Synth Module for the Play MD Cassette Player.
 * Generates warm midnight lo-fi Persona-style Rhodes chords with zero external MP3s.
 */
window.createMDPlayer = function createMDPlayer(options = {}) {
  const durationSeconds = options.durationSeconds || 207;
  let remaining = durationSeconds;
  let playing = false;
  let audioCtx = null;
  let masterGain = null;
  let chordIndex = 0;
  let timerId = null;
  let chordLoopId = null;
  const listeners = new Set();

  // Nostalgic midnight progression: Fmaj7 -> Em7 -> Dm9 -> Cmaj7
  const chords = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 329.63], // Dm9
    [130.81, 196.0, 246.94, 329.63]  // Cmaj7
  ];

  function notify() {
    const state = getState();
    listeners.forEach((fn) => fn(state));
  }

  function ensureAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.08;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 920;
      masterGain.connect(filter);
      filter.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return true;
  }

  function playChord(freqs) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const voiceGain = audioCtx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.035);

      voiceGain.gain.setValueAtTime(0.0001, now + idx * 0.035);
      voiceGain.gain.linearRampToValueAtTime(0.22 / freqs.length, now + idx * 0.035 + 0.08);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      osc.connect(voiceGain);
      voiceGain.connect(masterGain);
      osc.start(now + idx * 0.035);
      osc.stop(now + 2.3);
    });
  }

  function startLoops() {
    if (!timerId) {
      timerId = setInterval(() => {
        if (!playing) return;
        remaining = remaining > 0 ? remaining - 1 : durationSeconds;
        notify();
      }, 1000);
    }
    if (!chordLoopId) {
      playChord(chords[chordIndex]);
      chordLoopId = setInterval(() => {
        if (!playing) return;
        chordIndex = (chordIndex + 1) % chords.length;
        playChord(chords[chordIndex]);
      }, 2400);
    }
  }

  function stopLoops() {
    clearInterval(timerId);
    clearInterval(chordLoopId);
    timerId = null;
    chordLoopId = null;
  }

  function formatTime(sec) {
    const mins = String(Math.floor(sec / 60)).padStart(2, '0');
    const secs = String(sec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function getState() {
    const elapsed = durationSeconds - remaining;
    const progress = Math.max(8, (elapsed / durationSeconds) * 100);
    return {
      playing,
      remaining,
      formatted: `REC ${formatTime(remaining)}`,
      progress
    };
  }

  function toggle() {
    playing = !playing;
    if (playing) {
      ensureAudio();
      startLoops();
    } else {
      stopLoops();
    }
    notify();
    return playing;
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(getState());
    return () => listeners.delete(fn);
  }

  return {
    toggle,
    isPlaying: () => playing,
    getState,
    subscribe
  };
};
