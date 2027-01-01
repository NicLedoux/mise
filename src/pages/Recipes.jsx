import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useQuery } from '@tanstack/react-query'
import {
  Link,
  useLocation,
  useNavigationType,
  useSearchParams,
} from 'react-router'
import { getRecipes } from '../api/recipes.js'
import { RecipeCard } from '../Components/RecipeCard.jsx'
import { findRecipes, SORTS, topTags } from '../recipe.js'

export function Recipes() {
  const { data: recipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: getRecipes,
  })
  // In the address, so the back button and shared links keep them.
  const [params, setParams] = useSearchParams()
  const { q = '', tag = '', sort = 'newest' } = Object.fromEntries(params)
  const set = (name, value) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  // The box has its own state, so fast typing never waits for the address.
  const [text, setText] = useState(q)
  useEffect(() => {
    if (text === q) return
    const timer = setTimeout(() => set('q', text), 300)
    return () => clearTimeout(timer)
  }, [text]) // Only typing changes the address.
  // A link to this page, such as the logo, resets the box.
  const { key } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => {
    if (navigationType !== 'REPLACE') setText(q)
  }, [key])

  const showAll = () => {
    setText('')
    setParams({}, { replace: true })
  }

  const found = findRecipes(recipes, { q: text, tag, sort })
  const tags = topTags(recipes)
  if (tag && !tags.includes(tag)) tags.push(tag)

  return (
    <>
      <Helmet>
        <title>mise: find a recipe and start cooking</title>
        <meta
          name='description'
          content='Find a recipe, get everything in its place, and start cooking! Share your own, too.'
        />
      </Helmet>
      <div className='intro'>
        <h1>What are you cooking?</h1>
        <p>Find a recipe, get everything in its place, and start cooking!</p>
      </div>
      <search className='tools'>
        <div className='search'>
          <label className='hidden-text' htmlFor='search'>
            Search recipes, tags, or cooks
          </label>
          <input
            id='search'
            type='search'
            placeholder='Search recipes, tags, or cooks'
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className='sort'>
          <label className='hidden-text' htmlFor='sort'>
            Sort by
          </label>
          <select
            id='sort'
            value={SORTS[sort] ? sort : 'newest'}
            onChange={(e) =>
              set('sort', e.target.value === 'newest' ? '' : e.target.value)
            }
          >
            {Object.entries(SORTS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {tags.length > 1 && (
          <div className='tags' role='group' aria-label='Filter by tag'>
            {['', ...tags].map((name) => (
              <button
                key={name}
                type='button'
                className='chip'
                aria-pressed={tag === name}
                onClick={() => set('tag', name)}
              >
                {name || 'All'}
              </button>
            ))}
          </div>
        )}
      </search>
      <p className='count' role='status'>
        {found.length} {found.length === 1 ? 'recipe' : 'recipes'}
      </p>
      {found.length > 0 ? (
        <ul className='cards'>
          {found.map((recipe, i) => (
            <RecipeCard key={recipe._id} recipe={recipe} priority={i === 0} />
          ))}
        </ul>
      ) : (
        <div className='empty'>
          {recipes.length === 0 ? (
            <p>
              No recipes yet. <Link to='/new'>Add the first one</Link>.
            </p>
          ) : (
            <p>
              Nothing matches that.{' '}
              <button type='button' className='link' onClick={showAll}>
                Show all recipes
              </button>
            </p>
          )}
        </div>
      )}
    </>
  )
}
