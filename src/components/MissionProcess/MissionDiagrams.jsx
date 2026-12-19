// These diagrams distinguish phases of a flight. Distances and times are schematic.
function Marker({ x, y }) {
  return (
    <g className="diagram-marker" transform={'translate(' + x + ' ' + y + ')'}>
      <circle r="19" fill="currentColor" opacity=".16" />
      <circle r="9" fill="#fff" stroke="currentColor" strokeWidth="4" />
    </g>
  )
}

// Each leg ends at the marker for that step. Keep the future path dashed.
const orbitLegs = [
  ['jiuquan', 'M', 236, 147],
  ['separation', 'Q66 136', 116, 89],
  ['in-orbit', 'A255 135 0 0 1', 320, 35],
  ['fourteen-orbits', 'A255 135 0 0 1', 575, 170],
  ['deorbit', 'A255 135 0 0 1', 440, 289],
  ['reentry', 'Q389 289', 352, 278],
  ['landing', 'Q318 267', 281, 248],
]

function routeThrough(legs, index = legs.length - 1) {
  return legs.slice(0, index + 1).map(([,command,x,y]) => [command,x,y].join(' ')).join(' ')
}

export function CrewDiagram({ stage }) {
  const index = orbitLegs.findIndex(([id]) => id === stage.id)
  const [, , x, y] = orbitLegs[index]
  const landing = stage.id === 'landing'
  const entireOrbit = ['fourteen-orbits', 'deorbit', 'reentry', 'landing'].includes(stage.id)
  return (
    <svg className="flight-diagram" viewBox="0 0 640 340" role="img" aria-label={'神舟五号位置示意 · ' + stage.title}>
      <defs>
        <radialGradient id="crew-earth" cx=".32" cy=".22" r=".79">
          <stop stopColor="#73d6f7"/><stop offset=".55" stopColor="#1b608e"/><stop offset="1" stopColor="#102745"/>
        </radialGradient>
      </defs>
      <ellipse cx="320" cy="170" rx="255" ry="135" fill="none" stroke="#5199bc" strokeWidth="2" strokeDasharray="6 7" />
      <path d={routeThrough(orbitLegs, index)} stroke="currentColor" fill="none" strokeWidth="3" />
      <circle cx="320" cy="170" r="87" fill="url(#crew-earth)" stroke="#75c5f0" strokeWidth="2" />
      <text x="320" y="178">地球</text>
      <text x="320" y="208" className="diagram-note">{entireOrbit ? '完成十四圈' : '近地轨道'}</text>
      <Marker x={x} y={y} />
      {landing && <text x="137" y="316">内蒙古着陆</text>}
    </svg>
  )
}

