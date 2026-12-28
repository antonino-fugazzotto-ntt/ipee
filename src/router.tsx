import type { RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/pubblico/Home'
import { Istituto } from './pages/pubblico/Istituto'
import { Metodo } from './pages/pubblico/Metodo'
import { Equipe } from './pages/pubblico/Equipe'
import { Contatti } from './pages/pubblico/Contatti'
import { Accesso } from './pages/pubblico/Accesso'
import { NonTrovata } from './pages/pubblico/NonTrovata'
import { ErroreImprevisto } from './pages/pubblico/ErroreImprevisto'
import { NonTrovataArea } from './pages/area-riservata/NonTrovataArea'
import { Panoramica } from './pages/area-riservata/Panoramica'
import { Piano } from './pages/area-riservata/Piano'
import { PaginaEsercizio } from './pages/area-riservata/PaginaEsercizio'
import { Scheda } from './pages/area-riservata/Scheda'
import { PaginaAssistente } from './pages/area-riservata/PaginaAssistente'
import { RadiceSessione } from './components/Sessione'
import { GuardiaAccesso } from './components/GuardiaAccesso'
import { LayoutAreaRiservata } from './components/LayoutAreaRiservata'

export const routes: RouteObject[] = [
  {
    // Stato dell'accesso condiviso da tutte le rotte.
    element: <RadiceSessione />,
    errorElement: <ErroreImprevisto />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/istituto', element: <Istituto /> },
          { path: '/metodo', element: <Metodo /> },
          { path: '/equipe', element: <Equipe /> },
          { path: '/contatti', element: <Contatti /> },
          { path: '/accesso', element: <Accesso /> },
          { path: '*', element: <NonTrovata /> },
        ],
      },
      {
        // Area riservata: dietro la guardia di accesso, con la sua cornice.
        path: '/area-riservata',
        element: <GuardiaAccesso />,
        children: [
          {
            element: <LayoutAreaRiservata />,
            children: [
              { index: true, element: <Panoramica /> },
              { path: 'piano', element: <Piano /> },
              { path: 'esercizi/:id', element: <PaginaEsercizio /> },
              { path: 'scheda', element: <Scheda /> },
              { path: 'assistente', element: <PaginaAssistente /> },
              { path: '*', element: <NonTrovataArea /> },
            ],
          },
        ],
      },
    ],
  },
]
