/**
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import {
  scholarshipsSentence,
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
        'Im Schuljahr 24/25 konnten durch diese Unterstützung 4 Teilstipendien vergeben werden. Der Bedarf ist höher.',
      ),
    ).toBeTruthy()
  })

  it('shows the first three testimonials', () => {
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
      screen.getAllByRole('blockquote').map(quote => quote.textContent),
    ).toEqual([
      expect.stringContaining('Anna'),
      expect.stringContaining('Ben'),
      expect.stringContaining('Cleo'),
    ])
  })

  it('lists the story among the sections', () => {
    expect(
      supportSections({ support, testimonials: [] }).map(s => s.id),
    ).toEqual(['ehrensache', 'gedanke', 'dank'])
  })
})

describe('scholarships sentence', () => {
  it('counts the partial scholarships of a school year', () => {
    expect(scholarshipsSentence({ count: 4, schoolYear: '24/25' })).toBe(
      'Im Schuljahr 24/25 konnten durch diese Unterstützung 4 Teilstipendien vergeben werden.',
    )
  })

  it('uses the singular for one', () => {
    expect(scholarshipsSentence({ count: 1, schoolYear: '25/26' })).toBe(
      'Im Schuljahr 25/26 konnte durch diese Unterstützung ein Teilstipendium vergeben werden.',
    )
  })

  it('says nothing without a count', () => {
    expect(scholarshipsSentence({ schoolYear: '25/26' })).toBeNull()
    expect(scholarshipsSentence(undefined)).toBeNull()
  })
})
