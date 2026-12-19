import ArchiveNote from './ArchiveNote'
import { useState } from 'react'
import RocketGallery from '../RocketGallery/RocketGallery'
import StoryMedia from '../StoryMedia/StoryMedia'
import StoryTour from './StoryTour'
import DeepDiveSection from './DeepDiveSection'
import rockets from '../../data/rockets.json'

const featuredRockets = ['长征一号', '长征二号F', '长征三号B', '长征五号', '长征七号', '长征十号']

export default function LaunchCapabilityStory({ hall, nodes, onOpenMission }) {
  const [showFullGallery, setShowFullGallery] = useState(false)
  const selected = featuredRockets.map((name) => rockets.find((rocket) => rocket.name === name)).filter(Boolean)
  return (
    <div className="story-page story-page--launch">
      <StoryTour hallId={hall.id} items={[{ id: 'story-why', label: '展厅导言' }, { id: 'launch-core', label: '运力阶梯' }, { id: 'deep-dive', label: '运力与任务' }, { id: 'story-next', label: '展望' }]} />
      <section className="story-why" id="story-why"><span className="section-kicker">展厅导言</span><p>{hall.hallWhyItMatters}</p></section>
      <div className="launch-intro"><ArchiveNote id="space-program-begins" /></div>
      <section className="grand-story grand-story--launch" id="launch-core">
        <div className="story-heading"><span className="section-kicker">运力阶梯</span><h2>六型长征火箭，各有怎样的任务？</h2><p>运力随目标轨道而变。比较两枚火箭，先看它们把载荷送往哪里，再看能运多少。图中以箭体高度作比较，外形仅为示意。</p></div>
        <div className="launch-ladder">
          {selected.map(rocket => {
            const height = Number.parseFloat(rocket.height)
            const name = rocket.name.replace('二号F', '二号载人型').replace('三号B', '三号乙')
            return (
              <article className="launch-step" key={rocket.name}>
                <span>{Number.isFinite(height) ? rocket.firstFlight + ' 年首飞' : '研制中'}</span>
                <div className="height-scale" aria-hidden="true">
                  {Number.isFinite(height)
                    ? <div className="rocket-silhouette" style={{ '--rocket-height': height * 2 + 'px' }}>
                        <svg viewBox="0 0 56 120" preserveAspectRatio="none">
                          <path fill="#d9e8ef" d="M28 0 Q36 10 36 19V33L34 39V113H22V39L20 33V19Q20 10 28 0Z" />
                          <path fill="#7e9bad" d="M20 22H36V25H20ZM22 58H34V62H22ZM22 94H34V100H22Z"/>
                          <path fill="#d26040" d="M25 29H31V33H25ZM23 113H33L35 120H21Z"/>
                          {rocket.name !== '长征一号' && [10,36].map(x => <g key={x} transform={'translate(' + x + ' 0)'}>
                            <path fill="#aec6d3" d="M0 65L9 46V113H0Z" transform={x === 36 ? 'translate(9 0) scale(-1 1)' : ''} />
                            <path fill="#e6a365" d="M0 108H9V116H0Z"/>
                          </g>)}
                        </svg>
                      </div>
                    : <span>验证中</span>}
                </div>
                <h3>{name}</h3>
                <div className="launch-step-metrics">
                  <span>{rocket.height}</span>
                  <span>{rocket.payload}</span>
                </div>
                <details className="launch-step-details">
                  <summary>代表任务</summary>
                  <p>{rocket.missions.join(' · ')}</p>
                </details>
              </article>
            )
          })}
        </div>
        <p className="launch-comparison">
          同一型火箭，换个目的地能送多重？以长征五号为例，送往近地轨道的最大载荷约为 25 吨，送往地球同步转移轨道则约为 14 吨。
          <a href="https://www.cnsa.gov.cn/n6758824/n6759008/n6759011/c6794064/content.html" target="_blank" rel="noreferrer">国家航天局 · 长征五号 ↗</a>
          <a href="https://www.cmse.gov.cn/xwzx/202602/t20260211_57264.html" target="_blank" rel="noreferrer">长征十号低空演示验证 ↗</a>
        </p>
        <div className="launch-capability-chain" aria-label="怎样比较运载火箭">
          <article><span>高度</span><strong>从箭底到箭顶</strong><p>更高的箭体并不一定能运送更重的载荷。</p></article>
          <article><span>运力</span><strong>更大载荷与更长任务</strong><p>为空间站、月球和火星留出余量。</p></article>
          <article><span>轨道</span><strong>近地轨道 → 高轨 → 深空</strong><p>不同轨道对应不同任务条件。</p></article>
          <article><span>任务</span><strong>卫星 → 空间站 → 行星</strong><p>先看目的地，再看这趟要带上什么。</p></article>
        </div>
        <div className="launch-support-media" id="launch-evidence"><div className="launch-support-copy"><span className="section-kicker">重点展项 · 长征五号</span><h3>从转运现场，看见大推力时代</h3><p>发射前，火箭在厂房完成总装和测试，再以直立姿态转运到发射区。</p><StoryMedia ids={['open-long-march-5-rollout-2021']} mode="feature" color={hall.color} /></div><div className="launch-support-copy launch-support-copy--compact"><span className="section-kicker">配套资料 · 长征二号载人型</span><h3>载人飞行如何保障安全</h3><p>载人火箭在运力之外，还必须满足逃逸、安全与高可靠要求。</p><StoryMedia ids={['media-human-shenzhou5-flight-review']} mode="compact" color={hall.color} /></div></div>
        <div className="story-node-strip">{nodes.filter((node) => ['长征一号', '长征二号系列', '长征三号系列', '长征五号与文昌', '长征七号', '新一代运载火箭'].includes(node.name)).map((node) => <span className={`story-node story-node--${node.status}`} key={node.id}><b>{node.year}</b>{node.name}<em>{node.status === 'planned' ? '规划中' : '已完成'}</em></span>)}</div>
      </section>
      <DeepDiveSection variant="launch" layout="scale" hall={hall} onOpenMission={onOpenMission} items={[{ year: '1970', label: '起点 · 进入太空', title: '东方红一号与长征一号', metric: '第一颗人造地球卫星', description: '长征一号在酒泉点火，东方红一号随后入轨。地面站接收到了卫星传回的信号。', assetId: 'curated-dongfanghong-1-news-1970', missionId: 'origin-one' }, { year: '1999—至今', label: '可靠性 · 载人运输', title: '长征二号载人型与载人运输体系', metric: '逃逸 · 安全 · 高可靠', description: '载人运载不仅要把飞船送入轨道，还要为航天员提供可验证的安全冗余。', assetId: 'collected-shenzhou5-d8cabce68584', mediaIds: ['media-human-shenzhou5-flight-review'] }, { year: '2016—至今', label: '尺度 · 大推力时代', title: '长征五号与大推力时代', metric: '月球 · 火星 · 更远深空', description: '更大的运力把任务边界从近地轨道推向月球与行星际空间。', assetId: 'open-long-march-5-rollout-2021' }]} />
      <section className="story-tail story-tail--launch" id="story-next"><div><span className="section-kicker">本厅回望</span><h2>每一次出发，都有自己的轨道</h2><p>天舟要追上空间站，天问一号要飞往火星。两次发射需要不同的速度和方向，火箭的选择也随之改变。</p></div><div className="story-tail-link"><span className="section-kicker">未来展望</span><h2>载人登月与更远深空</h2><button type="button" onClick={() => setShowFullGallery((value) => !value)}>{showFullGallery ? '收起火箭谱系' : '查看馆藏火箭谱系'} ↗</button></div></section>
      {showFullGallery ? <div className="story-gallery-drawer"><RocketGallery /></div> : null}
    </div>
  )
}
