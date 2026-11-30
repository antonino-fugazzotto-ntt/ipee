import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '../src/router'
import { ISTITUTO } from '../src/config/istituto'

function vai(percorso: string) {
  const router = createMemoryRouter(routes, { initialEntries: [percorso] })
  return render(<RouterProvider router={router} />)
}

describe('Home', () => {
  it('mostra il titolo, il nome dell\'Istituto e l\'invito all\'Area riservata', () => {
    vai('/')
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getAllByText(ISTITUTO.nome).length).toBeGreaterThan(0)
    expect(screen.getByText(/cos.è l.IPEE/i)).toBeInTheDocument()
  })

  it('ha il pulsante "Area riservata" nell\'header che porta al login', () => {
    vai('/')
    const header = screen.getByRole('banner')
    const link = Array.from(header.querySelectorAll('a')).find((a) =>
      /area riservata/i.test(a.textContent ?? ''),
    )
    expect(link).toBeDefined()
    expect(link).toHaveAttribute('href', '/accesso')
  })

  it('ha un footer con contatti e nota sull\'Istituto fittizio', () => {
    vai('/')
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent(ISTITUTO.contatti.email)
    expect(footer).toHaveTextContent('Istituto fittizio – progetto di tesi')
    expect(footer).toHaveTextContent(/crediti foto/i)
  })
})
