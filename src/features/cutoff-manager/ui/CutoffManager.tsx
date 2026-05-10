import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../shared/api/convex';
import { ConfirmPopover } from '../../../shared/ui/ConfirmPopover';

export type MajorCutoffSummary = {
  activeCutoffId?: string;
  activeScore?: number;
  code: string;
  isEligible: boolean;
  isSameDeviationBand: boolean;
  name: string;
  scoresByYear: Array<{
    cutoffId?: string;
    label: string;
    score: number | null;
    year: string;
    yearId: string;
  }>;
};

type CutoffManagerProps = {
  majorSummaries: MajorCutoffSummary[];
  visibleMajorCodes: Set<string>;
  onSetAllVisibility: (visible: boolean) => void;
  onToggleVisibility: (majorCode: string) => void;
};

export function CutoffManager({
  majorSummaries,
  visibleMajorCodes,
  onSetAllVisibility,
  onToggleVisibility,
}: CutoffManagerProps) {
  const [code, setCode] = useState('');
  const [confirmingCutoffId, setConfirmingCutoffId] = useState<string | null>(
    null,
  );
  const [filterName, setFilterName] = useState('');
  const [filterScore, setFilterScore] = useState('');
  const [name, setName] = useState('');

  const addMajor = useMutation(api.scoreYears.addMajor);
  const removeCutoff = useMutation(api.scoreYears.removeCutoff);
  const setCutoffScore = useMutation(api.scoreYears.setCutoffScore);

  const hasVisibleMajors = useMemo(
    () => majorSummaries.some((major) => visibleMajorCodes.has(major.code)),
    [majorSummaries, visibleMajorCodes],
  );
  const filteredMajorSummaries = useMemo(() => {
    const normalizedNameFilter = filterName.trim().toLowerCase();
    const normalizedScoreFilter = filterScore.trim().replace(',', '.');
    const maxScore =
      normalizedScoreFilter === ''
        ? null
        : Number.parseFloat(normalizedScoreFilter);

    return majorSummaries.filter((major) => {
      const matchesName =
        normalizedNameFilter === '' ||
        major.name.toLowerCase().includes(normalizedNameFilter) ||
        major.code.toLowerCase().includes(normalizedNameFilter);
      const matchesScore =
        maxScore === null ||
        (!Number.isNaN(maxScore) &&
          major.activeScore !== undefined &&
          major.activeScore <= maxScore);

      return matchesName && matchesScore;
    });
  }, [filterName, filterScore, majorSummaries]);

  const handleAdd = async () => {
    if (!code.trim() || !name.trim()) {
      return;
    }

    await addMajor({
      code,
      name,
    });
    setCode('');
    setName('');
  };

  const handleScoreChange = (
    majorCode: string,
    scoreValue: string,
    targetYearId: string,
  ) => {
    const normalizedValue = scoreValue.trim().replace(',', '.');
    const score =
      normalizedValue === '' ? null : Number.parseFloat(normalizedValue);

    if (score !== null && (Number.isNaN(score) || score < 0 || score > 30)) {
      return;
    }

    void setCutoffScore({
      yearId: targetYearId,
      majorCode,
      score,
    });
  };

  return (
    <section className='panel panel--stack important-panel important-panel--majors'>
      <div className='panel__heading panel__heading--split'>
        <h2>Thông tin ngành học</h2>
        <button
          type='button'
          className={`visibility-toggle ${hasVisibleMajors ? 'is-active' : ''}`}
          onClick={() => onSetAllVisibility(!hasVisibleMajors)}
        >
          {hasVisibleMajors ? <Eye size={14} /> : <EyeOff size={14} />}
          {hasVisibleMajors ? 'Ẩn tất cả' : 'Hiện tất cả'}
        </button>
      </div>

      <div className='compact-form'>
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder='Mã ngành...'
        />
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder='Tên ngành...'
        />
        <div className='compact-form__row'>
          <button
            type='button'
            className='button button--primary'
            onClick={handleAdd}
          >
            Thêm
          </button>
        </div>
      </div>

      <div className='major-filters'>
        <input
          value={filterName}
          onChange={(event) => setFilterName(event.target.value)}
          placeholder='Lọc theo tên hoặc mã ngành...'
        />
        <input
          value={filterScore}
          onChange={(event) => setFilterScore(event.target.value)}
          type='number'
          min='0'
          max='30'
          step='0.01'
          placeholder='Điểm tối đa năm đang chọn...'
        />
      </div>

      <div className='cutoff-list'>
        {filteredMajorSummaries.map((major) => {
          const isVisible = visibleMajorCodes.has(major.code);
          const itemStateClass = [
            major.isEligible ? 'is-eligible' : '',
            major.isSameDeviationBand ? 'is-sigma' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <article
              key={major.code}
              className={`cutoff-item major-item ${itemStateClass}`}
            >
              <div className='cutoff-item__content'>
                <div className='cutoff-item__meta'>
                  <span>{major.code}</span>
                  {major.activeScore !== undefined ? (
                    <strong>{major.activeScore}đ</strong>
                  ) : null}
                </div>
                <p title={major.name}>{major.name}</p>
                <div className='major-badges'>
                  {major.isEligible ? (
                    <span className='major-badge major-badge--eligible'>
                      Có thể đỗ
                    </span>
                  ) : null}
                  {major.isSameDeviationBand ? (
                    <span className='major-badge major-badge--sigma'>
                      Cùng vùng σ
                    </span>
                  ) : null}
                </div>
                <div className='major-score-grid'>
                  {major.scoresByYear.map((scoreItem) => (
                    <div
                      key={scoreItem.year}
                      className={`major-score-chip ${scoreItem.score === null ? 'is-empty' : ''}`}
                    >
                      <em>{scoreItem.year}</em>
                      <input
                        aria-label={`Điểm chuẩn ${major.code} năm ${scoreItem.year}`}
                        defaultValue={scoreItem.score ?? ''}
                        inputMode='decimal'
                        onBlur={(event) =>
                          handleScoreChange(
                            major.code,
                            event.currentTarget.value,
                            scoreItem.yearId,
                          )
                        }
                        placeholder='--'
                      />
                      {scoreItem.cutoffId ? (
                        confirmingCutoffId === scoreItem.cutoffId ? (
                          <ConfirmPopover
                            message={`Xóa điểm chuẩn năm ${scoreItem.year}?`}
                            onCancel={() => setConfirmingCutoffId(null)}
                            onConfirm={() => {
                              void removeCutoff({
                                cutoffId: scoreItem.cutoffId!,
                              });
                              setConfirmingCutoffId(null);
                            }}
                          >
                            <button
                              type='button'
                              className='score-delete-button'
                              aria-label={`Xóa điểm chuẩn năm ${scoreItem.year}`}
                            >
                              <Trash2 size={12} />
                            </button>
                          </ConfirmPopover>
                        ) : (
                          <button
                            type='button'
                            className='score-delete-button'
                            onClick={() =>
                              setConfirmingCutoffId(scoreItem.cutoffId!)
                            }
                            aria-label={`Xóa điểm chuẩn năm ${scoreItem.year}`}
                          >
                            <Trash2 size={12} />
                          </button>
                        )
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <div className='cutoff-item__actions'>
                <button
                  type='button'
                  className={`icon-button icon-button--small ${isVisible ? 'icon-button--teal' : ''}`}
                  onClick={() => onToggleVisibility(major.code)}
                  aria-label={
                    isVisible ? 'Ẩn khỏi biểu đồ' : 'Hiện trên biểu đồ'
                  }
                >
                  {isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
            </article>
          );
        })}

        {majorSummaries.length === 0 ? (
          <p className='muted-note'>Chưa có dữ liệu ngành học nào.</p>
        ) : filteredMajorSummaries.length === 0 ? (
          <p className='muted-note'>Không có ngành nào khớp bộ lọc.</p>
        ) : null}
      </div>
    </section>
  );
}

export function CutoffManagerSkeleton() {
  return (
    <section
      className='panel panel--stack important-panel important-panel--majors'
      aria-busy='true'
      aria-label='Đang tải thông tin ngành học'
    >
      <div className='panel__heading panel__heading--split'>
        <h2>Thông tin ngành học</h2>
        <span className='skeleton skeleton-toggle' />
      </div>

      <div className='compact-form'>
        <span className='skeleton skeleton-input' />
        <span className='skeleton skeleton-input' />
        <span className='skeleton skeleton-button' />
      </div>

      <div className='major-filters'>
        <span className='skeleton skeleton-input' />
        <span className='skeleton skeleton-input' />
      </div>

      <div className='cutoff-list'>
        {Array.from({ length: 6 }, (_, index) => (
          <article
            key={index}
            className='cutoff-item major-item major-item--skeleton'
          >
            <div className='cutoff-item__content'>
              <div className='cutoff-item__meta'>
                <span className='skeleton skeleton-code' />
                <span className='skeleton skeleton-score' />
              </div>
              <span className='skeleton skeleton-title' />
              <div className='major-badges'>
                <span className='skeleton skeleton-badge' />
                <span className='skeleton skeleton-badge skeleton-badge--short' />
              </div>
              <div className='major-score-grid'>
                {Array.from({ length: 4 }, (_, scoreIndex) => (
                  <span
                    key={scoreIndex}
                    className='skeleton skeleton-score-chip'
                  />
                ))}
              </div>
            </div>
            <span className='skeleton skeleton-icon-button' />
          </article>
        ))}
      </div>
    </section>
  );
}
