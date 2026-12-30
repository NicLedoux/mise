import PropTypes from 'prop-types'

const PATHS = {
  clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  people:
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.2a4 4 0 0 1 0 7.6M21 21v-2a4 4 0 0 0-3-3.8',
  heart: 'M12 20.5 4.5 13a5 5 0 1 1 7.5-6.6A5 5 0 1 1 19.5 13L12 20.5Z',
  check: 'M4 12.5l5 5L20 6.5',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
}

/** Line icon. The text beside it says what it means, so screen readers skip it. */
export function Icon({ name, filled = false }) {
  return (
    <svg
      className='icon'
      viewBox='0 0 24 24'
      fill={filled ? 'currentColor' : 'none'}
      stroke='currentColor'
      strokeWidth='1.75'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
Icon.propTypes = {
  name: PropTypes.oneOf(Object.keys(PATHS)).isRequired,
  filled: PropTypes.bool,
}
