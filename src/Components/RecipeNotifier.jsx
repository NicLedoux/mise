import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import { recipePath } from '../recipe.js'
import { Icon } from './Icon.jsx'
import { RecipePhoto } from './RecipePhoto.jsx'

const SHOW_MS = 10_000

export function RecipeNotifier() {
  const [notice, setNotice] = useState(null)
  const queryClient = useQueryClient()

  useEffect(() => {
    const socket = io({ autoConnect: false })
    socket.on('recipe.created', (recipe) => {
      setNotice(recipe)
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
    })
    // An open connection keeps the server running, so hidden tabs let go of it.
    const update = () =>
      document.hidden ? socket.disconnect() : socket.connect()
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      socket.disconnect()
    }
  }, [queryClient])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), SHOW_MS)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <div role='status' className='notice-area'>
      {notice && (
        <div className='notice'>
          <RecipePhoto
            key={notice.id}
            title={notice.title}
            imageURL={notice.imageURL}
          />
          <p>
            <span className='meta'>
              New recipe{notice.author && ` from ${notice.author}`}
            </span>
            <Link
              to={recipePath({ _id: notice.id, title: notice.title })}
              onClick={() => setNotice(null)}
            >
              {notice.title}
            </Link>
          </p>
          <button
            type='button'
            className='quiet'
            aria-label='Close'
            onClick={() => setNotice(null)}
          >
            <Icon name='close' />
          </button>
        </div>
      )}
    </div>
  )
}
