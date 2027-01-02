import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { recipePath } from '../recipe.js'
import { Field } from './Field.jsx'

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
    sourceURL: data.sourceURL,
    ingredients: split(data.ingredients, '\n'),
    steps: split(data.steps, '\n'),
    notes: data.notes,
    tags: split(data.tags.toLowerCase(), ','),
  }
  for (const name of ['prepTime', 'cookTime', 'servings'])
    recipe[name] = data[name] === '' ? null : Number(data[name])
  return recipe
}

/** For a new recipe and for an edit. `onSave` gets the recipe and returns the saved one. */
export function RecipeForm({ recipe = {}, label, onSave }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: onSave,
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      queryClient.removeQueries({ queryKey: ['recipe', saved._id] })
      navigate(recipePath(saved))
    },
  })
  const onSubmit = (e) => {
    e.preventDefault()
    if (!save.isPending) save.mutate(readForm(e.currentTarget))
  }
  return (
    <form onSubmit={onSubmit}>
      <Field
        label='Title'
        name='title'
        defaultValue={recipe.title}
        maxLength={120}
      />
      <Field
        label='Description'
        name='description'
        defaultValue={recipe.description}
        rows={2}
        maxLength={2000}
        optional
      />
      <Field
        label='Ingredients'
        name='ingredients'
        defaultValue={recipe.ingredients?.join('\n')}
        rows={7}
        hint='One on each line, with the amount.'
      />
      <Field
        label='Steps'
        name='steps'
        defaultValue={recipe.steps?.join('\n')}
        rows={7}
        hint='One on each line. They are numbered for you.'
      />
      <Field
        label='Notes'
        name='notes'
        defaultValue={recipe.notes}
        rows={4}
        maxLength={2000}
        hint='Tips, swaps, or how to store it. Everyone can read them.'
        optional
      />
      <div className='field-row'>
        <Field
          label='Prep minutes'
          name='prepTime'
          defaultValue={recipe.prepTime}
          type='number'
          inputMode='numeric'
          min={0}
          max={100000}
          optional
        />
        <Field
          label='Cook minutes'
          name='cookTime'
          defaultValue={recipe.cookTime}
          type='number'
          inputMode='numeric'
          min={0}
          max={100000}
          optional
        />
        <Field
          label='Servings'
          name='servings'
          defaultValue={recipe.servings}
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
        defaultValue={recipe.tags?.join(', ')}
        hint='Separate them with commas, like: soup, vegetarian'
        optional
      />
      <Field
        label='Photo link'
        name='imageURL'
        defaultValue={recipe.imageURL}
        inputMode='url'
        maxLength={2048}
        pattern='(https://|/photos/).*'
        title='An address that starts with https://'
        hint='An address that starts with https://. Only link to photos that you took or have permission to use.'
        optional
      />
      <Field
        label='Original recipe link'
        name='sourceURL'
        defaultValue={recipe.sourceURL}
        inputMode='url'
        maxLength={2048}
        pattern='https?://.+'
        title='An address that starts with https://'
        hint='If the recipe came from a website, link to it here. Write the steps in your own words.'
        optional
      />
      {save.isError && <p role='alert'>{save.error.message}</p>}
      <button type='submit' className='button'>
        {save.isPending ? 'Saving…' : label}
      </button>
    </form>
  )
}
RecipeForm.propTypes = {
  recipe: PropTypes.object,
  label: PropTypes.string.isRequired,
  onSave: PropTypes.func.isRequired,
}
