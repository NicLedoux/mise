import { Helmet } from 'react-helmet-async'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { createRecipe } from '../api/recipes.js'
import { Field } from '../Components/Field.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { recipePath } from '../recipe.js'

const split = (text, separator) =>
  text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean)

function readForm(form) {
  const data = Object.fromEntries(new FormData(form))
  const recipe = {
    title: data.title,
    description: data.description,
    imageURL: data.imageURL,
    ingredients: split(data.ingredients, '\n'),
    steps: split(data.steps, '\n'),
    tags: split(data.tags.toLowerCase(), ','),
  }
  for (const name of ['prepTime', 'cookTime', 'servings'])
    if (data[name]) recipe[name] = Number(data[name])
  return recipe
}

export function NewRecipe() {
  const [token, , ready] = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const create = useMutation({
    mutationFn: (recipe) => createRecipe(token, recipe),
    onSuccess: (recipe) => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      navigate(recipePath(recipe))
    },
  })
  const onSubmit = (e) => {
    e.preventDefault()
    if (!create.isPending) create.mutate(readForm(e.currentTarget))
  }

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
          or{' '}
          <Link to='/signup' state={{ from: '/new' }}>
            sign up
          </Link>{' '}
          to share a recipe.
        </p>
      )}
      {token && (
        <form onSubmit={onSubmit}>
          <p>Recipes are public, so anyone can see what you post.</p>
          <Field label='Title' name='title' maxLength={120} />
          <Field
            label='Description'
            name='description'
            rows={2}
            maxLength={2000}
            optional
          />
          <Field
            label='Ingredients'
            name='ingredients'
            rows={7}
            hint='One on each line, with the amount.'
          />
          <Field
            label='Steps'
            name='steps'
            rows={7}
            hint='One on each line. They are numbered for you.'
          />
          <div className='field-row'>
            <Field
              label='Prep minutes'
              name='prepTime'
              type='number'
              inputMode='numeric'
              min={0}
              max={100000}
              optional
            />
            <Field
              label='Cook minutes'
              name='cookTime'
              type='number'
              inputMode='numeric'
              min={0}
              max={100000}
              optional
            />
            <Field
              label='Serves'
              name='servings'
              type='number'
              inputMode='numeric'
              min={0}
              max={100000}
              optional
            />
          </div>
          <Field
            label='Tags'
            name='tags'
            hint='Separate them with commas, like: soup, vegetarian'
            optional
          />
          <Field
            label='Photo link'
            name='imageURL'
            type='url'
            maxLength={2048}
            pattern='https://.*'
            title='An address that starts with https://'
            hint='An address that starts with https://. Only link to photos that you took or have permission to use.'
            optional
          />
          {create.isError && <p role='alert'>{create.error.message}</p>}
          <button type='submit' className='button'>
            {create.isPending ? 'Sharing…' : 'Share recipe'}
          </button>
        </form>
      )}
    </div>
  )
}
