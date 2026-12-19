import timeline from '../../data/timeline.json'
import { followLink } from '../../utils/navigation'

const highlights = timeline.filter(item => item.featured)
const primaryIds = new Set(['dongfanghong-1-1970', 'shenzhou-5-2003', 'tianwen-1-2021'])

export default function Timeline({ expanded }) {
  const items = expanded ? timeline : highlights

  return (
    <section className="timeline-section timeline-section--compact" id="timeline">
      <div className="timeline-heading">
        <div className="section-heading">
          <span className="section-kicker">历史年表 · {items.length} 个节点</span>
          <h2>中国航天关键时刻</h2>
        </div>
        <a href={expanded ? '#timeline' : '#timeline/all'} onClick={e => followLink(e)} aria-expanded={expanded}>
          {expanded ? '仅看精选' : '展开全部 ' + timeline.length + ' 个节点'} {expanded ? '−' : '＋'}
        </a>
      </div>
      <div className={expanded ? 'timeline-list' : 'timeline-compact-grid timeline-compact-wall'}>
        {!expanded && <div className="timeline-wall-rule" aria-hidden="true" />}
        {items.map(item => (
          <article data-emphasis={primaryIds.has(item.id) ? 'major' : 'supporting'} key={item.id}>
            <time>{item.year}</time>
            <span className="timeline-wall-index">{item.category}</span>
            <i className="timeline-wall-marker" aria-hidden="true" />
            <div>
              <h3><a href={item.destination} onClick={e => followLink(e, 'timeline')}>{item.title} <span aria-hidden="true">↗</span></a></h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
