import { CrewDiagram } from './MissionDiagrams'
import ProcessHeader, { StageControls } from './ProcessHeader'
import StageList from './StageList'
import useProcessPlayback from './useProcessPlayback'

export default function CrewedOrbitProcess({ process }) {
  const playback = useProcessPlayback(process.stages.length)
  const { activeIndex, select } = playback
  const activeStage = process.stages[activeIndex]

  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--crewed">
      <ProcessHeader process={process} />
      <div className="process-stats">
        {process.stats.map((stat) => <div key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong></div>)}
      </div>
      <StageControls playback={playback} />
      <div className="crewed-process-layout">
        <div className="crew-orbit-visual" data-stage-visual="">
          <CrewDiagram stage={activeStage} />
          <div className="active-stage-readout"><span>{String(activeIndex + 1).padStart(2, '0')}</span><strong>{activeStage.title}</strong><p>{activeStage.description}</p></div>
        </div>
        <StageList stages={process.stages} activeIndex={activeIndex} onSelect={select} compact />
      </div>
    </section>
  )
}
