import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openBrowser, openMuseum, waitForExhibits } from './review-browser.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputDirectory = join(projectRoot, 'docs', 'screenshots', 'review', 'latest')
const finalCheckDirectory = join(projectRoot, 'docs', 'screenshots', 'review', 'final-check')
const port = Number(process.env.REVIEW_SCREENSHOT_PORT || 4173)
let baseUrl
const outputFiles = [
  '01-home.png',
  '02-launch.png',
  '03-satellite.png',
  '04-human.png',
  '05-lunar.png',
  '06-planetary.png',
]
const finalCheckFiles = ['01-hero-orbit.png', '02-home-timeline.png']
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

async function capturePartial(page, name, selector, outputPath, clip = null) {
  const target = page.locator(selector)
  if (!clip) await target.scrollIntoViewIfNeeded()
  if (clip) {
    await page.screenshot({ path: outputPath, clip, type: 'png' })
  } else {
    await target.screenshot({ path: outputPath, type: 'png' })
  }
  const size = statSync(outputPath).size
  if (!size) throw new Error('局部截图文件大小为 0。')
  console.log(`✓ ${name} -> ${outputPath} (${size} bytes)`)
}

async function main() {
  mkdirSync(outputDirectory, { recursive: true })
  mkdirSync(finalCheckDirectory, { recursive: true })

  const grandHalls = readJson('grandHalls.json').sort((a, b) => String(a.index).localeCompare(String(b.index), 'zh-CN'))
  if (grandHalls.length !== 5) throw new Error(`grandHalls.json 当前读取到 ${grandHalls.length} 个展厅，预期 5 个。`)

  const pages = [
    ['首页', '/', '01-home.png'],
    ...grandHalls.map((hall, index) => [hall.name, `/#grand-hall/${encodeURIComponent(hall.id)}`, outputFiles[index + 1]]),
  ]
  const server = await openMuseum(port)
  baseUrl = server.url.replace(/\/$/, '')
  const failures = []
  let browser

  try {
    browser = await openBrowser()
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    try {
      for (const [name, route, fileName] of pages) {
        try {
          await capturePage(page, name, route, join(outputDirectory, fileName))
        } catch (error) {
          failures.push(`1600×900 · ${name}: ${error.message}`)
          console.error(`✗ 1600×900 · ${name}: ${error.message}`)
        }
      }

      await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
      await waitForExhibits(page)
      await page.waitForLoadState('networkidle')
      await page.waitForFunction(() => !document.querySelector('.scene-caption button') || document.querySelector('.earth-disc canvas'))
      const heroBox = await page.locator('.museum-hero').boundingBox()
      if (!heroBox) throw new Error('找不到序厅，无法生成局部截图。')
      await page.screenshot({
        path: join(projectRoot, 'docs', 'screenshots', 'review', 'entrance.png'),
        clip: { x: 0, y: 0, width: viewport.width, height: heroBox.y + heroBox.height },
      })
      await capturePartial(page, '首页 Hero 轨道', '.museum-hero', join(finalCheckDirectory, finalCheckFiles[0]), {
        x: heroBox.x + heroBox.width * .5,
        y: heroBox.y + 24,
        width: heroBox.width * .5,
        height: heroBox.height - 48,
      })
      await capturePartial(page, '首页五条主线', '.development-lines', join(finalCheckDirectory, finalCheckFiles[1]))
      await page.goto(baseUrl + '/#tour/3')
      const tour = page.getByRole('dialog', { name: '八站导览' })
      await tour.locator('img').evaluate(image => image.decode())
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: join(projectRoot, 'docs', 'screenshots', 'review', 'tour.png') })
    } finally {
      await page.close()
    }
  } finally {
    await browser?.close()
    await server.close()
  }

  const missing = [...outputFiles.map((fileName) => join(outputDirectory, fileName)), ...finalCheckFiles.map((fileName) => join(finalCheckDirectory, fileName))]
    .filter((filePath) => !existsSync(filePath) || statSync(filePath).size === 0)
  if (missing.length || failures.length) {
    if (missing.length) console.error(`缺少 1600×900 截图：${missing.join('、')}`)
    process.exitCode = 1
    return
  }
  console.log(`自动验收截图完成：PC 1600×900 共 ${outputFiles.length} 张 fullPage PNG。`)
}

main().catch((error) => {
  console.error(`截图流程失败：${error.message}`)
  process.exitCode = 1
})