export function LunarDiagram({ mission, stage }) {
  const farSide = mission.stages.some(s => s.id === 'far-side-landing')
  const returns = mission.stages.some(s => s.id === 'ascent')
  const side = farSide ? 1 : -1
  const turn = farSide ? '1' : '0'
  const legs = [
    ['launch', 'M', 220, 163],
    ['transfer', 'Q333 47', 530, 47],
    ['braking', 'Q640 47', 725, 55],
    ['orbit', 'Q810 63', 857, 77],
    ['descent', 'A86 86 0 0 ' + turn, 857 + side * 86, 163],
    ['landing', 'L', 857 + side * 56, 163],
  ]
  if (!mission.stages.some(s => s.id.includes('landing'))) legs.length = 4
  if (returns) legs.push(
    ['ascent', 'L', 857 + side * 86, 163],
    ['rendezvous', 'A86 86 0 0 ' + turn, 857, 249],
    ['earthbound', 'Q706 288', 530, 287],
    ['reentry', 'Q333 286', 220, 163],
  )
  const aliases = { 'far-side-landing': 'landing', rover: 'landing', sample: 'landing', sampling: 'landing', return: 'reentry' }
  const index = legs.findIndex(([key]) => key === (aliases[stage.id] || stage.id))
  const [, , x, y] = legs[index]
  return (
    <svg className="moon-diagram" viewBox="0 0 1000 335" role="img" aria-label={mission.name + '飞行示意 · ' + stage.title}>
      <defs>
        <radialGradient id="earth-blue" cx=".32" cy=".25" r=".8"><stop stopColor="#80d9ee" /><stop offset="1" stopColor="#173c76" /></radialGradient>
        <radialGradient id="moon-grey" cx=".32" cy=".25" r=".8"><stop stopColor="#eeeae4" /><stop offset="1" stopColor="#797f90" /></radialGradient>
      </defs>
      <circle cx="143" cy="163" r="77" fill="url(#earth-blue)" />
      <circle cx="857" cy="163" r="56" fill="url(#moon-grey)" />
      <circle cx="857" cy="163" r="86" stroke="#afa5cf" fill="none" strokeDasharray="4 8" opacity=".5" />
      <path className="lunar-route-base" d={routeThrough(legs)} />
      <path className="lunar-route-progress" d={routeThrough(legs, index)} />
      <text x="143" y="310">地球</text>
      <text x="857" y="310">月球</text>
      <circle cx={x} cy={y} r="14" fill="#fff" stroke="#cda1fc" strokeWidth="6" />
    </svg>
  )
}

const stationAngles = {
  tianhe: [], 'wentian-front': [-90], 'wentian-shifting': [-135], 'l-shape': [-180],
  'mengtian-front': [-180,-90], 'mengtian-shifting': [-180,-45],
  't-shape': [-180,0], operation: [-180,0],
}

function Module({ name, angle, active }) {
  const core = name === '天和'
  const span = core ? 70 : 90
  return (
    <g transform={'rotate(' + angle + ')'}>
      <rect x="18" y="-16" width="163" height="32" rx="7" fill="#93aebc" />
      <rect x="33" y="-30" width="117" height="60" rx="14" fill="url(#hull)"
        stroke={active ? '#72ffe0' : '#b8d8e5'} strokeWidth={active ? 5 : 2} />
      <path d="M44 -26V26 M136 -26V26" stroke="#638895" strokeWidth="3" />
      {[1,-1].map(direction => (
        <g key={direction} transform={'scale(1 ' + direction + ')'}>
          <path d={core ? 'M102 30V50' : 'M168 14V50'} stroke="#a7cbd6" strokeWidth="5" />
          <rect x={core ? 84 : 147} y="45" width={core ? 36 : 42} height={span} fill="url(#solar-grid)" stroke="#80c8df" strokeWidth="2" />
        </g>
      ))}
      <text transform={'translate(91 0) rotate(' + -angle + ')'} y="9" className="module-name">{name}</text>
    </g>
  )
}

export function StationDiagram({ stage }) {
  const angles = stationAngles[stage.formation]
  return (
    <svg className="flight-diagram" viewBox="30 -20 620 480" role="img" aria-label={'空间站舱段位置示意 · ' + stage.title}>
      <defs>
        <linearGradient id="hull" x2="0" y2="1">
          <stop stopColor="#a7c3c8" /><stop offset=".4" stopColor="#f1fbfc"/><stop offset="1" stopColor="#859fa9"/>
        </linearGradient>
        <pattern id="solar-grid" patternUnits="userSpaceOnUse" width="13" height="17">
          <rect width="13" height="17" fill="#1d557a" stroke="#5f9cb0" />
        </pattern>
      </defs>
      <g transform="translate(340 220)">
        <circle r="190" fill="none" stroke="#78cbd7" strokeOpacity=".4" strokeDasharray="4 10" strokeWidth="2" />
        <Module name="天和" angle={90} active={!angles.length} />
        {angles.map((angle, i) => <Module key={i} name={i ? '梦天' : '问天'} angle={angle} active={i === angles.length-1} />)}
        <circle r="24" fill="#90b6bf" stroke="#f6fcff" strokeWidth="3" />
        <circle r="10" fill="#244b64" />
      </g>
    </svg>
  )
}

