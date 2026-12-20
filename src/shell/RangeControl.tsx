interface RangeControlProps {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (next: number) => void;
}

function roundToStep(val: number, step: number): number {
  const decimals = (step.toString().split('.')[1] ?? '').length;
  return Number(val.toFixed(decimals));
}

export function RangeControl({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}: RangeControlProps) {
  const clampVal = (v: number) => Math.min(max, Math.max(min, roundToStep(v, step)));

  return (
    <div class="field">
      <div class="field-row">
        <label class="field-label" htmlFor={id}>
          {label}
        </label>
        <span class="tabular-nums">{valueText}</span>
      </div>
      <div class="range-stepper">
        <button
          type="button"
          class="btn btn-sm range-step-btn"
          aria-label={`${label} -`}
          disabled={value <= min}
          onClick={() => onChange(clampVal(value - step))}
        >
          −
        </button>
        <input
          id={id}
          type="range"
          class="touch-safe-range"
          min={min}
          max={max}
          step={step}
          value={value}
          onInput={(e) => onChange(parseFloat(e.currentTarget.value))}
        />
        <button
          type="button"
          class="btn btn-sm range-step-btn"
          aria-label={`${label} +`}
          disabled={value >= max}
          onClick={() => onChange(clampVal(value + step))}
        >
          +
        </button>
      </div>
    </div>
  );
}
