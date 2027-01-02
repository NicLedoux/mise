import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { recipeTrackEvent } from '../api/events.js'
import { getRecipeById } from '../api/recipes.js'
import { Checklist } from '../Components/Checklist.jsx'
import { Icon } from '../Components/Icon.jsx'
import { MarkButtons } from '../Components/MarkButtons.jsx'
import { OwnerActions } from '../Components/OwnerActions.jsx'
import { RecipePhoto } from '../Components/RecipePhoto.jsx'
import { authorLabel, formatMinutes, siteName } from '../recipe.js'

const truncate = (text, max = 160) =>
  text?.length > max ? `${text.slice(0, max - 1)}…` : text

/** Counts a view after one second, and records when it ends. */
function useViewTracking(recipeId) {
  const session = useRef()
  useEffect(() => {
    const track = (action) =>
      recipeTrackEvent({ recipeId, action, session: session.current })
        .then((data) => (session.current = data.session))
        .catch(() => {}) // Counting must never get in the way of a recipe.
    let started
    const timer = setTimeout(() => (started = track('startView')), 1000)
    return () => {
      clearTimeout(timer)
      started?.then(() => track('endView'))
    }
  }, [recipeId])
}

export function ViewRecipe({ recipeId }) {
  useViewTracking(recipeId)
  const { data: recipe } = useQuery({
    queryKey: ['recipe', recipeId],
    queryFn: () => getRecipeById(recipeId),
  })
  if (!recipe) return null
  const prep = formatMinutes(recipe.prepTime)
  const cook = formatMinutes(recipe.cookTime)
  const summary =
    recipe.description || `A recipe by ${authorLabel(recipe)} on mise.`

  return (
    <article className='recipe'>
      <Helmet>
        <title>{`${recipe.title} | mise`}</title>
        <meta name='description' content={truncate(summary)} />
        <meta property='og:type' content='article' />
        <meta property='og:title' content={recipe.title} />
        <meta property='og:description' content={truncate(summary)} />
        <meta property='article:published_time' content={recipe.createdAt} />
        <meta property='article:modified_time' content={recipe.updatedAt} />
      </Helmet>
      <Link className='back' to='/'>
        All recipes
      </Link>
      <header className='recipe-head'>
        <RecipePhoto
          title={recipe.title}
          imageURL={recipe.imageURL}
          letter={false}
          priority
        />
        <div>
          <h1>{recipe.title}</h1>
          <p className='meta'>by {authorLabel(recipe)}</p>
          {recipe.sourceURL && (
            <p className='source'>
              Originally from{' '}
              <a href={recipe.sourceURL} rel='nofollow ugc'>
                {siteName(recipe.sourceURL)}
              </a>
            </p>
          )}
          {recipe.description && <p>{recipe.description}</p>}
          <p className='meta facts'>
            {prep && (
              <span>
                <Icon name='clock' /> Prep {prep}
              </span>
            )}
            {cook && (
              <span>
                <Icon name='clock' /> Cook {cook}
              </span>
            )}
            {recipe.servings > 0 && (
              <span>
                <Icon name='people' /> {recipe.servings}{' '}
                {recipe.servings === 1 ? 'serving' : 'servings'}
              </span>
            )}
          </p>
          <MarkButtons recipe={recipe} />
          <OwnerActions recipe={recipe} />
        </div>
      </header>
      <div className='recipe-body'>
        <Checklist recipeId={recipeId} items={recipe.ingredients} />
        <section className='steps' aria-labelledby='steps'>
          <h2 id='steps'>Steps</h2>
          <ol>
            {recipe.steps.map((step, i) => (
              <li key={`${step}-${i}`}>{step}</li>
            ))}
          </ol>
          {recipe.notes && (
            <section className='notes' aria-labelledby='notes'>
              <h2 id='notes'>Notes</h2>
              <p>{recipe.notes}</p>
            </section>
          )}
          {recipe.tags.length > 0 && (
            <ul className='tags' aria-label='Tags'>
              {[...new Set(recipe.tags)].map((tag) => (
                <li key={tag}>
                  <Link
                    className='chip'
                    to={`/?${new URLSearchParams({ tag })}`}
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </article>
  )
}
ViewRecipe.propTypes = {
  recipeId: PropTypes.string.isRequired,
}
