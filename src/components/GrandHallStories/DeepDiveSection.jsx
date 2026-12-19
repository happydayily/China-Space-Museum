import AssetMedia from '../AssetMedia/AssetMedia'
import StoryMedia from '../StoryMedia/StoryMedia'
import { getAssetById } from '../../utils/assetRegistry'

const deepDiveCopy = {
  launch: {
    label: '火箭与载荷',
    title: '从第一颗卫星到深空探测器',
    intro: '这份报纸记录了第一颗卫星升空的消息。再看飞船模型和火箭转运照片，找找后来火箭要送上天的东西有多大。',
  },
  satellite: {
    label: '卫星应用',
    title: '从太空观测到地面服务',
    intro: '卫星送回的时间信号、云图和地表影像，分别解决了哪些难题？',
  },
  human: {
    label: '飞船与空间站',
    title: '从首次飞行到长期驻留',
    intro: '从整船模型、核心舱展示舱和舱内实景，观察航天员的工作空间如何变化。',
  },
  lunar: {
    label: '月球探测',
    title: '从月球轨道到月背着陆区',
    intro: '从全月影像图到月背着陆器，沿着展品去看探测器越来越靠近月面。',
  },
  planetary: {
    label: '深空探测',
    title: '从地球启程，在火星着陆',
    intro: '为什么飞往火星要等发射窗口？抵达以后，祝融号又怎样在没有人实时指挥的情况下避开障碍？',
  },
}

function DeepDiveVisual({ item, label }) {
  const asset = item.assetId ? getAssetById(item.assetId) : null
  if (asset?.localPath) return <AssetMedia asset={asset} label={label} />

  return (
    <div className="deep-dive-schematic">
      <svg viewBox="0 0 560 330" role="img" aria-label={item.diagramLabel + '示意'}>
        <text x="26" y="40" fontSize="19" fill="#e9bc82">{item.diagramLabel} · 示意</text>
        {item.diagram === 'relay' ? (
          <g fill="#d1e5ec" textAnchor="middle" fontSize="20">
            <path d="M85 208H380" stroke="#7992a5" strokeDasharray="7 6" strokeWidth="2" />
            <path d="M85 208L460 85L380 208" fill="none" stroke="#ebc385" strokeWidth="3" />
            <circle cx="85" cy="208" r="46" fill="#417eaa" />
            <circle cx="336" cy="208" r="44" fill="#a6b0b9" />
            <circle cx="380" cy="208" r="6" fill="#efbc76" />
            <rect x="423" y="78" width="74" height="14" fill="#5381a0" />
            <rect x="449" y="73" width="22" height="24" fill="#efbc76" />
            <text x="85" y="292">地球</text><text x="336" y="292">月球</text>
            <text x="460" y="55">鹊桥中继星</text><text x="458" y="216">嫦娥四号</text>
            <text x="188" y="195" fill="#abc0d0" fontSize="16">信号受阻</text>
          </g>
        ) : item.diagram === 'constellation' ? (
          <g transform="translate(280 180)" stroke="#88c9de" fill="none">
            {[-45, 0, 45].map(angle => <g key={angle} transform={'rotate(' + angle + ')'}>
              <ellipse rx="175" ry="66" />
              <path d="M175 0H-175" strokeDasharray="5 6" strokeOpacity=".48" />
              {[-175,175].map(x => <g key={x} transform={'translate(' + x + ')'}>
                <rect x="-24" y="-6" width="48" height="12" fill="#366388" />
                <rect x="-7" y="-9" width="14" height="18" fill="#efc891" />
              </g>)}
            </g>)}
            <circle r="48" fill="#244c67" /><text x="0" y="7" textAnchor="middle" fill="#fff" stroke="none" fontSize="19">地球</text>
          </g>
        ) : item.diagram === 'clouds' ? (
          <g>
            {[0,1,2].map(i => <g key={i} transform={'translate(' + (96+i*184) + ' 176)'}>
              <rect x="-80" y="-90" width="160" height="176" fill="#15354c" />
              <path d="M-80 20L-51 25L-44-18L-12-40L11-90" stroke="#92bad0" fill="none" />
              <g transform={'translate(' + (45-i*28) + ' ' + (38-i*26) + ')'}>
                {[0,120,240].map(angle => <path key={angle} d="M0 4Q-18-10 8-21T38-58Q36-18 10-8T0 4" transform={'rotate(' + angle + ')'} fill="#d2e7ef" />)}
                <circle r="5" fill="#ffd595" />
              </g>
              <text y="122" fill="#bed9e6" textAnchor="middle" fontSize="18">{['初始','三小时后','六小时后'][i]}</text>
            </g>)}
          </g>
        ) : (
          <g>
            <path d="M85 190Q310 -40 475 173" stroke="#e3aa78" strokeWidth="2" fill="none" strokeDasharray="6 8" />
            <circle cx="85" cy="190" r="38" fill="#407393" />
            <ellipse cx="85" cy="190" rx="70" ry="24" stroke="#d8ecef" fill="none" transform="rotate(-23 85 190)" />
            <circle cx="475" cy="173" r="24" fill="#bd7054" />
            <text x="85" y="270" fontSize="19" textAnchor="middle" fill="#fff">地月空间</text>
            <text x="475" y="270" fontSize="19" textAnchor="middle" fill="#fff">行星际空间</text>
          </g>
        )}
      </svg>
    </div>
  )
}

export default function DeepDiveSection({ id = 'deep-dive', variant, layout = variant, hall, items, onOpenMission }) {
  const copy = deepDiveCopy[variant] ?? deepDiveCopy.launch
  return (
    <section className={`deep-dive deep-dive--${variant} deep-dive--layout-${layout}`} id={id} data-depth="second-layer" aria-labelledby={`${id}-heading`}>
      <div className="deep-dive-heading">
        <span className="section-kicker">重点展品 · {copy.label}</span>
        <h2 id={`${id}-heading`}>{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <div className="deep-dive-items">
        {items.slice(0, 3).map((item, index) => (
          <article className={`deep-dive-item deep-dive-item--${item.kind || (item.assetId ? 'image' : 'diagram')}`} data-exhibit-index={index + 1} key={item.title}>
            <div className="deep-dive-meta"><b>{String(index + 1).padStart(2, '0')}</b><time>{item.year}</time></div>
            <DeepDiveVisual item={item} label={item.visualLabel || item.title} />
            <div className="deep-dive-copy">
              <span>{item.label}</span>
              <h3>{item.title}</h3>
              {item.metric ? <strong>{item.metric}</strong> : null}
              <p>{item.description}</p>
              {item.mediaIds?.length ? <StoryMedia ids={item.mediaIds} mode={item.mediaMode || 'compact'} color={hall.color} /> : null}
              {item.missionId && onOpenMission ? <button type="button" onClick={() => onOpenMission(item.missionId)}>{item.missionLabel || '进入任务详情'} ↗</button> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
