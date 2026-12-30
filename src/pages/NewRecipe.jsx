import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router'
import { createRecipe } from '../api/recipes.js'
import { RecipeForm } from '../Components/RecipeForm.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export function NewRecipe() {
  const [token, , ready] = useAuth()
  return (
    <div className='narrow'>
      <Helmet>
        <title>Add a recipe | mise</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <h1>Add a recipe</h1>
      {ready && !token && (
        <p>
          <Link to='/login' state={{ from: '/new' }}>
            Log in
          </Link>{' '}
          to share a recipe.
        </p>
      )}
      {token && (
        <>
          <p>Recipes are public, so anyone can see what you post.</p>
          <RecipeForm
            label='Share recipe'
            onSave={(recipe) => createRecipe(token, recipe)}
          />
        </>
      )}
    </div>
  )
}
