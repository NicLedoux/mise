import { Link, useLocation } from 'react-router'
import { useAuth, useUserId } from '../contexts/AuthContext.jsx'
import { Icon } from './Icon.jsx'
import { User } from './User.jsx'

export function Header() {
  const [token, setToken, ready] = useAuth()
  const userId = useUserId()
  const { pathname } = useLocation()
  return (
    <header className='site-header'>
      <nav aria-label='Main'>
        <Link className='logo' to='/'>
          mise
        </Link>
        <div className='account' data-ready={ready}>
          {token ? (
            <>
              <span className='account-name'>
                <User id={userId} />
              </span>
              <button
                type='button'
                className='quiet'
                onClick={() => setToken(null)}
              >
                Log out
              </button>
            </>
          ) : (
            <Link className='quiet' to='/login' state={{ from: pathname }}>
              Log in
            </Link>
          )}
        </div>
        <Link className='button' to='/new'>
          <Icon name='plus' />
          <span>
            Add<span className='wide-only'> a recipe</span>
          </span>
        </Link>
      </nav>
    </header>
  )
}
