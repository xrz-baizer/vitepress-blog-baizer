import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createContentLoader } from 'vitepress'

declare const data: Record<string, number>
export { data }

const docsDir = fileURLToPath(new URL('../../../', import.meta.url))

function getGitTimestamp(filePath: string): number {
  try {
    const timestamp = execFileSync('git', ['log', '-1', '--format=%at', '--', filePath], {
      cwd: docsDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    })
    return Number(timestamp.trim()) * 1000
  } catch {
    return 0
  }
}

export default createContentLoader('**/*.md', {
  transform(pages) {
    const dates: Record<string, number> = {}

    for (const { url, frontmatter } of pages) {
      if (frontmatter.lastUpdated === false) continue

      const route = url.slice(1)
      const filePath = url.endsWith('/') ? `${route}index.md` : `${route.replace(/\.html$/, '')}.md`
      const timestamp = frontmatter.lastUpdated instanceof Date
        ? frontmatter.lastUpdated.getTime()
        : getGitTimestamp(filePath)

      if (timestamp) dates[filePath] = timestamp
    }

    return dates
  }
})
