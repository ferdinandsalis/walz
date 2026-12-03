import { Quotes } from '@phosphor-icons/react'
import { urlFor } from '#app/sanity/instance.ts'
import { alphabetMap } from '#app/sanity/models/year.ts'
import { type HomeQueryResult } from '#app/sanity/types.ts'

/** One graduate's testimonial: quote, photo, class and what they became. */
export type Testimonial = HomeQueryResult['testimonials'][number]

/** The graduate's portrait, square, for a 200px round frame. */
export function testimonialPortrait(photo: Testimonial['photo']) {
  return urlFor(photo?.asset ?? {})
    .quality(70)
    .format('webp')
    .width(200)
    .height(200)
    .url()
}

/** The year the graduate's class took the Matura, or null when unknown. */
export function maturaYear(year: Testimonial['year']) {
  return year?.graduatedAt ? new Date(year.graduatedAt).getFullYear() : null
}

export function TestimonialCard(entry: Testimonial) {
  return (
    <blockquote className="bg-card relative grid min-h-72 max-w-3xl grid-cols-1 items-start overflow-hidden rounded-lg shadow-md md:grid-cols-12">
      <div className="bg-card relative h-full p-6 md:col-span-7 md:col-start-1 md:p-8">
        <p className="text-muted-foreground md:text-body-md text-balance md:min-h-32">
          {entry.quote}
          <Quotes
            role="presentation"
            weight="fill"
            className="text-secondary float-right h-12 w-12 md:h-16 md:w-16"
          />
        </p>
      </div>
      <footer className="bg-secondary/10 flex h-full flex-col justify-between gap-4 p-6 md:col-span-5 md:col-start-8 md:p-8">
        <figure
          className="relative flex w-24 items-center justify-center rounded-full lg:w-36"
          aria-hidden="true"
        >
          <img
            src={testimonialPortrait(entry.photo)}
            alt={entry.photo?.alt || ''}
            className="rounded-full shadow-md"
          />
          <div
            role="presentation"
            className="ring-foreground/10 absolute inset-0 rounded-full ring-2 ring-inset"
          />
        </figure>
        <div className="">
          <p className="text-primary md:text-body-md font-bold">
            {entry.name}
            {'  '}
            <span className="font-greek text-secondary align-super font-bold">
              {alphabetMap[entry.year?.letter ?? '']}
            </span>{' '}
          </p>
          <p className="mb-2 leading-none">
            <span className="text-body-2xs text-muted-foreground tracking-widest uppercase">
              Maturajahr <span>{maturaYear(entry.year)}</span>
            </span>
          </p>
          <p>{entry.achievement}</p>
        </div>
      </footer>
    </blockquote>
  )
}
