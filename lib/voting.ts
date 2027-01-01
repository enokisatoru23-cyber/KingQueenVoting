export const labels = {
  king: 'King',
  queen: 'Queen',
  best_couple: 'Best Couple',
  popular_male: 'Best Popular (Male)',
  popular_female: 'Best Popular (Female)',
  outfit_male: 'Best Outfit (Male)',
  outfit_female: 'Best Outfit (Female)',
} as const

export type Category = keyof typeof labels
export const categories = Object.keys(labels) as Category[]
export const voteField = (category: Category) => `voted_${category}` as const
export type VoteFlags = Partial<Record<ReturnType<typeof voteField>, boolean>>

export function votesCast(ticket?: VoteFlags | null) {
  return categories.filter(category => ticket?.[voteField(category)]).length
}

export const awards = { prince: 'Prince', princess: 'Princess', ...labels }
export type Award = keyof typeof awards
export const awardKeys = Object.keys(awards) as Award[]

export function resultsFor<T extends { category: Category; votes: number }>(entries: T[], award: Award) {
  const category = award === 'prince' ? 'king' : award === 'princess' ? 'queen' : award
  const ranked = entries.filter(c => c.category === category && c.votes > 0)
    .sort((a, b) => b.votes - a.votes)
  const place = category === award ? 0 : 1
  if (place && ranked[0]?.votes === ranked[1]?.votes) return []
  return ranked.filter(c => c.votes === ranked[place]?.votes)
}
