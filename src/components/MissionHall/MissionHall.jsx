import ImageViewer from '../ImageViewer/ImageViewer'
import MissionProcess from '../MissionProcess/MissionProcess'
import OfficialMedia from '../OfficialMedia/OfficialMedia'
import { getAssetById, getAssetsByIds } from '../../utils/assetRegistry'

export default function MissionHall({ hall, grandHall, chapter }) {
  const mainAsset = getAssetById(hall.mainAssetId)
  const secondaryAssets = getAssetsByIds(hall.secondaryAssetIds)
  const technicalAssets = getAssetsByIds(hall.technicalAssetIds)
  const gallery = [...secondaryAssets, ...technicalAssets]
  const narrativeAsset = mainAsset ?? secondaryAssets[0] ?? technicalAssets[0]

  return (
    <main className="mission-hall" style={{ '--hall-color': hall.color }}>
      <header className="mission-hall-hero">
        <div>
          <span className="section-kicker">重点展项 · {grandHall?.name || hall.period}</span>
          <h1>{hall.name}</h1>
        </div>
        <div className="mission-hall-year">{hall.year}</div>
        <p>{hall.tagline}</p>
      </header>

      <section className="mission-hall-grid">
        <div className="mission-hall-feature">
          <ImageViewer asset={mainAsset} label={hall.name} />
          <div className="mission-hall-intro">
            <span>{hall.photoNote}</span>
            <p>{hall.introduction}</p>
          </div>
        </div>

        <aside className="technical-archive">
          <span className="section-kicker">展品解读</span>
          <h2>{hall.question}</h2>
          <dl>
            <div><dt>看点</dt><dd>{hall.whyItMatters}</dd></div>
            <div><dt>历史意义</dt><dd>{narrativeAsset?.historicalImportance || '相关历史档案尚未公开'}</dd></div>
            <div><dt>技术突破</dt><dd>{narrativeAsset?.technicalAchievement || '相关技术档案尚未公开'}</dd></div>
          </dl>
        </aside>
      </section>

      {gallery.length > 0 && (
        <section className="secondary-collection">
          <div className="section-heading">
            <span className="section-kicker">展品图录 · {String(gallery.length).padStart(2, '0')} 件</span>
            <h2>{technicalAssets.length ? '任务影像与技术图解' : '任务现场与实物'}</h2>
          </div>
          <div className="secondary-grid">
            {gallery.map(asset => (
              <ImageViewer asset={asset} variant={asset.width / asset.height > 4 ? 'panorama' : 'card'} key={asset.id} />
            ))}
          </div>
        </section>
      )}

      <MissionProcess hall={hall} chapter={chapter} />
      <OfficialMedia mission={hall.id} color={hall.color} />
    </main>
  )
}
