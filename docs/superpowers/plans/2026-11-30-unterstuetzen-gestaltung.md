# Unterstützen Gestaltung Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild /unterstuetzen in direction G1: a scholarship lead line, text
beside a narrow account card with an IBAN copy button, graduates as a portrait
row with one quote, and the funders as a quiet line.

**Architecture:** `support-content.tsx` keeps the page layout and the section
list. The account card (copy button, rows, notes, GiroCode) moves to
`donation-account.tsx`, the portrait row to `graduates.tsx`. Bank data stays in
`bank.ts`. The route, the query and Sanity stay untouched.

**Tech Stack:** React Router 7, Tailwind v4, Vitest + Testing Library (jsdom),
Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-unterstuetzen-gestaltung-design.md`.
The reference look is the throwaway spike
`app/routes/unterstuetzen-design-spike.tsx`, `DirectionG` with
`layout="balanced"`. Copy classes from there. Never commit the spike.

## Global Constraints

- No new npm dependency. There's no `user-event`, so use `fireEvent` from
  `@testing-library/react`.
- Blue (`secondary`) only as a mark: the chip, the quote rule, the portrait
  ring, the Greek letter. Never as a surface.
- One orange headline per block: only „Ehrensache Walz“ is `text-primary`.
  The other section headings are dark `font-condensed text-h4 font-bold`.
- IBAN: `font-condensed text-h5 font-bold whitespace-nowrap select-all`,
  shown as `formatIban(donationAccount.iban)`.
- Copy exactly as in the spec's section „Neuer Text, Vorschlag für Agnes“.
- Commit messages in German, no mention of Claude, no co-author line.
- E2E only with `--grep-invert "Aufnahme Form"`.

## Review Focus

1. Clipboard refused (an insecure context, a denied permission). The button
   stays „IBAN kopieren“, and nothing throws. Test in Task 1.
2. Clicking twice within 2 s: the label returns to „IBAN kopieren“ 2 s after
   the last click, not after the first. Test in Task 1.
3. A testimonial without a photo or a year: no broken image URL crash and no
   „Matura null“. Test in Task 2.
4. Fewer than three testimonials (one): the row shows one portrait and its
   quote. Test in Task 2.
5. A scholarship count without a school year: the lead line reads without
   „im Schuljahr“. Test in Task 3.

---

### Task 1: Donation account card with IBAN copy button

**Files:**
- Create: `app/routes/unterstuetzen/donation-account.tsx`
- Create: `app/routes/unterstuetzen/donation-account.test.tsx` (`@vitest-environment jsdom`)

**Interfaces:**
- Produces:
  - `CopyIbanButton(): JSX`
  - `DonationAccount(): JSX`: the white card with the chip „Spendenkonto“,
    the IBAN, the copy button, and the stacked `dl` with Empfänger,
    Verwendungszweck and Bank.
  - `DonationNotes(): JSX`: the row under both columns, with the notes text
    and the GiroCode figure (`hidden md:grid`, img alt „GiroCode für eine
    Spende an Ehrensache Walz“, caption „Mit der Banking-App scannen, alles
    ist ausgefüllt“).

- [ ] **Step 1: Write the failing tests.** In each test, stub the clipboard
  with `Object.defineProperty(navigator, 'clipboard', { value: { writeText },
  configurable: true })`, and use `vi.useFakeTimers()` where time matters.
  - `copies the IBAN without spaces`: click „IBAN kopieren“, then expect
    `writeText` to have been called with `'AT471200009435089999'` and
    `await screen.findByRole('button', { name: 'Kopiert' })`.
  - `turns back after two seconds`: after „Kopiert“ appears, call
    `vi.advanceTimersByTime(2000)`; the button name is „IBAN kopieren“.
  - `counts the two seconds from the last click`: click, advance 1500, click
    again, advance 1500, and it's still „Kopiert“; advance 500 more and it's
    „IBAN kopieren“.
  - `stays quiet when copying is refused`: `writeText` rejects; after the
    rejected promise settles (`await act(async () => {})`), the button is
    still „IBAN kopieren“ and nothing throws.
  - `shows the account`: render `DonationAccount`, then check the text
    `'AT47 1200 0094 3508 9999'`, the definition „Walz Wiener
    Lernzentrum“, the definition `/^Ehrensache Walz$/` and
    „UniCredit Bank Austria“.
- [ ] **Step 2: Run** `npx vitest run app/routes/unterstuetzen/donation-account.test.tsx`.
  Expected: FAIL, the module isn't found.
- [ ] **Step 3: Implement the three components.** In `CopyIbanButton`, show
  „Kopiert“ only after `writeText` resolves, and catch the rejection. Keep
  one timeout in a ref: clear it on every click and on unmount. Copy the
  classes from the spike's `CopyIban`, `AccountRows stacked`, `Notes` and
  `GiroCode` (`grid-cols-[auto_1fr] items-center gap-3 [&_img]:size-20`).
  Keep the comment that a phone can't scan its own screen.
- [ ] **Step 4: Run** the same command. Expected: PASS, with no warnings in
  the output.
- [ ] **Step 5: Commit** with the message „Unterstützen: Spendenkonto mit
  Kopierknopf“.

### Task 2: Graduates as a portrait row with one quote

**Files:**
- Create: `app/routes/unterstuetzen/graduates.tsx`
- Create: `app/routes/unterstuetzen/graduates.test.tsx` (jsdom, wrapped in
  `MemoryRouter` like `support-content.test.tsx`)

**Interfaces:**
- Consumes: `type Testimonial` from `#app/components/testimonial-card.tsx`.
- Produces: `Graduates({ testimonials }: { testimonials: Testimonial[] })`.
  It renders the first three as a `ul` of buttons with `aria-pressed`, and
  then the chosen person's quote in one `blockquote` inside an
  `aria-live="polite"` region. The first person is chosen to start with.

