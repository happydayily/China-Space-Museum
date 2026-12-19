import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { openBrowser, openMuseum, waitForExhibits } from './review-browser.mjs'

const read = name => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const halls = read('grandHalls')
const missions = read('halls')
const timeline = read('timeline')
const sources = read('sources')
const assets = read('assets')
const lunar = read('missionProcesses').find(item => item.id === 'chang-e')
const sizes = [320, 390, 768, 1024, 1280, 1600]
const routes = [
  ['', '中国航天发展史'],
  ...halls.map(hall => ['#grand-hall/' + hall.id, hall.name]),
  ...missions.map(hall => ['#hall/' + hall.id, hall.name]),
]

function checkCollection() {
  assert.equal(new Set(assets.map(a => a.id)).size, assets.length, '展品编号重复')
  assert.equal(new Set(sources.map(record => record.id)).size, sources.length, '来源编号重复')
  const photos = assets.filter(a => a.localPath)
  const paths = new Set(photos.map(a => a.localPath))
  assert.equal(paths.size, photos.length, '同一图片被登记了多次')
  // The scenic Earth texture has its own credit and is not a gallery item.
  const earth = sources.find(record => record.id === 'earth-viirs-2015')
  assert.ok(earth?.source_url && earth.filename, '序厅地球底图缺少来源')
  paths.add('images/' + earth.filename)
  assert.equal(sources.length, paths.size, '请移除没有对应图片的来源记录')
  const rights = readFileSync('docs/media-rights.md', 'utf8').split('\n')
  for (const record of sources) {
    const { title, source_url, attribution, license, licenseUrl, licenseNote } = record
    assert.ok(attribution, title + ' 缺少署名')
    assert.ok(license && licenseUrl || !license && !licenseUrl && licenseNote, title + ' 需要许可名称和链接，或单独的使用说明')
    assert.ok(rights.some(line => line.includes(source_url) && (!licenseUrl || line.includes(licenseUrl))),
      title + ' 在图片版权说明中缺少对应的来源或许可链接')
  }
  const files = readdirSync('src/assets/images', { recursive: true })
    .filter(path => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(path))
    .map(path => 'images/' + path.replaceAll('\\', '/'))
  assert.deepEqual(new Set(files), paths, '图片目录与登记表不一致，请检查遗漏或多余的文件')
  for (const asset of photos) {
    assert.ok(existsSync('src/assets/' + asset.localPath), asset.localPath)
    const filename = asset.localPath.split('/').pop()
    const source = sources.find(item => item.id === asset.id)
    assert.ok(source?.source_url, '缺少图片来源 ' + asset.name)
    assert.equal(source.filename, filename, '来源与展图文件不符 ' + asset.name)
    assert.ok(asset.width && asset.height, '缺少图像尺寸 ' + asset.name)
  }
  for (const hall of missions) {
    const ids = [hall.mainAssetId, ...hall.secondaryAssetIds, ...hall.technicalAssetIds]
    assert.equal(ids.length, new Set(ids).size, hall.name + ' 的展图重复')
    for (const id of ids) {
      const asset = assets.find(item => item.id === id)
      assert.ok(asset?.localPath && asset.category === hall.id, hall.name + ' 的展图不对应 ' + id)
    }
  }
  for (const { destination } of timeline) {
    const [kind, id, chapter] = destination.split('/')
    assert.ok(routes.some(([hash]) => hash === kind + '/' + id), destination)
    if (kind === '#hall' && chapter) assert.ok(lunar.missions.some(m => m.id === chapter), destination)
  }
}

async function checkPage(page, hash, title) {
  await page.goto(base + hash)
  await page.getByRole('heading', { level: 1, name: title, exact: true }).waitFor()
  await waitForExhibits(page)
  assert.equal(await page.locator('.viewer-placeholder').count(), 0, title + ' 出现空白展图')
  const untranslated = (await page.locator('body').innerText()).split('\n').filter(line => /[a-z]/i.test(line))
  assert.deepEqual(untranslated, [], title + ' 正文含外文 ' + untranslated.join('、'))
  const photos = page.locator('main .image-viewer-trigger img')
  if (hash) {
    assert.ok(await photos.count(), title + ' 没有展图')
    const failures = await photos.evaluateAll(images => images.filter(img =>
      !img.alt || !img.naturalWidth || !img.width || !img.height ||
      Math.abs(img.naturalWidth / img.naturalHeight - img.getAttribute('width') / img.getAttribute('height')) > .01
    ).map(img => img.src))
    assert.deepEqual(failures, [])
    await photos.first().click()
    const dialog = page.locator('dialog.image-lightbox[open]')
    await dialog.waitFor()
    assert.equal(await dialog.locator('img').getAttribute('src'), await photos.first().getAttribute('src'))
    assert.ok(await dialog.locator('.lightbox-meta a').first().getAttribute('href'))
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
  }
  for (const width of sizes) {
    await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 })
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    assert.ok(extra <= 1, title + ' 在宽度 ' + width + ' 下溢出 ' + extra)
  }
  if (hash.startsWith('#grand-hall')) {
    const links = page.locator('.story-tour a')
    assert.ok(await links.count())
    for (const link of await links.all()) {
      const href = await link.getAttribute('href')
      assert.ok(href.startsWith(hash + '/'), href)
      await link.click()
      await page.waitForURL(base + href)
      await checkAnchor(page, href.split('/').at(-1))
    }
  } else if (hash) {
    await page.getByRole('button', { name: '播放演示' }).click()
    await page.getByRole('button', { name: '暂停演示' }).click()
    await page.getByRole('button', { name: '下一步' }).click()
    assert.match(await page.locator('.stage-controls span').innerText(), /^2 \//)
    await page.getByRole('button', { name: '上一步' }).click()
  }
  console.log('通过', title, sizes.join(' / '))
}

