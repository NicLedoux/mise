import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'

/** The photo, or the first letter of the title when there is none or it fails. */
export function RecipePhoto({
  title,
  imageURL,
  priority = false,
  letter = true,
}) {
  const [failed, setFailed] = useState(false)
  const img = useRef(null)
  // A photo can fail before React starts, and then onError never runs.
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth === 0) setFailed(true)
  }, [])
  if ((!imageURL || failed) && !letter) return null
  if (!imageURL || failed)
    return (
      <div className='photo photo-none' aria-hidden='true'>
        {title.trim().charAt(0).toUpperCase()}
      </div>
    )
  return (
    <img
      ref={img}
      className='photo'
      src={imageURL}
      alt=''
      width='800'
      height='600'
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      referrerPolicy='no-referrer'
      onError={() => setFailed(true)}
    />
  )
}
RecipePhoto.propTypes = {
  title: PropTypes.string.isRequired,
  imageURL: PropTypes.string,
  priority: PropTypes.bool,
  letter: PropTypes.bool,
}
