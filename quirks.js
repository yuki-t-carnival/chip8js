export const QUIRKS = {
  CHIP8: {
    name:     "chip8",
    vfReset:  true,
    memory:   true,
    dispWait: true,
    clipping: true,
    shifting: false,
    jumping:  false,
  },
  SCHIP_MODERN: {
    name:     "schip_modern",
    vfReset:  false,
    memory:   false,
    dispWait: false,
    clipping: true,
    shifting: true,
    jumping:  true,
  },
  XOCHIP: {
    name:     "xochip",
    vfReset:  false,
    memory:   true,
    dispWait: false,
    clipping: false,
    shifting: false,
    jumping:  false,
  },
  SCHIP_LEGACY: {
    name:     "schip_legacy",
    vfReset:  false,
    memory:   false,
    dispWait: true,
    clipping: true,
    shifting: true,
    jumping:  true,
  }
};

export let quirks = {};

export function setPlatform(mode) {
  quirks = { ...QUIRKS[mode] };
}