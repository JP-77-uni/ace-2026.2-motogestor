export default function Donut({ segments, total, label }) {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" role="img" aria-label={segments.map(s => `${s.value} ${s.label}`).join(', ')}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e6ecf5" strokeWidth="14" />
        {total > 0 && segments.map(segment => {
          const length = (segment.value / total) * circumference
          const circle = (
            <circle
              key={segment.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="14"
              strokeDasharray={`${Math.max(length - 2, 0)} ${circumference - Math.max(length - 2, 0)}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 60 60)"
            />
          )
          offset += length
          return segment.value > 0 ? circle : null
        })}
      </svg>
      <div className="donut-center">
        <strong>{total}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}
