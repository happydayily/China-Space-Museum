import { useState } from 'react'
import { followLink } from '../../utils/navigation'
import developmentLines from '../../data/developmentLines.json'

const years = ['1956', '1970', '1988', '1992', '2003', '2007', '2013', '2016', '2020', '2021', '2022', '2024', '未来']
const lanes = [
  { id: 'access-to-space', nodes: [
    { year: '1956', label: '航天起步', labelTier: 1, labelAlign: 'middle', labelOffsetX: 0 },
    { year: '1970', label: '长征一号', labelTier: 2 },
    { year: '2016', label: '长征五号', labelTier: 1 },
  ] },
  { id: 'satellite-applications', nodes: [
    { year: '1970', label: '东方红一号', labelTier: 1, labelAlign: 'middle', labelOffsetX: 0 },
    { year: '1988', label: '风云', labelTier: 2 },
    { year: '2020', label: '北斗三号', labelTier: 1 },
  ] },
  { id: 'human-spaceflight', nodes: [
    { year: '1992', label: '载人立项', labelTier: 1, labelAlign: 'middle', labelOffsetX: 0 },
    { year: '2003', label: '神舟五号', labelTier: 2 },
    { year: '2022', label: '空间站', labelTier: 1 },
  ] },
  { id: 'lunar-exploration', nodes: [
    { year: '2007', label: '嫦娥一号', labelTier: 1, labelAlign: 'middle', labelOffsetX: 0 },
    { year: '2013', label: '嫦娥三号', labelTier: 2 },
    { year: '2024', label: '嫦娥六号', labelTier: 1 },
  ] },
  { id: 'planetary-exploration', nodes: [
    { year: '2020', label: '天问一号', labelTier: 1, labelAlign: 'middle', labelOffsetX: 0 },
    { year: '2021', label: '祝融巡视', labelTier: 2 },
    { year: '未来', label: '火星采样', labelTier: 1 },
  ] },
]
const laneY = { 'access-to-space': 77, 'satellite-applications': 139, 'human-spaceflight': 201, 'lunar-exploration': 263, 'planetary-exploration': 325 }
const xForYear = (year) => 85 + Math.max(0, years.indexOf(String(year))) * 75

export default function DevelopmentLines({ onEnter }) {
  const [hovered, setHovered] = useState(null)
  const lineById = Object.fromEntries(developmentLines.map((line) => [line.id, line]))
  const isDimmed = (id) => hovered && hovered !== id && !lineById[hovered].relatedLineIds.includes(id)

  return (
    <section className="development-lines" id="development-lines">
      <div className="section-heading"><span className="section-kicker">主题展厅 · 01 — 05</span><h2>你想从哪儿开始？</h2><p>可以从发射场出发，也可以直接去看月球背面，或到火星上找找祝融号。</p></div>
      <nav className="hall-directory" aria-label="五座主题展厅">
        {developmentLines.map(line => (
          <a key={line.id} href={'#grand-hall/' + line.grandHallId}
            onClick={e => followLink(e)} onMouseEnter={() => setHovered(line.id)} onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(line.id)} onBlur={() => setHovered(null)}>
            <small>0{line.displayOrder}</small>
            <strong>{line.name}</strong>
            <span>{line.shortName}</span>
            <b aria-hidden="true">↗</b>
          </a>
        ))}
      </nav>
      <div className="development-network-wrap">
        <svg className="development-network" viewBox="-50 0 1100 365" role="group" aria-label="中国航天五大发展主线与关键交汇关系">
          <g className="network-years">{years.map((year) => <text key={year} x={xForYear(year)} y="22" textAnchor="middle">{year}</text>)}</g>
          <g className="network-crossings" aria-hidden="true">
            <path className={hovered === 'access-to-space' || hovered === 'satellite-applications' ? 'network-crossing is-active' : 'network-crossing'} d={`M${xForYear('1970')} ${laneY['access-to-space']} V${laneY['satellite-applications']}`} />
            <path className={hovered === 'access-to-space' || hovered === 'human-spaceflight' ? 'network-crossing is-active' : 'network-crossing'} d={`M${xForYear('2003')} ${laneY['access-to-space']} C${xForYear('2003') + 20} ${laneY['access-to-space'] + 50}, ${xForYear('2003') + 60} ${laneY['human-spaceflight'] - 35}, ${xForYear('2003')} ${laneY['human-spaceflight']}`} />
            <path className={hovered === 'access-to-space' || hovered === 'lunar-exploration' ? 'network-crossing is-active' : 'network-crossing'} d={`M${xForYear('2020')} ${laneY['access-to-space']} C${xForYear('2020') - 30} ${laneY['access-to-space'] + 60}, ${xForYear('2020') - 50} ${laneY['lunar-exploration'] - 50}, ${xForYear('2020')} ${laneY['lunar-exploration']}`} />
            <path className={hovered === 'access-to-space' || hovered === 'planetary-exploration' ? 'network-crossing is-active' : 'network-crossing'} d={`M${xForYear('2020')} ${laneY['access-to-space']} C${xForYear('2020') + 25} ${laneY['access-to-space'] + 65}, ${xForYear('2020') + 20} ${laneY['planetary-exploration'] - 55}, ${xForYear('2020')} ${laneY['planetary-exploration']}`} />
            <path className={hovered === 'human-spaceflight' || hovered === 'satellite-applications' ? 'network-crossing is-active' : 'network-crossing'} d={`M${xForYear('2003')} ${laneY['satellite-applications']} C${xForYear('2003') - 22} ${laneY['satellite-applications'] + 40}, ${xForYear('2003') + 30} ${laneY['human-spaceflight'] - 35}, ${xForYear('2003')} ${laneY['human-spaceflight']}`} />
          </g>
          {lanes.map((lane) => {
            const line = lineById[lane.id]
            const dimmed = isDimmed(lane.id)
            return <g className={`network-lane ${dimmed ? 'is-dimmed' : ''} ${hovered === lane.id ? 'is-hovered' : ''}`} key={lane.id} onMouseEnter={() => setHovered(lane.id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(lane.id)} onBlur={() => setHovered(null)} onClick={() => onEnter(line.grandHallId)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onEnter(line.grandHallId) } }} role="button" tabIndex="0" aria-label={`进入${line.name}主题展厅`}>
              <path className="network-lane-path" d={`M48 ${laneY[lane.id]} H985`} style={{ stroke: line.color }} />
              {lane.nodes.map((node) => <g className={`network-node network-node--tier-${node.labelTier}`} key={`${node.year}-${node.label}`}><circle cx={xForYear(node.year)} cy={laneY[lane.id]} r={hovered === lane.id ? 7 : 5} style={{ stroke: line.color }} /><text x={xForYear(node.year)} y={laneY[lane.id] - 14} textAnchor={node.labelAlign ?? 'middle'} style={{ '--label-offset-x': `${node.labelOffsetX ?? 0}px` }}>{node.label}</text></g>)}
              <text className="network-lane-label" x="-36" y={laneY[lane.id] + 5} style={{ fill: line.color }}>{line.name}</text>
            </g>
          })}
        </svg>
        <div className="development-network-hint">各列对应关键年份，间距不代表实际时长。选择任意一行进入展厅。</div>
      </div>
      <div className="development-network-note"><strong>跨线支撑</strong><span>长征一号 → 天基中国</span><span>长征二号载人型 → 人在太空</span><span>长征五号 → 奔向月球 / 走向行星</span><span>测控通信 → 连接所有深空任务</span></div>
    </section>
  )
}
