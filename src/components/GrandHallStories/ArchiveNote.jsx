const notes = {
  'space-program-begins': {
    date: '1956 年 10 月 8 日',
    title: '中国航天事业起步',
    text: '第一颗卫星升空前十四年，国防部第五研究院在北京成立，钱学森担任院长。中国开始集中力量研制自己的火箭。',
    source: '国家航天局',
    href: 'https://www.cnsa.gov.cn/n6758968/n6758972/c6796239/content.html',
  },
  'recoverable-satellite': {
    date: '1975 年 11 月 26 日至 29 日',
    title: '第一颗返回式卫星带回了什么？',
    text: '长征二号把“尖兵一号”从酒泉送入轨道。三天后，回收舱在降落伞下安全落地。舱里装着从太空拍摄地面的胶片，科研人员可以用这些影像测绘地形。',
    source: '国家航天局',
    href: 'https://www.cnsa.gov.cn/n6758823/n6758844/n6760209/n6760215/c6809207/content.html',
  },
  'project-921': {
    date: '1992 年 9 月 21 日',
    title: '“921 工程”怎样分三步走？',
    text: '这一天，中国批准实施载人航天工程。先让航天员乘飞船往返天地，再练习出舱和交会对接、建设空间实验室，最终建成能让航天员长期驻留的空间站。',
    source: '中国载人航天工程办公室',
    href: 'https://www.cmse.gov.cn/col/col7/index.html',
  },
}

export default function ArchiveNote({ id }) {
  const note = notes[id]
  return (
    <article className="archive-note" id={id}>
      <div>
        <span>大事记</span>
        <time>{note.date}</time>
      </div>
      <div>
        <h3>{note.title}</h3>
        <p>{note.text}</p>
        <a href={note.href} target="_blank" rel="noreferrer">{note.source} · 查阅原文 ↗</a>
      </div>
    </article>
  )
}
