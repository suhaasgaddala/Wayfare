import type { SavedProfile } from "@wayfare/shared";
import { useState } from "react";

type SettingsDrawerProps = {
  open: boolean;
  profile: SavedProfile;
  onClose: () => void;
  onSave: (profile: SavedProfile) => Promise<void>;
};

export function SettingsDrawer({
  open,
  profile,
  onClose,
  onSave,
}: SettingsDrawerProps) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);

  if (!open) {
    return null;
  }

  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <div className="drawer" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="card__header">
          <h2>Home & travel preferences</h2>
          <button className="ghost-button" onClick={onClose} type="button">
            Close
          </button>
        </div>
        <label className="field">
          <span>Home address</span>
          <input
            value={draft.homeAddress}
            onChange={(event) => setDraft((current) => ({ ...current, homeAddress: event.target.value }))}
            placeholder="123 Main St, Dallas, TX"
          />
        </label>
        <div className="field-grid">
          <label className="field">
            <span>Bags</span>
            <select
              value={draft.bags}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  bags: event.target.value as SavedProfile["bags"],
                }))
              }
            >
              <option value="carry_on">Carry-on</option>
              <option value="checked">Checked</option>
            </select>
          </label>
          <label className="field">
            <span>Risk profile</span>
            <select
              value={draft.riskProfile}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  riskProfile: event.target.value as SavedProfile["riskProfile"],
                }))
              }
            >
              <option value="balanced">Balanced</option>
              <option value="cautious">Cautious</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>Airport arrival style</span>
          <select
            value={draft.airportArrivalStyle}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                airportArrivalStyle: event.target.value as SavedProfile["airportArrivalStyle"],
              }))
            }
          >
            <option value="standard">Standard</option>
            <option value="early">Early</option>
          </select>
        </label>
        <div className="button-row">
          <button
            className="primary-button"
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(draft);
              } finally {
                setSaving(false);
              }
            }}
            type="button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
