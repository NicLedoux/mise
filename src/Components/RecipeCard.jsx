import PropTypes from 'prop-types'
import { Link } from 'react-router'
import { authorLabel, formatMinutes, recipePath } from '../recipe.js'
import { Icon } from './Icon.jsx'
import { RecipePhoto } from './RecipePhoto.jsx'

export function RecipeCard({ recipe, priority = false }) {
  const time = formatMinutes((recipe.prepTime ?? 0) + (recipe.cookTime ?? 0))
  return (
    <li className='card'>
      <RecipePhoto
        title={recipe.title}
        imageURL={recipe.imageURL}
        priority={priority}
      />
      <div className='card-text'>
        <h2>
          <Link to={recipePath(recipe)}>{recipe.title}</Link>
        </h2>
        <p className='meta'>by {authorLabel(recipe)}</p>
        <p className='meta'>
          {time && (
            <span>
              <Icon name='clock' /> {time}
            </span>
          )}
          <span>
            <Icon name='heart' /> {recipe.likeCount ?? 0}
            <span className='hidden-text'> likes</span>
          </span>
          {recipe.madeCount > 0 && (
            <span>
              <Icon name='check' /> {recipe.madeCount} made it
            </span>
          )}
        </p>
      </div>
    </li>
  )
}
RecipeCard.propTypes = {
  recipe: PropTypes.object.isRequired,
  priority: PropTypes.bool,
}
