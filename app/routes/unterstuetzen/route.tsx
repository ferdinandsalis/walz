import { useLoaderData } from 'react-router'
import { type PageTitleHandle } from '#app/components/page-title.tsx'
import { PageHead, TocRail } from '#app/components/toc.tsx'
import { loadQuery } from '#app/sanity/loader.server.ts'
import { type SupportQueryResult } from '#app/sanity/types.ts'
import { supportQuery } from './query.ts'
import { SupportContent, supportSections } from './support-content.tsx'

export const handle: PageTitleHandle = { pageTitle: 'Unterstützen' }

export function meta() {
  return [{ title: 'Unterstützen | Walz' }]
}

export async function loader() {
  const queryResult = await loadQuery<SupportQueryResult>(supportQuery)
  return { data: queryResult.data }
}

export default function Unterstuetzen() {
  const { data } = useLoaderData<typeof loader>()
  const sections = supportSections(data)

  return (
    <div className="relative grid grid-cols-subgrid items-start gap-8 lg:col-span-2">
      <PageHead sections={sections} />

      <TocRail
        sections={sections}
        className="hidden lg:sticky lg:top-4 lg:z-20 lg:col-start-2 lg:row-start-2 lg:grid"
      />

      <SupportContent {...data} />
    </div>
  )
}
