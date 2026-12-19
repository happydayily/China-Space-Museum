import { StationDiagram } from './MissionDiagrams'
import ProcessHeader, { StageControls } from './ProcessHeader'
import StageList from './StageList'
import useProcessPlayback from './useProcessPlayback'

export default function StationAssemblyProcess({ process }) {
  const playback = useProcessPlayback(process.stages.length)
  const { activeIndex, select } = playback
  const activeStage = process.stages[activeIndex]

  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--station">
      <ProcessHeader process={process} />
      <StageControls playback={playback} />
      <div className="station-process-layout">
        <div className="station-assembly" data-stage-visual="">
          <StationDiagram stage={activeStage} />
          <div className="station-active-stage"><span>{String(activeIndex + 1).padStart(2, '0')}</span><strong>{activeStage.title}</strong><p>{activeStage.description}</p></div>
        </div>
        <StageList stages={process.stages} activeIndex={activeIndex} onSelect={select} compact />
      </div>
    </section>
  )
}
