import { useLoaderData } from 'react-router'
import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from '@tanstack/react-query'
import { getRecipes, getRecipeById } from './api/recipes.js'
import { Layout } from './Components/Layout.jsx'
import { ErrorPage } from './pages/ErrorPage.jsx'
import { Login } from './pages/Login.jsx'
import { NewRecipe } from './pages/NewRecipe.jsx'
import { Recipes } from './pages/Recipes.jsx'
import { Signup } from './pages/Signup.jsx'
import { ViewRecipe } from './pages/ViewRecipe.jsx'

const notFound = () => {
  throw new Response('Not found', { status: 404 })
}

function HomeRoute() {
  return (
    <HydrationBoundary state={useLoaderData()}>
      <Recipes />
    </HydrationBoundary>
  )
}

function RecipeRoute() {
  const { dehydratedState, recipeId } = useLoaderData()
  return (
    <HydrationBoundary state={dehydratedState}>
      <ViewRecipe key={recipeId} recipeId={recipeId} />
    </HydrationBoundary>
  )
}

export const routes = [
  {
    element: <Layout />,
    errorElement: (
      <Layout>
        <ErrorPage />
      </Layout>
    ),
    children: [
      {
        path: '/',
        loader: async () => {
          const queryClient = new QueryClient()
          await queryClient.fetchQuery({
            queryKey: ['recipes'],
            queryFn: getRecipes,
          })
          return dehydrate(queryClient)
        },
        // Search, tags, and sort are in the address. They need no new data.
        shouldRevalidate: ({ currentUrl, nextUrl }) =>
          currentUrl.pathname !== nextUrl.pathname,
        element: <HomeRoute />,
      },
      { path: '/new', element: <NewRecipe /> },
      { path: '/signup', element: <Signup /> },
      { path: '/login', element: <Login /> },
      {
        path: '/recipes/:recipeId/:slug?',
        loader: async ({ params: { recipeId } }) => {
          const recipe = await getRecipeById(recipeId)
          if (!recipe) notFound()
          const queryClient = new QueryClient()
          queryClient.setQueryData(['recipe', recipeId], recipe)
          return { dehydratedState: dehydrate(queryClient), recipeId }
        },
        element: <RecipeRoute />,
      },
      { path: '*', loader: notFound, element: null },
    ],
  },
]
