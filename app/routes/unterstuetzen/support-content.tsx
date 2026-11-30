import { type TocSection } from '#app/components/toc.tsx'
import { type SupportQueryResult } from '#app/sanity/types.ts'
import { DonationAccount, DonationNotes } from './donation-account.tsx'
import { Graduates } from './graduates.tsx'

type SupportPageData = {
  support: Partial<NonNullable<SupportQueryResult['support']>> | null
  testimonials: SupportQueryResult['testimonials']
}
type Scholarships = NonNullable<SupportQueryResult['support']>['scholarships']

const euro = Intl.NumberFormat('de-AT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

/** Texts from Sanity separate their paragraphs with a blank line. */
function paragraphs(text: string | null | undefined) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
}

/** The year's scholarships as the page's lead, or nothing without a count. */
export function scholarshipsLead(scholarships: Scholarships | undefined) {
  const count = scholarships?.count
  if (!count) return null
  const year = scholarships.schoolYear
    ? ` im Schuljahr ${scholarships.schoolYear}`
    : ''
  return count === 1
    ? `Ein:e Jugendliche:r bekam${year} ein Teilstipendium.`
    : `${count} Jugendliche bekamen${year} ein Teilstipendium.`
}

/** The page's sections in order, leaving out those without content. */
export function supportSections({
  support,
  testimonials,
}: SupportPageData): TocSection[] {
  return [
    { name: 'Ehrensache Walz', id: 'ehrensache' },
    testimonials.length > 0
      ? { name: 'Was aus Walzist:innen wird', id: 'erfahrungen' }
      : null,
    paragraphs(support?.story).length > 0
      ? { name: 'Der Gedanke', id: 'gedanke' }
      : null,
    { name: 'Wir danken', id: 'dank' },
  ].filter(section => section !== null)
}

const sectionHeading = 'font-condensed text-h4 font-bold'
const prose = 'max-w-prose space-y-4 text-base md:text-xl'

const funders = [
  { src: '/images/unterstuetzer/bmbf.png', alt: 'BMBF Logo' },
  { src: '/images/unterstuetzer/stadt_wien.png', alt: 'Stadt Wien Logo' },
  { src: '/images/unterstuetzer/oead.png', alt: 'OeAD Logo' },
]

/**
 * The donation page below its title: the scholarships as the lead, the appeal
 * beside the account, then what becomes of Walz students, the story of the
 * initiative and the thanks to the public funders. Texts and figures come from
 * Sanity; a section without content is left out.
 */
export function SupportContent(data: SupportPageData) {
  const { support, testimonials } = data
  const sections = new Set(supportSections(data).map(s => s.id))
  const examples = support?.examples ?? []
  const lead = scholarshipsLead(support?.scholarships)

  return (
    <div className="col-start-1 grid gap-y-20 hyphens-auto">
      <section id="ehrensache" className="scroll-mt-8 space-y-8">
        <div className="max-w-prose space-y-3">
          <h2 className="font-condensed text-primary text-h3 font-bold">
            Ehrensache Walz
          </h2>
          {lead ? (
            <p className="font-condensed text-h5 md:text-h4 font-medium text-balance hyphens-none">
              {[lead, support?.scholarships?.note].filter(Boolean).join(' ')}
            </p>
          ) : null}
        </div>

        <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-8">
          <div className="max-w-prose space-y-8">
            <div className="space-y-4 text-base text-pretty md:text-lg">
              {paragraphs(support?.intro).map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="font-bold">
                Unterstütze „Ehrensache Walz“ mit einer einmaligen oder
                regelmäßigen Spende.
              </p>
            </div>

            {examples.length > 0 ? (
              <div className="space-y-4">
                <h3 className="font-condensed text-2xl font-bold">
                  Was deine Spende bewirkt
                </h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {examples.map(example => (
                    <div key={example._key} className="bg-card rounded-lg p-4">
                      <dt className="font-condensed text-3xl font-bold">
                        {euro.format(example.amount ?? 0)}
                      </dt>
                      <dd>{example.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>

          <DonationAccount />
        </div>

        <DonationNotes />
      </section>

      {sections.has('erfahrungen') ? (
        <section id="erfahrungen" className="scroll-mt-8 space-y-8">
          <h2 className={sectionHeading}>Was aus Walzist:innen wird</h2>
          <Graduates testimonials={testimonials} />
        </section>
      ) : null}

      {sections.has('gedanke') ? (
        <section id="gedanke" className="scroll-mt-8 space-y-6">
          <h2 className={sectionHeading}>Der Gedanke</h2>
          <div className={prose}>
            {paragraphs(support?.story).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ) : null}

      <section id="dank" className="scroll-mt-8 space-y-4 border-t pt-8">
        <h2 className={sectionHeading}>Wir danken</h2>
        <p className="text-body-sm text-muted-foreground max-w-prose">
          Die Walz ist ein gemeinnütziger Verein und finanziert sich vor allem
          über Schulgeld. Wir danken auch unseren öffentlichen Förderern.
        </p>
        <ul className="flex flex-wrap items-center gap-x-10 gap-y-4">
          {funders.map(funder => (
            <li key={funder.src}>
              <img src={funder.src} alt={funder.alt} className="h-10 w-auto" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
