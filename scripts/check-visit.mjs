import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openBrowser, openMuseum, waitForExhibits } from './review-browser.mjs'

const read = name => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const halls = read('grandHalls')
const missions = read('halls')
const processes = read('missionProcesses')
const timeline = read('timeline')
const assets = read('assets')
const sources = read('sources')
const photos = new Set()
const errors = []
const visited = new Set()
const widths = [320, 390, 768, 1024, 1280, 1600]
let steps = 0
let details = 0
let links = 0

async function settled(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function measure(page, context) {
  const issues = await page.evaluate(() => {
    const wide = node => node.scrollWidth > node.clientWidth + 2
    const view = document.querySelector('dialog[open]') || document.documentElement
    const failures = wide(view) ? ['页面横向溢出'] : []
    const selector = 'a,button,summary,dd,figcaption,h1,h2,h3,.photo-controls,.lightbox-toolbar,.story-tour'
    for (const node of view.querySelectorAll(selector)) {
      if (!node.clientWidth || !node.clientHeight || node.closest('dialog:not([open])')) continue
      const rect = node.getBoundingClientRect()
      if (wide(node) || rect.left < -2 || rect.right > innerWidth + 2) {
        failures.push(node.tagName + ' ' + node.innerText.trim().slice(0,20))
      }
    }
    return [...new Set(failures)]
  })
  if (issues.length) errors.push(context + ' ' + issues.join('、'))
}

async function inspectGallery(page, title) {
  const triggers = page.locator('[data-exhibit-id]')
  const ids = await triggers.evaluateAll(nodes => [...new Set(nodes.map(n => n.dataset.exhibitId))])
  const dialog = page.locator('.image-lightbox[open]')
  for (const id of ids) {
    const info = assets.find(a => a.id === id)
    const trigger = page.locator('[data-exhibit-id="' + id + '"]').first()
    await trigger.click()
    await dialog.waitFor()
    await dialog.locator('img').evaluate(img => img.decode())
    assert.equal(await dialog.locator('h2').innerText(), info.name)
    assert.equal(await dialog.locator('img').getAttribute('src'), await trigger.locator('img').getAttribute('src'))
    const source = sources.find(record => record.id === id)
    assert.equal(await dialog.locator('a').first().getAttribute('href'), source.source_url)
    const credit = await dialog.locator('dl').innerText()
    for (const field of [source.attribution, source.license, source.licenseNote].filter(Boolean)) {
      assert.ok(credit.includes(field), info.name + ' 未显示 ' + field)
    }
    const licenseLink = dialog.getByRole('link', { name: '查看许可' })
    if (source.licenseUrl) assert.equal(await licenseLink.getAttribute('href'), source.licenseUrl)
    else assert.equal(await licenseLink.count(), 0, info.name + ' 不应显示未经核实的许可')
    await measure(page, title + ' / ' + info.name)
    if (ids.length > 1) {
      await page.keyboard.press('ArrowRight')
      const next = ids[(ids.indexOf(id) + 1) % ids.length]
      assert.equal(await dialog.locator('h2').innerText(), assets.find(a => a.id === next).name)
      await page.keyboard.press('ArrowLeft')
      assert.equal(await dialog.locator('h2').innerText(), info.name)
    }
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    photos.add(id)
  }
}

async function checkProcess(page, mission) {
  const process = processes.find(p => p.id === mission.id)
  const groups = process.missions || [{ stages: process.stages || process.chapters.flatMap(c => c.stages) }]
  const buttons = page.locator('.process-stages button, .mars-chapters button')
  const readout = page.locator('.historical-archive-card, .active-stage-readout, .lunar-active-stage, .mars-stage-readout, .station-active-stage')
  for (const group of groups) {
    if (group.name) await page.locator('.lunar-mission-tabs button').filter({ hasText: group.name }).click()
    assert.equal(await buttons.count(), group.stages.length)
    for (const [i, step] of group.stages.entries()) {
      await buttons.nth(i).click()
      assert.equal(await buttons.nth(i).getAttribute('aria-current'), 'step')
      assert.equal(await page.locator('[aria-current="step"]').count(), 1)
      assert.equal(await readout.locator('p').innerText(), step.description)
      assert.equal(await page.locator('.stage-controls span').innerText(), (i + 1) + ' / ' + group.stages.length)
      assert.ok(await page.locator('.mission-process[data-playing="false"]').count())
      const graphic = page.locator('[data-stage-visual]')
      const box = await graphic.boundingBox()
      assert.ok(box.y >= 0 && box.y < 844 - 100, '选中步骤后看不到图示 ' + step.title)
      if (mission.id === 'origin-one') {
        assert.ok((await graphic.locator('span').innerText()).includes(step.title))
      } else {
        const svg = graphic.locator('svg')
        assert.ok((await svg.getAttribute('aria-label')).includes(step.title))
        assert.ok(await svg.evaluate(node => {
          const b = node.getBBox()
          const v = node.viewBox.baseVal
          return b.x >= v.x && b.y >= v.y && b.x + b.width <= v.x + v.width && b.y + b.height <= v.y + v.height
        }), '画面被裁切 ' + step.title)
        if (mission.id === 'chang-e' && ['landing','far-side-landing','sample','sampling','rover'].includes(step.id)) {
          const [x,y] = await svg.locator('circle').last().evaluate(c => [c.cx.baseVal.value, c.cy.baseVal.value])
          assert.equal(x, group.id === 'change-6' ? 913 : 801, group.name + ' 着陆面错误')
          assert.equal(y, 163)
        }
        if (mission.id === 'shenzhou5' && step.id === 'landing') {
          const [x,y] = await svg.locator('.diagram-marker').evaluate(g => {
            const matrix = g.transform.baseVal.getItem(0).matrix
            return [matrix.e, matrix.f]
          })
          assert.ok(Math.abs(Math.hypot(x - 320, y - 170) - 87) < 1, '返回舱没有落在地表')
        }
      }
      await measure(page, mission.name + ' / ' + step.title)
      steps++
    }
  }
}

async function checkExhibits(page, base) {
  for (const hall of [...halls, ...missions]) {
    const isMission = missions.includes(hall)
    const hash = (isMission ? '#hall/' : '#grand-hall/') + hall.id
    await page.goto(base + hash)
    await page.getByRole('heading', { name: hall.name, exact: true, level: 1 }).waitFor()
    await waitForExhibits(page)
    if (hall.id === 'access-to-space') {
      await page.getByRole('button', { name: /查看馆藏火箭谱系/ }).click()
      assert.equal(await page.locator('.rocket-card').count(), read('rockets').length)
    }
    for (const summary of await page.locator('details summary').all()) {
      await summary.click()
      details++
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 1000 ? 844 : 900 })
      await settled(page)
      await measure(page, hall.name + ' ' + width)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await inspectGallery(page, hall.name)
    if (isMission) await checkProcess(page, hall)
    console.log('已逐项检查', hall.name)
  }
  assert.deepEqual(assets.filter(a => a.localPath && !photos.has(a.id)).map(a => a.name), [], '存在未能打开的展图')
}

