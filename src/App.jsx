import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthContextProvider } from './contexts/AuthContext.jsx'
import PropTypes from 'prop-types'
import { HelmetProvider } from 'react-helmet-async'
import { RecipeNotifier } from './Components/RecipeNotifier.jsx'

export function App({ children }) {
  // One cache for each visitor. A shared one would live on the server and mix visitors.
  const [queryClient] = useState(() => new QueryClient())
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthContextProvider>{children}</AuthContextProvider>
        <RecipeNotifier />
      </QueryClientProvider>
    </HelmetProvider>
  )
}
App.propTypes = {
  children: PropTypes.element.isRequired,
}
