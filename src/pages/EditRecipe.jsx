import { Helmet } from 'react-helmet-async'
import PropTypes from 'prop-types'
import { Link, useLocation } from 'react-router'
import { updateRecipe } from '../api/recipes.js'
import { RecipeForm } from '../Components/RecipeForm.jsx'
import { useAuth, useUserId } from '../contexts/AuthContext.jsx'
import { recipePath } from '../recipe.js'

export function EditRecipe({ recipe }) {
  const [token, , ready] = useAuth()
  const isAuthor = useUserId() === recipe.author
  const { pathname } = useLocation()
  return (
    <div className='narrow'>
      <Helmet>
        <title>{`Edit ${recipe.title} | mise`}</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <Link className='back' to={recipePath(recipe)}>
        Back to the recipe
      </Link>
      <h1>Edit recipe</h1>
      {ready && !isAuthor && (
        <p>
          Only the person who added this recipe can change it.{' '}
          {!token && (
            <Link to='/login' state={{ from: pathname }}>
              Log in
            </Link>
          )}
        </p>
      )}
      {isAuthor && (
        <RecipeForm
          recipe={recipe}
          label='Save changes'
          onSave={(changes) => updateRecipe(token, recipe._id, changes)}
        />
      )}
    </div>
  )
}
EditRecipe.propTypes = { recipe: PropTypes.object.isRequired }
