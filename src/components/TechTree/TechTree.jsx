const branches = [
  ['运载', '怎样把卫星送进轨道？', '火箭加速，让卫星在合适的高度达到入轨速度。'],
  ['测控', '飞远了，怎么联系？', '地面站跟踪航天器，接收数据，发送指令。'],
  ['导航', '手机怎么知道我在哪儿？', '手机接收多颗卫星的信号，算出自己的位置。'],
  ['材料与制造', '返回舱怎样隔热？', '舱体外层的防热材料帮助抵御再入时的高温。'],
  ['空间科学', '为什么把实验搬到太空？', '在微重力环境中，可以观察液体怎样流动。'],
]

export default function TechTree() {
  return (
    <section className="tech-section tech-section--compact">
      <div className="section-heading">
        <span className="section-kicker">航天小问答</span>
        <h2>一趟太空之旅，五个小问题</h2>
        <p>从发射场到空间站，有些技术也用在你手里的手机上。</p>
      </div>
      <div className="tech-tree">
        {branches.map(([branch, question, answer], i) => (
          <div className="tech-branch" key={branch}>
            <span className="branch-node">0{i + 1}</span>
            <div>
              <h3>{branch}</h3>
              <p>{question}</p>
              <small className="branch-relation">{answer}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
