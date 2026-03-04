let audioCtx = null;
let oscillator = null;

function startBeep() {
  // Chromeはユーザー操作後でないと AudioContext が動かないので要注意！
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  
  // すでに鳴ってる場合
  if (oscillator) return;
  
  oscillator = audioCtx.createOscillator();
  oscillator.frequency.value = 440; // A4
  oscillator.connect(audioCtx.destination);
  oscillator.start();
}

function stopBeep() {
  if (oscillator) {
    oscillator.stop();
    oscillator.disconnect();
    oscillator = null;
  }
}

export function updateSoundTimer(cpu) {
  if (cpu.st > 0) {
    cpu.st--;
    startBeep();
    if (cpu.st === 0) {
      stopBeep();
    }
  } else {
    stopBeep();
  }
}
  