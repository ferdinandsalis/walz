# Unterstützen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** A donation page /unterstuetzen ("Ehrensache Walz" with GiroCode,
stories, thanks to funders) that replaces /unterstuetzende and the donation part
of /alumni, with its texts in a Sanity singleton.

**Architecture:** New route `app/routes/unterstuetzen/` with a zod read-model
for the `support` singleton plus testimonials. Bank details live in one constant
that feeds both the page text and the GiroCode payload; the QR SVG is generated
once with `qrencode` and committed. /unterstuetzende becomes a 301, /alumni
keeps the classes and ends with an ask.

**Tech Stack:** React Router 7, Sanity 6 (schema + `@sanity/validation` tests),
zod, Tailwind v4, Vitest, Playwright, `qrencode` (local CLI, not a dependency).

**Spec:** `docs/superpowers/specs/2026-11-29-unterstuetzen-design.md`

## Global Constraints

- No new npm dependency (Ferdinand vets every one; none is needed here).
- No new copy invented. Today's /alumni and /unterstuetzende texts move;
  proposals for new sentences are marked as proposals in the PR.
- Recipient „W@lz Wiener Lernzentrum“ (see Review Focus 1), IBAN
  `AT47 1200 0094 3508 9999`, Verwendungszweck „Ehrensache Walz“.
- GiroCode: EPC version 002, no BIC, no amount, error correction M.
- Public routes must not import Sanity schema code (`tests/studio-isolation`).
- Design language from `app.css`: no darker brand shades, rationed orange, dark
  subheadings.
- Locally run only mail-free e2e (`--grep-invert "Aufnahme Form"`).
- Commit messages in German, no mention of Claude, no co-author line.
- Writing to the production Sanity dataset only by Ferdinand or with his
  explicit OK for that command.

## Review Focus

1. **Recipient name in the QR code.** The EPC/SEPA character set has no `@`, and
   banks check the payee name since the 2025 Verification of Payee rule. A donor
   whose app warns "Name stimmt nicht überein" gives up. Expected: the name in
   the QR code is exactly the account holder as the bank knows it. Ferdinand
   confirms it before Task 1's SVG is generated; the unit test pins the
   confirmed string.
2. **Missing `support` document.** The seed has not run, or Agnes empties
   fields. Expected: the page renders bank details, stories and thanks, with no
   empty headings. Pinned in Task 4 (`renders without the support document`).
3. **Old anchors.** Newsletters link `/alumni#ehrensache`. Expected: they land
   on the ask at the end of /alumni. Pinned in Task 5.
4. **Phone readers.** They can't scan the code on their own screen. Expected:
   the IBAN is on screen first and can be selected as text, and nothing runs off
   at 390 px. Pinned in Task 4.
5. **Six menu entries.** Expected: they fit the top bar and the `xl` column
   without wrapping or overflow. Pinned in Task 5 (navigation test at 1024 and
   1440).

---

### Task 1: Bank details and GiroCode

**Files:**

- Create: `app/routes/unterstuetzen/bank.ts`
- Test: `app/routes/unterstuetzen/bank.test.ts`
- Create: `scripts/girocode.ts` (prints the payload)
- Create: `public/images/unterstuetzen/girocode.svg` (generated)

**Interfaces:**

- Produces:
  `export const donationAccount: { recipient: string; bank: string; iban: string; reference: string }`
  (`iban` without spaces) and `export function formatIban(iban: string): string`
  (groups of four) and `export function giroCodePayload(account): string`.

- [ ] **Step 1: Ask Ferdinand for the exact account holder name** (Review Focus
      1). Do not continue with a guessed name.
- [ ] **Step 2: Write the failing tests** in `bank.test.ts`:
  - `giroCodePayload(donationAccount)` equals
    `['BCD', '002', '1', 'SCT', '', <confirmed name>, 'AT471200009435089999', '', '', '', 'Ehrensache Walz'].join('\n')`.
  - `formatIban('AT471200009435089999')` equals `'AT47 1200 0094 3508 9999'`.
  - Every character of the payload's name and reference is in the SEPA set
    `/^[A-Za-z0-9/\-?:().,'+ ]*$/`.
