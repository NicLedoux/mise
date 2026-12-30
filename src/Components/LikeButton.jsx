import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { likeRecipe } from '../api/recipes.js'
import { useAuth, useUserId } from '../contexts/AuthContext.jsx'
import { Icon } from './Icon.jsx'

export function LikeButton({ recipe }) {
  const [token] = useAuth()
  const userId = useUserId()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const like = useMutation({
    mutationFn: () => likeRecipe(token, recipe._id),
    onSuccess: ({ likes, likeCount }) => {
      queryClient.setQueryData(['recipe', recipe._id], (old) => ({
        ...old,
        likes,
        likeCount,
      }))
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
    },
  })
  const liked = Boolean(userId && recipe.likes?.includes(userId))
  const onClick = () => {
    if (!token) navigate('/login', { state: { from: pathname } })
    else if (!liked && !like.isPending) like.mutate()
  }
  return (
    <div className='like'>
      <button
        type='button'
        className='secondary'
        aria-pressed={liked}
        onClick={onClick}
      >
        <Icon name='heart' filled={liked} /> {liked ? 'Liked' : 'Like'}
      </button>
      <span className='meta' role='status'>
        {recipe.likeCount} {recipe.likeCount === 1 ? 'like' : 'likes'}
      </span>
      {like.isError && <p role='alert'>{like.error.message}</p>}
    </div>
  )
}
LikeButton.propTypes = { recipe: PropTypes.object.isRequired }
