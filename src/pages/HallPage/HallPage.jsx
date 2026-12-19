import { Brand, MuseumSearch } from '../../components/MuseumNav'
import { visit } from '../../utils/navigation'
import MissionHall from '../../components/MissionHall/MissionHall'
import grandHalls from '../../data/grandHalls.json'

export default function HallPage({ hall, origin, chapter }) {
  const grandHall = grandHalls.find((item) => item.id === hall.grandHallId)

  const from = grandHalls.find(item => item.id === origin)
  const label = origin === 'tour' ? '八站导览' : origin === 'timeline' ? '历史年表' : (from || grandHall).name
  const goBack = () => origin ? history.back() : visit('#grand-hall/' + hall.grandHallId)

  return (
    <div className="hall-page">
      <nav className="hall-page-nav">
        <button type="button" onClick={goBack}>← 返回{label}</button>
        <Brand />
        <MuseumSearch />
      </nav>
      <div className="mission-breadcrumb"><span>中国航天发展史</span><b>/</b><span>{grandHall?.name || '任务详情'}</span><b>/</b><strong>{hall.name}</strong></div>
      <MissionHall hall={hall} grandHall={grandHall} chapter={chapter} />
      <nav className="hall-links" aria-label="继续参观">
        <button type="button" onClick={goBack}>← 返回{label}</button>
        <button type="button" onClick={() => visit('#halls')}>全部展厅 →</button>
      </nav>
      <footer className="footer">
        <span>中国航天发展史数字博物馆</span>
        <span>{hall.name} · 任务档案</span>
      </footer>
    </div>
  )
}
