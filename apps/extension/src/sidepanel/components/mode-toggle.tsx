type ModeToggleProps = {
  value: "fastest_realistic" | "lowest_risk";
  onChange: (value: "fastest_realistic" | "lowest_risk") => void;
};

export function ModeToggle({ value, onChange }: ModeToggleProps) {
  return (
    <div className="mode-toggle" role="tablist" aria-label="Ranking mode">
      <button
        className={value === "fastest_realistic" ? "mode-toggle__button is-active" : "mode-toggle__button"}
        onClick={() => onChange("fastest_realistic")}
        type="button"
      >
        Fastest realistic
      </button>
      <button
        className={value === "lowest_risk" ? "mode-toggle__button is-active" : "mode-toggle__button"}
        onClick={() => onChange("lowest_risk")}
        type="button"
      >
        Lowest risk
      </button>
    </div>
  );
}
