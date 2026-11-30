/**
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type Testimonial } from '#app/components/testimonial-card.tsx'
import { Graduates } from './graduates.tsx'

function graduate(name: string): Testimonial {
  return {
    _id: name,
    _type: 'testimonial',
    name,
    achievement: `Beruf von ${name}`,
    quote: `Zitat von ${name}`,
    photo: {
      _type: 'image',
      asset: { _type: 'reference', _ref: 'image-abc123-200x200-jpg' },
    },
    year: {
      graduatedAt: '2018-06-30',
      startedAt: '2012-09-01',
      letter: 'alpha',
    },
  } as Testimonial
}

const graduates = ['Anna', 'Ben', 'Cleo', 'Dora'].map(graduate)

const buttonOf = (name: string) =>
  screen.getByRole('button', { name: new RegExp(name) })

describe('graduates', () => {
  it('shows three graduates and the first one’s quote', () => {
    render(<Graduates testimonials={graduates} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
    const quotes = screen.getAllByRole('blockquote')
    expect(quotes).toHaveLength(1)
    expect(quotes[0]?.textContent).toContain('Zitat von Anna')
    expect(buttonOf('Anna').getAttribute('aria-pressed')).toBe('true')
  })

  it('shows another graduate’s quote on choosing them', () => {
    render(<Graduates testimonials={graduates} />)
    fireEvent.click(buttonOf('Ben'))
    expect(screen.getByRole('blockquote').textContent).toContain(
      'Zitat von Ben',
    )
    expect(buttonOf('Ben').getAttribute('aria-pressed')).toBe('true')
    expect(buttonOf('Anna').getAttribute('aria-pressed')).toBe('false')
  })

  it('names whose quote it is', () => {
    render(<Graduates testimonials={graduates} />)
    fireEvent.click(buttonOf('Ben'))
    const quote = screen.getByRole('blockquote')
    expect(within(quote).getByText('Ben')).toBeTruthy()
  })

  it('names what they became, their class and Matura year', () => {
    render(<Graduates testimonials={graduates.slice(0, 1)} />)
    const button = buttonOf('Anna')
    expect(button.textContent).toContain('Beruf von Anna')
    expect(button.textContent).toContain('α')
    expect(button.textContent).toContain('Matura 2018')
  })

  it('copes with a graduate without photo or year', () => {
    const anna = { ...graduate('Anna'), photo: null, year: null }
    render(<Graduates testimonials={[anna]} />)
    expect(buttonOf('Anna').querySelector('img')).toBeNull()
    expect(screen.queryByText(/Matura/)).toBeNull()
  })

  it('shows a single graduate', () => {
    render(<Graduates testimonials={graduates.slice(0, 1)} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getAllByRole('blockquote')).toHaveLength(1)
  })
})
