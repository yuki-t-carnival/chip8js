import { drw, cls, scroll, plane, setHires } from './display.js';
import { quirks } from './quirks.js';
import { stop } from './main.js';

export const handlers = {
  0x0: handle0xxx,
  0x1: handle1xxx,
  0x2: handle2xxx,
  0x3: handle3xxx,
  0x4: handle4xxx,
  0x5: handle5xxx,
  0x6: handle6xxx,
  0x7: handle7xxx,
  0x8: handle8xxx,
  0x9: handle9xxx,
  0xA: handleAxxx,
  0xB: handleBxxx,
  0xC: handleCxxx,
  0xD: handleDxxx,
  0xE: handleExxx,
  0xF: handleFxxx,
};

let pressedIndex = -1;

export function handle0xxx(cpu, mem, ctx, keys, d) {
  switch (d.op & 0x0FF0) {
    case 0x00C0: {
      // 00Cn - scroll-down N
      scroll("down", d.n);
      cpu.pc += 2;
      break;
    }
    case 0x00D0: {
      // 00Dn - scroll-up N
      scroll("up", d.n);
      cpu.pc += 2;
      break;
    }
    default: {
      switch (d.nnn) {
        case 0x0E0: {
          // 00E0 - clear
          cls();
          cpu.pc += 2;
          break;
        }
        case 0x0EE: {
          // 00EE - return
          cpu.pc = cpu.stack[cpu.sp];
          cpu.sp--;
          cpu.pc += 2;
          break;
        }
        case 0x0FB: {
          // 00FB - scroll-right
          scroll("right", 4);
          cpu.pc += 2;
          break;
        }
        case 0x0FC: {
          // 00FC - scroll-left
          scroll("left", 4);
          cpu.pc += 2;
          break;
        }
        case 0x0FD: {
          // 00FD - exit
          stop();
          break;
        }
        case 0x0FE: {
          // 00FE - lores
          setHires(false);
          cls();
          cpu.pc += 2;
          break;
        }
        case 0x0FF: {
          // 00FF - hires
          setHires(true);
          cls();
          cpu.pc += 2;
          break;
        }
        default: { // 0nnn - :pointer NNN
          break;
        }
      }
      break;
    }
  }
}
        
export function handle1xxx(cpu, mem, ctx, keys, d) {
  // 1nnn - jump NNN
  cpu.pc = d.nnn;
}
  
