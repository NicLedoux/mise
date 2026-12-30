import PropTypes from 'prop-types'
import { Outlet, ScrollRestoration } from 'react-router'
import { Header } from './Header.jsx'
import { RecipeNotifier } from './RecipeNotifier.jsx'

export function Layout({ children }) {
  return (
    <>
      <a className='skip' href='#main'>
        Skip to content
      </a>
      <Header />
      <main id='main' tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <footer className='site-footer'>
        <p>
          Made by <a href='https://nicledoux.dev'>Nic Ledoux</a>
        </p>
      </footer>
      <RecipeNotifier />
      <ScrollRestoration />
    </>
  )
}
Layout.propTypes = { children: PropTypes.node }
