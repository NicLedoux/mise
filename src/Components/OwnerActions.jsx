import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { deleteRecipe } from '../api/recipes.js'
import { useAuth, useUserId } from '../contexts/AuthContext.jsx'

/** Edit and Delete, only for the person who added the recipe. */
export function OwnerActions({ recipe }) {
  const [token] = useAuth()
  const userId = useUserId()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const dialog = useRef(null)
  const remove = useMutation({
    mutationFn: () => deleteRecipe(token, recipe._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      navigate('/')
    },
  })
  if (!userId || userId !== recipe.author) return null
  return (
    <div className='actions'>
      <Link className='secondary button-link' to={`/edit/${recipe._id}`}>
        Edit
      </Link>
      <button
        type='button'
        className='secondary danger'
        onClick={() => dialog.current.showModal()}
      >
        Delete
      </button>
      <dialog ref={dialog} aria-labelledby='delete-title'>
        <h2 id='delete-title'>Delete this recipe?</h2>
        <p>{recipe.title} will be gone for everyone. You cannot undo this.</p>
        {remove.isError && <p role='alert'>{remove.error.message}</p>}
        <div className='actions'>
          <button
            type='button'
            className='secondary'
            onClick={() => dialog.current.close()}
          >
            Keep it
          </button>
          <button
            type='button'
            className='button danger'
            onClick={() => !remove.isPending && remove.mutate()}
          >
            {remove.isPending ? 'Deleting…' : 'Delete recipe'}
          </button>
        </div>
      </dialog>
    </div>
  )
}
OwnerActions.propTypes = { recipe: PropTypes.object.isRequired }
