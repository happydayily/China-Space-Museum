import { readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openBrowser, openMuseum, waitForExhibits } from './review-browser.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.REVIEW_SCREENSHOT_PORT || 4173)
let baseUrl
const viewport = { width: 1600, height: 900 }

function readJson(fileName) {
  return JSON.parse(readFileSync(join(projectRoot, 'src', 'data', fileName), 'utf8'))
}

async function inspectPage(page) {
  return page.evaluate(() => {
    const bodyText = document.body?.innerText || ''
    const failedImages = [...document.images]
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.alt || image.src || '未命名图片')
    const errorOverlay = document.querySelector('vite-error-overlay')
    const errorText = /Cannot GET|Internal Server Error|404 Not Found|Failed to fetch|\[plugin:vite\]/i.test(bodyText)
    const missingImageAlt = [...document.images].filter((image) => !image.hasAttribute('alt')).map((image) => image.src || '未命名图片')
    const missingLinkLabel = [...document.querySelectorAll('a')].filter((link) => !(link.textContent || '').trim() && !link.getAttribute('aria-label') && !link.getAttribute('title')).map((link) => link.href || '未命名链接')
    return {
      failedImages,
      hasErrorOverlay: Boolean(errorOverlay),
      hasErrorText: errorText,
      missingImageAlt,
      missingLinkLabel,
      hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    }
  })
}

async function capturePage(page, name, route, outputPath) {
  const runtimeErrors = []
  const failedResponses = []
  const onPageError = (error) => runtimeErrors.push(error.message)
  const onConsole = (message) => { if (message.type() === 'error') runtimeErrors.push(message.text()) }
  const onResponse = (response) => {
    if (response.status() >= 400 && response.url().startsWith(baseUrl)) failedResponses.push(`${response.status()} ${response.url()}`)
  }
  page.on('pageerror', onPageError)
  page.on('console', onConsole)
  page.on('response', onResponse)
  try {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
    await waitForExhibits(page)
    if (route === '/') await page.waitForLoadState('networkidle')
    const inspection = await inspectPage(page)
    if (inspection.hasErrorOverlay || inspection.hasErrorText) throw new Error('检测到浏览器错误页或 Vite 错误覆盖层。')
    if (failedResponses.length) throw new Error(`页面请求失败：${failedResponses.join('、')}`)
    if (runtimeErrors.length) throw new Error(`浏览器运行时错误：${runtimeErrors.join('；')}`)
    if (inspection.failedImages.length) throw new Error(`图片加载失败：${inspection.failedImages.join('、')}`)
    if (inspection.missingImageAlt.length) throw new Error(`图片缺少 alt：${inspection.missingImageAlt.join('、')}`)
    if (inspection.missingLinkLabel.length) throw new Error(`链接缺少可访问名称：${inspection.missingLinkLabel.join('、')}`)
    if (inspection.hasHorizontalOverflow) throw new Error('页面存在横向溢出。')
    await page.screenshot({ path: outputPath, fullPage: true, type: 'png' })
    const size = statSync(outputPath).size
    if (!size) throw new Error('截图文件大小为 0。')
    console.log(`✓ ${name} -> ${outputPath} (${size} bytes)`)
  } finally {
    page.off('pageerror', onPageError)
    page.off('console', onConsole)
    page.off('response', onResponse)
  }
}

async function main() {
  const halls = readJson('grandHalls.json')
  const missions = readJson('halls.json')
  const pages = [
    ['序厅', '/', 'home'],
    ...halls.map(hall => [hall.name, '/#grand-hall/' + hall.id, hall.id]),
    ...missions.map(hall => [hall.name, '/#hall/' + hall.id, hall.id]),
  ]
  const server = await openMuseum(port)
  baseUrl = server.url.replace(/\/$/, '')
  let browser
  try {
    browser = await openBrowser()
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
    for (const [title, route, name] of pages) {
      await capturePage(page, title, route, join(projectRoot, 'tmp', 'review', name + '.png'))
      if (name === 'home') {
        await page.waitForFunction(() => !document.querySelector('.scene-caption button') || document.querySelector('.earth-disc canvas'))
        const hero = await page.locator('.museum-hero').boundingBox()
        await page.screenshot({
          path: join(projectRoot, 'docs', 'images', 'entrance.png'),
          clip: { x: 0, y: 0, width: viewport.width, height: hero.y + hero.height },
        })
      }
    }
    await page.goto(baseUrl + '/#tour/3')
    const tour = page.getByRole('dialog', { name: '八站导览' })
    await tour.locator('img').evaluate(image => image.decode())
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: join(projectRoot, 'docs', 'images', 'tour.png') })
    console.log('已更新两张项目预览图。' + pages.length + ' 张页面长图已保存到 tmp/review。')
  } finally {
    await browser?.close()
    await server.close()
  }
}

await main()
