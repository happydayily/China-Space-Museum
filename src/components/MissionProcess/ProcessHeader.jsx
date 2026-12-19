export default function ProcessHeader({ process, playback }) {
  const { activeIndex, length, select, playing, toggle } = playback
  return (
    <header className="process-header">
      <div>
        <span className="section-kicker">{process.kicker}</span>
        <h2>{process.title}</h2>
        <div className="stage-controls" role="group" aria-label="任务演示控制">
          <button type="button" onClick={() => select(activeIndex - 1)} aria-label="上一步">←</button>
          <span>{activeIndex + 1} / {length}</span>
          <button type="button" onClick={() => select(activeIndex + 1)} aria-label="下一步">→</button>
          <button type="button" onClick={toggle}>{playing ? '暂停演示' : '播放演示'}</button>
        </div>
      </div>
      <p>{process.description}</p>
    </header>
  )
}