- [ ] **Step 3: Run** `npx vitest run app/routes/unterstuetzen/bank.test.ts`,
      expected FAIL (module missing).
- [ ] **Step 4: Implement** `bank.ts`. `scripts/girocode.ts` imports it and
      writes `giroCodePayload(donationAccount)` to stdout without a trailing
      newline.
- [ ] **Step 5: Run the tests**, expected PASS.
- [ ] **Step 6: Generate the SVG:**
      `npx tsx scripts/girocode.ts | qrencode -t SVG --svg-path -l M -m 2 -o public/images/unterstuetzen/girocode.svg`.
      Put this command in a comment at the top of `scripts/girocode.ts`.
- [ ] **Step 7: Decode and compare.** Rasterize with `qlmanage -t`, decode with
      a Swift CoreImage `CIDetectorTypeQRCode` script in the scratchpad, and
      diff against the script's output. Expected: identical. Keep the output for
      the PR.
- [ ] **Step 8: Commit** „Unterstützen: Bankdaten und GiroCode“.

### Task 2: Sanity singleton `support` and its seed

**Files:**

- Create: `app/sanity/schema/support.ts`
- Modify: `app/sanity/schema/index.ts`, `sanity.config.ts` (add to
  `singletonTypes`, list item „Unterstützen“ with fixed `documentId('support')`
  after Curriculum, icon from `@phosphor-icons/react`, e.g. `HandHeart`)
- Create: `scripts/support-seed.json`
- Test: `app/sanity/schema/support.test.ts`

**Interfaces:**

- Produces: document `_type: 'support'`, `_id: 'support'`, with these fields:
  - `intro?: string` (text)
  - `examples?: { _key: string; amount: number; text: string }[]`
  - `scholarships?: { count?: number; schoolYear?: string; note?: string }`
  - `story?: string` (text)
  - German field titles: „Einleitung“, „Was deine Spende bewirkt“ (Betrag in €,
    Text), „Stipendien“ (Anzahl, Schuljahr, Satz), „Der Gedanke“.
  - All fields are optional. `amount` and `text` are required inside an example,
    and `amount` must be positive.

- [ ] **Step 1: Write the failing tests** with `validateDocument`, following
      `post.test.ts`:
  - `support-seed.json` validates without markers.
  - An example without `amount` gives an error marker.
  - A document with no fields validates.
- [ ] **Step 2: Run** `npx vitest run app/sanity/schema/support.test.ts`,
      expected FAIL.
- [ ] **Step 3: Write the seed** from today's `app/routes/alumni/route.tsx`,
      verbatim:
  - `intro` = the intro paragraph + the "Ziel" paragraph;
  - `story` = both "Der Gedanke" paragraphs (blank line between);
  - `scholarships` =
    `{ count: 4, schoolYear: '24/25', note: 'Der Bedarf ist jedoch viel höher.' }`;
  - no `examples`.
- [ ] **Step 4: Implement the schema and the Studio entry.**
- [ ] **Step 5: Run the tests**, expected PASS. Also run `npm run typecheck`.
      Then run `npx sanity schema extract --path app/sanity/schema.json`, the
      way the project keeps `schema.json` current.
- [ ] **Step 6: Commit** „Unterstützen: Sanity-Dokument für Texte und Zahlen“.

### Task 3: Shared testimonial card

**Files:**

- Create: `app/components/testimonial-card.tsx` (moved from
  `app/routes/_index/route.tsx:481-540`, unchanged markup)
- Modify: `app/routes/_index/route.tsx` (import it)

**Interfaces:**

