/**
 * Each shop's own mark, from the icon its site names, shown beside its name on a product page. Shops without one
 * (Raystitch, Selvedge & Bolts name no icon) show their initial instead. Checked 2026-12-18.
 */
const logos: Record<string, string> = {
  'merchant-mills': 'https://merchantandmills.com/cdn/shop/files/merchantandmills.com-72x72.png?crop=center&height=96&width=96&v=1790699502',
  lamazi: 'https://lamazifabrics.com/cdn/shop/files/Lamazi_logo-mark.png?v=1634636468&width=96',
  'atelier-brunette': 'https://www.atelierbrunette.com/cdn/shop/files/1742966607223.jpg?crop=center&height=96&v=1742967199&width=96',
  fabworks: 'https://fabworks.co.uk/cdn/shop/files/FAV_ICON_FABWORKS_F.png?crop=center&height=96&v=1687350325&width=96',
}

export const shopLogo = (sourceId: string): string | undefined => logos[sourceId]

/** Outside designers' marks (a pattern's credit) */
export const TILDA_LOGO = 'https://www.tildasworld.com/wp-content/uploads/2017/08/TildaFavicon-300x300.png'

/** Where these marks may be loaded from, exactly: each host and its folder, for next/image (next.config.ts) */
export const LOGO_PATTERNS = [...Object.values(logos), TILDA_LOGO].map((u) => {
  const url = new URL(u)
  return { protocol: 'https' as const, hostname: url.hostname, pathname: `${url.pathname.slice(0, url.pathname.lastIndexOf('/'))}/**` }
})
