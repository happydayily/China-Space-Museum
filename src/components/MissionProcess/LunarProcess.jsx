import { LunarDiagram } from './MissionDiagrams'
import { replaceRoute } from '../../utils/navigation'
import ProcessHeader, { StageControls } from './ProcessHeader'
import StageList from './StageList'
import useProcessPlayback from './useProcessPlayback'

export default function LunarProcess({ process, chapter }) {
  const missionId = chapter || process.defaultMission
  const mission = process.missions.find((item) => item.id === missionId) ?? process.missions[0]
  const playback = useProcessPlayback(mission.stages.length, mission.id)
  const { activeIndex, select } = playback
  const stage = mission.stages[activeIndex]
  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--lunar">
      <ProcessHeader process={process} />
      <div className="lunar-mission-tabs" aria-label="选择探月任务">
        {process.missions.map((item) => (
          <button className={item.id === mission.id ? 'active' : ''} type="button" aria-pressed={item.id === mission.id} onClick={() => replaceRoute('#hall/chang-e/' + item.id, true)} key={item.id}>
            <strong>{item.name}</strong><span>{item.summary}</span>
          </button>
        ))}
      </div>
      <StageControls playback={playback} />
      <div className="lunar-process-visual" data-stage-visual="">
        <LunarDiagram mission={mission} stage={stage} />
        <div className="lunar-active-stage"><span>{mission.name} · {String(activeIndex + 1).padStart(2, '0')}</span><strong>{stage.title}</strong><p>{stage.description}</p></div>
        {mission.stats && <div className="lunar-stats">{mission.stats.map((stat) => <span key={stat.label}>{stat.label}<strong>{stat.value}</strong></span>)}</div>}
      </div>
      <StageList stages={mission.stages} activeIndex={activeIndex} onSelect={select} compact />
    </section>
  )
}
