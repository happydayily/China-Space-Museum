import { lazy, Suspense } from 'react'
import Timeline from './components/Timeline/Timeline'
import TechTree from './components/TechTree/TechTree'
import DevelopmentLines from './components/DevelopmentLines/DevelopmentLines'
import { EntranceNav } from './components/MuseumNav'
import Observatory from './components/SpaceScene/Observatory'
import { followLink, RoutePosition, useMuseumRoute, visit } from './utils/navigation'

const GuidedTour = lazy(() => import('./components/ImageViewer/GuidedTour'))
const HallPage = lazy(() => import('./pages/HallPage/HallPage'))
const GrandHallPage = lazy(() => import('./pages/GrandHallPage/GrandHallPage'))

export default function App() {
  const route = useMuseumRoute()
  const { hall, mission, chapter, origin } = route
  let page
  if (mission) {
    page = <HallPage key={mission.id} hall={mission} chapter={chapter} origin={origin} />
  } else if (hall) {
    page = <GrandHallPage key={hall.id} hall={hall} origin={origin} onBack={() => ['timeline','tour'].includes(origin) ? history.back() : visit('#halls')}
      onOpenMission={id => visit('#hall/' + id, hall.id)} />
  } else {
    page = <Home expanded={route.expanded} tour={route.tour} origin={origin} />
  }
  return (
    <Suspense fallback={<main className="route-loading" aria-live="polite">正在加载展厅…</main>}>
      {page}
      <RoutePosition route={route} />
    </Suspense>
  )
}

function Home({ expanded, tour, origin }) {
  return (
    <main className="museum-shell">
      <EntranceNav />
      {tour && <GuidedTour stop={tour} origin={origin} />}
      <section className="hero museum-hero" aria-label="序厅">
        <div className="museum-hero-copy">
          <p className="eyebrow">1956 — 2026</p>
          <h1>中国航天发展史</h1>
          <p>从东方红一号传回的乐曲，<br />到天问二号采集的小行星样品。</p>
          <div className="hero-links">
            <a className="primary-button" href="#halls" onClick={e => followLink(e)}>自由参观 <span aria-hidden="true">↓</span></a>
            <a href="#tour/1" onClick={e => followLink(e, 'entrance')}>八站导览 <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <Observatory active={!tour} />
      </section>

      <section className="museum-entrance" id="halls">
        <DevelopmentLines onEnter={id => visit('#grand-hall/' + id)} />
      </section>

      <section className="museum-prologue" aria-labelledby="prologue-heading">
        <div className="prologue-heading">
          <span className="section-kicker">入馆导言</span>
          <h2 id="prologue-heading">中国航天，<br />一步步走得更远。</h2>
        </div>
        <div className="prologue-register">
          <article><time>1956</time><h3>中国航天起步</h3><p>国防部第五研究院在北京成立，钱学森担任院长。</p></article>
          <article><time>1970</time><h3>进入地球轨道</h3><p>长征一号将东方红一号送入轨道，中国有了第一颗人造地球卫星。</p></article>
          <article><time>2003</time><h3>把人送入太空</h3><p>杨利伟乘神舟五号绕地球飞了十四圈，第二天在内蒙古着陆。</p></article>
          <article><time>2024</time><h3>从月背带回样品</h3><p>嫦娥六号首次把月球背面的样品带回地球。</p></article>
        </div>
      </section>

      <Timeline expanded={expanded} />
      <TechTree />
      <footer className="footer">
        <span>中国航天发展史数字博物馆</span>
        <a href="https://github.com/happydayily/China-Space-Museum" target="_blank" rel="noreferrer">项目源码 ↗</a>
        <a href={import.meta.env.PROD ? import.meta.env.BASE_URL + 'licenses.txt' : 'https://github.com/happydayily/China-Space-Museum/blob/main/LICENSE'} target="_blank" rel="noreferrer">代码许可 ↗</a>
        <a href="https://github.com/happydayily/China-Space-Museum/blob/main/docs/media-rights.md" target="_blank" rel="noreferrer">图片版权与来源 ↗</a>
        <a href="#" onClick={e => followLink(e)}>回到顶部 ↑</a>
      </footer>
    </main>
  )
}
