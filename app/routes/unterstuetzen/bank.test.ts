import { describe, expect, it } from 'vitest'
import { donationAccount, formatIban, giroCodePayload } from './bank.ts'

describe('donation account', () => {
  it('is the account Ehrensache Walz collects on', () => {
    expect(donationAccount).toEqual({
      recipient: 'Walz Wiener Lernzentrum',
      bank: 'UniCredit Bank Austria',
      iban: 'AT471200009435089999',
      reference: 'Ehrensache Walz',
    })
  })

  it('groups the IBAN in fours for reading', () => {
    expect(formatIban('AT471200009435089999')).toBe('AT47 1200 0094 3508 9999')
  })
})

describe('GiroCode payload', () => {
  it('follows EPC version 002 without BIC and without amount', () => {
    expect(giroCodePayload(donationAccount)).toBe(
      [
        'BCD',
        '002',
        '1',
        'SCT',
        '',
        'Walz Wiener Lernzentrum',
        'AT471200009435089999',
        '',
        '',
        '',
        'Ehrensache Walz',
      ].join('\n'),
    )
  })

  it('only uses characters every SEPA bank accepts', () => {
    const sepa = /^[A-Za-z0-9/\-?:().,'+ ]*$/
    expect(donationAccount.recipient).toMatch(sepa)
    expect(donationAccount.reference).toMatch(sepa)
  })
})
