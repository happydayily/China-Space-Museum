import ImageViewer from '../ImageViewer/ImageViewer'
import { findAssetSourceRecord } from '../../utils/assetRegistry'

const statusLabels = {
  'local-approved': '按开放许可展示',
  'link-only': '仅保留官方外链',
  'review-needed': '待版权复核',
}

const mediaLabels = {
  'official-image': '官方图片',
  'official-report': '官方通报',
  'official-video': '官方视频',
  'open-license-image': '开放许可影像',
  'mission-image': '任务影像',
  archive: '历史档案',
  '官方图片': '官方图片',
  '官方视频': '官方视频',
  '官方图集': '官方图片',
  '官方回顾': '官方资料',
}

function SourceDetails({ item, type, source, url, credit }) {
  const title = item.sourceTitle || item.title || item.name
  const usageStatus = item.usageStatus || 'link-only'
  return (
    <details className="official-media-details">
      <summary>授权与来源登记</summary>
      <dl>
        {type ? <div><dt>资料类型</dt><dd>{type}</dd></div> : null}
        {source ? <div><dt>来源机构</dt><dd>{source}</dd></div> : null}
        {title ? <div><dt>原始标题</dt><dd>{title}</dd></div> : null}
        {credit.attribution && <div><dt>署名</dt><dd>{credit.attribution}</dd></div>}
        {credit.license && <div><dt>许可</dt><dd>{credit.license}</dd></div>}
        {credit.licenseNote && <div><dt>使用说明</dt><dd>{credit.licenseNote}</dd></div>}
        <div><dt>使用状态</dt><dd>{statusLabels[usageStatus] || usageStatus}</dd></div>
        {url ? <div><dt>来源页面</dt><dd><a href={url} target="_blank" rel="noreferrer">打开来源页面 ↗</a></dd></div> : null}
        {credit.licenseUrl && <div><dt>许可页面</dt><dd><a href={credit.licenseUrl} target="_blank" rel="noreferrer">打开许可页面 ↗</a></dd></div>}
      </dl>
    </details>
  )
}

export default function OfficialMediaCard({ item, mode = item.displayMode || 'compact' }) {
  const type = mediaLabels[item.displayLabel || item.type || item.mediaType] || '官方资料'
  const credit = findAssetSourceRecord(item) || item
  const source = credit.source_name || item.source || item.sourceName || '官方机构'
  const url = credit.source_url || item.url || item.sourceUrl
  const title = item.title || item.name || item.sourceTitle
  const hasImage = item.localPath && mode === 'feature'
  return (
    <article className={'official-media-card official-media-card--' + mode}>
      {hasImage && <ImageViewer asset={item} variant="exhibit" />}
      <div className="official-media-copy">
        <div className="official-media-source-line">
          <span>{source}{item.year ? ' · ' + item.year + (item.localPath ? ' 年发布' : '') : ''}</span>
          {url && <a href={url} target="_blank" rel="noreferrer" aria-label={'查看来源 · ' + title}>查看来源 ↗</a>}
        </div>
        <h3>{url ? <a href={url} target="_blank" rel="noreferrer">{title}</a> : title}</h3>
        {item.description && !hasImage && <p>{item.description}</p>}
        <SourceDetails item={item} type={type} source={source} url={url} credit={credit} />
      </div>
    </article>
  )
}
