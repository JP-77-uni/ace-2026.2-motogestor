export default function HeroDeco() {
  return (
    <div className="deco" aria-hidden="true">
      <span className="deco-plus" style={{ top: '16%', left: '52%' }}>+</span>
      <span className="deco-plus" style={{ top: '74%', left: '8%' }}>+</span>
      <span className="deco-plus small" style={{ top: '38%', left: '92%' }}>+</span>
      <span className="deco-dots">
        <i /><i /><i />
      </span>
      <svg className="deco-chevrons" viewBox="0 0 54 20" width="54" height="20">
        <path d="M2 2l8 8-8 8M20 2l8 8-8 8M38 2l8 8-8 8" fill="none" stroke="#d4f23c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
