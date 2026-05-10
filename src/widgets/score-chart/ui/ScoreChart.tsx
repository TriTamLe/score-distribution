import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getChartData, parseScore } from "../../../entities/score-year/model/analytics";
import type {
  Cutoff,
  ScoreBin,
  ScoreStats,
} from "../../../entities/score-year/model/types";

type ScoreChartProps = {
  bins: ScoreBin[];
  cutoffs: Cutoff[];
  label: string;
  lookupScore: string;
  stats: ScoreStats;
  visibleMajorCodes: Set<string>;
};

export function ScoreChart({
  bins,
  cutoffs,
  label,
  lookupScore,
  stats,
  visibleMajorCodes,
}: ScoreChartProps) {
  const chartData = getChartData(bins);
  const parsedLookupScore = parseScore(lookupScore);

  return (
    <section className="panel chart-panel important-panel important-panel--chart">
      <div className="chart-panel__header">
        <div>
          <h2>
            Phổ điểm và Tuyển sinh {label}
          </h2>
        </div>
        <div className="legend">
          <span>
            <i className="legend__mark legend__mark--mean" /> Trung bình
          </span>
          <span>
            <i className="legend__mark legend__mark--cutoff" /> Điểm chuẩn
          </span>
          <span>
            <i className="legend__mark legend__mark--sd" /> ±σ
          </span>
          <span>
            <i className="legend__mark legend__mark--you" /> Bạn
          </span>
        </div>
      </div>

      <div className="chart-frame">
        {stats.total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 42, right: 28, left: 8, bottom: 18 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
              <XAxis
                dataKey="bin"
                type="number"
                domain={[0, 30]}
                ticks={[0, 5, 10, 15, 20, 25, 30]}
                stroke="#777777"
                fontSize={12}
                fontWeight={700}
              />
              <YAxis
                stroke="#777777"
                fontSize={12}
                fontWeight={700}
                tickFormatter={(value) =>
                  Number(value) >= 1000 ? `${(Number(value) / 1000).toFixed(0)}k` : `${value}`
                }
              />
              <Tooltip
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <div className="chart-tooltip">
                      <p>{payload[0].payload.label}</p>
                      <strong>
                        {Number(payload[0].value).toLocaleString("vi-VN")} thí sinh
                      </strong>
                    </div>
                  ) : null
                }
              />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={16}>
                {chartData.map((entry) => (
                  <Cell key={entry.bin} fillOpacity={0.72} />
                ))}
              </Bar>

              {[1, 2, 3, -1, -2, -3].map((value) => {
                const sdValue = stats.mean + value * stats.sd;
                if (sdValue < 0 || sdValue > 30) return null;

                return (
                  <ReferenceLine
                    key={value}
                    x={sdValue}
                    stroke="#111111"
                    strokeOpacity={0.36}
                    strokeWidth={1}
                  >
                    <Label
                      value={`${value > 0 ? "+" : ""}${value}σ`}
                      position="top"
                      fontSize={10}
                      fill="#111111"
                      fontWeight={700}
                    />
                  </ReferenceLine>
                );
              })}

              {cutoffs
                .filter((cutoff) => visibleMajorCodes.has(cutoff.code))
                .map((cutoff) => (
                  <ReferenceLine
                    key={cutoff._id}
                    x={cutoff.score}
                    stroke="#16a34a"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                  >
                    <Label
                      value={cutoff.code}
                      position="top"
                      fill="#15803d"
                      fontSize={8}
                      fontWeight={800}
                      offset={10}
                      angle={-45}
                    />
                  </ReferenceLine>
                ))}

              <ReferenceLine x={stats.mean} stroke="#dc2626" strokeDasharray="5 5" strokeWidth={2}>
                <Label
                  value={`TB: ${stats.mean.toFixed(2)}`}
                  position="insideTop"
                  fill="#dc2626"
                  fontSize={11}
                  fontWeight={800}
                  dy={-30}
                />
              </ReferenceLine>

              {parsedLookupScore !== null ? (
                <ReferenceLine x={parsedLookupScore} stroke="#f59e0b" strokeWidth={3}>
                  <Label
                    value={`BẠN: ${parsedLookupScore}`}
                    position="top"
                    fill="#f59e0b"
                    fontSize={12}
                    fontWeight={800}
                    dy={-20}
                  />
                </ReferenceLine>
              ) : null}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-chart">Chưa có dữ liệu</div>
        )}
      </div>
    </section>
  );
}
