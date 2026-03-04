
import { handlers } from './opcodes.js';

export let cpu = {
  v: new Uint8Array(16),
  i: 0,
  pc: 0x200,
  sp: 0,
  stack: new Uint16Array(16),
  dt: 0,
  st: 0,
  flags: new Uint8Array(16),
};

export function initCPU() {
  cpu.v = new Uint8Array(16);
  cpu.i = 0;
  cpu.pc = 0x200;
  cpu.sp =  0;
  cpu.stack = new Uint16Array(16);
  cpu.dt = 0;
  cpu.st = 0;
  cpu.flags = new Uint8Array(16);
}

export function step(mem, ctx, keys) {
  const o = (mem[cpu.pc] << 8) | mem[cpu.pc + 1];
  const d = { 
    op:  o,
    nnn: o & 0x0FFF,
    kk:  o & 0x00FF,
    n:   o & 0x000F,
    x:   (o >> 8) & 0x0F,
    y:   (o >> 4) & 0x0F,
    nextOp:     (mem[cpu.pc+2] << 8) | mem[cpu.pc+3],
    nextNextOp: (mem[cpu.pc+4] << 8) | mem[cpu.pc+5]
  };
  const group = (o & 0xF000) >> 12;
  handlers[group](cpu, mem, ctx, keys, d);
}  