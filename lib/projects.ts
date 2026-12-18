import data from './projects.json'

export type Img = { src: string; w: number; h: number; alt: string }

export type Project = {
  slug: string
  name: string
  city: string // '' when not known yet
  type: 'Architecture' | 'Interiors' | 'Hospitality' | 'Workplace'
  // Leave '' unless the studio confirms it. 'Completed' shows a small label on the card and the page.
  status: '' | 'Completed'
  // What the images are: 'render' = 3D visualisations, 'photo' = photographs.
  visual: 'render' | 'photo'
  // YYYY-MM-DD: when this project's text or images last changed. Used as lastModified in the sitemap.
  updatedAt: string
  scope: string
  summary: string
  images: Img[]
  // Write-up shown on the project page, each section followed by its images (1-based numbers).
  sections: { title: string; text: string; images: number[] }[]
  // Optional: leave a value '' and that row is simply hidden on the page.
  facts: { client: string; area: string; year: string; team: string }
}

// Project data lives in projects.json: edit names, cities, text and captions there.
// Images live in public/img/projects/<slug>/. The first image is the cover.
export const projects = data as Project[]

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
export const statusLabel = (p: Project) => p.status
export const types = [...new Set(projects.map((p) => p.type))]