- [ ] **Step 1: Write the failing tests.** Use fixtures like those in
  `support-content.test.tsx` (Anna, Ben, Cleo, Dora), with `achievement`
  and a `year` whose `graduatedAt` is `'2018-06-30'` and `letter` is `'a'`.
  - `shows three graduates and the first one's quote`: there are 3 buttons;
    `getAllByRole('blockquote')` has length 1 and contains „Zitat von
    Anna“; Anna's button has `aria-pressed="true"`.
  - `shows another graduate's quote on choosing them`: click Ben's button;
    the blockquote contains „Zitat von Ben“, and Ben is pressed while Anna
    isn't.
  - `names what they became, their class and Matura year`: the texts
    `achievement`, the name, „α“ and „Matura 2018“ are present.
  - `copes with a graduate without photo or year`: with `photo: null` and
    `year: null`, it renders, has no `img` for that person, and shows no
    text `/Matura/`.
  - `shows a single graduate`: with one testimonial, there is 1 button and
    1 blockquote.
- [ ] **Step 2: Run** `npx vitest run app/routes/unterstuetzen/graduates.test.tsx`.
  Expected: FAIL, the module isn't found.
- [ ] **Step 3: Implement `Graduates`.** Track the chosen person with
  `useState` holding the `_id`. The portrait is `urlFor(...).width(200).height(200)`,
  as in the spike's `photo()`, and only when `photo?.asset` exists; the img
  has `alt=""`, because the button text names the person. Below the
  portrait: the achievement, then the name with the Greek letter
  (`font-greek text-secondary`), then „Matura {Jahr}“ on its own line,
  shown only when there's a year. Copy the classes from the spike lines
  324–363.
- [ ] **Step 4: Run** the same command. Expected: PASS, pristine.
- [ ] **Step 5: Commit** with the message „Unterstützen: Ehemalige als
  Porträtreihe mit einem Zitat“.

### Task 3: Lead line and the G1 page layout

**Files:**
- Modify: `app/routes/unterstuetzen/support-content.tsx` (the whole
  `SupportContent` body, plus `scholarshipsSentence`)
- Modify: `app/routes/unterstuetzen/support-content.test.tsx`

**Interfaces:**
- Consumes: Task 1's `DonationAccount` and `DonationNotes`, and Task 2's
  `Graduates`.
- Produces: `scholarshipsLead(scholarships): string | null`, which replaces
  `scholarshipsSentence` (rename it and its tests; the old sentence goes
  away). `supportSections` stays unchanged.

