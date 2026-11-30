/**
 * @vitest-environment jsdom
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyIbanButton, DonationAccount } from './donation-account.tsx'

/** The browser's clipboard, which jsdom doesn't have. */
function stubClipboard(writeText: (text: string) => Promise<void>) {
  const spy = vi.fn(writeText)
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: spy },
    configurable: true,
  })
  return spy
}

/** Lets the clipboard's promise settle inside React's act. */
const settle = () =>
  act(async () => {
    await Promise.resolve()
  })

afterEach(() => {
  vi.useRealTimers()
})

describe('IBAN copy button', () => {
  it('copies the IBAN without spaces', async () => {
    const writeText = stubClipboard(async () => {})
    render(<CopyIbanButton />)
    fireEvent.click(screen.getByRole('button', { name: 'IBAN kopieren' }))
    expect(writeText).toHaveBeenCalledWith('AT471200009435089999')
    expect(await screen.findByRole('button', { name: 'Kopiert' })).toBeTruthy()
  })

  it('turns back after two seconds', async () => {
    vi.useFakeTimers()
    stubClipboard(async () => {})
    render(<CopyIbanButton />)
    fireEvent.click(screen.getByRole('button', { name: 'IBAN kopieren' }))
    await settle()
    expect(screen.getByRole('button', { name: 'Kopiert' })).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('button', { name: 'IBAN kopieren' })).toBeTruthy()
  })

  it('counts the two seconds from the last click', async () => {
    vi.useFakeTimers()
    stubClipboard(async () => {})
    render(<CopyIbanButton />)
    fireEvent.click(screen.getByRole('button'))
    await settle()
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    fireEvent.click(screen.getByRole('button'))
    await settle()
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(screen.getByRole('button', { name: 'Kopiert' })).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(screen.getByRole('button', { name: 'IBAN kopieren' })).toBeTruthy()
  })

  it('stays quiet when copying is refused', async () => {
    stubClipboard(() => Promise.reject(new Error('NotAllowedError')))
    render(<CopyIbanButton />)
    fireEvent.click(screen.getByRole('button', { name: 'IBAN kopieren' }))
    await settle()
    expect(screen.getByRole('button', { name: 'IBAN kopieren' })).toBeTruthy()
  })
})

describe('donation account', () => {
  it('shows the account', () => {
    render(<DonationAccount />)
    expect(screen.getByText('AT47 1200 0094 3508 9999')).toBeTruthy()
    const definitions = screen
      .getAllByRole('definition')
      .map(definition => definition.textContent)
    expect(definitions).toEqual([
      'Walz Wiener Lernzentrum',
      'Ehrensache Walz',
      'UniCredit Bank Austria',
    ])
  })
})
