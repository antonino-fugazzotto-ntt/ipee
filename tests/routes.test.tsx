import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '../src/router'

function vai(percorso: string) {
  const router = createMemoryRouter(routes, { initialEntries: [percorso] })
  return render(<RouterProvider router={router} />)
}

describe('rotte', () => {
  it.each([
    ['/istituto', /istituto/i],
    ['/metodo', /metodo/i],
    ['/equipe', /équipe/i],
    ['/contatti', /contatti/i],
    ['/accesso', /accesso/i],
  ])('la rotta pubblica %s mostra la sua pagina', (percorso, titolo) => {
    vai(percorso)
    expect(screen.getByRole('heading', { level: 1, name: titolo })).toBeInTheDocument()
  })

  it('le rotte dell\'Area riservata mostrano un segnaposto', () => {
    vai('/area-riservata/piano')
    expect(
      screen.getByRole('heading', { level: 1, name: /area riservata/i }),
    ).toBeInTheDocument()
  })
})
