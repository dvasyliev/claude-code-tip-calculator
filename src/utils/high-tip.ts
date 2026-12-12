const HIGH_TIP_LIMIT = 30;

export function isHighTip(tip: string): boolean {
  const value = Number(tip);
  return Number.isFinite(value) && value > HIGH_TIP_LIMIT;
}
