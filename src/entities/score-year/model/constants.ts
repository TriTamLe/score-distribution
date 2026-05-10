export const SCORE_BINS = Array.from({ length: 31 }, (_, index) => 30 - index);

export const getBinLabel = (bin: number) => {
  if (bin === 30) return "30";

  return `${bin}-${bin + 0.95}`;
};
