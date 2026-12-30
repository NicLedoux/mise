import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

export function RecipeNotifier() {
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_HOST, { autoConnect: false })
    socket.on('recipe.created', (recipe) => setNotice(recipe))
    // An open connection keeps the server running, so hidden tabs let go of it.
    const update = () =>
      document.hidden ? socket.disconnect() : socket.connect()
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      socket.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 8000)
    return () => clearTimeout(timer)
  }, [notice])

  if (!notice) return null

  return (
    <div className='recipe-notice' role='status'>
      <a className='recipe-notice-link' href={`/recipes/${notice.id}`}>
        {notice.imageURL && (
          <img className='recipe-notice-image' src={notice.imageURL} alt='' />
        )}
        <strong className='recipe-notice-tag'>New Recipe!</strong>
        <div className='recipe-notice-text'>
          <span className='recipe-notice-title'>{notice.title}</span> <br />
          {notice.author && `by ${notice.author}`}
        </div>
      </a>
      <button
        type='button'
        aria-label='Dismiss'
        onClick={() => setNotice(null)}
      >
        x
      </button>
    </div>
  )
}
