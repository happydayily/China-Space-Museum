import { MarsDiagram } from './MissionDiagrams'
import ProcessHeader, { StageControls } from './ProcessHeader'
import useProcessPlayback from './useProcessPlayback'

export default function MarsProcess({ process }) {
  const stages = process.chapters.flatMap((chapter) => chapter.stages.map((stage) => ({ ...stage, chapterId: chapter.id })))
  const playback = useProcessPlayback(stages.length)
  const { activeIndex, select } = playback
  const activeStage = stages[activeIndex]

  return (
    <section ref={playback.container} data-playing={playback.playing} className="mission-process mission-process--mars">
      <ProcessHeader process={process} />
      <StageControls playback={playback} />
      <div className="mars-visual" data-stage-visual="">
        <MarsDiagram stage={activeStage} />
        <div className="mars-stage-readout"><span>{String(activeIndex + 1).padStart(2, '0')}</span><strong>{activeStage.title}</strong><p>{activeStage.description}</p></div>
      </div>
      <div className="mars-chapters">
        {process.chapters.map((chapter) => {
          const chapterIndexes = stages.map((stage, index) => stage.chapterId === chapter.id ? index : -1).filter((index) => index >= 0)
          const isActive = chapter.id === activeStage.chapterId
          return (
            <article className={isActive ? 'active' : ''} key={chapter.id}>
              <header><span>{chapter.title}</span><p>{chapter.description}</p></header>
              <ol>
                {chapterIndexes.map((index) => (
                  <li className={index === activeIndex ? 'active' : ''} key={stages[index].id}>
                    <button type="button" onClick={() => select(index)} aria-current={activeIndex === index ? 'step' : undefined}>
                      <span>{String(index + 1).padStart(2, '0')}</span><strong>{stages[index].title}</strong>
                    </button>
                  </li>
                ))}
              </ol>
            </article>
          )
        })}
      </div>
    </section>
  )
}
