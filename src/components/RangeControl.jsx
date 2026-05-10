export default function RangeControl({ value, min, max, step, unit = '', onChange }) {
  const formattedValue =
    unit === 'x' ? `${value.toFixed(1)}x` : `${value}${unit ? ` ${unit}` : ''}`;

  return (
    <div className="range-control">
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span>{formattedValue}</span>
    </div>
  );
}
