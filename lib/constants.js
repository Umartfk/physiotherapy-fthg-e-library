export const SPECIALTIES = [
  { slug: 'neuro', name: 'Neuro Physiotherapy & Mental Health', icon: '🧠' },
  { slug: 'paediatrics', name: 'Child Health / Paediatrics', icon: '🧒' },
  { slug: 'womens-health', name: "Women's Health", icon: '🌸' },
  { slug: 'geriatrics', name: 'Geriatrics', icon: '🧓' },
  { slug: 'cardiopulmonary', name: 'Cardiopulmonary', icon: '🫁' },
  { slug: 'orthopaedic-sports', name: 'Orthopaedic & Sports Physiotherapy', icon: '🏃' },
  { slug: 'ergonomics', name: 'Ergonomics', icon: '🪑' },
  { slug: 'community-palliative', name: 'Community & Palliative Care', icon: '🏡' },
]

export const TYPES = [
  { slug: 'textbooks', name: 'Textbooks', icon: '📚' },
  { slug: 'journals', name: 'Journals', icon: '📰' },
  { slug: 'research', name: 'Research', icon: '🔬' },
  { slug: 'pdfs', name: 'PDFs & Guidelines', icon: '📄' },
  { slug: 'presentations', name: 'PPTs / Presentations', icon: '📊' },
]

export function usernameToEmail(username) {
  return username.trim().toLowerCase() + '@fthphysio.app'
}
