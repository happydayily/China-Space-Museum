import { useLayoutEffect, useRef } from 'react'
import { chooseMissionTab } from '../../utils/navigation'
import ProcessHeader from './ProcessHeader'
import StageList from './StageList'
import useProcessPlayback from './useProcessPlayback'

export default function LunarProcess({ process, chapter }) {
  const missionId = chapter || process.defaultMission
  const mission = process.missions.find((item) => item.id === missionId) ?? process.missions[0]
  const playback = useProcessPlayback(mission.stages.length, mission.id)
  const { activeIndex, select } = playback
  const stage = mission.stages[activeIndex]
  const returns = mission.stages.some(item => ['return', 'reentry'].includes(item.id))
  const trajectory = 'M143 163 C274 16 670 8 857 163' + (returns ? ' C680 325 315 326 143 163' : '')
  const route = useRef(null)
  const vehicle = useRef(null)

  useLayoutEffect(() => {
    // Place the craft on the illustrated transfer path, including the return leg.
    const outbound = { launch: 0, transfer: .52, braking: .82, orbit: .91 }
    const inbound = { ascent: .55, rendezvous: .62, earthbound: .78, return: 1, reentry: 1 }
    const fraction = returns ? (inbound[stage.id] ?? (outbound[stage.id] ?? 1) / 2) : (outbound[stage.id] ?? 1)
    const path = route.current
    const point = path.getPointAtLength(path.getTotalLength() * fraction)
    path.style.strokeDasharray = fraction + ' 1'
    vehicle.current.setAttribute('cx', point.x)
    vehicle.current.setAttribute('cy', point.y)
  }, [stage, returns])

  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--lunar">
      <ProcessHeader process={process} playback={playback} />
      <div className="lunar-mission-tabs" aria-label="选择探月任务">
        {process.missions.map((item) => (
          <button className={item.id === mission.id ? 'active' : ''} type="button" aria-pressed={item.id === mission.id} onClick={() => chooseMissionTab(item.id)} key={item.id}>
            <strong>{item.name}</strong><span>{item.summary}</span>
          </button>
        ))}
      </div>
      <div className="lunar-process-visual">
        <svg className="moon-diagram" viewBox="0 0 1000 335" role="img" aria-label={mission.name + '飞行示意 · ' + stage.title}>
          <defs>
            <radialGradient id="earth-blue" cx=".32" cy=".25" r=".8"><stop stopColor="#80d9ee" /><stop offset="1" stopColor="#173c76" /></radialGradient>
            <radialGradient id="moon-grey" cx=".32" cy=".25" r=".8"><stop stopColor="#eeeae4" /><stop offset="1" stopColor="#797f90" /></radialGradient>
          </defs>
          <path className="lunar-route-base" d={trajectory} />
          <path className="lunar-route-progress" ref={route} pathLength="1" d={trajectory} />
          <circle cx="143" cy="163" r="77" fill="url(#earth-blue)" />
          <circle cx="857" cy="163" r="56" fill="url(#moon-grey)" />
          <text x="143" y="295">地球</text>
          <text x="857" y="295">月球</text>
          <circle ref={vehicle} r="14" fill="#fff" stroke="#cda1fc" strokeWidth="6" />
        </svg>
        <div className="lunar-active-stage"><span>{mission.name} · {String(activeIndex + 1).padStart(2, '0')}</span><strong>{mission.stages[activeIndex].title}</strong><p>{mission.stages[activeIndex].description}</p></div>
        {mission.stats && <div className="lunar-stats">{mission.stats.map((stat) => <span key={stat.label}>{stat.label}<strong>{stat.value}</strong></span>)}</div>}
      </div>
      <StageList stages={mission.stages} activeIndex={activeIndex} onSelect={select} compact />
    </section>
  )
}
