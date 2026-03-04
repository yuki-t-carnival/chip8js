import { cpu, step, initCPU } from './cpu.js';
import { initDisplay, drawScreen } from './display.js';
import { initKeyboard, keys } from './keyboard.js';
import { initMemory, mem } from './memory.js';
import { setPlatform, quirks } from './quirks.js';
import { updateSoundTimer } from './sound.js';
import { updateDelayTimer } from './delay.js';

let canvas = document.getElementById("chip8Canvas");
let debugCanvas = document.getElementById("debugCanvas");
let ctx = canvas.getContext("2d");
let debugCtx = debugCanvas.getContext("2d");

let rom = null;
let running = false;
let platform = "XOCHIP";
let animationId = null;
const clock = 50000;
let steps = clock / 60;
let stepping = false;


document.getElementById("platformSelect").addEventListener("change", e => {
  platform = e.target.value;
  canvas.focus();
  if (fileReader.readyState === FileReader.DONE) { init(); }
});


let fileInput = document.getElementById("file");
let runButton = document.getElementById("run");
let stopButton = document.getElementById("stop");
let stepButton = document.getElementById("step");

runButton.addEventListener("click", run);


stopButton.addEventListener("click", stop);

stepButton.addEventListener("click", stepMode);
   
let fileReader = new FileReader();

fileInput.onchange = () => {
  const file = fileInput.files[0];
  if (!file) return;
  fileReader.readAsArrayBuffer(file); // AsTextとかもある
};

fileReader.onload = () => {
  const buffer = fileReader.result // ArrayBuffer
  rom = new Uint8Array(buffer); // バイト配列に変換
  canvas.focus();
  init();
}

let count = 0;
function init() {
  // 前のループを止める
  if (animationId) cancelAnimationFrame(animationId);
  // システム初期化
  initMemory();
  if (rom) mem.set(rom, 0x200);
  initCPU();
  initDisplay();
  initKeyboard();
  setPlatform(platform);
  count = 0;
  stop();
}

export function stop() {
  running = false;
  stepping = false;
  runButton.disabled = false;
  stopButton.disabled = true;
  stepButton.disabled = false;
  if (animationId) cancelAnimationFrame(animationId);
}
function run() {
  running = true;
  stepping = false;
  runButton.disabled = true;
  stopButton.disabled = false;
  stepButton.disabled = true;;
  steps = clock / 60;
  animationId = requestAnimationFrame(mainLoop);
}

function stepMode() {
  running = true;
  stepping = true;
  runButton.disabled = true;
  stopButton.disabled = false;
  stepButton.disabled = true;;
  steps = 1;
  animationId = requestAnimationFrame(mainLoop);
}
  
function mainLoop() { 
  if (!running) return;
  
  //if (quirks.dispWait) updateScreenBuffer(cpu);
  for (let i = 0; i < steps; i++) {
    //beforeScreenBuffer.fill(screenBuffer);
    //drawDebugScreen(debugCtx);
    count++;
    step(mem, ctx, keys);
  }
  drawScreen(ctx);
  updateDelayTimer(cpu);
  updateSoundTimer(cpu);
  if (stepping) stop();
  animationId = requestAnimationFrame(mainLoop);
}

function drawDebugScreen(debugCtx) {
  debugCtx.clearRect(0, 0, debugCanvas.width, debugCanvas.height);
  const f = 16; // font size
  debugCtx.font = `${f}px monospace`;
  debugCtx.fillStyle = "#00131A";
  debugCtx.fillText(`PC:${cpu.pc.toString(16).padStart(4, "0").toUpperCase()}`, 0, f); 
  debugCtx.fillText(`op:${((mem[cpu.pc]<<8)|(mem[cpu.pc+1])).toString(16).padStart(4, "0").toUpperCase()}`, 0, f*2);  
  debugCtx.fillText(`count:${count.toString().padStart(4, "0").toUpperCase()}`, 0, f*3);
  debugCtx.fillText(`DT:${cpu.dt.toString(16).padStart(2, "0").toUpperCase()}`, 0, f*4); 
  debugCtx.fillText(`I :${cpu.i.toString(16).padStart(4, "0").toUpperCase()}`, 0, f*5); 
  debugCtx.fillText("v", 100, f);
  for (let i = 0; i < 8; i++) {
    debugCtx.fillText(` ${i.toString(16).toUpperCase()}:${cpu.v[i].toString(16).padStart(2, "0").toUpperCase()}`,
      120, f+(f*i));
    debugCtx.fillText(` ${(i+8).toString(16).toUpperCase()}:${cpu.v[i+8].toString(16).padStart(2, "0").toUpperCase()}`,
      190, f+(f*i));
  }
  /*
  cpu.i = 0;
  cpu.pc = 0x200;
  cpu.sp =  0;
  cpu.stack = new Uint16Array(16);
  cpu.dt = 0;
  cpu.st = 0;
  cpu.flags = new Uint8Array(16);*/
}
