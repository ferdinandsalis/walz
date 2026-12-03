/**
 * The account "Ehrensache Walz" collects on. The page shows it and the
 * GiroCode encodes it, so both always agree. The recipient is the account
 * holder exactly as the bank has it: banks compare it before a transfer.
 */
export const donationAccount = {
  recipient: 'Walz Wiener Lernzentrum',
  bank: 'UniCredit Bank Austria',
  iban: 'AT471200009435089999',
  reference: 'Ehrensache Walz',
}

type DonationAccount = typeof donationAccount

/** Writes an IBAN in groups of four, the way it's printed on bank cards. */
export function formatIban(iban: string) {
  return iban.replace(/(.{4})(?=.)/g, '$1 ')
}

/**
 * The text a banking app reads from a GiroCode (EPC QR, version 002). It has
 * no BIC, which version 002 allows within the EEA, and no amount, so donors
 * type their own.
 */
export function giroCodePayload({
  recipient,
  iban,
  reference,
}: DonationAccount) {
  const bic = ''
  const amount = ''
  const purpose = ''
  const structuredReference = ''
  return [
    'BCD',
    '002',
    '1',
    'SCT',
    bic,
    recipient,
    iban,
    amount,
    purpose,
    structuredReference,
    reference,
  ].join('\n')
}