- Produces:
  `export type Testimonial = { _id: string; name: string | null; quote: string | null; achievement: string | null; photo: { asset?: …; alt?: string } | null; year: { letter: string | null; graduatedAt: string | null } | null }`.
  Match the fields of `HomeQueryResult['testimonials'][0]`, so the home page
  still type-checks. Also `export const testimonialFields` (the GROQ projection
  string, shared by both queries) and
  `export function TestimonialCard(props: Testimonial)`.

- [ ] **Step 1: Move the component** and make the home query use
      `testimonialFields`. This is a pure move: no logic changes, and the
      existing tests are the check.
- [ ] **Step 2: Run** `npm run typecheck` and
      `PORT=4511 npx playwright test tests/pages.spec.ts`, expected PASS. Take a
      screenshot of the home testimonials before and after: they must be
      identical.
- [ ] **Step 3: Commit** „Erfahrungsberichte als eigene Komponente“.

### Task 4: The page /unterstuetzen

**Files:**

- Create: `app/routes/unterstuetzen/route.tsx`,
  `app/routes/unterstuetzen/query.ts`
- Move: logos stay in `public/images/unterstuetzer/` (unchanged paths)
- Test: `tests/unterstuetzen.spec.ts`
- Modify: `tests/studio-isolation.spec.ts` (add `'/unterstuetzen'` to
  `publicPaths`)

**Interfaces:**

- Consumes: `donationAccount`, `formatIban` (Task 1); `support` fields (Task 2);
  `TestimonialCard`, `testimonialFields` (Task 3).
- Produces:
  - `supportQuery` =
    `{ "support": *[_id == "support"][0]{intro, examples, scholarships, story}, "testimonials": *[_type == "testimonial"] | order(orderRank){ <testimonialFields> } }`;
  - a zod `SupportPageSchema` in `query.ts`, where `support` is nullable;
  - section ids `ehrensache`, `erfahrungen`, `gedanke`, `dank`, with TOC names
    „Ehrensache Walz“, „Was aus Walzist:innen wird“, „Der Gedanke“, „Wir
    danken“. A section without content (no story, no testimonials) is left out
    of the TOC too.

- [ ] **Step 1: Write the failing e2e tests** in `tests/unterstuetzen.spec.ts`:
  - `shows how to donate`: the text `AT47 1200 0094 3508 9999`, the recipient,
    „Ehrensache Walz“ as the reference, and
    `getByRole('img', { name: /GiroCode/ })` are visible.
  - `thanks the funders`: images named „BMBF Logo“, „Stadt Wien Logo“ and „OeAD
    Logo“ are visible.
  - `fits a phone screen`: at 390×844, `boxesPastTheRightEdge(page)` is `[]`.
    The IBAN's top is less than the QR image's top, or the QR image is hidden.
  - `renders without the support document` (Vitest, in
    `app/routes/unterstuetzen/route.test.tsx`, because the e2e server always has
    the real document): render the page content with `support: null` and
    `testimonials: []`. Expected: the IBAN is shown, and there's no heading „Der
    Gedanke“ and no „Was aus Walzist:innen wird“. The route therefore exports
    its content as
    `export function SupportPage(props: z.infer<typeof SupportPageSchema>)`, and
    the default export passes it the loader data.
- [ ] **Step 2: Run** both, expected FAIL (route missing).
- [ ] **Step 3: Implement the route.** Order, as in the spec sketch:
  - grey `PageHead` „Unterstützen“;
  - section Ehrensache Walz: `intro`, `examples` (only if any), the scholarships
    sentence (only if `count`), the fixed bold appeal from today's /alumni, bank
    details with the QR code
    (`alt="GiroCode für eine Spende an Ehrensache Walz"`), the standing-order
    hint, and the tax note with office@walz.at verbatim from today's /alumni;
  - testimonials;
  - `story`;
  - thanks: the paragraph from /unterstuetzende, but with its „Ehrensache Walz“
    link turned into an in-page link `#ehrensache`, plus the three logos;
  - `meta` title „Unterstützen | Walz“.
