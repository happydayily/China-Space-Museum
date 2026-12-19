import ArchiveNote from './ArchiveNote'
import AssetMedia from '../AssetMedia/AssetMedia'
import StoryMedia from '../StoryMedia/StoryMedia'
import StoryTour from './StoryTour'
import DeepDiveSection from './DeepDiveSection'
import { getAssetById } from '../../utils/assetRegistry'

export default function HumanSpaceflightStory({ hall, nodes, missions, onOpenMission }) {
  const shenzhou = missions.find((mission) => mission.id === 'shenzhou5')
  const station = missions.find((mission) => mission.id === 'tiangong')
  return (
    <div className="story-page story-page--human">
      <StoryTour hallId={hall.id} items={[{ id: 'story-why', label: '展厅导言' }, { id: 'human-core', label: '飞行历程' }, { id: 'deep-dive', label: '在轨生活' }, { id: 'story-next', label: '展望' }]} />
      <section className="story-why" id="story-why"><span className="section-kicker">展厅导言</span><p>{hall.hallWhyItMatters}</p></section>
      <section className="grand-story grand-story--human" id="human-core">
        <div className="story-heading">
          <span className="section-kicker">载人航天三章</span>
          <h2>从第一次飞天，<br />到在太空安家</h2>
          <p>神舟五号绕地球飞了十四圈。如今，航天员要在空间站工作和生活约半年。多出来的每一天，都需要可靠的补给、维护和地面支持。</p>
        </div>
        <ArchiveNote id="project-921" />
        <div className="human-chapters">
          <article>
            <span>第一章 · 1992—2002</span>
            <h3>试飞与返回</h3>
            <p>把人送上天之前，飞船要先独立走完全程。神舟一号到四号的四次无人飞行，逐步验证了入轨、在轨运行和安全返回。</p>
          </article>
          <article>
            <span>第二章 · 2003—2016</span>
            <h3>从舱内到舱外</h3>
            <p>杨利伟乘神舟五号飞入太空。五年后，翟志刚从神舟七号的舱门迈出第一步。随后的交会对接让航天员能在两个航天器间往来。</p>
            {shenzhou && <button type="button" onClick={() => onOpenMission(shenzhou.id)}>神舟五号任务档案 ↗</button>}
          </article>
          <article>
            <span>第三章 · 2021—至今</span>
            <h3>轨道上的家</h3>
            <p>天和核心舱提供生活空间，问天和梦天实验舱带来更多科研设备。神舟飞船接送乘组，天舟货运飞船送来物资和推进剂。</p>
            {station && <button type="button" onClick={() => onOpenMission(station.id)}>中国空间站任务档案 ↗</button>}
          </article>
        </div>
        <div className="station-portrait" id="human-evidence">
          <AssetMedia asset={getAssetById('curated-tiangong-0e4562ea9470')} label="中国空间站完整组合体" />
          <div>
            <span className="section-kicker">从飞船回望空间站</span>
            <h3>认一认三个舱</h3>
            <p>沿着照片中央的竖轴找到天和核心舱。与它垂直相接的两座实验舱向两侧伸展，组成空间站的丁字形主体。两端展开的大面积太阳翼为空间站供电。</p>
            <StoryMedia ids={['media-human-space-station-video-hub']} mode="inline" color={hall.color} />
          </div>
        </div>
        <div className="human-stage-strip">{nodes.filter((node) => ['神舟五号', '神舟七号', '天宫一号', '天和、问天、梦天', '长期运营'].includes(node.name)).map((node) => <span key={node.id}><b>{node.year}</b>{node.name}</span>)}</div>
      </section>
      <DeepDiveSection variant="human" layout="chapters" hall={hall} onOpenMission={onOpenMission} items={[{ year: '2003', label: '人物 · 首次载人', title: '神舟五号', metric: '21 小时 23 分 · 绕地 14 圈', description: '杨利伟的首次飞行验证了人、船、火箭、测控和返回系统如何共同工作。', assetId: 'collected-shenzhou5-2a4d3ed6197b', mediaIds: ['media-human-shenzhou5-flight-review'], missionId: 'shenzhou5' }, { year: '2011—2022', label: '阶段 · 交会对接', title: '从交会对接到在轨组装', metric: '目标飞行器 · 空间站核心舱', description: '交会对接把短时飞行变成可扩展的空间设施，为空间站组装和补给建立接口。', assetId: 'collected-tiangong-c3130bc830f9', mediaIds: ['media-station-configurations'] }, { year: '2022—至今', label: '生活 · 工作 · 实验', title: '中国空间站', metric: '长期有人驻留', description: '空间站把居住、维修、补给和空间科学实验整合为持续运行的轨道平台。', assetId: 'collected-tiangong-754c526f7813', missionId: 'tiangong' }]} />
      <section className="story-tail story-tail--human" id="story-next"><div><span className="section-kicker">本厅回望</span><h2>长期有人照料的轨道平台</h2></div><div><span className="section-kicker">未来展望</span><p>从空间站的长期驻留走向载人月球探测。</p></div></section>
    </div>
  )
}
