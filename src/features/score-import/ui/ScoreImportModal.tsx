import { X } from "lucide-react";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../shared/api/convex";
import { parseScoreList } from "../../../entities/score-year/model/analytics";

type ScoreImportModalProps = {
  yearId: string;
  onClose: () => void;
};

export function ScoreImportModal({ yearId, onClose }: ScoreImportModalProps) {
  const [importText, setImportText] = useState("");
  const replaceBinsFromScores = useMutation(api.scoreYears.replaceBinsFromScores);

  const handleSubmit = async () => {
    await replaceBinsFromScores({
      yearId,
      scores: parseScoreList(importText),
    });
    setImportText("");
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="import-title">
        <div className="modal__header">
          <h2 id="import-title">Nhập liệu nhanh</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={22} />
          </button>
        </div>
        <div className="modal__body">
          <textarea
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            rows={8}
            placeholder="Dán dãy điểm tại đây..."
          />
          <div className="modal__actions">
            <button type="button" className="button button--ghost" onClick={onClose}>
              Hủy
            </button>
            <button type="button" className="button button--primary" onClick={handleSubmit}>
              Xử lý ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
