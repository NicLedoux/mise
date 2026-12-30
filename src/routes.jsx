import { redirect, useLoaderData } from 'react-router'
import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from '@tanstack/react-query'
import { getRecipes, getRecipeById } from './api/recipes.js'
import { getAuth } from './api/users.js'
import { Layout } from './Components/Layout.jsx'
import { EditRecipe } from './pages/EditRecipe.jsx'
import { ErrorPage } from './pages/ErrorPage.jsx'
import { Login } from './pages/Login.jsx'
import { NewRecipe } from './pages/NewRecipe.jsx'
import { Recipes } from './pages/Recipes.jsx'
import { Signup } from './pages/Signup.jsx'
import { SsoLogin } from './pages/SsoLogin.jsx'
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

function EditRoute() {
  const recipe = useLoaderData()
  return <EditRecipe key={recipe._id} recipe={recipe} />
}

function LoginRoute() {
  const { sso } = useLoaderData()
  return sso ? <SsoLogin name={sso} /> : <Login />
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
      {
        path: '/edit/:recipeId',
        loader: async ({ params: { recipeId } }) =>
          (await getRecipeById(recipeId)) ?? notFound(),
        element: <EditRoute />,
      },
      {
        path: '/signup',
        // With single sign-on, there are no Mise accounts to make.
        loader: async () => ((await getAuth()).sso ? redirect('/login') : null),
        element: <Signup />,
      },
      { path: '/login', loader: getAuth, element: <LoginRoute /> },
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