export function handle2xxx(cpu, mem, ctx, keys, d) {
  // 2nnn - :call NNN
  cpu.sp++;
  cpu.stack[cpu.sp] = cpu.pc;
  cpu.pc = d.nnn;
}
export function handle3xxx(cpu, mem, ctx, keys, d) {
  // 3xkk - if vX != NN then
  if (cpu.v[d.x] == d.kk) {
    if (d.nextOp == 0xF000) { cpu.pc += 6; }
    else { cpu.pc += 4; }
  } else { cpu.pc += 2; }
}
export function handle4xxx(cpu, mem, ctx, keys, d) {
  // 4xkk - if vX == NN then
  if (cpu.v[d.x] != d.kk) {
    if (d.nextOp == 0xF000) { cpu.pc += 6; }
    else { cpu.pc += 4; }
  } else { cpu.pc += 2; }
}
export function handle5xxx(cpu, mem, ctx, keys, d) {
  switch (d.n) {
    case 0: {
      // 5xy0 - if vX != vY then
      if (cpu.v[d.y] == cpu.v[d.x]) {
        if (d.nextOp == 0xF000) { cpu.pc += 6; }
        else { cpu.pc += 4; }
      } else { cpu.pc += 2; }
      break;
    }
    case 2: {
      // 5xy2 - save vX - vY
      const dis = Math.abs(d.y-d.x);
      if (d.x <= d.y) {
        for (let i = 0; i <= dis; i++) mem[cpu.i+i] = cpu.v[d.x+i];
      } else {
        for (let i = 0; i <= dis; i++) mem[cpu.i+i] = cpu.v[d.x-i];
      }
      cpu.pc += 2;
      break;
    }
    case 3: {
      // 5xy3 - load vX - vY
      const dis = Math.abs(d.y-d.x);
      if (d.x <= d.y) {
        for (let i = 0; i <= dis; i++) cpu.v[d.x+i] = mem[cpu.i+i];
      } else {
        for (let i = 0; i <= dis; i++) cpu.v[d.x-i] = mem[cpu.i+i];
      }
      cpu.pc += 2;
      break;
    }
  }
}
export function handle6xxx(cpu, mem, ctx, keys, d) {
  // 6xnn - vX := NN
  cpu.v[d.x] = d.kk;
  cpu.pc += 2;
}
export function handle7xxx(cpu, mem, ctx, keys, d) {
  // 7xnn - vX += NN
  cpu.v[d.x] += d.kk;
  cpu.pc += 2;
} 
export function handle8xxx(cpu, mem, ctx, keys, d) {
  switch (d.n) {
    case 0: {
      // 8xy0 - vX := vY
      cpu.v[d.x] = cpu.v[d.y];
      cpu.pc += 2;
      break;
    }
    case 1: {
      // 8xy1 - vX |= vY
      cpu.v[d.x] |= cpu.v[d.y];
      if (quirks.vfReset) cpu.v[0xF] = 0;
      cpu.pc += 2;
      break;
    }
    case 2: {
      // 8xy2 - vX &= vY
      cpu.v[d.x] &= cpu.v[d.y];
      if (quirks.vfReset) cpu.v[0xF] = 0;
      cpu.pc += 2;
      break;
    }
    case 3: {
      // 8xy3 - vX ^= vY
      cpu.v[d.x] ^= cpu.v[d.y];
      if (quirks.vfReset) cpu.v[0xF] = 0;
      cpu.pc += 2;
      break;
    }
    case 4:
      // X==Fで被った場合、演算よりフラグの代入を優先。（vFの代入を最後にするのが大事）
      // 8xy4 - vX += vY
      const sum = cpu.v[d.x] + cpu.v[d.y];
      cpu.v[d.x] = sum & 0xFF; // 切り捨て
      cpu.v[0xF] = sum > 0xFF ? 1 : 0; // キャリー
      cpu.pc += 2;
      break;
    case 5: {
      // X==Fで被った場合、演算よりフラグの代入を優先。（vFの代入を最後にするのが大事）
      // 8xy5 - vX -= vY
      const diff = cpu.v[d.x] - cpu.v[d.y];
      cpu.v[d.x] = diff & 0xFF;
      cpu.v[0xF] = diff >= 0 ? 1 : 0;
      cpu.pc += 2;
      break;
    }
    case 6: {
      // X==Fで被った場合、演算よりフラグの代入を優先。（vFの代入を最後にするのが大事）
      // 8xy6 - vX >>= vY
      if (!quirks.shifting) { cpu.v[d.x] = cpu.v[d.y]; }
      const shiftOutBit = cpu.v[d.x] & 0b00000001;
      cpu.v[d.x] >>= 1;
      cpu.v[0xF] = shiftOutBit;
      cpu.pc += 2;
      break;
    }  
    case 7: {
      // X==Fで被った場合、演算よりフラグの代入を優先。（vFの代入を最後にするのが大事）
      // 8xy7 - vX =- vY
      const diff = cpu.v[d.y] - cpu.v[d.x];
      cpu.v[d.x] = diff & 0xFF;
      cpu.v[0xF] = diff >= 0 ? 1 : 0;
      cpu.pc += 2;
      break;
    }
    case 0xE: {
      // X==Fで被った場合、演算よりフラグの代入を優先。（vFの代入を最後にするのが大事）
      // 8xyE - vX <<= vY
      if (!quirks.shifting) { cpu.v[d.x] = cpu.v[d.y]; }
      const shiftOutBit = (cpu.v[d.x] & 0b10000000) >> 7;
      cpu.v[d.x] <<= 1;
      cpu.v[0xF] = shiftOutBit;
      cpu.pc += 2;
      break;
    }
    default:
      break;
  }
}

export function handle9xxx(cpu, mem, ctx, keys, d) {
  switch (d.n) {
    case 0: { // 9xy0 - if vX == vY then
      if (cpu.v[d.x] != cpu.v[d.y]) {
        if (d.nextOp == 0xF000) { cpu.pc += 6; }
        else { cpu.pc += 4; }
      } else { cpu.pc += 2; }
      break;
    }
  } 
}

export function handleAxxx(cpu, mem, ctx, keys, d) {
  // Annn - i := NNN
  cpu.i = d.nnn;
  cpu.pc += 2;
}

export function handleBxxx(cpu, mem, ctx, keys, d) {
  // Bnnn - jump0 NNN
  // (Bxnn) - jump0 NNN + vX
  const offset = quirks.jumping ? cpu.v[d.x] : cpu.v[0];
  cpu.pc = (d.nnn + offset) & 0xFFFF;
}

export function handleCxxx(cpu, mem, ctx, keys, d) {
  // Cxkk - vX := random NN
  cpu.v[d.x] = Math.floor(Math.random()*256) & d.kk;
  cpu.pc += 2;
}

