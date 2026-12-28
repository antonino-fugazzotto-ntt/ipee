import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Accesso } from '../src/pages/pubblico/Accesso'

const mocks = vi.hoisted(() => ({ accedi: vi.fn() }))

vi.mock('../src/dati', async (importOriginale) => {
  const originale = await importOriginale<typeof import('../src/dati')>()
  return { ...originale, ...mocks }
})

function apri(stato?: object) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/accesso', state: stato }]}>
      <Accesso />
    </MemoryRouter>,
  )
}

beforeEach(() => mocks.accedi.mockReset())

it("segna il campo che manca, ci porta il fuoco e non chiama il servizio", async () => {
  const utente = userEvent.setup()
  apri()
  await utente.type(screen.getByLabelText('Email'), 'prova@esempio.test')
  await utente.click(screen.getByRole('button', { name: 'Entra' }))

  const password = screen.getByLabelText('Password')
  expect(screen.getByRole('alert')).toHaveTextContent('Inserisci la password per entrare.')
  expect(password).toHaveFocus()
  expect(password).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid')
  expect(mocks.accedi).not.toHaveBeenCalled()
})

it('con la sessione scaduta mostra i numeri da chiamare, altrimenti no', () => {
  const { unmount } = apri({ scaduta: true })
  expect(screen.getByRole('link', { name: '112' })).toHaveAttribute('href', 'tel:112')
  unmount()
  apri()
  expect(screen.queryByRole('link', { name: '112' })).not.toBeInTheDocument()
})
