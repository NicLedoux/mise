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
          <dfn lang='fr'>Mise en place</dfn> (meez ahn plahss): French for
          “putting in place”. Cooks use it for having every ingredient measured,
          chopped, and within reach before the cooking starts.{' '}
          <a href='https://en.wikipedia.org/wiki/Mise_en_place'>
            Mise en place on Wikipedia
          </a>
        </p>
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
