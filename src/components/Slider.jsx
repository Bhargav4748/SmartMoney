export default function Slider({ id, label, value, min = 0, max, step = 1, onChange, format, note }) {
  const span = max - min || 1;
  const fill = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  return (
    <div className="slider">
      <div className="slider-top">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        <span className="slider-value">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--fill': `${fill}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {note ? <span className="field-hint">{note}</span> : null}
    </div>
  );
}
