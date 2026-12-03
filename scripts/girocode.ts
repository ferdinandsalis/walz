// Prints the GiroCode text for the donation account. The QR image on
// /unterstuetzen is made from it with `qrencode` (installed locally, not an
// npm package); run this again if the account ever changes:
//
//   npx tsx scripts/girocode.ts | qrencode -t SVG --svg-path -l M -m 2 \
//     -o public/images/unterstuetzen/girocode.svg
import {
  donationAccount,
  giroCodePayload,
} from '../app/routes/unterstuetzen/bank.ts'

process.stdout.write(giroCodePayload(donationAccount))
