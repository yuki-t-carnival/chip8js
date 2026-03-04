export function updateDelayTimer(cpu) {
  if (cpu.dt > 0) { cpu.dt--; }
}