- [ ] **Step 1: Rewrite the tests honestly.**
  - `scholarships lead` describe:
    - with count 4 and „24/25“: `'4 Jugendliche bekamen im Schuljahr 24/25 ein Teilstipendium.'`
    - with count 1 and „25/26“: `'Ein:e Jugendliche:r bekam im Schuljahr 25/26 ein Teilstipendium.'`
    - with count 4 and no year: `'4 Jugendliche bekamen ein Teilstipendium.'`
    - with no count or with `undefined`: `null`.
  - `adds the note to the scholarships of the year` now expects the text
    `'4 Jugendliche bekamen im Schuljahr 24/25 ein Teilstipendium. Der Bedarf ist höher.'`.
  - `shows the first three testimonials` becomes `shows three graduates and
    one quote`: with the 4 fixtures there are 3 `aria-pressed` buttons and
    1 blockquote, which contains Anna.
  - New `asks for a donation`: the text `'Unterstütze „Ehrensache Walz“ mit einer einmaligen oder regelmäßigen Spende.'` is present.
  - New `thanks the funders under a heading`: there is a heading „Wir
    danken“, plus imgs „BMBF Logo“, „Stadt Wien Logo“ and „OeAD Logo“.
  - The other existing tests stay as they are, including the examples and
    the sections left out.
- [ ] **Step 2: Run** `npx vitest run app/routes/unterstuetzen`. Expected:
  the new and renamed tests FAIL, and Tasks 1 and 2 PASS.
- [ ] **Step 3: Implement.** Rebuild `SupportContent` after the spike's
  `DirectionG` balanced layout, in the root `col-start-1 grid gap-y-20
  hyphens-auto`.
  - Heading „Ehrensache Walz“ is `font-condensed text-primary text-h3`.
  - The lead line is the lead plus `scholarships.note`, as the spike's `p`.
    It renders only when the lead isn't null.
  - Below that, a grid of `xl:grid-cols-[minmax(0,1fr)_17rem]`. On the left:
    the intro paragraphs, the bold ask, then the existing examples `dl` if
    there are any. On the right: `DonationAccount`. After the grid comes
    `DonationNotes`.
  - The sections Graduates (heading dark `text-h4`), Der Gedanke (dark
    `text-h4`) and Wir danken: a `border-t pt-8` section with a dark `h2`
    „Wir danken“ (`font-condensed text-h4 font-bold`), the funder sentence
    from the spec, and the logos `h-10` keeping today's alts.
  - Remove the now unused `Handshake`, `TestimonialCard`, `label` and
    `sectionHeading`, and the `TESTIMONIALS_SHOWN` constant if it moved to
    `Graduates`. Keep the doc comment on `SupportContent` true.
- [ ] **Step 4: Run** `npx vitest run app/routes/unterstuetzen`. Expected:
  all PASS.
- [ ] **Step 5: Commit** with the message „Unterstützen: Seite nach Entwurf
  G1 mit Leitsatz und Spalten“.

### Task 4: E2E, checks and screenshots

**Files:**
- Modify: `tests/unterstuetzen.spec.ts`

- [ ] **Step 1: Rename** `puts the IBAN first on a phone` to `keeps the
  IBAN readable on a phone` and leave its body as it is, as the spec
  decides. Add a test `copies the IBAN`: grant the permissions
  `['clipboard-read', 'clipboard-write']` for Chromium, click „IBAN
  kopieren“, expect a button „Kopiert“, and expect
  `navigator.clipboard.readText()` to equal `'AT471200009435089999'`. The
  project runs Chromium only.
- [ ] **Step 2: Run** `npm run lint`, `npm run typecheck`, `npm test` and
  `npx playwright test --grep-invert "Aufnahme Form"`. Expected: all green
  with pristine output. Root-cause any failure before going on.
- [ ] **Step 3: Take screenshots** of /unterstuetzen at 390 and 1280 px
  (full page) and compare them with the spike's G1. Delete
  `shots.tmp.mjs` and leave the spike uncommitted.
- [ ] **Step 4: Commit** with the message „Unterstützen: E2E für den
  Kopierknopf“.