async function checkTour(page, base) {
  await page.goto(base)
  await page.getByRole('link', { name: /八站导览/ }).click()
  for (let i = 1; i <= 8; i++) {
    const dialog = page.getByRole('dialog', { name: '八站导览' })
    await page.waitForURL(base + '#tour/' + i)
    await dialog.waitFor()
    await dialog.locator('img').evaluate(img => img.decode())
    assert.equal(await dialog.locator('.photo-pager span').innerText(), i + ' / 8')
    for (const [width, height] of [[320,680],[390,844],[768,1024],[780,380],[1440,900]]) {
      await page.setViewportSize({width,height})
      await settled(page)
      await measure(page, '导览 ' + i + ' / ' + width)
      assert.ok(await dialog.locator('img').evaluate(img => img.naturalWidth && img.width > 80))
    }
    if (i === 5) {
      const area = dialog.locator('.photo-window')
      await dialog.getByRole('button', { name: '看细节' }).click()
      const before = await area.evaluate(node => node.scrollLeft)
      assert.ok(before > 0, '全景不能放大')
      const { x,y,width,height } = await area.boundingBox()
      await page.mouse.move(x + width / 2, y + height / 2)
      await page.mouse.down()
      await page.mouse.move(x + width / 2 - 100, y + height / 2, { steps: 6 })
      await page.mouse.up()
      assert.ok(await area.evaluate(node => node.scrollLeft) > before + 60, '放大后无法拖动')
      await dialog.getByRole('button', { name: '还原' }).click()
      assert.equal(await area.evaluate(node => node.scrollLeft), 0)
      if (await page.evaluate(() => document.fullscreenEnabled)) {
        await dialog.getByRole('button', { name: '全屏查看' }).click()
        await dialog.getByRole('button', { name: '退出全屏' }).click()
        await page.waitForFunction(() => !document.fullscreenElement)
      }
    }
    const visit = dialog.locator('.photo-visit')
    const href = await visit.getAttribute('href')
    await visit.click()
    await page.waitForURL(base + href)
    await waitForExhibits(page)
    if (href.startsWith('#grand-hall/')) {
      const chapter = page.locator('.story-tour a').nth(1)
      const target = await chapter.getAttribute('href')
      await chapter.click()
      await page.waitForURL(base + target)
    }
    await page.locator('.hall-page-nav').getByText('返回八站导览', { exact: false }).click()
    await page.waitForURL(base + '#tour/' + i)
    await dialog.waitFor()
    await dialog.getByRole('button', { name: /下一站/ }).click()
  }
  await page.waitForURL(base + '#tour/1')
  await page.keyboard.press('Escape')
  await page.locator('dialog[open]').waitFor({state:'detached'})
  console.log('通过 八站往返、全景缩放、拖动、全屏、键盘关闭')
}

