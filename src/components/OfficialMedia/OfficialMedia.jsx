import mediaLinks from '../../data/mediaLinks.json'
import assets from '../../data/assets.json'
import OfficialMediaCard from '../OfficialMediaCard/OfficialMediaCard'

export default function OfficialMedia({ mission, hallId, color }) {
  const linkedMedia = mediaLinks.filter((item) => (mission && item.mission === mission) || (hallId && item.hallId === hallId))
  const imageMedia = assets
    .filter((item) => hallId && item.hallId === hallId && item.usageStatus)
    .map((item) => ({
      ...item,
      title: item.sourceTitle || item.name,
      type: item.mediaType || 'official-image',
      source: item.sourceName,
      url: item.sourceUrl,
    }))
  const links = [...imageMedia, ...linkedMedia]
  if (!links.length) return null

  return (
    <section className="official-media" style={{ '--hall-color': color }}>
      <header className="official-media-heading">
        <div><span className="section-kicker">延伸阅读</span><h2>任务原始资料</h2></div>
        <p>选择资料标题，在新窗口查看官方报道、影像或专题。</p>
      </header>
      <div className="official-media-grid">
        {links.map((item, index) => <OfficialMediaCard item={item} index={index} mode={item.displayMode || 'feature'} key={item.id} />)}
      </div>
    </section>
  )
}
