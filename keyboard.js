export const keys = new Array(16).fill(0);


export function initKeyboard() {
  document.addEventListener("keydown", (e) => {
    const keyMap = {
      '1': 0x1, '2': 0x2, '3': 0x3, '4': 0xC,
      'q': 0x4, 'w': 0x5, 'e': 0x6, 'r': 0xD,
      'a': 0x7, 's': 0x8, 'd': 0x9, 'f': 0xE,
      'z': 0xA, 'x': 0x0, 'c': 0xB, 'v': 0xF,
      'ArrowUp':    0x5,
      'ArrowDown':  0x8,
      'ArrowLeft':  0x7,
      'ArrowRight': 0x9,
      ' ': 0x6,
    };
    if (keyMap[e.key] != undefined) keys[keyMap[e.key]] = 1;
  });
  
  document.addEventListener("keyup", (e) => {
    const keyMap = {
      '1': 0x1, '2': 0x2, '3': 0x3, '4': 0xC,
      'q': 0x4, 'w': 0x5, 'e': 0x6, 'r': 0xD,
      'a': 0x7, 's': 0x8, 'd': 0x9, 'f': 0xE,
      'z': 0xA, 'x': 0x0, 'c': 0xB, 'v': 0xF,
      'ArrowUp':    0x5,
      'ArrowDown':  0x8,
      'ArrowLeft':  0x7,
      'ArrowRight': 0x9,
      ' ': 0x6,
    };
    if (keyMap[e.key] != undefined) keys[keyMap[e.key]] = 0;
  });
}