async function checkTimeline(page, base) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#timeline/all')
  const entries = page.locator('.timeline-list article h3 a')
  await entries.first().waitFor()
  assert.equal(await entries.count(), timeline.length)
  for (const [i, item] of timeline.entries()) {
    const entry = entries.nth(i)
    await entry.scrollIntoViewIfNeeded()
    const position = await page.evaluate(() => scrollY)
    await entry.click()
    await page.waitForURL(base + item.destination)
    await waitForExhibits(page)
    const [kind, , chapter] = item.destination.split('/')
    if (chapter) {
      const target = page.locator('#' + (kind === '#hall' ? 'mission-process' : chapter))
      const box = await target.boundingBox()
      assert.ok(box.y >= -2 && box.y < 844, item.title + ' 未定位到章节 ' + box.y)
    }
    await page.locator('.hall-page-nav').getByText('返回历史年表', { exact: false }).click()
    await page.waitForURL(base + '#timeline/all')
    await entry.waitFor()
    await settled(page)
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - position) <= 2, '年表位置丢失 ' + item.title)
  }
  console.log('通过年表全部', timeline.length, '个节点往返与位置恢复')
}

async function checkSearch(page, base) {
  await page.goto(base)
  await page.locator('.search-trigger').click()
  const input = page.getByRole('searchbox')
  const picture = page.locator('dialog.image-lightbox[open]')
  for (const name of ['航天食品','月背全景']) {
    await input.fill(name)
    await input.press('Enter')
    await picture.waitFor()
    const title = await picture.locator('h2').innerText()
    assert.ok(title.includes(name === '航天食品' ? name : '嫦娥四号'))
    await page.keyboard.press('Escape')
    await picture.waitFor({ state: 'detached' })
    assert.equal(await input.inputValue(), name)
  }
  await input.fill('展图')
  const matches = page.locator('.search-panel li button')
  assert.equal(await matches.count(), assets.filter(item => item.localPath).length)
  await measure(page, '检索全部图片')
  await matches.first().click()
  await picture.waitFor()
  for (const asset of assets.filter(item => item.localPath)) {
    assert.equal(await picture.locator('h2').innerText(), asset.name)
    await picture.locator('img').evaluate(img => img.decode())
    await page.keyboard.press('ArrowRight')
  }
  await page.keyboard.press('Escape')
  await input.fill('鹊桥')
  await input.press('Enter')
  await page.waitForURL(base + '#grand-hall/to-the-moon/lunar-evidence')
  await waitForExhibits(page)
  assert.ok((await page.locator('#lunar-evidence').boundingBox()).y < 150)
  console.log('通过展图检索、连续看图、回到检索结果与鹊桥章节定位')
}

async function checkLinks(page, base) {
  // Discover internal links, then load each destination in a new document.
  const queue = new Set(['', '#timeline/all', ...missions.map(m => '#hall/' + m.id)])
  for (const hash of queue) {
    if (visited.has(hash) || hash === '#' || hash.startsWith('#tour/')) continue
    await page.goto('about:blank')
    await page.goto(base + hash)
    await waitForExhibits(page)
    const [kind, id, chapter] = hash.replace('#', '').split('/')
    const record = (kind === 'hall' ? missions : halls).find(h => h.id === id)
    const expected = record?.name || '中国航天发展史'
    assert.equal(await page.locator('h1').innerText(), expected, hash)
    if (chapter) {
      const section = kind === 'hall' ? 'mission-process' : chapter
      assert.equal(await page.locator('#' + section).count(), 1, hash)
      if (kind === 'hall') {
        const active = processes.find(p => p.id === id).missions.find(item => item.id === chapter)
        assert.equal(await page.locator('.lunar-mission-tabs .active strong').innerText(), active.name)
      }
    }
    if (!chapter) {
      const hrefs = await page.locator('a[href^="#"]').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
      for (const href of hrefs) queue.add(href)
      links += hrefs.length
    }
    visited.add(hash)
  }
  for (const item of timeline) assert.ok(visited.has(item.destination), item.destination)
}

const server = await openMuseum(4263)
let browser
try {
  browser = await openBrowser()
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(6000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await checkTour(page, server.url)
  await checkSearch(page, server.url)
  await checkExhibits(page, server.url)
  await checkTimeline(page, server.url)
  await checkLinks(page, server.url)
  console.log('检查完成', photos.size, '件展图', steps, '步任务演示', details, '处来源说明', links, '个站内链接', visited.size, '个页面与章节地址')
  assert.deepEqual([...new Set(errors)], [])
} finally {
  await browser?.close()
  await server.close()
}
