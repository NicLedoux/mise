import { Helmet } from 'react-helmet-async'
import { Link, useRouteError } from 'react-router'

export function ErrorPage() {
  const missing = useRouteError()?.status === 404
  const title = missing ? 'We cannot find that page' : 'Something went wrong'
  return (
    <div className='narrow'>
      <Helmet>
        <title>{`${title} | mise`}</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <h1>{title}</h1>
      <p>
        {missing
          ? 'The recipe may be gone, or the address may have a typo.'
          : 'The kitchen is having trouble. Wait a moment, then try again.'}
      </p>
      {/* A full page load, because the app itself can be what failed. */}
      <Link className='button' to='/' reloadDocument>
        See all recipes
      </Link>
    </div>
  )
}
