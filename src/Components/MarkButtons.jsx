import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { setMark } from '../api/recipes.js'
import { useAuth, useUserId } from '../contexts/AuthContext.jsx'
import { Icon } from './Icon.jsx'

const MARKS = [
  {
    mark: 'like',
    label: 'Like',
    icon: 'heart',
    people: 'likes',
    count: 'likeCount',
  },
  {
    mark: 'made',
    label: 'Made it',
    icon: 'check',
    people: 'madeBy',
    count: 'madeCount',
  },
]

/** Like and Made it. A second tap takes the mark back. */
export function MarkButtons({ recipe }) {
  const [token] = useAuth()
  const userId = useUserId()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const change = useMutation({
    mutationFn: ({ mark, on }) => setMark(token, recipe._id, mark, on),
    onSuccess: ({ likes, likeCount, madeBy, madeCount }) => {
      queryClient.setQueryData(['recipe', recipe._id], (old) => ({
        ...old,
        likes,
        likeCount,
        madeBy,
        madeCount,
      }))
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
    },
  })
  return (
    <div className='actions'>
      {MARKS.map(({ mark, label, icon, people, count }) => {
        const on = Boolean(userId && recipe[people]?.includes(userId))
        const onClick = () => {
          if (!token) navigate('/login', { state: { from: pathname } })
          else if (!change.isPending) change.mutate({ mark, on: !on })
        }
        return (
          <button
            key={mark}
            type='button'
            className='secondary'
            aria-pressed={on}
            onClick={onClick}
          >
            <Icon name={icon} filled={on && icon === 'heart'} /> {label}
            <span className='tally'>{recipe[count] ?? 0}</span>
          </button>
        )
      })}
      {change.isError && <p role='alert'>{change.error.message}</p>}
    </div>
  )
}
MarkButtons.propTypes = { recipe: PropTypes.object.isRequired }
