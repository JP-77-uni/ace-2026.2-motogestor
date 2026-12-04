export default function MotoArt({ color = '#d62839', night = false, className = '' }) {
  const ink = night ? '#e8eefc' : '#1b2430'
  const metal = night ? '#8fa3c4' : '#aeb8c6'
  const hub = night ? '#d4f23c' : '#7d8898'
  const engine = night ? '#1d3560' : '#2a3340'
  const engineTop = night ? '#16294a' : '#1b2430'
  const seat = night ? '#0a1424' : '#1f2630'
  const edge = night ? 'none' : 'rgba(15,29,51,.18)'

  return (
    <svg className={className} viewBox="0 0 260 150" role="img" aria-label="Ilustração de moto">
      {night && (
        <g stroke="#d4f23c" strokeWidth="2" strokeLinecap="round" opacity=".55">
          <path d="M4 70H44" />
          <path d="M0 84H32" opacity=".6" />
          <path d="M10 98H50" opacity=".4" />
        </g>
      )}
      <ellipse cx="130" cy="136" rx="108" ry="6" fill={night ? '#000' : '#0f1d33'} opacity={night ? 0.3 : 0.12} />
      <path d="M98 112C82 118 60 114 34 109" stroke={metal} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M34 109L24 107" stroke={night ? '#d4f23c' : '#3b4656'} strokeWidth="9" strokeLinecap="round" />
      <g fill="none">
        <circle cx="58" cy="106" r="27" stroke={ink} strokeWidth="8" />
        <circle cx="58" cy="106" r="19" stroke={night ? '#5e7bb0' : metal} strokeWidth="2" />
        <circle cx="205" cy="106" r="27" stroke={ink} strokeWidth="8" />
        <circle cx="205" cy="106" r="19" stroke={night ? '#5e7bb0' : metal} strokeWidth="2" />
        {!night && (
          <g stroke={metal} strokeWidth="1.4" opacity=".7">
            <path d="M58 87V125M41.5 96.5L74.5 115.5M41.5 115.5L74.5 96.5" />
            <path d="M205 87V125M188.5 96.5L221.5 115.5M188.5 115.5L221.5 96.5" />
            <circle cx="205" cy="106" r="11" />
          </g>
        )}
      </g>
      <circle cx="58" cy="106" r="5" fill={hub} />
      <circle cx="205" cy="106" r="5" fill={hub} />
      <path d="M58 106L100 100" stroke={ink} strokeWidth="6" strokeLinecap="round" />
      <rect x="94" y="80" width="46" height="34" rx="9" fill={engine} />
      <rect x="102" y="71" width="28" height="11" rx="3" fill={engineTop} />
      {!night && (
        <>
          <path d="M105 76H127M105 79H127" stroke="#4a586b" strokeWidth="1.2" />
          <circle cx="117" cy="98" r="8" fill="#3b4656" />
          <circle cx="117" cy="98" r="3.5" fill="#7d8898" />
        </>
      )}
      <path d="M152 58L122 78L98 86" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M84 72L72 99" stroke={night ? '#d4f23c' : metal} strokeWidth="3.2" strokeLinecap="round" />
      {!night && (
        <path d="M82 76L74 94" stroke="#e04a3a" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="3 2.6" />
      )}
      <path d="M50 72C56 63 70 60 80 62L72 78L48 80Z" fill={color} stroke={edge} />
      <path d="M68 68C78 60 98 60 110 66L108 75C94 71 80 73 66 78Z" fill={seat} />
      <path d="M104 63C108 44 148 39 165 52C161 61 152 67 141 69L108 73Z" fill={color} stroke={edge} />
      <path d="M112 54C124 46 144 45 156 52" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".42" />
      <path d="M171 54L189 82" stroke={ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M189 82L205 106" stroke={metal} strokeWidth="5" strokeLinecap="round" />
      <path d="M169 52L161 43L148 43" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="179" cy="63" r="10" fill={night ? '#0a1424' : '#f4f7ff'} stroke={night ? '#d4f23c' : '#1b2430'} strokeWidth="3" />
      <circle cx="181" cy="63" r="5" fill={night ? '#d4f23c' : '#bcd3ff'} />
      <path d="M177 88A32 32 0 0 1 233 92" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}
