import { loadQuery } from '@sanity/react-loader'
import { Link, useLoaderData } from 'react-router'
import { z } from 'zod'
import { type PageTitleHandle } from '#app/components/page-title.tsx'
import { PageHead, TocRail, type TocSection } from '#app/components/toc.tsx'
import { Divider } from '#app/components/ui/divider.tsx'
import { YearCard } from '../aktuelles/route.tsx'
import { alumniQuery, type AlumniQueryResult, YearSchema } from './query.ts'

export const handle: PageTitleHandle = { pageTitle: 'Alumni' }

export function meta() {
  return [{ title: 'Alumni | Walz' }]
}

export async function loader() {
  const queryResult = await loadQuery<AlumniQueryResult>(alumniQuery)

  return {
    query: alumniQuery,
    data: {
      alumniYears: z.array(YearSchema).parse(queryResult.data.alumniYears),
    },
  }
}

const sections: TocSection[] = [
  { name: 'Ehemalige Jahrgänge', id: 'jahrgaenge' },
  { name: 'Ehrensache Walz', id: 'ehrensache' },
]

export default function Alumni() {
  const loaderData = useLoaderData<typeof loader>()
  const { alumniYears } = loaderData.data

  return (
    <div className="relative grid grid-cols-subgrid items-start gap-8 lg:col-span-2">
      <PageHead sections={sections} />

      <TocRail
        sections={sections}
        className="hidden lg:sticky lg:top-4 lg:z-20 lg:col-start-2 lg:row-start-2 lg:grid"
      />

      <div className="col-start-1 grid grid-cols-12 gap-x-4 gap-y-16 text-balance hyphens-auto sm:gap-x-6 lg:gap-x-8">
        <section id="jahrgaenge" className="col-span-12 space-y-8">
          <h1 className="font-condensed text-h2 text-primary font-bold">
            Ehemalige Jahrgänge
          </h1>
          <p className="max-w-2xl text-base md:text-xl">
            Finde deinen Jahrgang.
          </p>
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
            }}
          >
            {alumniYears.map(year => (
              <YearCard key={year._id} {...year} />
            ))}
          </div>
        </section>

        {/* Old links to the appeal (/alumni#ehrensache) land here */}
        <section id="ehrensache" className="col-span-12 space-y-6">
          <h1 className="font-condensed text-h2 text-primary font-bold">
            Ehrensache Walz
          </h1>
          <p className="max-w-2xl text-base md:text-xl">
            Mit „Ehrensache Walz“ ermöglichen Eltern und Ehemalige Jugendlichen
            den Besuch der Walz, auch wenn ihre Familien das Schulgeld nicht
            ganz aufbringen können.
          </p>
          <Link
            to="/unterstuetzen"
            prefetch="intent"
            className="text-primary hover:text-primary/80 inline-block font-bold underline underline-offset-4 md:text-xl"
          >
            Zur Spendenseite
          </Link>
        </section>

        <Divider className="col-span-12 bg-transparent" />
      </div>
    </div>
  )
}
