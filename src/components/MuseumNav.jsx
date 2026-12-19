import { lazy, Suspense, useRef, useState } from 'react'
import assets from '../data/assets.json'
import grandHalls from '../data/grandHalls.json'
import missions from '../data/halls.json'
import timeline from '../data/timeline.json'
import { followLink } from '../utils/navigation'

const PhotoDialog = lazy(() => import('./ImageViewer/ImageViewer').then(module => ({ default: module.PhotoDialog })))

export function Brand() {
  return (
    <a className="brand" href="#" onClick={e => followLink(e)} aria-label="中国航天数字博物馆首页">
      <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="24" cy="24" r="15.5" />
        <ellipse cx="24" cy="24" rx="24" ry="7.5" transform="rotate(-37 24 24)" />
        <path d="M26 13v13l-9 7" strokeWidth="2.3" />
        <circle cx="40" cy="10" r="3" fill="currentColor" />
      </svg>
      <span>中国航天<em>数字博物馆</em></span>
    </a>
  )
}

const directory = [
  ...grandHalls.map(h => ({
    title: h.name, group: '展厅 ' + h.index, info: h.subtitle,
    text: [h.hallWhyItMatters, ...h.nodes.map(node => node.name)].join(' '), href: '#grand-hall/' + h.id,
  })),
  ...missions.map(m => ({
    title: m.name, group: '任务档案', info: m.year, text: m.introduction, href: '#hall/' + m.id,
  })),
]
const events = timeline.map(item => ({
  title: item.title, group: item.year, info: item.category, text: item.description, href: item.destination,
}))
const photos = assets.filter(asset => asset.localPath).map(asset => ({
  title: asset.name, group: '展图', info: asset.exhibitType, asset,
  text: [asset.description, asset.keywords, asset.year].join(' '),
}))
const index = [
  ...directory, ...events,
  { title: '鹊桥中继通信', group: '展厅章节', info: '奔向月球', text: '月球背面通信 月背通信', href: '#grand-hall/to-the-moon/lunar-evidence' },
  { title: '长征火箭运力比较', group: '展厅章节', info: '进入太空', text: '长征十号 运载火箭 火箭谱系', href: '#grand-hall/access-to-space/launch-core' },
  ...photos,
]

const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s/g, '')

export function MuseumSearch() {
  const modal = useRef(null)
  const [query, setQuery] = useState('')
  const [photo, setPhoto] = useState(null)
  const term = normalize(query)
  const results = term
    ? index.filter(item => normalize([item.title, item.group, item.info, item.text].join(' ')).includes(term))
        .sort((a, b) => Number(normalize(b.title).includes(term)) - Number(normalize(a.title).includes(term)))
    : directory
  const matches = results.filter(item => item.asset).map(({ asset }) => ({ asset }))

  function openSearch() {
    const dialog = modal.current
    if (!dialog || dialog.open) return
    setQuery('')
    dialog.showModal()
    dialog.querySelector('input').focus()
  }

  return (
    <div className="museum-search">
      <button type="button" className="search-trigger" onClick={openSearch} aria-haspopup="dialog" aria-label="全馆检索">
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
        <span>全馆检索</span>
      </button>
      <dialog ref={modal} aria-label="全馆检索" onClick={e => { if (e.target === modal.current) modal.current.close() }}>
        <div className="search-panel">
          <div>
            <input type="search" value={query} aria-label="搜索展厅、任务、展图或年份" placeholder="搜展厅、任务、展图或年份"
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                // Closing the dialog restores focus to its trigger before keyup.
                e.preventDefault()
                modal.current.querySelector('li :is(a,button)')?.click()
              }} />
            <button type="button" onClick={() => modal.current.close()}>关闭</button>
          </div>
          <p role="status">{term ? (results.length ? '找到 ' + results.length + ' 项' : '未找到相关展项，试试“神舟”或“2024”。') : '五座主题展厅与五份任务档案'}</p>
          <ul key={term}>
            {results.map(({ title, group, info, href, asset }) => {
              const caption = <><span>{group}</span><strong>{title}</strong><small>{info}</small><b aria-hidden="true">↗</b></>
              return (
                <li key={group + title}>
                  {asset
                    ? <button type="button" aria-haspopup="dialog" onClick={() => setPhoto(matches.findIndex(m => m.asset === asset))}>{caption}</button>
                    : <a href={href} onClick={e => { modal.current.close(); followLink(e) }}>{caption}</a>}
                </li>
              )
            })}
          </ul>
        </div>
      </dialog>
      {photo !== null && (
        <Suspense fallback={<span role="status">正在打开展图…</span>}>
          <PhotoDialog items={matches} index={photo} onSelect={setPhoto} onClose={() => setPhoto(null)} />
        </Suspense>
      )}
    </div>
  )
}

export function EntranceNav() {
  return (
    <header className="topbar">
      <Brand />
      <nav aria-label="序厅导航">
        <a href="#halls" onClick={e => followLink(e)}>主题展厅</a>
        <a href="#timeline" onClick={e => followLink(e)}>历史年表</a>
        <MuseumSearch />
      </nav>
    </header>
  )
}

export function HallLinks({ hall }) {
  const index = grandHalls.indexOf(hall)
  const next = grandHalls[index + 1]
  const prev = grandHalls[index - 1]
  return (
    <nav className="hall-links" aria-label="继续参观">
      <a href={prev ? '#grand-hall/' + prev.id : '#halls'} onClick={e => followLink(e)}>
        <span>{prev ? '上一厅 · ' + prev.index : '序厅'}</span>← {prev?.name || '选择展厅'}
      </a>
      <a href={next ? '#grand-hall/' + next.id : '#timeline'} onClick={e => followLink(e)}>
        <span>{next ? '下一厅 · ' + next.index : '回到序厅'}</span>{next?.name || '历史年表'} →
      </a>
    </nav>
  )
}
