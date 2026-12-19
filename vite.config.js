import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Keep notices with the deployed code, including the lazy-loaded globe.
function codeLicenses() {
  return {
    name: 'code-licenses',
    apply: 'build',
    generateBundle(_, bundle) {
      const read = file => readFileSync(file, 'utf8').trim()
      const project = read('LICENSE')
      const notices = new Map()
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue
        for (const id of Object.keys(chunk.modules)) {
          if (id.startsWith('\0')) continue
          const dir = id.match(/^.*\/node_modules\/(?:@[^/]+\/)?[^/]+(?=\/)/)?.[0]
          if (!dir || notices.has(dir)) continue
          const { name, version } = JSON.parse(read(dir + '/package.json'))
          // The 8.18.0 npm tarball omits github.com/pmndrs/react-three-fiber/blob/v8.18.0/LICENSE.
          const license = name === '@react-three/fiber' && version === '8.18.0'
            ? read('docs/licenses/react-three-fiber.txt')
            : read(dir + '/LICENSE')
          notices.set(dir, name + '@' + version + '\n\n' + license)
        }
      }
      const source = [
        '中国航天发展史数字博物馆 · 原创代码许可（不含图片及展陈资料）',
        project,
        '第三方代码许可',
        ...Array.from(notices.values()).sort(),
      ].join('\n\n') + '\n'
      this.emitFile({ type: 'asset', fileName: 'licenses.txt', source })
    },
  }
}

export default defineConfig({
  base: '/China-Space-Museum/',
  plugins: [codeLicenses()],
  esbuild: {
    jsx: 'automatic',
  },
})

