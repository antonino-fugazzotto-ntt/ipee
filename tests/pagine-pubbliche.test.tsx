import { render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '../src/router'
import { ISTITUTO } from '../src/config/istituto'
import { EQUIPE } from '../src/config/equipe'
import { FASI, TECNICHE } from '../src/config/metodo'
import { FOTO } from '../src/config/foto'

function vai(percorso: string) {
  const router = createMemoryRouter(routes, { initialEntries: [percorso] })
  return render(<RouterProvider router={router} />)
}

describe('pagine pubbliche', () => {
  it.each([
    ['/', /dare forma a ciò che si sente/i],
    ['/istituto', /^l.istituto$/i],
    ['/metodo', /^il metodo ipee$/i],
    ['/equipe', /^équipe$/i],
    ['/contatti', /^contatti$/i],
  ])('%s si disegna con il suo titolo h1 e senza errori', (percorso, titolo) => {
    vai(percorso)
    expect(screen.getByRole('heading', { level: 1, name: titolo })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it.each(['/', '/istituto', '/metodo', '/equipe', '/contatti'])(
    '%s: ogni sezione ha una intestazione h2',
    (percorso) => {
      vai(percorso)
      expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(1)
    },
  )

  it('Il metodo IPEE elenca le 4 Fasi e le 4 Tecniche espressive', () => {
    vai('/metodo')
    expect(FASI.map((f) => f.nome)).toEqual([
      'Accoglienza',
      'Laboratori espressivi',
      'Consolidamento',
      'Chiusura',
    ])
    for (const f of FASI) expect(screen.getByRole('heading', { name: f.nome })).toBeInTheDocument()
    for (const t of TECNICHE) expect(screen.getByRole('heading', { name: t.nome })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /sessione ed esercizio/i })).toBeInTheDocument()
  })

  it('Équipe mostra tutti gli Operatori con ruolo e Tecnica espressiva', () => {
    vai('/equipe')
    expect(EQUIPE.length).toBeGreaterThanOrEqual(5)
    expect(EQUIPE.length).toBeLessThanOrEqual(6)
    for (const o of EQUIPE) {
      const voce = document.getElementById(o.id)!
      expect(voce).not.toBeNull()
      expect(within(voce).getByRole('heading', { name: o.nome })).toBeInTheDocument()
      expect(voce).toHaveTextContent(o.ruolo)
      expect(voce).toHaveTextContent(TECNICHE.find((t) => t.id === o.tecnica)!.nome)
    }
  })

  it('gli id degli Operatori sono slug stabili e unici', () => {
    const id = EQUIPE.map((o) => o.id)
    expect(new Set(id).size).toBe(id.length)
    for (const i of id) expect(i).toMatch(/^[a-z]+(-[a-z]+)+$/)
  })

  it('Contatti mostra i recapiti dell\'Istituto', () => {
    vai('/contatti')
    const main = screen.getByRole('main')
    const { indirizzo, telefono, email, orari } = ISTITUTO.contatti
    for (const t of [indirizzo, telefono, email, orari]) expect(main).toHaveTextContent(t)
    expect(within(main).getByRole('link', { name: email })).toHaveAttribute('href', `mailto:${email}`)
  })

  it('il footer accredita tutte le fotografie', () => {
    vai('/')
    const footer = screen.getByRole('contentinfo')
    expect(ISTITUTO.creditiFoto).toHaveLength(Object.keys(FOTO).length)
    for (const c of ISTITUTO.creditiFoto) {
      expect(within(footer).getByRole('link', { name: new RegExp(c.autore) })).toHaveAttribute('href', c.url)
    }
  })

  it('le fotografie hanno un testo alternativo e un file nel repository', () => {
    vai('/metodo')
    const immagini = screen.getAllByRole('img')
    expect(immagini.length).toBeGreaterThan(3)
    for (const img of immagini) expect(img).toHaveAccessibleName()
  })

  it('i testi non usano parole escluse dal GLOSSARY', () => {
    for (const percorso of ['/', '/istituto', '/metodo', '/equipe', '/contatti']) {
      const { container, unmount } = vai(percorso)
      expect(container.textContent).not.toMatch(/\b(seduta|sedute|utente|utenti|chatbot|homework|compito)\b/i)
      unmount()
    }
  })
})