- [ ] **Step 4: Run** the tests, expected PASS. Take screenshots at 390, 820 and
      1280 px.
- [ ] **Step 5: Commit** „Unterstützen: die neue Seite“.

### Task 5: Redirect, menu, footer, /alumni

**Files:**

- Modify: `app/routes/unterstuetzende/route.tsx` → only
  `export function loader() { return redirect('/unterstuetzen', 301) }`
- Modify: `app/components/shell.tsx` (main nav: add
  `{ name: 'Unterstützen', to: '/unterstuetzen' }` after Alumni; footer link
  „Unterstützen“ → `/unterstuetzen`)
- Modify: `app/routes/alumni/route.tsx`
- Modify tests:
  - `tests/navigation.spec.ts`: the list becomes six entries and the test name
    says six. Add a 1024 px case.
  - `tests/pages.spec.ts`: the alumni test keeps both headings. It asserts a
    link to `/unterstuetzen` instead of the IBAN; the IBAN assertion lives in
    `tests/unterstuetzen.spec.ts`.
- Test: add to `tests/unterstuetzen.spec.ts`

**Interfaces:**

- Consumes: route `/unterstuetzen` (Task 4).

- [ ] **Step 1: Write the failing tests:**
  - `redirects the old supporters page`:
    `page.request.get('/unterstuetzende', { maxRedirects: 0 })` has status 301
    and `location` ending in `/unterstuetzen`.
  - `old alumni anchor lands on the ask`: open `/alumni#ehrensache`. The element
    `#ehrensache` is in the viewport and contains a link to `/unterstuetzen`.
  - Navigation: six entries at 1440 and at 1024 px, no wrapping, no overflow.
  - The changed `pages.spec.ts` alumni assertions.
- [ ] **Step 2: Run**, expected FAIL.
- [ ] **Step 3: Implement.** /alumni:
  - drop the whole Ehrensache block and the `Handshake` import;
  - add a short line for former students above the classes (proposal, marked in
    the PR);
  - the classes section `id="jahrgaenge"` stays as it is;
  - after it, `section id="ehrensache"` with heading „Ehrensache Walz“, one
    proposal sentence and a link „Zur Spendenseite“ → `/unterstuetzen`;
  - `sections` become
    `[{ name: 'Ehemalige Jahrgänge', id: 'jahrgaenge' }, { name: 'Ehrensache Walz', id: 'ehrensache' }]`.
- [ ] **Step 4: Grep the code** for `/alumni#ehrensache` and `/unterstuetzende`.
      Expected: only the redirect route is left.
- [ ] **Step 5: Run** the full e2e suite, mail-free:
      `PORT=4511 npx playwright test --grep-invert "Aufnahme Form"`, plus
      `npm run lint`, `npm run typecheck` and `npx vitest run`. Expected: all
      pass. `tests/toc.spec.ts` must pass unchanged.
- [ ] **Step 6: Commit** „Unterstützen: im Menü, alte Adresse leitet um, Alumni
      ruft dorthin“.

### Task 6: Seed, check, PR

- [ ] **Step 1: Search Sanity content (read-only)** for old links:
      `*[_type in ["post","event","home-shoutout"] && (pt::text(body) match "ehrensache" || pt::text(body) match "unterstuetzende")]{_id, title}`.
      Adjust the field names to each schema. Put the list in the PR for
      Ferdinand.
- [ ] **Step 2: Ask Ferdinand** to run
      `npx sanity documents create scripts/support-seed.json --replace`, or to
      OK you running it. Do not run it without his word.
- [ ] **Step 3: Check locally against production:** /unterstuetzen shows the
      seeded intro, the scholarships sentence and „Der Gedanke“. Take
      screenshots at 390 and 1280 px for Agnes.
- [ ] **Step 4: Push and open the PR.** Include what changed, the QR decode
      output, the proposals for new sentences, the Sanity link list and the
      checks run. Ask Ferdinand for the merge; never merge on your own.
