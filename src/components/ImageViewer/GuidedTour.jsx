import { getAssetById } from '../../utils/assetRegistry'
import { replaceRoute } from '../../utils/navigation'
import { PhotoDialog } from './ImageViewer'

const stops = [
  {
    id: 'curated-dongfanghong-1-news-1970',
    title: '从一张报纸读起',
    guide: '先找报头下方的日期。1970 年 4 月 24 日，东方红一号升空。两天后，读者在这张报纸上看到了中国第一颗人造地球卫星发射成功的消息。',
    destination: '#hall/origin-one', action: '打开东方红一号档案',
  },
  {
    id: 'collected-origin-one-16c335bfed1c',
    title: '一颗有棱角的卫星',
    guide: '把照片放大，沿着明暗交界处数一数棱线。远看像球的东方红一号，其实由许多平面围成。接下来看看，卫星怎样从发送一段乐曲，走进我们的日常生活。',
    destination: '#grand-hall/space-based-china', action: '参观天基中国',
  },
  {
    id: 'curated-shenzhou5-yang-liwei-2003',
    title: '两面旗帜与十四圈飞行',
    guide: '杨利伟在神舟五号舱内展开两面旗帜。一面是中国国旗，另一面是联合国旗。再看身后的舷窗，想象在这间狭小的舱室里绕地球飞行十四圈。',
    destination: '#hall/shenzhou5', action: '回看神舟五号飞行',
  },
  {
    id: 'curated-tiangong-0e4562ea9470',
    title: '离开前回望太空家园',
    guide: '从两端的大型太阳翼，沿着实验舱向中央看。问天、梦天和天和核心舱组成了一个“丁”字。拍下这张照片的航天员，刚刚离开这座空间站。',
    destination: '#hall/tiangong', action: '查看空间站组装过程',
  },
  {
    id: 'collected-chang-e-350bd2395f82',
    title: '从月球背面寄回的全景',
    guide: '点“看细节”，向两边拖动。近处是着陆器的部件，远处是月面起伏的轮廓。这里看不到地球，嫦娥四号靠鹊桥中继星把画面传了回来。',
    destination: '#grand-hall/to-the-moon/lunar-evidence', action: '了解鹊桥中继通信',
  },
  {
    id: 'asset-change-6',
    title: '月面上的第二次出发',
    guide: '把视线从着陆器的支腿移到上方。采样结束后，上升器从这里起飞，把样品送到月球轨道。打开演示的第八步到第十一步，跟着这批月壤回到地球。',
    destination: '#hall/chang-e/change-6', action: '观看嫦娥六号全过程',
  },
  {
    id: 'open-tianwen1-launch-2020',
    title: '一枚火箭，另一条航路',
    guide: '同样从地球出发，这一次的目的地更远。长征五号遥四把天问一号送上前往火星的航路。去运载火箭展区，看看目的地怎样影响火箭能携带的重量。',
    destination: '#grand-hall/access-to-space/launch-core', action: '比较长征系列火箭',
  },
  {
    id: 'curated-tianwen-16526f52a3ea',
    title: '谁拍下了这张合影？',
    guide: '祝融号和着陆平台都在画面里，镜头却在它们前方。火星车先把相机放在火星表面，再退回平台附近，留下了这张合影。下一程，去看看天问二号怎样从小行星上取样。',
    destination: '#grand-hall/toward-planets/tianwen-2', action: '走向更远的深空',
  },
].map(stop => ({ ...stop, asset: getAssetById(stop.id) }))

export default function GuidedTour({ stop, origin }) {
  const index = stops[Number(stop) - 1] ? Number(stop) - 1 : 0
  return <PhotoDialog guided items={stops} index={index}
    onSelect={next => replaceRoute('#tour/' + (next + 1))}
    onClose={() => origin === 'entrance' ? history.back() : replaceRoute('#')} />
}
