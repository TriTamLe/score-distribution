import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../shared/api/convex";
import { ConfirmPopover } from "../../../shared/ui/ConfirmPopover";
import type { ScoreYear } from "../../../entities/score-year/model/types";

type YearSelectorProps = {
  years: ScoreYear[];
  activeYearId: string | null;
  onSelect: (yearId: string) => void;
};

export function YearSelector({
  years,
  activeYearId,
  onSelect,
}: YearSelectorProps) {
  const [confirmingDeleteYear, setConfirmingDeleteYear] = useState(false);
  const createYear = useMutation(api.scoreYears.create);
  const removeYear = useMutation(api.scoreYears.remove);

  return (
    <nav className="year-nav" aria-label="Chọn năm dữ liệu">
      <div className="year-nav__label">
        <span>Năm</span>
      </div>

      <div className="year-nav__list">
        {years.map((year) => (
          <button
            key={year._id}
            type="button"
            className={`year-pill ${activeYearId === year._id ? "is-active" : ""}`}
            onClick={() => onSelect(year._id)}
          >
            {year.label}
          </button>
        ))}
      </div>

      <div className="year-nav__actions">
        {activeYearId && years.length > 1 ? (
          confirmingDeleteYear ? (
            <ConfirmPopover
              message="Xóa năm đang chọn?"
              onCancel={() => setConfirmingDeleteYear(false)}
              onConfirm={() => {
                void removeYear({ yearId: activeYearId });
                setConfirmingDeleteYear(false);
              }}
            >
              <button
                type="button"
                className="button button--danger"
                aria-label="Xóa năm đang chọn"
                title="Xóa năm đang chọn"
              >
                <Trash2 size={16} />
                Xóa năm
              </button>
            </ConfirmPopover>
          ) : (
            <button
              type="button"
              className="button button--danger"
              onClick={() => setConfirmingDeleteYear(true)}
              aria-label="Xóa năm đang chọn"
              title="Xóa năm đang chọn"
            >
              <Trash2 size={16} />
              Xóa năm
            </button>
          )
        ) : null}
        <button
          type="button"
          className="button button--primary"
          onClick={() => void createYear({})}
          aria-label="Thêm năm mới"
          title="Thêm năm mới"
        >
          Thêm năm
        </button>
      </div>
    </nav>
  );
}
