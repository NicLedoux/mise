import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

/** Mise en place: tick off each ingredient. The ticks last until the tab closes. */
export function Checklist({ recipeId, items }) {
  const key = `mise-checks-${recipeId}`
  const [checked, setChecked] = useState([])

  useEffect(() => {
    try {
      setChecked(JSON.parse(sessionStorage.getItem(key)) ?? [])
    } catch {
      // Storage is blocked. The list still works.
    }
  }, [key])

  const save = (next) => {
    setChecked(next)
    try {
      sessionStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Same as above.
    }
  }
  const done = checked.filter((i) => i < items.length).length

  return (
    <section className='checklist' aria-labelledby='ingredients'>
      <div className='checklist-head'>
        <h2 id='ingredients'>Everything in place</h2>
        {done > 0 && (
          <button type='button' className='link' onClick={() => save([])}>
            Start over
          </button>
        )}
      </div>
      <p className='meta' role='status'>
        {done === items.length
          ? 'All set. Time to cook.'
          : `${done} of ${items.length} ingredients ready`}
      </p>
      <ul>
        {items.map((item, i) => (
          <li key={`${item}-${i}`}>
            <label>
              <input
                type='checkbox'
                checked={checked.includes(i)}
                onChange={() =>
                  save(
                    checked.includes(i)
                      ? checked.filter((n) => n !== i)
                      : [...checked, i],
                  )
                }
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
Checklist.propTypes = {
  recipeId: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
}
