let hires = false; // CHIP-8 screen resolution
let planeMode = 1;
const bitColor = [
  "#EEEEEE", // background
  "#777722", // foreground 1
  "#227777", // foreground 2
  "#222222", // blended
];
const scr = new Uint8Array(2 * 64 * 128);

export function initDisplay() {
  scr.fill(0);
  hires = false;
  planeMode = 1;
}

// called from 00E0 - CLS
export function cls() {
  const w = hires ? 128 : 64;
  const h = hires ? 64 : 32;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let bp = 0; bp < 2; bp++) {
        if ((planeMode & (2**bp)) === 0) continue;
        const index = (bp*(64*128)) + (y*128) + x; 
        scr[index] = 0;
      }
    }
  }
}

export function setHires(b) {
  hires = b;
}

// Fx01 - plane X
export function plane(x) {
  planeMode = x & 0b11;
}

export function scroll(direction, n) {

  const w = hires ? 128 : 64;
  const h = hires ? 64 : 32;
  
  // バッファがplaneごとに確保されるので外側でまとめていい
  for (let bp = 0; bp < 2; bp++) {
  
    if ((planeMode & (2**bp)) === 0) continue;
    const base = bp * (128*64);
    
    switch (direction) {
      case "down": {
        for (let y = h-1; y >= n; y--) {
          const src = base + ((y-n)*128);
          const dst = base + (y*128);
          
          const copy = new Uint8Array(scr.subarray(src, src+w));
          scr.set(copy,dst);
        }
        for (let y = 0; y < n; y++) {
          const start = base + (y*128);
          scr.fill(0, start, start+w);
        }
        break;
      }
      case "up": {
        for (let y = 0; y < h-n; y++) {
          const src = base + ((y+n)*128);
          const dst = base + (y*128);
          
          const copy = new Uint8Array(scr.subarray(src, src+w));
          scr.set(copy, dst);
        }
        for (let y = h-n; y < h; y++) {
          const start = base + (y*128);
          scr.fill(0, start, start+w);
        }
        break;
      }
      case "right": {
        for (let y = 0; y < h; y++) {
          const row = base + (y*128);
          const src = row;
          const dst = row + n;
          
          const tmp = new Uint8Array(w-n);
          tmp.set(scr.subarray(src, src+w-n));
          
          scr.fill(0, row, row+n);
          scr.set(tmp, dst);
        }
        break;
      }
      case "left": {
        for (let y = 0; y < h; y++) {
          const row = base + (y*128);
          const src = base + (y*128) + n;
          const dst = base + (y*128);
          
          const tmp = new Uint8Array(w-n);
          tmp.set(scr.subarray(src, src+w-n));
          
          scr.fill(0, row+w-n, row+w);
          scr.set(tmp, dst);
        }
        break;
      }  
    }
  }
}

// called from Dxyn or Dxy0
export function drw(mem, memOffset, x, y, n, quirks) {
  const spRowSize = (n === 0) ? 16 : 8;
  const spColSize = (n === 0) ? 16 : n;
  const rowSize = hires ? 128 : 64;
  const colSize = hires ? 64 : 32;
  let collision = 0;
  for (let layer = 0; layer < 2; layer++) { // 2枚のビットプレーン
    if ((planeMode & (2**layer)) === 0) continue; // planeの設定を00,10,11でマスク    
    for (let a = 0; a < spColSize; a++) {
      let row = 0;
      if (spRowSize === 16) { // 横幅16bitのとき(Dxy0)の1行読み出し
        const tgt = (planeMode === 3) ? // plane 3のときだけspriteデータ2倍(これで表示の不具合がいろいろ直った。ズレ、あとチラつきも？)
          memOffset+(layer*spColSize*2)+(a*2) : memOffset+(a*2);   
        const left = (tgt < mem.length) ? mem[tgt] : 0;
        const right = ((tgt+1) < mem.length) ? mem[tgt+1] : 0;
        row = (left << 8) | right;
      } else { // 横幅8bitのとき(Dxyn)の1行読み出し
        const tgt = (planeMode === 3) ?
          memOffset+(layer*spColSize)+a : memOffset+a;
        row = (tgt < mem.length) ? mem[tgt] : 0;
      }
      if (row === 0) continue;
      for (let b = 0; b < spRowSize; b++) {
        if ((row>>(spRowSize-1-b)) & 1) { // 全bitを右端までずらして読み取り
          let px = (x%rowSize) + b; // ピクセルの画面上の座標を求める
          let py = (y%colSize) + a;     
          if (quirks.clipping) {// 画面外の場合、切り捨てるか、折り返すか
            if ((px >= rowSize) || (py >= colSize)) { continue; }
          } else { px %= rowSize; py %= colSize; }
          
          const index = (layer*(64*128)) + (py*128) + px; // 描画ありの場合
          if (scr[index]) { collision = 1; }
          scr[index] ^= 1;
        }
      }
    }
  }
  return collision;
}

// 実際のjs実行画面に描画
export function drawScreen(ctx) {
  const w = hires ? 128 : 64;
  const h = hires ? 64 : 32;
  const dotSize = hires ? 3 : 6;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let colorIndex = 0;
      if (scr[(y*128) + x]) colorIndex += 1;
      if (scr[(64*128) + (y*128) + x]) colorIndex += 2;
      ctx.fillStyle = bitColor[colorIndex];
      ctx.fillRect(x*dotSize, y*dotSize, dotSize, dotSize);
    }
  }
}
      
 