function MarsTransfer({ stage }) {
  const [x,y] = { launch: [139,166], transfer: [287,81], capture: [435,158], parking: [582,112] }[stage.id]
  return (
    <g>
      <path d="M139 166Q287 0 435 158" stroke="#ecb080" fill="none" strokeWidth="3" strokeDasharray="8 7" />
      <circle cx="90" cy="180" r="51" fill="#3474a7" stroke="#87d4f2" strokeWidth="2" />
      <text x="90" y="276">地球</text>
      <circle cx="519" cy="180" r="58" fill="#b35235" stroke="#f4a077" strokeWidth="2" />
      <ellipse cx="519" cy="180" rx="86" ry="101" fill="none" stroke="#f0b196" strokeWidth="2" />
      <text x="519" y="322">火星</text>
      <Marker x={x} y={y} />
    </g>
  )
}

function MarsSurface({ stage }) {
  const roaming = stage.chapterId === 'roving'
  const down = roaming || stage.id === 'soft-landing'
  const relay = stage.id === 'relay'
  const py = down ? 245 : stage.id === 'entry' ? 166 : 69
  const roverX = stage.id === 'drive-off' ? 318 : 470
  return (
    <g>
      <path d="M0 246L96 213 156 235 260 214 416 243 522 192 640 238V340H0Z" fill="#7c362b" />
      <path d="M0 273Q150 258 345 273T640 253V340H0Z" fill="#ad5437" />
      <path d="M0 303L186 319 504 292 640 304V340H0Z" fill="#8d432d" />
      {stage.id === 'entry' && <g stroke="#eab489" strokeWidth="3">
        <path d="M75 63Q148 -32 221 63Z" fill="#e6ba8e" />
        <path d="M75 63L140 141 M221 63L158 141 M148 63V141" />
      </g>}
      <g transform={'translate(148 ' + py + ')'}>
        <path d="M-48 -12H48L57 7H-57Z" fill="#dfb17a" />
        <path d="M-38 7L-66 21H-81M38 7L66 21H81" fill="none" stroke="#eddfbf" strokeWidth="5" />
        <rect x="-27" y="-32" width="54" height="20" fill="#d3ccad" />
        {roaming && <path d="M54 -8L142 25" stroke="#e5d6b8" strokeWidth="6" />}
      </g>
      {!roaming && <text x="417" y="142">{down ? '着陆平台' : '着陆巡视器'}</text>}
      {roaming && <g transform={'translate(' + roverX + ' 250)'}>
        <path d="M-54 6H54L42 -24H-42Z" fill="#d9af7e" />
        <path d="M-84 -26H84M20 -26V-62H39" stroke="#e4dec4" strokeWidth="6" fill="none" />
        {[-38,0,38].map(n => <circle key={n} cx={n} cy="13" r="12" fill="#1e2938" stroke="#d0b091" strokeWidth="3"/>)}
        <text y="-84">祝融号</text>
      </g>}
      {relay && <g>
        <path d="M268 62L399 224" stroke="#f2bd7d" strokeWidth="3" strokeDasharray="7 7" />
        <rect x="151" y="43" width="122" height="21" fill="#4886b1" />
        <rect x="192" y="32" width="40" height="42" fill="#ebc078" />
        <text x="212" y="117">环绕器</text>
      </g>}
    </g>
  )
}

export function MarsDiagram({ stage }) {
  return (
    <svg className="flight-diagram" viewBox="0 0 640 340" role="img" aria-label={'天问一号任务示意 · ' + stage.title}>
      {stage.chapterId === 'cruise' ? <MarsTransfer stage={stage} /> : <MarsSurface stage={stage} />}
    </svg>
  )
}
