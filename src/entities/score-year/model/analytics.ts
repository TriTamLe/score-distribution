import { getBinLabel, SCORE_BINS } from "./constants";
import type { ChartPoint, Cutoff, ScoreBin, ScoreStats } from "./types";

export const toCountMap = (bins: ScoreBin[]) =>
  Object.fromEntries(bins.map((bin) => [bin.bin, bin.count])) as Record<
    number,
    number
  >;

export const getStats = (bins: ScoreBin[]): ScoreStats => {
  const countByBin = toCountMap(bins);
  let total = 0;
  let sum = 0;

  for (const bin of SCORE_BINS) {
    const count = countByBin[bin] || 0;
    const midpoint = bin === 30 ? 30 : bin + 0.5;
    total += count;
    sum += midpoint * count;
  }

  if (total === 0) return { mean: 0, sd: 0, total: 0 };

  const mean = sum / total;
  let variance = 0;

  for (const bin of SCORE_BINS) {
    const count = countByBin[bin] || 0;
    const midpoint = bin === 30 ? 30 : bin + 0.5;
    variance += count * Math.pow(midpoint - mean, 2);
  }

  return { mean, sd: Math.sqrt(variance / total), total };
};

export const getChartData = (bins: ScoreBin[]): ChartPoint[] => {
  const countByBin = toCountMap(bins);

  return [...SCORE_BINS].reverse().map((bin) => ({
    bin,
    label: getBinLabel(bin),
    count: countByBin[bin] || 0,
  }));
};

export const parseScore = (value: string) => {
  const score = Number.parseFloat(value.replace(",", "."));

  return Number.isNaN(score) ? null : score;
};

export const parseScoreList = (value: string) =>
  value
    .replace(/,/g, ".")
    .split(/[\s\n\t;]+/)
    .map((item) => Number.parseFloat(item))
    .filter((score) => !Number.isNaN(score) && score >= 0 && score <= 30);

export const getEligibleCutoffs = (cutoffs: Cutoff[], score: number | null) => {
  if (score === null) return [];

  return cutoffs
    .filter((cutoff) => score >= cutoff.score)
    .sort((a, b) => b.score - a.score);
};

export const getStandardDeviationBand = (
  score: number | null,
  stats: ScoreStats,
) => {
  if (score === null || stats.total === 0 || stats.sd === 0) return null;

  const zScore = (score - stats.mean) / stats.sd;
  const lowerSigma = Math.max(-3, Math.min(3, Math.floor(zScore)));
  const upperSigma = lowerSigma >= 3 ? Number.POSITIVE_INFINITY : lowerSigma + 1;

  return {
    lowerScore:
      lowerSigma <= -3 ? Number.NEGATIVE_INFINITY : stats.mean + lowerSigma * stats.sd,
    upperScore:
      upperSigma === Number.POSITIVE_INFINITY
        ? Number.POSITIVE_INFINITY
        : stats.mean + upperSigma * stats.sd,
    lowerSigma,
    upperSigma,
  };
};

export const getCutoffsInStandardDeviationBand = (
  cutoffs: Cutoff[],
  score: number | null,
  stats: ScoreStats,
) => {
  const band = getStandardDeviationBand(score, stats);
  if (!band) return [];

  return cutoffs
    .filter((cutoff) => cutoff.score >= band.lowerScore && cutoff.score < band.upperScore)
    .sort((a, b) => b.score - a.score);
};

export const getPercentile = (
  bins: ScoreBin[],
  stats: ScoreStats,
  score: number | null,
) => {
  if (stats.total === 0 || score === null) return "0.00";

  const countByBin = toCountMap(bins);
  let countAbove = 0;

  for (const bin of SCORE_BINS) {
    if (bin > score) {
      countAbove += countByBin[bin] || 0;
    } else if (bin === Math.floor(score)) {
      countAbove += (countByBin[bin] || 0) * (bin + 1 - score);
    }
  }

  return ((countAbove / stats.total) * 100).toFixed(2);
};
