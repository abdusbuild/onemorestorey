export type Img = { src: string; w: number; h: number; alt: string }

export type Project = {
  slug: string
  name: string
  city: string
  type: 'Residential' | 'Interiors' | 'Hospitality'
  // 'Built' = photographed after construction. 'Design' = shown with 3D visualisations.
  status: 'Built' | 'Design'
  summary: string
  images: Img[]
}

const L = (src: string, alt: string): Img => ({ src: `/img/${src}.jpg`, w: 1800, h: 1350, alt })

export const projects: Project[] = [
  {
    slug: 'rohtak-residence',
    name: 'Rohtak Residence',
    city: 'Rohtak, Haryana',
    type: 'Residential',
    status: 'Design',
    summary:
      'A wide two-storey family house set behind a low stone plinth. A deep cantilevered roof shades the upper terrace, planted balconies soften the street face, and a timber fin and screen wall mark the entrance.',
    images: [{ src: '/img/rohtak.jpg', w: 1448, h: 1086, alt: 'Two-storey residence with a deep cantilevered roof, stone cladding and planted balconies' }],
  },
  {
    slug: 'restaurant-and-bar',
    name: 'Restaurant and Bar',
    city: '', // TODO: add city
    type: 'Hospitality',
    status: 'Design',
    summary:
      'A full-service dining hall and bar. Fluted timber counters, a backlit bottle wall and a curved timber ceiling over the bar; in the dining hall, pale stone floors, linen drapes and rattan pendants with a run of timber columns.',
    images: [
      L('bar-6', 'Bar counter with fluted timber front, curved timber ceiling and a backlit bottle wall'),
      L('bar-7', 'Bar seating along a curved stone-topped counter with draught taps'),
      L('bar-1', 'Dining hall with timber-framed chairs, linen drapes and rattan pendant lights'),
      L('bar-2', 'Dining hall with a timber column and beamed ceiling'),
      L('bar-3', 'Dining hall looking towards the service doors'),
      L('bar-5b', 'Reception console in front of a window framed by travertine and timber'),
    ],
  },
  {
    slug: 'samalkha-residence',
    name: 'Samalkha Residence',
    city: 'Samalkha, Haryana',
    type: 'Residential',
    status: 'Design',
    summary:
      'A three-storey house on a narrow plot. A steel frame holds the top floor as a single box, with a timber-slat screen and stone panels over a recessed ground floor and car porch.',
    images: [{ src: '/img/samalkha.jpg', w: 1800, h: 1800, alt: 'Three-storey house with a framed top floor, timber screen and stone panels' }],
  },
  {
    slug: 'neelakantha',
    name: 'Neelakantha',
    city: '', // TODO: add city
    type: 'Interiors',
    status: 'Design',
    summary:
      'Interiors for a family home with a double-height living room. Fluted wall panels, a timber slatted ceiling and a warm neutral palette carry from the living room through to an open kitchen with an island and breakfast counter.',
    images: [
      L('neel-1', 'Double-height living room with fluted wall panels and a low sectional sofa'),
      L('neel-5', 'Open kitchen with an island, glass-fronted cabinets and warm under-cabinet lighting'),
    ],
  },
  {
    slug: 'urban-residence',
    name: 'Urban Residence',
    city: '', // TODO: add city
    type: 'Residential',
    status: 'Design',
    summary:
      'A four-storey house on a tight frontage. Arched openings and lime-plaster walls give the facade depth, with timber soffits and planted balconies on every level.',
    images: [{ src: '/img/urban-residence.jpg', w: 1800, h: 1800, alt: 'Four-storey house with arched openings, plaster walls and timber soffits' }],
  },
  {
    slug: 'golden-park',
    name: 'Golden Park',
    city: 'Delhi',
    type: 'Residential',
    status: 'Built',
    summary:
      'A four-storey corner building in a dense Delhi neighbourhood. A black stone base holds the street edge and the shopfronts; the floors above are finished in pale plaster with classical mouldings and framed windows.',
    images: [{ src: '/img/golden-park.jpg', w: 1086, h: 1448, alt: 'Completed four-storey corner building with a black stone base and pale plastered upper floors' }],
  },
]

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
export const statusLabel = (p: Project) => (p.status === 'Built' ? 'Completed' : 'In design')
export const types = [...new Set(projects.map((p) => p.type))]
