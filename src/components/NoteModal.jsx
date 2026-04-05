import { useState } from "react";
import { X, MessageSquare } from "lucide-react";
import { getCompletion, updateNote } from "../utils/storage.js";

export default function NoteModal({ habit, onClose }) {
  const existing = getCompletion(habit.id);
  const [note, setNote] = useState(existing?.note || "");

  function handleSave() {
    updateNote(habit.id, note.trim());
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>{habit.icon}</span>
            <div>
              <h2>Add Note</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>{habit.name}</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="form-group">
          <textarea
            className="note-textarea"
            placeholder="How did it go? Any thoughts... (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            rows={4}
            autoFocus
          />
          <span className="char-count">{note.length}/200</span>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-outline" onClick={onClose} style={{ flex: 1 }}>Skip</button>
          <button className="btn-primary" onClick={handleSave} style={{ flex: 2 }}>
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}
