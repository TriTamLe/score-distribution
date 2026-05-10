import { FileText } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../../shared/api/convex";
import { getBinLabel, SCORE_BINS } from "../../../entities/score-year/model/constants";
import { toCountMap } from "../../../entities/score-year/model/analytics";
import type { ScoreBin, ScoreStats } from "../../../entities/score-year/model/types";

type ScoreTableProps = {
  bins: ScoreBin[];
  label: string;
  stats: ScoreStats;
  yearId: string;
};

export function ScoreTable({ bins, label, stats, yearId }: ScoreTableProps) {
  const updateBin = useMutation(api.scoreYears.updateBin);
  const countByBin = toCountMap(bins);

  const handleChange = (bin: number, value: string) => {
    const count = Number.parseInt(value.replace(/[^0-9]/g, ""), 10) || 0;
    void updateBin({ yearId, bin, count });
  };

  return (
    <section className="table-panel">
      <div className="table-panel__header">
        <h2>
          <FileText size={16} />
          Chi tiết phổ điểm {label}
        </h2>
      </div>
      <div className="table-panel__scroll">
        <table>
          <thead>
            <tr>
              <th>Khoảng điểm</th>
              <th>Số thí sinh</th>
              <th>Tỷ lệ</th>
            </tr>
          </thead>
          <tbody>
            {SCORE_BINS.map((bin) => {
              const count = countByBin[bin] || 0;
              const rate = stats.total > 0 ? (count / stats.total) * 100 : 0;

              return (
                <tr key={bin}>
                  <td>{getBinLabel(bin)}</td>
                  <td>
                    <input
                      value={count.toLocaleString("vi-VN")}
                      onChange={(event) => handleChange(bin, event.target.value)}
                    />
                  </td>
                  <td>
                    <div className="rate-cell">
                      <strong>{rate.toFixed(2)}%</strong>
                      <span>
                        <i style={{ width: `${rate}%` }} />
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
