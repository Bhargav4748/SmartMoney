import { useEffect, useState } from 'react';
import { formatGrouped } from '../utils/format.js';

/** Rupee amount input. Shows Indian grouping (1,50,000) and reports a whole number. */
export function CurrencyInput({ id, label, value, onChange, hint, error, suffix }) {
  const display = value ? formatGrouped(Number(value)) : '';
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <span className="affix">₹</span>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={display}
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)}
        />
        {suffix ? <span className="affix end">{suffix}</span> : null}
      </span>
      {hint ? <span className="field-hint">{hint}</span> : null}
      {error ? <span className="field-error" role="alert">{error}</span> : null}
    </label>
  );
}

/** Decimal number input (rates, years). Keeps what the person types until they finish. */
export function NumberInput({ id, label, value, onChange, hint, suffix, min = 0, max, step = 'any' }) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    if (parseFloat(text) !== value) setText(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const n = parseFloat(e.target.value);
            onChange(Number.isFinite(n) ? n : 0);
          }}
        />
        {suffix ? <span className="affix end">{suffix}</span> : null}
      </span>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}
