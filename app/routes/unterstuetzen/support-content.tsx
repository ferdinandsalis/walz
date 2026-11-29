import { Handshake } from '@phosphor-icons/react'
import { type TocSection } from '#app/components/toc.tsx'
import { TestimonialCard } from '#app/components/testimonial-card.tsx'
import { type SupportQueryResult } from '#app/sanity/types.ts'
import { donationAccount, formatIban } from './bank.ts'

type SupportPageData = {
  support: Partial<NonNullable<SupportQueryResult['support']>> | null
  testimonials: SupportQueryResult['testimonials']
}
type Scholarships = NonNullable<SupportQueryResult['support']>['scholarships']

/** How many testimonials the page shows, in the Studio's order. */
const TESTIMONIALS_SHOWN = 3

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

/** The year's scholarships as a sentence, or nothing while there's no count. */
export function scholarshipsSentence(scholarships: Scholarships | undefined) {
  const count = scholarships?.count
  if (!count) return null
  const year = scholarships.schoolYear ? ` ${scholarships.schoolYear}` : ''
  return count === 1
    ? `Im Schuljahr${year} konnte durch diese Unterstützung ein Teilstipendium vergeben werden.`
    : `Im Schuljahr${year} konnten durch diese Unterstützung ${count} Teilstipendien vergeben werden.`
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

const sectionHeading = 'font-condensed text-h2 text-primary font-bold'
const prose = 'max-w-2xl space-y-4 text-base md:text-xl'
const label =
  'text-body-xs text-muted-foreground font-bold tracking-widest uppercase'

const funders = [
  {
    src: '/images/unterstuetzer/bmbf.png',
    alt: 'BMBF Logo',
    name: 'Bundesministerium für Bildung',
  },
  {
    src: '/images/unterstuetzer/stadt_wien.png',
    alt: 'Stadt Wien Logo',
    name: 'Stadt Wien',
  },
  {
    src: '/images/unterstuetzer/oead.png',
    alt: 'OeAD Logo',
    name: 'Österreichs Agentur für Bildung und Internationalisierung',
  },
]

/**
 * The donation page below its title: the ask with the bank details first,
 * then what becomes of Walz students, the story of the initiative and the
 * thanks to the public funders. Texts and figures come from Sanity; a section
 * without content is left out.
 */
export function SupportContent(data: SupportPageData) {
  const { support, testimonials } = data
  const sections = new Set(supportSections(data).map(s => s.id))
  const examples = support?.examples ?? []
  const scholarships = scholarshipsSentence(support?.scholarships)

  return (
    <div className="col-start-1 grid gap-y-16 text-balance hyphens-auto">
      <section id="ehrensache" className="scroll-mt-8 space-y-8">
        <h2 className={sectionHeading}>Ehrensache Walz</h2>

        {paragraphs(support?.intro).length > 0 ? (
          <div className={prose}>
            {paragraphs(support?.intro).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ) : null}

        {examples.length > 0 ? (
          <div className="space-y-4">
            <h3 className="font-condensed text-2xl font-bold">
              Was deine Spende bewirkt
            </h3>
            <dl className="grid max-w-2xl gap-4 sm:grid-cols-2">
              {examples.map(example => (
                <div key={example._key} className="bg-card rounded-lg p-4">
                  <dt className="font-condensed text-primary text-3xl font-bold">
                    {euro.format(example.amount ?? 0)}
                  </dt>
                  <dd>{example.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {scholarships ? (
          <div className={prose}>
            <p>
              {scholarships} {support?.scholarships?.note}
            </p>
          </div>
        ) : null}

        <p className="max-w-2xl text-base font-bold md:text-xl">
          Unterstütze „Ehrensache Walz“ mit einer einmaligen oder regelmäßigen
          Spende und ermögliche Jugendlichen den Besuch der Walz.
        </p>

        <div className="border-secondary/30 bg-secondary/20 ring-muted/20 grid max-w-2xl gap-6 rounded-lg border p-6 ring-8 md:grid-cols-[1fr_auto] md:p-8">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Handshake size={28} className="text-secondary" />
              <h3 className="font-condensed text-h4 text-primary font-bold">
                Spendenkonto
              </h3>
            </div>

            <dl className="md:text-body-md space-y-2 text-base">
              <div>
                <dt className={label}>IBAN</dt>
                <dd className="text-primary font-bold select-all">
                  {formatIban(donationAccount.iban)}
                </dd>
              </div>
              <div>
                <dt className={label}>Name</dt>
                <dd>{donationAccount.recipient}</dd>
              </div>
              <div>
                <dt className={label}>Verwendungszweck</dt>
                <dd>{donationAccount.reference}</dd>
              </div>
              <div>
                <dt className={label}>Bankverbindung</dt>
                <dd>{donationAccount.bank}</dd>
              </div>
            </dl>
          </div>

          {/* A phone can't scan its own screen, so the code shows from md on */}
          <figure className="hidden justify-items-center gap-2 self-start md:grid">
            <img
              src="/images/unterstuetzen/girocode.svg"
              alt="GiroCode für eine Spende an Ehrensache Walz"
              width={160}
              height={160}
              className="rounded-md bg-white p-2"
            />
            <figcaption className="text-body-xs text-muted-foreground max-w-40 text-center">
              Mit der Banking-App scannen
            </figcaption>
          </figure>

          <div className="border-secondary/20 text-body-sm space-y-3 border-t pt-4 md:col-span-2">
            <p>
              Regelmäßig helfen geht am einfachsten mit einem Dauerauftrag in
              deiner Banking-App.
            </p>
            <p>
              Die Walz ist spendenbegünstigt. Für die steuerliche Begünstigung
              benötigen wir Name und Geburtsdatum.
            </p>
            <p>
              Für Fragen zu der Initiative, Spenden und der steuerlichen
              Absetzbarkeit stehen wir unter{' '}
              <a
                href="mailto:office@walz.at"
                className="text-primary hover:text-primary/80 underline underline-offset-4"
              >
                office@walz.at
              </a>{' '}
              gerne zur Verfügung.
            </p>
          </div>
        </div>
      </section>

      {sections.has('erfahrungen') ? (
        <section id="erfahrungen" className="scroll-mt-8 space-y-8">
          <h2 className={sectionHeading}>Was aus Walzist:innen wird</h2>
          <div className="grid gap-6">
            {testimonials.slice(0, TESTIMONIALS_SHOWN).map(testimonial => (
              <TestimonialCard key={testimonial._id} {...testimonial} />
            ))}
          </div>
        </section>
      ) : null}

      {sections.has('gedanke') ? (
        <section id="gedanke" className="scroll-mt-8 space-y-8">
          <h2 className={sectionHeading}>Der Gedanke</h2>
          <div className={prose}>
            {paragraphs(support?.story).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ) : null}

      <section id="dank" className="scroll-mt-8 space-y-8">
        <h2 className={sectionHeading}>Wir danken</h2>
        <p className={prose}>
          Die Walz ist ein gemeinnütziger Verein und finanziert sich überwiegend
          über Schulgeld. Ein besonderer Dank gilt{' '}
          <a
            href="#ehrensache"
            className="text-primary hover:text-primary/80 underline underline-offset-4"
          >
            Ehrensache Walz
          </a>
          : Durch das Engagement von Eltern und Ehemaligen können wir Teil- und
          Vollstipendien anbieten, die es Jugendlichen unabhängig der
          finanziellen Situation ihrer Eltern ermöglichen, die Walz zu besuchen.
          Zusätzlich danken wir unseren Förderern für ihre Unterstützung.
        </p>
        <ul className="grid gap-8 md:grid-cols-2">
          {funders.map(funder => (
            <li key={funder.src}>
              <figure className="bg-card flex aspect-video flex-col justify-between gap-4 p-4">
                <img src={funder.src} alt={funder.alt} className="h-16 w-fit" />
                <figcaption className="text-body-xs text-muted-foreground">
                  {funder.name}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
