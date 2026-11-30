import { useEffect, useRef, useState } from 'react'
import { donationAccount, formatIban } from './bank.ts'

/** How long the button says „Kopiert“ after the last successful copy. */
const COPIED_FOR_MS = 2000

/**
 * Copies the IBAN, without spaces, so it can be pasted into a banking app.
 * When the browser refuses, the button stays as it is; the IBAN beside it can
 * still be selected by hand.
 */
export function CopyIbanButton() {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(donationAccount.iban)
    } catch {
      return
    }
    setCopied(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setCopied(false), COPIED_FOR_MS)
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="border-foreground/20 hover:border-foreground/50 text-body-sm rounded-md border px-3 py-1.5 font-semibold transition-colors"
    >
      {copied ? 'Kopiert' : 'IBAN kopieren'}
    </button>
  )
}

const accountRows = [
  ['Empfänger', donationAccount.recipient],
  ['Verwendungszweck', donationAccount.reference],
  ['Bank', donationAccount.bank],
]

/** The account to donate to, as a card beside the appeal. */
export function DonationAccount() {
  return (
    <div className="max-w-prose space-y-5 rounded-lg bg-white p-6 md:p-8 xl:p-6">
      <span className="bg-secondary text-body-xs inline-block rounded-md px-2 py-1 font-semibold">
        Spendenkonto
      </span>
      <div className="space-y-3">
        <p className="font-condensed text-h5 font-bold whitespace-nowrap select-all">
          {formatIban(donationAccount.iban)}
        </p>
        <CopyIbanButton />
      </div>
      <dl className="grid gap-y-3">
        {accountRows.map(([term, value]) => (
          <div key={term}>
            <dt className="text-muted-foreground text-body-sm">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Standing orders, tax deduction and the GiroCode, below the account. */
export function DonationNotes() {
  return (
    <div className="flex max-w-3xl items-start gap-8 border-t pt-5">
      <p className="text-body-sm text-muted-foreground max-w-prose flex-1">
        Regelmäßig geht es am einfachsten mit einem Dauerauftrag. Die Walz ist
        spendenbegünstigt: Damit deine Spende absetzbar ist, schick uns Name
        und Geburtsdatum an{' '}
        <a
          href="mailto:office@walz.at"
          className="text-foreground underline underline-offset-2"
        >
          office@walz.at
        </a>
        .
      </p>
      {/* A phone can't scan its own screen, so the code shows from md on */}
      <figure className="hidden grid-cols-[auto_1fr] items-center gap-3 md:grid">
        <img
          src="/images/unterstuetzen/girocode.svg"
          alt="GiroCode für eine Spende an Ehrensache Walz"
          width={80}
          height={80}
          className="size-20 bg-white"
        />
        <figcaption className="text-body-xs text-muted-foreground max-w-36">
          Mit der Banking-App scannen, alles ist ausgefüllt
        </figcaption>
      </figure>
    </div>
  )
}