async function checkAnchor(page, id) {
  const top = await page.locator('#' + id).evaluate(node => node.getBoundingClientRect().top)
  const atBottom = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
  assert.ok(top >= -2 && (top < 150 || atBottom), '章节定位错误 ' + id + ' 距页面顶部 ' + top)
}

async function checkNavigation(page) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#/grand-hall/access-to-space/deep-dive')
  await waitForExhibits(page)
  await checkAnchor(page, 'deep-dive')
  const enter = page.locator('#deep-dive .deep-dive-copy button').first()
  await enter.scrollIntoViewIfNeeded()
  const position = await page.evaluate(() => scrollY)
  await enter.click()
  await page.waitForURL(base + '#hall/origin-one')
  await page.locator('.hall-page-nav').getByText('返回进入太空', { exact: false }).click()
  await page.waitForURL(base + '#/grand-hall/access-to-space/deep-dive')
  await waitForExhibits(page)
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - position) <= 2, '返回时丢失阅读位置')

  await page.getByRole('button', { name: '← 返回序厅' }).click()
  await page.waitForURL(base + '#halls')
  await checkAnchor(page, 'halls')
  await page.locator('.topbar a[href="#timeline"]').click()
  await page.locator('a[href="#timeline/all"]').click()
  assert.equal(await page.locator('.timeline-list article').count(), timeline.length)
  await page.locator('.timeline-list h3 a[href="#hall/chang-e/change-6"]').click()
  await waitForExhibits(page)
  await checkAnchor(page, 'mission-process')
  const stages = page.locator('.process-stages button')
  const tabs = page.locator('.lunar-mission-tabs button')
  const currentMission = () => page.locator('.lunar-mission-tabs .active strong').innerText()
  // Start with the longest mission, then switch immediately to the shortest.
  for (const mission of [lunar.missions.at(-1), ...lunar.missions.slice(0, -1)]) {
    if (await currentMission() !== mission.name) await tabs.filter({ hasText: mission.name }).click()
    await page.waitForURL(base + '#hall/chang-e/' + mission.id)
    assert.equal(await stages.count(), mission.stages.length)
    assert.equal(await page.locator('.lunar-active-stage strong').innerText(), mission.stages[0].title)
    await stages.last().click()
    assert.equal(await page.locator('.lunar-active-stage strong').innerText(), mission.stages.at(-1).title)
    const [x, y] = await page.locator('.moon-diagram circle').last().evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value])
    const moonDistance = Math.hypot(x - 857, y - 163)
    if (mission.id === 'change-1') {
      assert.ok(Math.abs(moonDistance - 86) < .1, '嫦娥一号应在月球外侧环绕')
    } else if (mission.id === 'change-3') {
      assert.ok(moonDistance <= 56, '嫦娥三号应在月面')
    } else {
      assert.ok(Math.abs(Math.hypot(x - 143, y - 163) - 77) < .1, mission.name + ' 未返回地球')
    }
  }
  await page.reload()
  await waitForExhibits(page)
  assert.equal(await currentMission(), '嫦娥五号')
  await page.locator('.hall-page-nav').getByText('返回历史年表', { exact: false }).click()
  await page.waitForURL(base + '#timeline/all')
  await page.locator('.search-trigger').click()
  const search = page.getByRole('searchbox')
  await search.fill('不存在的展项')
  await page.getByText('未找到相关展项', { exact: false }).waitFor()
  await search.fill('嫦娥一号')
  await search.press('Enter')
  await page.waitForURL(base + '#hall/chang-e/change-1')
  assert.equal(await currentMission(), '嫦娥一号')
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await page.locator('.search-trigger').click()
  await search.fill('２０２６')
  await search.press('Enter')
  await page.waitForURL(base + '#grand-hall/toward-planets/tianwen-2')
  await waitForExhibits(page)
  await checkAnchor(page, 'tianwen-2')
  assert.equal(await page.locator('dialog[open]').count(), 0)
  console.log('通过 章节定位、返回位置、年表、四次探月任务、刷新与检索')
}

checkCollection()
const server = await openMuseum()
const base = server.url
const errors = []
let browser
try {
  browser = await openBrowser()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  page.on('pageerror', error => { console.error(page.url(), error.stack); errors.push(error.message) })
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  for (const [hash, title] of routes) await checkPage(page, hash, title)
  await checkNavigation(page)
  assert.deepEqual(errors, [])
  await browser.close()

  browser = await openBrowser(['--disable-webgl'])
  const fallback = await browser.newPage()
  await fallback.goto(base)
  await fallback.locator('.hero-links a[href="#halls"]').click()
  await checkAnchor(fallback, 'halls')
  assert.equal(await fallback.locator('.earth-disc canvas').count(), 0)
  assert.match(await fallback.locator('.earth-disc').evaluate(node => getComputedStyle(node).backgroundImage), /url\(/)
  console.log('通过 无三维加速的静态序厅')
} finally {
  await browser?.close()
  await server.close()
}
