import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'

const candidates = [
  process.env.REVIEW_BROWSER_PATH,
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
]

export function openBrowser(args = []) {
  const executablePath = candidates.find(path => path && existsSync(path))
  return chromium.launch({ headless: true, executablePath, args })
}

export async function openMuseum(port = 4173) {
  const options = { host: '127.0.0.1', port }
  const server = existsSync('dist/index.html')
    ? await preview({ preview: options, logLevel: 'error' })
    : await (await createServer({ server: options, logLevel: 'error' })).listen()
  return {
    url: server.resolvedUrls.local[0],
    async close() {
      server.httpServer.closeAllConnections()
      if (server.close) await server.close()
      else server.httpServer.close()
    },
  }
}

export async function waitForExhibits(page) {
  await page.locator('main h1').waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, img => img.decode()))
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
}
