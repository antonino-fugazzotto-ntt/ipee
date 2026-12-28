import { render, screen, within } from '@testing-library/react'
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

  it("senza accesso, le rotte dell'Area riservata rimandano al login", async () => {
    vai('/area-riservata/piano')
    expect(
      await screen.findByRole('heading', { level: 1, name: /accesso all'area riservata/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/credenziali demo/i)).toBeInTheDocument()
  })

  it('un indirizzo inesistente mostra una pagina in italiano con il ritorno alla Home', () => {
    vai('/pagina-inesistente')
    expect(screen.getByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Vai alla pagina iniziale' })).toHaveAttribute('href', '/')
    expect(screen.queryByText(/unexpected application error/i)).not.toBeInTheDocument()
  })

  it('il login dice a chi rivolgersi se non si riesce a entrare', async () => {
    vai('/accesso')
    const aiuto = await screen.findByText(/hai dimenticato la password/i)
    expect(within(aiuto).getByRole('link', { name: '+39 06 5550 0142' })).toHaveAttribute('href', 'tel:+390655500142')
    expect(within(aiuto).getByRole('link', { name: 'info@istitutoaurora.example' })).toBeInTheDocument()
  })

  it('il login non offre la registrazione', async () => {
    vai('/accesso')
    await screen.findByRole('heading', { level: 1, name: /accesso/i })
    expect(screen.queryByText(/registrati|crea un account|iscriviti/i)).not.toBeInTheDocument()
  })
})