export function handleDxxx(cpu, mem, ctx, keys, d) {
  // Dxyn(0) - sprite vX vY N(0)
  cpu.v[0xF] = drw(mem, cpu.i, cpu.v[d.x], cpu.v[d.y], d.n, quirks);
  cpu.pc += 2;
}

export function handleExxx(cpu, mem, ctx, keys, d) {
  switch (d.kk) {
    case 0x9E: { // Ex9E - if vX -key then
      if (keys[cpu.v[d.x] & 0x0F]) {
        if (d.nextOp == 0xF000) {cpu.pc += 6; }
        else { cpu.pc += 4; }
      } else { cpu.pc += 2; }
      break;
    }
    case 0xA1: { // ExA1 - if vX key then
      if (!keys[cpu.v[d.x] & 0x0F]) {
        if (d.nextOp == 0xF000) { cpu.pc += 6; }
        else { cpu.pc += 4; }
      } else { cpu.pc += 2; }
      break;
    }
  }
}

export function handleFxxx(cpu, mem, ctx, keys, d) {
  switch (/*cpu.nnn*/d.nnn) {
    case 0x000: {
      // F000 - i := long NNNN
      //cpu.i = d.nextOp;
      //cpu.i = d.nextNextOp; <-コイツのせいだった！！！！！！！！！
      cpu.i = d.nextOp;
      cpu.pc += 4;
      break;
    }
    case 0x002: {
      // F002 - audio
      cpu.pc += 2;
      break;
    }
    default: {
      switch (d.kk) {
        case 0x01: {
          // Fx01 - plane X
          plane(d.x);
          cpu.pc += 2;
          break;
        }
        case 0x07: {
          // Fx07 - vX := delay
          cpu.v[d.x] = cpu.dt;
          cpu.pc += 2;
          break;
        }
        case 0x0A: { // Fx0A - vX := key   
          // !keydown       
          if (pressedIndex == -1) {
            pressedIndex = keys.findIndex(k => k == 1);
          } else {
            // keydown
            if (keys[pressedIndex] == 0) {
              // keydown && keyup
              cpu.v[d.x] =  pressedIndex;
              pressedIndex = -1;
              cpu.pc += 2;
            }
            // keydown && !keyup
          }
          break;
        }
        case 0x15: {
          // Fx15 - delay := vX
          cpu.dt = cpu.v[d.x];
          cpu.pc += 2;
          break;
        }
        case 0x18: {
          // Fx18 - buzzer := vX
          cpu.st = cpu.v[d.x];
          cpu.pc += 2;
          break;
        }
        case 0x1E: {
          // Fx1E - i += vX
          cpu.i += cpu.v[d.x];
          cpu.pc += 2;
          break;
        }
        case 0x29: {
          // Fx29 - i := hex vX
          cpu.i = (cpu.v[d.x] & 0xF) * 5;
          cpu.pc += 2;
          break;
        }
        case 0x30: {
          // Fx30 - i := bighex vX
          cpu.i = 0x100 + ((cpu.v[d.x] & 0xF) * 10);
          cpu.pc += 2;
          break;
        }
        case 0x33: {
          // Fx33 - bcd vX
          mem[cpu.i]   = Math.floor(cpu.v[d.x] / 100);
          mem[cpu.i+1] = Math.floor((cpu.v[d.x] % 100) / 10);
          mem[cpu.i+2] = cpu.v[d.x] % 10; 
          cpu.pc += 2;
          break;
        }
        case 0x3A: {
          // Fx3A - pitch := vX
          cpu.pc += 2;
          break;
        }
        case 0x55: {
          // Fx55 - save vX
          for (let i = 0; i <= d.x; i++) { mem[cpu.i+i] = cpu.v[i]; }
          if (quirks.memory) { cpu.i = (cpu.i+d.x+1) & 0xFFFF; }
          cpu.pc += 2;
          break;
        }
        case 0x65: {
          // Fx65 - load vX
          for (let i = 0; i <= d.x; i++) { cpu.v[i] = mem[cpu.i+i]; }
          if (quirks.memory) { cpu.i = (cpu.i+d.x+1) & 0xFFFF; }
          cpu.pc += 2;
          break;
        }
        case 0x75: {
          // Fx75 - saveflags vX
          //cpu.flags.set(cpu.v.subarray(0, cpu.v[d.x]));
          cpu.flags.set(cpu.v.subarray(0, d.x));
          cpu.pc += 2;
          break;
        }
        case 0x85: {
          // Fx85 - loadflags vX
          //cpu.v.set(cpu.flags.subarray(0, cpu.v[d.x]));
          cpu.v.set(cpu.flags.subarray(0, d.x));
          cpu.pc += 2;
          break;
        }
      }
      break;
    }
  }
}