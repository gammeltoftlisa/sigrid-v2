/**
 * Business details shown on the legal pages and in the footer.
 * Swedish law (lag 2002:562 om elektronisk handel, 8 §) requires the company name, address,
 * email and organisation number to be easy to find. Fill these in before going public:
 * every value in [brackets] is a placeholder and is shown as such on the site.
 */
export const business = {
  name: '[Company name AB]',
  orgNumber: '[Organisation number]',
  vatNumber: '[VAT number, if registered]',
  address: '[Street, postcode, city, Sweden]',
  email: '[contact email]',
  /** Last time the legal texts were reviewed */
  updated: '28 December 2026',
}

export const isPlaceholder = (v: string) => v.startsWith('[')

/**
 * Prices include VAT: Swedish law (prisinformationslagen) has consumer prices shown with VAT included, and the
 * checkout says how much of the total it is (`vatIn` in lib/checkout.ts). Fill in the VAT number above before
 * charging for real.
 */
export const pricesIncludeVat = true
