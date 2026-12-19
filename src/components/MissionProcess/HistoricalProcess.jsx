import { getAssetById, resolveAssetSource } from '../../utils/assetRegistry'
import ProcessHeader, { StageControls } from './ProcessHeader'
import StageList from './StageList'
import useProcessPlayback from './useProcessPlayback'

export default function HistoricalProcess({ process }) {
  const playback = useProcessPlayback(process.stages.length)
  const { activeIndex, select } = playback
  const archive = getAssetById('curated-dongfanghong-1-news-1970')
  const archiveUrl = resolveAssetSource(archive)

  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--historical">
      <ProcessHeader process={process} />
      <StageControls playback={playback} historical />
      <div className="historical-process-layout">
        <div className="historical-archive-card" data-stage-visual="">
          {archiveUrl && <img src={archiveUrl} alt={archive.description} />}
          <div>
            <span>第 {activeIndex + 1} 步 · {process.stages[activeIndex].title}</span>
            <strong>{archive.name}</strong>
            <p>{process.stages[activeIndex].description}</p>
          </div>
        </div>
        <StageList stages={process.stages} activeIndex={activeIndex} onSelect={select} />
      </div>
    </section>
  )
}
