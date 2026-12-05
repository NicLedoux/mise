import PropTypes from 'prop-types'
import { User } from './User.jsx'
import { Link } from 'react-router-dom'
import slug from 'slug'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import { likeRecipe } from '../api/recipes.js'
export function Recipe({
  title,
  imageURL,
  description,
  ingredients = [],
  steps = [],
  prepTime,
  cookTime,
  servings,
  tags = [],
  author,
  _id,
  likeCount = 0,
  fullRecipe = false,
}) {
  const recipeInfo = [
    prepTime > 0 && `Prep ${prepTime} min`,
    cookTime > 0 && `Cook ${cookTime} min`,
    servings > 0 && `Servings ${servings}`,
  ].filter(Boolean)
  const [token] = useAuth()
  const queryClient = useQueryClient()

  // Like Mutation
  const likeMutation = useMutation({
    mutationFn: () => likeRecipe(token, _id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      queryClient.invalidateQueries({ queryKey: ['recipe', _id] })
    },
  })
  return (
    <article className='recipe-card'>
      {fullRecipe ? (
        <h3>{title}</h3>
      ) : (
        <Link to={`/recipes/${_id}/${slug(title)}`}>
          <h3>{title}</h3>
        </Link>
      )}
      {author && (
        <em>
          {fullRecipe && <br />}
          Written by <User id={author} />
        </em>
      )}
      <p className='likeCount'>
        <button
          onClick={() => likeMutation.mutate()}
          disabled={!token || likeMutation.isPending}
        >
          &#128077;
        </button>{' '}
        {likeCount}
      </p>
      <br />
      {imageURL && (
        <img
          className='recipe-image'
          src={imageURL}
          alt={title}
          loading='lazy'
        />
      )}

      <div className='description'>{description && <p>{description}</p>}</div>

      {recipeInfo.length > 0 && (
        <p className='recipeInfo'>{recipeInfo.join(' • ')}</p>
      )}
      <h4>Ingredients</h4>
      <ul>
        {ingredients.map((ingredient, index) => (
          <li key={`${ingredient}-${index}`}>{ingredient}</li>
        ))}
      </ul>
      <h4>Steps</h4>
      <ol>
        {steps.map((step, index) => (
          <li key={`${step}-${index}`}>{step}</li>
        ))}
      </ol>
      <h4>Tags</h4>
      <p className='recipeTags'>
        {tags.map((tag) => (
          <span className='chip' key={tag}>
            {tag}
          </span>
        ))}
      </p>
    </article>
  )
}
Recipe.propTypes = {
  title: PropTypes.string.isRequired,
  imageURL: PropTypes.string,
  description: PropTypes.string,
  ingredients: PropTypes.arrayOf(PropTypes.string).isRequired,
  steps: PropTypes.arrayOf(PropTypes.string).isRequired,
  prepTime: PropTypes.number,
  cookTime: PropTypes.number,
  servings: PropTypes.number,
  tags: PropTypes.arrayOf(PropTypes.string),
  author: PropTypes.string,
  _id: PropTypes.string.isRequired,
  likeCount: PropTypes.number,
  fullRecipe: PropTypes.bool,
}
