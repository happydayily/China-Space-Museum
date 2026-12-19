import AssetMedia from '../AssetMedia/AssetMedia'
import StoryMedia from '../StoryMedia/StoryMedia'
import StoryTour from './StoryTour'
import DeepDiveSection from './DeepDiveSection'
import { getAssetById } from '../../utils/assetRegistry'

const stages = [
  ['绕', '嫦娥一号', '2007', '飞到月球附近，减速进入绕月轨道，逐条扫描月面。', 'change-1'],
  ['落', '嫦娥三号', '2013', '在月面上空悬停，避开障碍，平稳着陆并放出玉兔号月球车。', 'change-3'],
  ['回', '嫦娥五号', '2020', '从月面采样起飞，在月球轨道转移样品，再由返回器送回地球。', 'change-5'],
]

export default function LunarExplorationStory({ hall, nodes, missions, onOpenMission }) {
  const mission = missions.find((item) => item.id === 'chang-e')
  return (
    <div className="story-page story-page--lunar">
      <StoryTour hallId={hall.id} items={[{ id: 'story-why', label: '展厅导言' }, { id: 'lunar-core', label: '绕 · 落 · 回' }, { id: 'deep-dive', label: '月背与返回' }, { id: 'story-next', label: '展望' }]} />
      <section className="story-why" id="story-why"><span className="section-kicker">展厅导言</span><p>{hall.hallWhyItMatters}</p></section>
      <section className="grand-story grand-story--lunar" id="lunar-core">
        <div className="story-heading"><span className="section-kicker">探月三步走</span><h2>绕月、落月、返回地球</h2><p>先在轨道上绘制月图，再让探测器平稳着陆，最后从月面起飞，把样品带回地球。</p></div>
        <div className="lunar-main-route">
          {stages.map(([stage, title, year, description, id]) => (
            <article key={stage}>
              <b>{stage}</b><span /><time>{year}</time>
              <h3>{title}</h3>
              <p>{description}</p>
              <button type="button" onClick={() => onOpenMission('chang-e/' + id)}>查看{title}飞行过程 ↗</button>
            </article>
          ))}
        </div>
        <div className="lunar-relay" id="lunar-evidence">
          <div>
            <span className="section-kicker">飞往月球背面</span>
            <h3>看不见地球，怎样发回这张照片？</h3>
            <p>月球挡住了直达地球的无线电信号。嫦娥四号在月背着陆后，先把全景影像传给能同时看到地球和着陆区的鹊桥中继星，再由它把信号转发给地面。</p>
          </div>
          <StoryMedia ids={['media-lunar-change4-descent']} mode="inline" color={hall.color} />
        </div>
        <div className="lunar-images">
          <div><AssetMedia asset={getAssetById('collected-chang-e-350bd2395f82')} label="嫦娥四号月球背面全景影像" /></div>
        </div>
        <div className="lunar-sample-note"><span>2024 · 嫦娥六号</span><strong>从月球背面带回 1935.3 克样品</strong><p>月背没有直视地球的通信条件，鹊桥二号中继、采样封装、月面起飞和月轨交会共同完成了这次返回。</p><a href="https://www.cnsa.gov.cn/n6758823/n6758844/n10518102/n10518157/c10570691/content.html" target="_blank" rel="noreferrer">中国国家航天局 · 任务资料 ↗</a></div>
        <div className="lunar-future-path"><span>2024</span><b>嫦娥六号</b><i /><span>未来</span><strong>月球南极探测 · 国际月球科研站</strong></div>{mission ? <button className="story-mission-link" type="button" onClick={() => onOpenMission(mission.id)}>进入嫦娥任务档案 ↗</button> : null}<div className="story-node-strip">{nodes.filter((node) => ['嫦娥一号', '嫦娥三号', '嫦娥四号', '嫦娥五号', '嫦娥六号'].includes(node.name)).map((node) => <span className="story-node" key={node.id}><b>{node.year}</b>{node.name}</span>)}</div>
      </section>
      <DeepDiveSection variant="lunar" layout="route" hall={hall} onOpenMission={onOpenMission} items={[{ year: '2007', label: '绕 · 绘制全月图', title: '嫦娥一号', metric: '进入绕月轨道', description: '先把月球看完整，建立地月转移、月球捕获和绕月遥感的第一段能力。', assetId: 'collected-chang-e-b13ef29ef990', missionId: 'chang-e/change-1' }, { year: '2013—2019', label: '落 · 月背需要中继', title: '嫦娥三号与四号', metric: '软着陆 · 巡视 · 中继通信', description: '月背无法直接看到地球，鹊桥中继让着陆器、巡视器与地面保持通信链路。', diagram: 'relay', diagramLabel: '鹊桥中继通信', missionId: 'chang-e/change-3', missionLabel: '查看嫦娥三号着陆演示' }, { year: '2020—2024', label: '回 · 采样返回', title: '嫦娥五号与六号', metric: '世界首次月背采样返回', description: '采样、起飞、月轨交会与返回把月面操作推进到完整的地外往返任务。', assetId: 'asset-change-6', mediaIds: ['media-lunar-change6-sample-process'], missionId: 'chang-e/change-6', missionLabel: '查看嫦娥六号采样演示' }]} />
      <section className="story-tail story-tail--lunar" id="story-next"><div><span className="section-kicker">本厅回望</span><h2>从绕月观测到月背采样</h2></div><div><span className="section-kicker">未来展望</span><p>持续探测月球南极，并为载人登月积累能力。</p></div></section>
    </div>
  )
}
