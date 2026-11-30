import { useState } from 'react'
import {
  maturaYear,
  type Testimonial,
  testimonialPortrait,
} from '#app/components/testimonial-card.tsx'
import { alphabetMap } from '#app/sanity/models/year.ts'
import { cn } from '#app/utils/misc.tsx'

/** How many graduates the page shows, in the Studio's order. */
const GRADUATES_SHOWN = 3

/**
 * What became of Walz students: a row of portraits, each with what they
 * became, and below it the quote of the one chosen, the first to begin with.
 */
export function Graduates({ testimonials }: { testimonials: Testimonial[] }) {
  const shown = testimonials.slice(0, GRADUATES_SHOWN)
  const [chosenId, setChosenId] = useState(shown[0]?._id)
  const chosen = shown.find(graduate => graduate._id === chosenId)

  return (
    <div className="space-y-8">
      <ul className="grid max-w-3xl gap-4 sm:grid-cols-3">
        {shown.map(graduate => {
          const isChosen = graduate._id === chosenId
          const year = maturaYear(graduate.year)
          return (
            <li key={graduate._id}>
              <button
                type="button"
                onClick={() => setChosenId(graduate._id)}
                aria-pressed={isChosen}
                className="group flex w-full items-center gap-3 text-left sm:flex-col sm:items-start"
              >
                {graduate.photo?.asset ? (
                  <img
                    src={testimonialPortrait(graduate.photo)}
                    alt=""
                    className={cn(
                      'size-16 rounded-full ring-offset-2 transition sm:size-24',
                      isChosen
                        ? 'ring-secondary ring-3'
                        : 'opacity-80 grayscale group-hover:opacity-100 group-hover:grayscale-0',
                    )}
                  />
                ) : null}
                <span>
                  <span className="font-condensed block text-xl font-bold">
                    {graduate.achievement}
                  </span>
                  <span className="text-body-sm text-muted-foreground block">
                    {graduate.name}{' '}
                    <span className="font-greek text-secondary font-bold">
                      {alphabetMap[graduate.year?.letter ?? '']}
                    </span>
                    {year ? <span className="block">Matura {year}</span> : null}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div aria-live="polite">
        {chosen ? (
          <blockquote className="border-secondary max-w-3xl space-y-3 border-l-4 pl-6 md:pl-10">
            <p className="text-base md:text-xl">„{chosen.quote?.trim()}“</p>
            <footer className="text-body-sm text-muted-foreground">
              {chosen.name}
            </footer>
          </blockquote>
        ) : null}
      </div>
    </div>
  )
}
