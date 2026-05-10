export type ScoreBin = {
  _id: string;
  bin: number;
  count: number;
};

export type Cutoff = {
  _id: string;
  majorId?: string;
  code: string;
  name: string;
  score: number;
};

export type Major = {
  _id: string;
  code: string;
  name: string;
};

export type ScoreYear = {
  _id: string;
  year: string;
  label: string;
  order: number;
  majors: Major[];
  bins: ScoreBin[];
  cutoffs: Cutoff[];
};

export type ScoreStats = {
  mean: number;
  sd: number;
  total: number;
};

export type ChartPoint = {
  bin: number;
  label: string;
  count: number;
};
