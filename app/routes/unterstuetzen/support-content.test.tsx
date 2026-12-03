/**
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import {
  scholarshipsLead,
  SupportContent,
  supportSections,
} from './support-content.tsx'

const renderContent = (props: Parameters<typeof SupportContent>[0]) =>
  render(
    <MemoryRouter>
      <SupportContent {...props} />
    </MemoryRouter>,
  )

describe('donation page without its Sanity document', () => {
  it('still shows how to donate', () => {
    renderContent({ support: null, testimonials: [] })
    expect(screen.getByText('AT47 1200 0094 3508 9999')).toBeTruthy()
    expect(screen.getByRole('img', { name: /GiroCode/ })).toBeTruthy()
  })

  it('leaves out the sections that have no content', () => {
    renderContent({ support: null, testimonials: [] })
    expect(screen.queryByRole('heading', { name: 'Der Gedanke' })).toBeNull()
    expect(
      screen.queryByRole('heading', { name: 'Was aus Walzist:innen wird' }),
    ).toBeNull()
    expect(
      screen.queryByRole('heading', { name: 'Was deine Spende bewirkt' }),
    ).toBeNull()
  })

  it('lists only the sections it shows', () => {
    expect(
      supportSections({ support: null, testimonials: [] }).map(s => s.id),
    ).toEqual(['ehrensache', 'dank'])
  })
})

describe('donation page with its Sanity document', () => {
  const support = {
    intro: 'Erster Absatz.\n\nZweiter Absatz.',
    examples: [
      {
        _key: 'a',
        _type: 'example' as const,
        amount: 765,
        text: 'ein Monat Walz',
      },
    ],
    scholarships: {
      count: 4,
      schoolYear: '24/25',
      note: 'Der Bedarf ist höher.',
    },
    story: 'Wie alles begann.',
  }

  it('shows the intro as separate paragraphs', () => {
    renderContent({ support, testimonials: [] })
    expect(screen.getByText('Erster Absatz.').tagName).toBe('P')
    expect(screen.getByText('Zweiter Absatz.').tagName).toBe('P')
  })

  it('shows what an amount does', () => {
    renderContent({ support, testimonials: [] })
    // Amounts are written as elsewhere on the site (de-AT): € 765
    expect(screen.getByText(/^€\s765$/)).toBeTruthy()
    expect(screen.getByText('ein Monat Walz')).toBeTruthy()
  })

  it('adds the note to the scholarships of the year', () => {
    renderContent({ support, testimonials: [] })
    expect(
      screen.getByText(
        '4 Jugendliche bekamen im Schuljahr 24/25 ein Teilstipendium. Der Bedarf ist höher.',
      ),
    ).toBeTruthy()
  })

  it('shows three graduates and one quote', () => {
    const testimonials = ['Anna', 'Ben', 'Cleo', 'Dora'].map(name => ({
      _id: name,
      _type: 'testimonial' as const,
      name,
      achievement: null,
      quote: `Zitat von ${name}`,
      photo: {
        _type: 'image' as const,
        asset: {
          _type: 'reference' as const,
          _ref: 'image-abc123-200x200-jpg',
        },
      },
      year: null,
    }))
    renderContent({ support, testimonials })
    expect(
      screen
        .getAllByRole('button')
        .filter(button => button.hasAttribute('aria-pressed')),
    ).toHaveLength(3)
    const quotes = screen.getAllByRole('blockquote')
    expect(quotes).toHaveLength(1)
    expect(quotes[0]?.textContent).toContain('Anna')
  })

  it('asks for a donation', () => {
    renderContent({ support, testimonials: [] })
    expect(
      screen.getByText(
        'Unterstütze „Ehrensache Walz“ mit einer einmaligen oder regelmäßigen Spende.',
      ),
    ).toBeTruthy()
  })

  it('thanks the funders under a heading', () => {
    renderContent({ support, testimonials: [] })
    expect(screen.getByRole('heading', { name: 'Wir danken' })).toBeTruthy()
    for (const name of ['BMBF Logo', 'Stadt Wien Logo', 'OeAD Logo']) {
      expect(screen.getByRole('img', { name })).toBeTruthy()
    }
  })

  it('lists the story among the sections', () => {
    expect(
      supportSections({ support, testimonials: [] }).map(s => s.id),
    ).toEqual(['ehrensache', 'gedanke', 'dank'])
  })
})

describe('scholarships lead', () => {
  it('counts the young people with a partial scholarship in a school year', () => {
    expect(scholarshipsLead({ count: 4, schoolYear: '24/25' })).toBe(
      '4 Jugendliche bekamen im Schuljahr 24/25 ein Teilstipendium.',
    )
  })

  it('uses the singular for one', () => {
    expect(scholarshipsLead({ count: 1, schoolYear: '25/26' })).toBe(
      'Ein:e Jugendliche:r bekam im Schuljahr 25/26 ein Teilstipendium.',
    )
  })

  it('leaves out the school year when there is none', () => {
    expect(scholarshipsLead({ count: 4 })).toBe(
      '4 Jugendliche bekamen ein Teilstipendium.',
    )
  })

  it('says nothing without a count', () => {
    expect(scholarshipsLead({ schoolYear: '25/26' })).toBeNull()
    expect(scholarshipsLead(undefined)).toBeNull()
  })
})
