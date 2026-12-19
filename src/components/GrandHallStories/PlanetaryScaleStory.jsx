import AssetMedia from '../AssetMedia/AssetMedia'
import StoryMedia from '../StoryMedia/StoryMedia'
import StoryTour from './StoryTour'
import DeepDiveSection from './DeepDiveSection'
import { getAssetById } from '../../utils/assetRegistry'

export default function PlanetaryScaleStory({ hall, nodes, missions, onOpenMission }) {
  const mission = missions.find((item) => item.id === 'tianwen')
  return (
    <div className="story-page story-page--planetary">
      <StoryTour hallId={hall.id} items={[{ id: 'story-why', label: '展厅导言' }, { id: 'planetary-core', label: '火星探测' }, { id: 'tianwen-2', label: '天问二号' }, { id: 'deep-dive', label: '深空工程' }, { id: 'story-next', label: '展望' }]} />
      <section className="story-why" id="story-why"><span className="section-kicker">展厅导言</span><p>{hall.hallWhyItMatters}</p></section>
      <section className="grand-story grand-story--planetary" id="planetary-core">
        <div className="story-heading"><span className="section-kicker">行星际尺度</span><h2>飞向火星的七个月</h2><p>从地球飞往火星，探测器要沿转移轨道飞行。下图为航程示意，距离未按比例绘制。</p></div>
        <div className="planetary-distance" aria-label="从地球到火星的概念距离示意"><div className="distance-earth"><i />地球</div><div className="distance-moon"><span />月球轨道</div><div className="distance-flight"><b>约七个月</b><small>地火转移 · 中途修正 · 深空测控</small></div><div className="distance-mars"><i />火星</div><div className="distance-beyond">更远深空</div></div>
        <div className="planetary-distance-note"><span>为什么不是直线？</span><p>行星持续运动，任务要等待发射窗口并沿转移轨道飞行；距离拉远后，指令往返时延也让祝融号必须自主判断。</p></div>
        <div className="planetary-engineering-chain" aria-label="距离带来的三种工程变化"><div className="planetary-chain-intro"><span>距离带来的变化</span><p>越远，任务越不能依赖实时指挥。</p></div><div className="planetary-chain-items"><article><span>发射窗口</span><strong>等待合适的几何位置</strong><p>任务出发时间由地球与火星的相对位置决定。</p></article><article><span>通信时延</span><strong>指令不能实时往返</strong><p>地面需要把计划、规则和边界提前交给探测器。</p></article><article><span>自主运行</span><strong>在现场完成判断</strong><p>导航、避障、状态管理成为任务本身的一部分。</p></article></div></div>
        <div className="planetary-anchor-grid" id="planetary-evidence"><article><div><AssetMedia asset={getAssetById('curated-tianwen-206aa3f3bc23')} label="天问一号与火星合影" /><small className="story-media-meta">国家航天局供图 · 2022 年公布</small></div><div><span>绕 · 火星捕获</span><h3>天问一号</h3><p>完成从地火转移到火星环绕的深空导航。</p><StoryMedia ids={['open-tianwen1-launch-2020']} mode="feature" color={hall.color} /></div></article><article><div><AssetMedia asset={getAssetById('curated-tianwen-16526f52a3ea')} label="祝融号与着陆平台" /><small className="story-media-meta">国家航天局供图 · 2021 年公布</small></div><div><span>落 · 巡 · 火星表面工作</span><h3>祝融号</h3><p>在乌托邦平原着陆并开展巡视探测。</p><StoryMedia ids={['media-planetary-tianwen-landing-series']} mode="inline" color={hall.color} /><StoryMedia ids={['media-zhurong-motion']} mode="inline" color={hall.color} /></div></article></div>{mission ? <button className="story-mission-link" type="button" onClick={() => onOpenMission(mission.id)}>进入天问一号任务现场 ↗</button> : null}<div className="planetary-future">{nodes.filter((node) => node.status === 'planned').map((node) => <span className="story-node story-node--planned" key={node.id}><b>{node.year}</b>{node.name}<em>规划中</em></span>)}</div>
      </section>
      <section className="asteroid-report" id="tianwen-2" aria-labelledby="asteroid-title">
        <div>
          <span className="section-kicker">天问二号 · 任务进行中</span>
          <h2 id="asteroid-title">怎样从一颗旋转的小行星上取样？</h2>
          <p>在距小行星表面约 30 米的地方，探测器先调整姿态，跟上小行星的转动。对准采样区后，它垂直下降，接触表面、采集样品，随后重新飞离。</p>
          <p>截至 2026 年 12 月 5 日，首次采样已成功，样品尚待运回地球。</p>
        </div>
        <ol>
          <li><time>2025.05.29</time>从西昌发射升空</li>
          <li><time>2026.07.01</time>与目标近地小行星交会</li>
          <li><time>2026.12.05</time>采样后顺利复飞</li>
        </ol>
        <div className="asteroid-sources">国家航天局
          <a href="https://www.cnsa.gov.cn/n6758823/n6758838/c10760422/content.html" target="_blank" rel="noreferrer">交会通报 ↗</a>
          <a href="https://www.cnsa.gov.cn/n6758823/n6758838/c10820602/content.html" target="_blank" rel="noreferrer">采样通报 ↗</a>
        </div>
      </section>
      <DeepDiveSection variant="planetary" layout="distance" hall={hall} onOpenMission={onOpenMission} items={[{ year: '2020—2021', label: '绕 · 地火转移', title: '天问一号：绕、着、巡', metric: '一次任务完成三步', description: '在更远距离和更长时延条件下，完成转移、捕获、着陆与巡视的连续任务。', assetId: 'collected-tianwen-71c9cb41fccb', missionId: 'tianwen' }, { year: '2021', label: '巡 · 火星表面工作', title: '祝融号', metric: '自主巡视 · 环境探测', description: '火星车需要在通信间歇中完成移动、避障、观测和状态判断。', assetId: 'curated-tianwen-16526f52a3ea', mediaIds: ['official-tianwen-science-images-2021'] }, { year: '下一阶段', label: '距离 · 自主 · 深空测控', title: '下一阶段行星际探索', metric: '更远目标 · 更长等待', description: '小行星样品返回、火星采样返回和更远太阳系任务，将把自主导航与深空测控推向更长时间尺度。', diagram: 'deep-space', diagramLabel: '从地月到行星际' }]} />
      <section className="story-tail story-tail--planetary" id="story-next"><div><span className="section-kicker">本厅回望</span><h2>一次任务完成绕、落、巡</h2></div><div><span className="section-kicker">下一站在哪里</span><p>带回小行星样品，探索火星采样返回和更远的太阳系。</p></div></section>
    </div>
  )
}
