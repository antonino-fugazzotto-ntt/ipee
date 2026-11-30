import type { RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/pubblico/Home'
import { Istituto } from './pages/pubblico/Istituto'
import { Metodo } from './pages/pubblico/Metodo'
import { Equipe } from './pages/pubblico/Equipe'
import { Contatti } from './pages/pubblico/Contatti'
import { Accesso } from './pages/pubblico/Accesso'
import { AreaRiservata } from './pages/area-riservata/AreaRiservata'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/istituto', element: <Istituto /> },
      { path: '/metodo', element: <Metodo /> },
      { path: '/equipe', element: <Equipe /> },
      { path: '/contatti', element: <Contatti /> },
      { path: '/accesso', element: <Accesso /> },
      { path: '/area-riservata/*', element: <AreaRiservata /> },
    ],
  },
]
