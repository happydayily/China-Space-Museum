import ImageViewer from '../../components/ImageViewer/ImageViewer'
import { getAssetById } from '../../utils/assetRegistry'
import { Brand, HallLinks, MuseumSearch } from '../../components/MuseumNav'
import halls from '../../data/halls.json'
import LaunchCapabilityStory from '../../components/GrandHallStories/LaunchCapabilityStory'
import SatelliteNetworkStory from '../../components/GrandHallStories/SatelliteNetworkStory'
import HumanSpaceflightStory from '../../components/GrandHallStories/HumanSpaceflightStory'
import LunarExplorationStory from '../../components/GrandHallStories/LunarExplorationStory'
import PlanetaryScaleStory from '../../components/GrandHallStories/PlanetaryScaleStory'

const stories = {
  'access-to-space': LaunchCapabilityStory,
  'space-based-china': SatelliteNetworkStory,
  'humans-in-space': HumanSpaceflightStory,
  'to-the-moon': LunarExplorationStory,
  'toward-planets': PlanetaryScaleStory,
}

const covers = {
  'access-to-space': ['open-tianwen1-launch-2020', '2020 · 长征五号遥四搭载天问一号升空', '从发射场到深空，火箭能把多重的航天器送到多远？'],
  'space-based-china': ['collected-origin-one-16c335bfed1c', '东方红一号卫星展品 · 呼和浩特', '从接收一段乐曲，到每天用手机导航，卫星如何走进生活？'],
  'humans-in-space': ['curated-shenzhou5-yang-liwei-2003', '2003 · 杨利伟在神舟五号飞船内', '从独自飞行二十一小时，到多人在轨生活半年，太空家园是怎样建成的？'],
  'to-the-moon': ['asset-change-6', '2024 · 嫦娥六号着陆器与上升器在月球背面', '月球挡住了地球的信号，我们怎样在月背着陆，再把样品带回来？'],
  'toward-planets': ['curated-tianwen-16526f52a3ea', '2021 · 祝融号与着陆平台在火星上的合影', '当一条指令要飞行几分钟，探测器怎样自己选择落脚点？'],
}

export default function GrandHallPage({ hall, origin, onBack, onOpenMission }) {
  const [assetId, caption, question] = covers[hall.id]
  const Story = stories[hall.id]
  const missions = halls.filter((mission) => mission.grandHallId === hall.id)

  return (
    <main className={`grand-hall-page grand-hall-page--${hall.id}`} style={{ '--hall-color': hall.color }}>
      <nav className="hall-page-nav">
        <button type="button" onClick={onBack}>← 返回{origin === 'tour' ? '八站导览' : origin === 'timeline' ? '历史年表' : '序厅'}</button>
        <Brand />
        <MuseumSearch />
      </nav>
      <header className="hall-opening" id="story-overview">
        <div>
          <span className="section-kicker">第 {hall.index} 展厅　／　{hall.period}</span>
          <h1>{hall.name}</h1>
          <p>{question}</p>
        </div>
        <ImageViewer asset={getAssetById(assetId)} variant="cover" caption={caption} />
      </header>
      {Story ? <Story hall={hall} nodes={hall.nodes} missions={missions} onOpenMission={onOpenMission} /> : null}
      <HallLinks hall={hall} />
      <footer className="footer"><span>中国航天发展史数字博物馆</span><span>{hall.name} · 主题展厅</span></footer>
    </main>
  )
}
