import data from './projects.json'

export type Img = { src: string; w: number; h: number; alt: string }

export type Project = {
  slug: string
  name: string
  city: string // '' when not known yet
  type: 'Architecture' | 'Interiors' | 'Hospitality' | 'Workplace'
  // 'Built' = photographed after construction. 'Design' = shown with 3D visualisations.
  status: 'Built' | 'Design'
  scope: string
  summary: string
  images: Img[]
  // Write-up shown on the project page, each section followed by its images (1-based numbers).
  sections: { title: string; text: string; images: number[] }[]
  // Leave a value '' until known: the page shows it as a highlighted placeholder.
  facts: { client: string; area: string; year: string; team: string }
}

// Project data lives in projects.json: edit names, cities, text and captions there.
// Images live in public/img/projects/<slug>/. The first image is the cover.
export const projects = data as Project[]

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
export const statusLabel = (p: Project) => (p.status === 'Built' ? 'Completed' : 'In design')
export const types = [...new Set(projects.map((p) => p.type))]
