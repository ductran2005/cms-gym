import { promises as fs } from 'fs'
import path from 'path'

export async function getLandingPageContent(slug: string) {
  if (!slug) return null

  try {
    const filePath = path.join(process.cwd(), 'content', `${slug}.json`)
    const raw = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}
