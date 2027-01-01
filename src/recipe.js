import slug from 'slug'

export const recipePath = ({ _id, title }) => {
  const name = slug(title)
  return `/recipes/${_id}${name ? `/${name}` : ''}`
}

/** 90 becomes "1 hr 30 min". Zero or nothing becomes null. */
export function formatMinutes(minutes) {
  if (!(minutes > 0)) return null
  const total = Math.round(minutes)
  const hours = Math.floor(total / 60)
  return [hours && `${hours} hr`, total % 60 && `${total % 60} min`]
    .filter(Boolean)
    .join(' ')
}

export const authorLabel = ({ authorName }) => authorName ?? 'a former member'

export const SORTS = {
  newest: { label: 'Newest first', by: (r) => Date.parse(r.createdAt) },
  liked: { label: 'Most liked', by: (r) => r.likeCount ?? 0 },
  made: { label: 'Most made', by: (r) => r.madeCount ?? 0 },
  updated: { label: 'Recently updated', by: (r) => Date.parse(r.updatedAt) },
}

/** Filters by tag and by words in the title, tags, or author, then sorts. */
export function findRecipes(recipes, { q = '', tag = '', sort = 'newest' }) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const { by } = SORTS[sort] ?? SORTS.newest
  return recipes
    .filter((r) => !tag || r.tags.includes(tag))
    .filter((r) => {
      const text = [r.title, r.authorName, ...r.tags].join(' ').toLowerCase()
      return words.every((word) => text.includes(word))
    })
    .sort((a, b) => by(b) - by(a))
}

/** The tags on the most recipes, most common first. */
export function topTags(recipes, max = 8) {
  const counts = new Map()
  for (const tag of recipes.flatMap((r) => [...new Set(r.tags)]))
    counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([tag]) => tag)
}

/** "https://www.example.com/soup" gives "example.com". */
export const siteName = (url) => new URL(url).hostname.replace(/^www\./, '')
