import { Eye, EyeOff, Sigma } from "lucide-react";
import { parseScore } from "../../../entities/score-year/model/analytics";

type ScoreLookupProps = {
  eligibleCount: number;
  isEligibleVisible: boolean;
  lookupScore: string;
  sameDeviationBandCount: number;
  onLookupScoreChange: (value: string) => void;
  onShowEligibleOnChart: () => void;
  onToggleStandardDeviationBandOnChart: () => void;
};

export function ScoreLookup({
  eligibleCount,
  isEligibleVisible,
  lookupScore,
  sameDeviationBandCount,
  onLookupScoreChange,
  onShowEligibleOnChart,
  onToggleStandardDeviationBandOnChart,
}: ScoreLookupProps) {
  const parsedScore = parseScore(lookupScore);

  return (
    <section className="panel panel--stack important-panel important-panel--lookup">
      <div className="panel__heading">
        <h2>Tra cứu cá nhân</h2>
      </div>

      <label className="search-field">
        <input
          value={lookupScore}
          onChange={(event) => onLookupScoreChange(event.target.value)}
          placeholder="Nhập điểm thi..."
        />
      </label>

      {parsedScore !== null ? (
        <div className="lookup-result">
          <div className="lookup-actions">
            <button
              type="button"
              className="button button--secondary button--wide"
              disabled={eligibleCount === 0}
              onClick={onShowEligibleOnChart}
            >
              {isEligibleVisible ? <EyeOff size={16} /> : <Eye size={16} />}
              {isEligibleVisible ? "Ẩn" : "Hiện"} ngành có thể đỗ ({eligibleCount})
            </button>
            <button
              type="button"
              className="button button--violet button--wide"
              disabled={sameDeviationBandCount === 0}
              onClick={onToggleStandardDeviationBandOnChart}
            >
              <Sigma size={16} />
              Bật/tắt ngành cùng vùng σ ({sameDeviationBandCount})
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
