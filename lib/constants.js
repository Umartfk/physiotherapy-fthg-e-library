export const GROUPS = [
  { id: 'physio', name: 'Physiotherapy specialties' },
  { id: 'clinical', name: 'Assessment & treatment methods' },
  { id: 'basic', name: 'Basic & medical sciences' },
]

export const SPECIALTIES = [
  { slug: 'neuro', name: 'Neuro Physiotherapy & Mental Health', icon: '🧠', group: 'physio' },
  { slug: 'paediatrics', name: 'Child Health / Paediatrics', icon: '🧒', group: 'physio' },
  { slug: 'womens-health', name: "Women's Health", icon: '🌸', group: 'physio' },
  { slug: 'geriatrics', name: 'Geriatrics', icon: '🧓', group: 'physio' },
  { slug: 'cardiopulmonary', name: 'Cardiopulmonary', icon: '🫁', group: 'physio' },
  { slug: 'orthopaedic-sports', name: 'Orthopaedic & Sports Physiotherapy', icon: '🏃', group: 'physio' },
  { slug: 'ergonomics', name: 'Ergonomics', icon: '🪑', group: 'physio' },
  { slug: 'community-palliative', name: 'Community & Palliative Care', icon: '🏡', group: 'physio' },

  { slug: 'outcome-measures', name: 'Outcome Measures', icon: '📋', group: 'clinical' },
  { slug: 'radiology', name: 'Radiology', icon: '🔍', group: 'clinical' },
  { slug: 'exercise-therapy', name: 'Exercise Therapy', icon: '🏋️', group: 'clinical' },
  { slug: 'electrotherapy', name: 'Electrotherapy', icon: '⚡', group: 'clinical' },

  { slug: 'anatomy', name: 'Anatomy', icon: '🦴', group: 'basic' },
  { slug: 'physiology', name: 'Physiology', icon: '🫀', group: 'basic' },
  { slug: 'biochemistry', name: 'Biochemistry', icon: '🧪', group: 'basic' },
  { slug: 'pathology', name: 'Pathology', icon: '🧫', group: 'basic' },
  { slug: 'pharmacology', name: 'Pharmacology', icon: '💊', group: 'basic' },
  { slug: 'biomechanics', name: 'Biomechanics', icon: '⚙️', group: 'basic' },
  { slug: 'research-methods', name: 'Research Methods & Biostatistics', icon: '📈', group: 'basic' },
  { slug: 'medicine-surgery', name: 'General Medicine & Surgery', icon: '🩺', group: 'basic' },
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
