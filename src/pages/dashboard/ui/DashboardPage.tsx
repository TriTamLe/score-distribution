import { Eye, EyeOff } from "lucide-react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useMemo, useState } from "react";
import { Modal, Tabs } from "antd";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../shared/api/convex";
import { EmptyState } from "../../../shared/ui/EmptyState";
import {
  getEligibleCutoffs,
  getCutoffsInStandardDeviationBand,
  getStats,
  parseScore,
} from "../../../entities/score-year/model/analytics";
import type { ScoreYear } from "../../../entities/score-year/model/types";
import { ScoreLookup } from "../../../features/score-lookup/ui/ScoreLookup";
import {
  CutoffManager,
  CutoffManagerSkeleton,
} from "../../../features/cutoff-manager/ui/CutoffManager";
import { ScoreImportModal } from "../../../features/score-import/ui/ScoreImportModal";
import { ScoreChart } from "../../../widgets/score-chart/ui/ScoreChart";
import { ScoreTable } from "../../../widgets/score-table/ui/ScoreTable";

export function DashboardPage() {
  const years = useQuery(api.scoreYears.list) as ScoreYear[] | undefined;
  const [activeYearId, setActiveYearId] = useState<string | null>(null);
  const [lookupScore, setLookupScore] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [showScoreTable, setShowScoreTable] = useState(false);
  const [visibleMajorCodes, setVisibleMajorCodes] = useState<string[]>([]);
  const createYear = useMutation(api.scoreYears.create);
  const removeYear = useMutation(api.scoreYears.remove);

  const activeYear = useMemo(() => {
    if (!years?.length) return null;

    return (
      years.find((year) => year._id === activeYearId) ||
      years[years.length - 1]
    );
  }, [activeYearId, years]);

  const stats = useMemo(
    () => getStats(activeYear?.bins || []),
    [activeYear?.bins],
  );
  const parsedLookupScore = useMemo(() => parseScore(lookupScore), [lookupScore]);
  const visibleMajorCodeSet = useMemo(
    () => new Set(visibleMajorCodes),
    [visibleMajorCodes],
  );
  const eligibleCutoffs = useMemo(
    () => getEligibleCutoffs(activeYear?.cutoffs || [], parsedLookupScore),
    [activeYear?.cutoffs, parsedLookupScore],
  );
  const sameDeviationBandCutoffs = useMemo(
    () =>
      getCutoffsInStandardDeviationBand(
        activeYear?.cutoffs || [],
        parsedLookupScore,
        stats,
      ),
    [activeYear?.cutoffs, parsedLookupScore, stats],
  );
  const eligibleMajorCodes = useMemo(
    () => new Set(eligibleCutoffs.map((cutoff) => cutoff.code)),
    [eligibleCutoffs],
  );
  const sameDeviationBandMajorCodes = useMemo(
    () => new Set(sameDeviationBandCutoffs.map((cutoff) => cutoff.code)),
    [sameDeviationBandCutoffs],
  );

  const setVisibleMajorCodeList = (majorCodes: string[]) => {
    setVisibleMajorCodes(Array.from(new Set(majorCodes)));
  };

  const toggleMajorVisibility = (majorCode: string) => {
    setVisibleMajorCodes((current) => {
      const currentCodes = new Set(current);

      if (currentCodes.has(majorCode)) {
        currentCodes.delete(majorCode);
      } else {
        currentCodes.add(majorCode);
      }

      return Array.from(currentCodes);
    });
  };

  const handleTabEdit = (
    targetKey: KeyboardEvent | MouseEvent | string,
    action: "add" | "remove",
  ) => {
    if (action === "add") {
      void createYear({}).then((yearId) => setActiveYearId(yearId));
      return;
    }

    if (typeof targetKey !== "string" || !years || years.length <= 1) {
      return;
    }

    Modal.confirm({
      title: "Xóa năm dữ liệu?",
      content: "Dữ liệu phổ điểm và điểm chuẩn của năm này sẽ bị xóa.",
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: () => {
        if (targetKey === activeYearId) {
          const nextYear = years.find((year) => year._id !== targetKey);
          setActiveYearId(nextYear?._id ?? null);
        }

        void removeYear({ yearId: targetKey });
      },
    });
  };

  const majorSummaries = useMemo(() => {
    if (!years?.length || !activeYear) return [];

    const byCode = new Map<
      string,
      {
        activeCutoffId?: string;
        activeScore?: number;
        code: string;
        isEligible: boolean;
        isSameDeviationBand: boolean;
        name: string;
        scoresByYear: Array<{ cutoffId?: string; label: string; score: number | null; year: string; yearId: string }>;
      }
    >();

    for (const major of activeYear.majors) {
      if (!byCode.has(major.code)) {
        byCode.set(major.code, {
          code: major.code,
          isEligible: false,
          isSameDeviationBand: false,
          name: major.name,
          scoresByYear: [],
        });
      }
    }

    for (const summary of byCode.values()) {
          summary.scoresByYear = years.map((year) => {
        const cutoff = year.cutoffs.find((item) => item.code === summary.code);

        if (year._id === activeYear._id && cutoff) {
          summary.activeCutoffId = cutoff._id;
          summary.activeScore = cutoff.score;
          summary.name = cutoff.name;
          summary.isEligible = eligibleMajorCodes.has(cutoff.code);
          summary.isSameDeviationBand = sameDeviationBandMajorCodes.has(cutoff.code);
        }

        return {
          cutoffId: cutoff?._id,
          label: year.label,
          yearId: year._id,
          score: cutoff?.score ?? null,
          year: year.year,
        };
      });
    }

    return Array.from(byCode.values()).sort((a, b) => {
      const aRank = visibleMajorCodeSet.has(a.code)
        ? Number(a.isEligible) * 2 + Number(a.isSameDeviationBand)
        : 0;
      const bRank = visibleMajorCodeSet.has(b.code)
        ? Number(b.isEligible) * 2 + Number(b.isSameDeviationBand)
        : 0;

      if (aRank !== bRank) return bRank - aRank;

      const aScore = a.activeScore ?? -1;
      const bScore = b.activeScore ?? -1;

      if (aScore !== bScore) return bScore - aScore;

      return a.code.localeCompare(b.code);
    });
  }, [
    activeYear,
    eligibleMajorCodes,
    sameDeviationBandMajorCodes,
    visibleMajorCodeSet,
    years,
  ]);

  if (years === undefined) {
    return (
      <main className="app-shell">
        <AppHeader />
        <CutoffManagerSkeleton />
      </main>
    );
  }

  if (!years.length || !activeYear) {
    return (
      <main className="app-shell">
        <AppHeader />
        <EmptyState
          title="Chưa có năm dữ liệu"
          description="Tạo năm đầu tiên bằng Convex mutation hoặc import dữ liệu vào database."
        />
      </main>
    );
  }

  return (
    <main className="app-shell">
      <AppHeader />

      <div className="dashboard-top-grid">
        <aside className="dashboard-sidebar">
          <StatsPanel stats={stats} />
          <ScoreLookup
            eligibleCount={eligibleCutoffs.length}
            isEligibleVisible={
              eligibleCutoffs.length > 0 &&
              eligibleCutoffs.every((cutoff) => visibleMajorCodeSet.has(cutoff.code))
            }
            lookupScore={lookupScore}
            sameDeviationBandCount={sameDeviationBandCutoffs.length}
            onLookupScoreChange={setLookupScore}
            onShowEligibleOnChart={() => {
              const eligibleCodes = eligibleCutoffs.map((cutoff) => cutoff.code);
              const allEligibleCutoffsAreVisible =
                eligibleCodes.length > 0 &&
                eligibleCodes.every((majorCode) =>
                  visibleMajorCodeSet.has(majorCode),
                );

              setVisibleMajorCodeList(
                allEligibleCutoffsAreVisible ? [] : eligibleCodes,
              );
            }}
            onToggleStandardDeviationBandOnChart={() => {
              const bandMajorCodes = sameDeviationBandCutoffs.map(
                (cutoff) => cutoff.code,
              );
              const allBandCutoffsAreVisible =
                bandMajorCodes.length > 0 &&
                bandMajorCodes.every((majorCode) =>
                  visibleMajorCodeSet.has(majorCode),
                );

              setVisibleMajorCodeList(
                allBandCutoffsAreVisible ? [] : bandMajorCodes,
              );
            }}
          />
        </aside>

        <section className="panel chart-tabs-panel">
          <Tabs
            activeKey={activeYear._id}
            type="editable-card"
            items={years.map((year) => ({
              key: year._id,
              label: year.label,
              closable: years.length > 1,
              children:
                year._id === activeYear._id ? (
                  <ScoreChart
                    bins={activeYear.bins}
                    cutoffs={activeYear.cutoffs}
                    label={activeYear.label}
                    lookupScore={lookupScore}
                    stats={stats}
                    visibleMajorCodes={visibleMajorCodeSet}
                  />
                ) : null,
            }))}
            onChange={setActiveYearId}
            onEdit={handleTabEdit}
          />
        </section>
      </div>

      <CutoffManager
        majorSummaries={majorSummaries}
        visibleMajorCodes={visibleMajorCodeSet}
        onSetAllVisibility={(visible) =>
          setVisibleMajorCodeList(
            visible ? majorSummaries.map((summary) => summary.code) : [],
          )
        }
        onToggleVisibility={toggleMajorVisibility}
      />

      <section className="panel panel--stack score-data-module">
        <div className="panel__heading panel__heading--split">
          <h2>Phổ điểm</h2>
          <div className="score-data-module__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() => setShowScoreTable((current) => !current)}
            >
              {showScoreTable ? <EyeOff size={16} /> : <Eye size={16} />}
              {showScoreTable ? "Ẩn chi tiết" : "Hiện chi tiết"}
            </button>
            <button
              type="button"
              className="button button--primary"
              onClick={() => setShowImportModal(true)}
            >
              Tải lên phổ điểm
            </button>
          </div>
        </div>

        {showScoreTable ? (
          <ScoreTable
            bins={activeYear.bins}
            label={activeYear.label}
            stats={stats}
            yearId={activeYear._id}
          />
        ) : (
          <p className="muted-note">Bảng chi tiết phổ điểm đang được ẩn.</p>
        )}
      </section>

      {showImportModal ? (
        <ScoreImportModal
          yearId={activeYear._id}
          onClose={() => setShowImportModal(false)}
        />
      ) : null}
    </main>
  );
}

function AppHeader() {
  return (
    <header className="app-header">
      <div>
        <h1>Phân Tích Phổ Điểm & Tuyển Sinh</h1>
        <p>Công cụ trực quan hóa dữ liệu và dự đoán trúng tuyển</p>
      </div>
    </header>
  );
}

type StatsPanelProps = {
  stats: {
    mean: number;
    sd: number;
    total: number;
  };
};

function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <section className="panel panel--stack">
      <div className="panel__heading">
        <h2>Thống kê</h2>
      </div>
      <div className="stats-grid">
        <div className="stat-card stat-card--blue">
          <span>Trung bình</span>
          <strong>{stats.mean.toFixed(2)}</strong>
        </div>
        <div className="stat-card stat-card--violet">
          <span>Độ lệch σ</span>
          <strong>{stats.sd.toFixed(2)}</strong>
        </div>
      </div>
    </section>
  );
}
