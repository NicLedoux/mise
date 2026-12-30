import PropTypes from 'prop-types'

/** A label, a text box, and an optional hint, connected for screen readers. */
export function Field({ label, name, hint, rows, optional = false, ...props }) {
  const Control = rows ? 'textarea' : 'input'
  const id = `field-${name}`
  return (
    <div className='field'>
      <label htmlFor={id}>
        {label} {optional && <span className='meta'>(optional)</span>}
      </label>
      <Control
        id={id}
        name={name}
        rows={rows}
        required={!optional}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
      {hint && (
        <p className='hint' id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  )
}
Field.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  hint: PropTypes.string,
  rows: PropTypes.number,
  optional: PropTypes.bool,
}
