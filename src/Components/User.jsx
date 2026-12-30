import { useQuery } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { getUserInfo } from '../api/users.js'

export function User({ id }) {
  const { data } = useQuery({
    queryKey: ['users', id],
    queryFn: () => getUserInfo(id),
  })
  return data?.username ?? ''
}
User.propTypes = {
  id: PropTypes.string.isRequired,
}
