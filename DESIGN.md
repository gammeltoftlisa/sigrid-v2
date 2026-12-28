# DESIGN.md: UI rules for Sigrid

These rules are **mandatory** for anyone building UI in this repo, people and AI agents alike.
The visual reference is the Storybook in the `sewing-app` repo (`npm run storybook`, http://localhost:6006), which documents the components in this repo. Its Screens are this app's real pages, copied by the sync script.

Where things live here: tokens and the brand layer in `app/globals.css`, shadcn components in `components/ui/`, patterns in `components/patterns/`, imagery in `components/garment/`.
The sewing guide lives in `components/sewing/`, its text in `lib/guides.ts`. There is one guide, the toiletry bag's; every other pattern says "Guide coming soon" until its own is made the same way.

> **Logo: "Sigrid" in its own script.** One drawing (`public/brand/sigrid-logo.svg`, white on dark: `sigrid-logo-white.svg`) in three cuts: `Wordmark`, the whole logo, sized by the text around it (legal pages, onboarding); `Logomark`, its S on its own (the rail); and the app icon, the same S (`app/icon.svg`, `apple-icon.png`, `favicon.ico`). The components draw it inline in the text colour, so it is ink on light and white on dark. The login page shows it large as an image. Never recolour, outline or restyle it. The old needle mark is retired.
>
> **Brand: liquid glass, warm editorial atelier.** Built on the `liquid-glass-frontend` skill (`.claude/skills/liquid-glass-frontend`, read its `references/` before UI work).
> Real Apple-style frosted glass over a calm page: a cutting mat as the floor, seen from low down looking towards the top right, on a stipple of tiny dots (`Atmosphere`), in black, white and beige. A characterful serif (Fraunces) does the talking, with italic accents and small mono kickers.
> **Signature moment:** the big Fraunces page title with its italic ink line. Calm copy, confident type. Nothing animates on arrival.

## 0. Workflow

1. **Storybook first.** Before building a screen, look for an existing component or pattern in Storybook.
2. **Missing piece?** Add it as a pattern (or `npx shadcn@latest add <name>` for a shadcn component), then a story for it in the Storybook.
3. **Only components.** Every button, field, dropdown, row, title, card and container on a page is a component from `components/ui` or `components/patterns`, so changing the component changes it everywhere. A page never builds a control from a raw `<button>`/`<input>` or styles text itself; if something is missing, make it a pattern first.
4. **Compose, don't restyle.** Screens are built from `components/ui/*` and `components/patterns/*`. If a page needs a long one-off `className`, it belongs in a pattern.
5. **Check phone and laptop, light and dark.** Every story must look right at 375px and on a laptop in both themes, with no violations in the Accessibility panel.
6. **Don't restyle `components/ui/`.** Those are shadcn source files; the brand layer in the global CSS styles them. Bug fixes are fine.
7. **Keep the Storybook in step.** After changing components, run `node scripts/sync-from-app.mjs <path to sigrid-v2>` in the `sewing-app` repo, then update the stories.

## 1. Stack

| Thing | Use | Never |
| --- | --- | --- |
| Styling | Tailwind CSS v4 utilities and the tokens below | CSS modules, inline `style` for colours or spacing, arbitrary values (`text-[…]`, `w-[…]`, `#hex`) |
| Components | shadcn/ui (`base-nova`, Base UI primitives) | Other component libraries |
| Patterns | `components/patterns/` | Rebuilding a pattern inline in a page |
| Icons | `@tabler/icons-react` for the interface; `components/icons/sewing-icons` (Hugeicons stroke-rounded plus a few drawn in its style) for garments, fabrics and supplies | Emoji, other icon sets, inline SVG copies in components |
| Class merging | `cn` from `"cn"` | String concatenation |
| Fonts | Fraunces for display (`font-heading`, every `h1`/`h2`), Be Vietnam Pro for text (`font-sans`), JetBrains Mono for kickers and badges (`font-mono`) | Inter, Roboto, system-ui as the character face; any other font |
| Motion | `motion` (`motion/react`) | `framer-motion` imports |

Base UI note: triggers compose with `render={<Button … />}`, **not** `asChild`. A `Button` rendered as a link needs `nativeButton={false}`.

## 2. Colour

**One source of truth:** three RGB triplets in `:root`. The app takes its colours from the login: `--tri-primary` the login's cool near-black ink `#1C2026` (its light ink `#F1F3F0` on dark), `--tri-primary-soft` `#A2A9A4`, `--tri-accent` the mat's grey `#8E949B`, on the mat's light grey `#F7F8F8` (`--app-grey`) and the login's dark paper `#0F1110`. Main buttons are that ink, not pure black (light ink in dark mode); the logo and the app icon use it too. Status colours stay functional. Every tint is `rgb(var(--tri-primary) / 0.x)`. Re-skin by editing those three lines.

Themes: `next-themes` sets `<html data-theme="light|dark">` (system by default, switch in You → Settings → Appearance). The brand stays the same; only the `--app-*` surface tokens and `--aura` change. shadcn names point at them, so components never know the theme.

| Token | Light / dark | Use |
| --- | --- | --- |
| `--app-bg` → `background` | `#F7F8F8` / `#0F1110` | The page, under the atmosphere |
| `--app-panel` | `#FFFFFF` / `#1C1C1C` | Solid surfaces; neutral, only the page is warm |
| `--glass-fill` / `-blur` / `-border` / `-edge` / `-inset` | white at 62% (dark gray at 62% on dark), a 20px blur, a plain hairline, a top sheen with a soft lift; `-inset` transparent | Every glass surface, one material |
| `--app-elev` | `#FFFFFF` / `#2B2B2B` | Solid fills, such as a focused field |
| `card` → `--glass-inset` | see above | Insets: what sits on glass |
| `--app-text` → `foreground` | `#1C2026` / `#F1F3F0` | Text |
| `--app-text-soft` → `muted-foreground` | `#62686F` / `#A2A9A4` | Secondary text (AA on every surface) |
| `--app-border` / `-strong` | ink or bone at 10% / 20% | Hairlines on glass, field and button edges |
| `primary`, `brand`, `ring` | ink (bone or beige on dark) | Progress, chosen states, focus on fields |
| `--accent-ink` | ink / beige | Italic headline accents, kickers |
| `success` / `destructive` / `warning` / `info` | deep tone for text, `-solid` for the accent; lighter tones in dark | State only, with text or an icon (`StatusBadge`, `StatusMessage`) |
| `data-1` … `data-4` | one neutral hue, light → dark (reversed in dark) | Charts and the heatmap |

- Only token utilities (`bg-card`, `text-muted-foreground`, `bg-data-2`). Never `bg-white`, `text-black` or hex in components; the print sheet is the one exception.
- **One primary action per screen or dialog.**
- New tokens go in `:root` **and** `:root[data-theme="dark"]`, and must pass AA in both.

## 3. Surfaces: liquid glass

**Everything sits in a container, never on the background.** Only titles, body text, buttons and button groups may sit directly on the page.

**Products and reading have their own container.** A product (photo plus text) always sits in `ProductGrid`: a solid fill a little lighter than the page (`--product-fill`) with the page's dots. A page shares one container for all its products, with a stroke between them instead of a box around each. The same goes for products in a labelled section (`ProductGrid label="…"`). Never put products directly on the background or in a glass `Panel`. A single large photo uses `ProductFrame`.

**Glass is only for things you act on:** buttons, button groups, fields, the rail and tab bar, menus, dialogs, and panels of controls (`<Panel glass>`, such as Browse in Find fabric, the guide's step list and Settings' rows). Products and anything you only read use the solid container: `ProductGrid`, or `Panel` without `glass`, such as dashboard stats and step instructions.

Glass is **one material, whatever its size and whatever is behind it**: white and clearly there, so it reads over the page and over photos alike. Five tokens are the whole material: `--glass-fill` (62% white), `--glass-blur` (20px), `--glass-border` (a plain hairline), `--glass-edge` (a 1px top sheen and a soft lift). Every glass surface (panels, cards, bars, the shop bar, sheets, dialogs, the guide sheet, Clerk's cards, menus, dropdowns, selects, popovers, toasts, tooltips, chips on photos, glass buttons and fields) uses exactly these, from one rule in `globals.css`; nothing sets its own fill, blur, border or shadow. Whatever sits inside glass adds no glass of its own (`--glass-inset`); rows and tiles there get the soft fill (`--soft-fill`) instead of a line. Only the page is warm: no cream tints on glass and no `saturate()`. Behind a modal (dialog, sheet, drawer, the guide, Clerk's window) the page is washed in its own colour and heavily blurred (`--overlay-fill`, `--overlay-blur`), never darkened, so nothing can be read through it. `Atmosphere` (in the root layout) draws the mat and a stipple of tiny dots behind every screen. No drifting blobs, no moving fades.

| Material | What | How |
| --- | --- | --- |
| Surface | panels, cards, alerts, the segmented control | `Panel`, `glass-panel`, `glass-surface`; automatic on `Card` and `Alert` |
| Soft | floating bars: rail, tab bar, `ActionBar`; sheets and dialogs. The same glass as panels | `glass` / `glass-surface-soft`; automatic on sheets and dialogs |
| Floating (the same glass) | dropdowns, selects, popovers, toasts, tooltips, chips on photos | automatic; `glass-menu` for custom popovers |
| Inset (no blur) | everything **inside** glass: rows, fields, chips, buttons, tiles | `PanelRow`, `Inset`, `DetailList`; fields and buttons turn inset automatically |
| Primary | the one main action | automatic on `Button` (default): solid ink |

- **Never animate `opacity`, `filter` or `mask` on glass or on anything that contains it, even with a fill-forwards animation that has ended.** The browser then cuts the glass off from the page: its computed styles look right, but there is nothing behind it to blur.
- **Never nest `backdrop-filter`.** Inside glass, use the inset (tint + sheen). The global CSS does this for shadcn parts.
- **No `mix-blend-mode` anywhere, including on `::before`/`::after` and in shadcn parts.** One blended element on screen stops every glass surface from blurring, even a tiny avatar border, so glass changes as you scroll. Texture goes inside `Atmosphere`, behind the content.
- Light and dark use the same glass recipe; only the tokens differ.
- Popovers render in portals at the root (Base UI does this), so `backdrop-filter` stacking contexts never trap them.
- **Marked text never marks a picture.** Only words get the ink when text is selected; without that rule (`::selection` in `globals.css`) the browser lays black over every image, film and drawing in between.
- Product photos and reading text are never glass. Labels on photos use `PhotoLabel`.
- Reduced transparency turns glass solid and hides the atmosphere.

## 4. Shape

**Strokes: one strength, one width, round ends.** Every line in the app (the edge of a field, button or filter, a divider between rows, a header line) is `--stroke`: **1px**, a touch darker than the page (a touch lighter in dark mode, so it shows). Every other line token (`--line`, `--field-line`, `--field-line-in`, `--app-border-strong`, `--input`) points at it. A line that ends (a divider) has **round ends**: draw it with `divider-top` or `divide-rounded` (a 1px pill), never a square `border-t` or `divide-y`. A chosen or typing state may turn the 1px line ink; the 2px keyboard focus ring is the only thicker line.


**Corners follow size, and nested corners run parallel.** A thing's radius depends on how big it is; something inside a container takes the container's radius minus the gap to its edge (20 − 8 = 12). Tailwind's `rounded-sm` … `rounded-4xl` are mapped onto these in `globals.css`, so none can bring in another. Never `rounded-[…]`.

| Radius | Value | Use |
| --- | --- | --- |
| `rounded-(--radius)` | 20px | **Large surfaces**: panels, the white containers (product cards included), sheets, dialogs, the rail, the action bar, the one big photo on a product page or in the guide |
| `rounded-(--card-radius)` | 12px | **Medium things**: photos in grids (inside a product card: 20 − 8), rows, `Inset`, size tiles, menus, dropdown lists, toasts. `--image-radius` and `--control-radius` point here |
| `rounded-(--thumb-radius)` | 8px | **Small pictures** under 56px: thumbnails in search, the bag and lists; tooltips |
| `rounded-full` | pill | **Every control**: buttons, fields, dropdown triggers, chips, tags, switches, avatars, icon bubbles, nav items |
| `rounded-xs` | 4px | **Tiny marks**: checkboxes, heatmap cells |

**A photo inside a card runs parallel to it: the card's radius minus the gap (20 − 8 = 12).**

Image shapes: `aspect-product` (4:5, product tiles), `aspect-cover` (4:3, project cards), `aspect-wide` (2:1, maker covers).

## 5. Type and spacing (the rhythm)

**Typography is the design.** Big, characterful and mixed: a roman line, then an italic ink line.

| Level | Class | Look | Use |
| --- | --- | --- | --- |
| Page title | `h1` | `clamp(2.75rem, 6.2vw, 5.75rem)`, Fraunces 360 | One per screen |
| Compact page title | `h1.title-compact` | `clamp(2.25rem, 3.4vw, 3.5rem)`, Fraunces 360 | The title shares the screen: garment, maker, a message page |
| Section | `page-section-title` | 26–36px Fraunces 400 | Sections of a page (`PageSection`) |
| Big moment | `title-xl` | 34px Fraunces 400 | A celebration, a stat |
| Main subject | `title-lg` | 28px Fraunces 400 | The one thing a panel is about: the current step, a plan's price |
| Subject | `title-md` | 22px Fraunces 400 | What a block is about: a project, a maker, a legal section, a garment's price |
| Small subject | `title-sm` | 19px Fraunces 400 | Product names, dialog and empty-state titles (automatic on those) |
| Step text | `step-reading` | 20px, 400 (17px on phones) | What to do in a step of the guide, read at arm's length |
| Lead | `text-base` | 17px, 400 | Under a title, reading text |
| Body | `text-sm` | 15px, 400 | Default text, buttons (500), fields, menus, breadcrumbs |
| Detail | `text-xs` | 13px, 400 | Meta, captions, small buttons and chips (500) |
| Tiny mark | `text-2xs` | 12px, 500 or 400 | Counters, step numbers, tab bar labels |
| Label | `eyebrow`, `kicker` | 11px mono 500, 0.22em, uppercase | Panel labels, badges, every small uppercase label |

Text is 400, or 500 for emphasis. **Never 600 or 700, and never a size that isn't in this table.** Don't reach for `text-xl` or `font-heading` directly: use the level.

Put the line that carries the feeling in `<em className="display-italic">` (italic, WONK axis, ink). Body is Be Vietnam Pro 400, emphasis 500. `tabular-nums` on measurements, counts and prices. Reading text is `max-w-prose`.

**Spacing is one scale with one job per step** (the "Spacing" block in `globals.css`). Airy but never loose: the same kind of gap is the same size everywhere.

| Space | Use |
| --- | --- |
| 4px (`gap-1`) | Lines inside one item: name → meta → price |
| 8px (`gap-2`) | Related items: rows in a panel, chips, tiles in a stat grid |
| 12px (`gap-3`) | Image → text, label → control |
| 16px (`gap-4`) | Inside a container: title → content, field → field, group → group |
| 16 / 24px (`--container-pad`) | **Padding inside every container, on all four sides** (phones / from `md`): panels, product boxes, the details container, forms, settings, sheets, dialogs, the step card, notices. Everything inside starts exactly there: title, text, rows, buttons. Use `container-pad`, or `container-head` + `container-body` (+ `container-foot` under a line); never `p-3`/`p-4`/`px-4` on a container |
| 24px (`gap-6`) | Blocks in a column without a container around them: a product page's info column, rows of products on the shop's front |
| 16px | A container's title to its content (`container-head` → `container-body`). A row you can press reaches 8px into the padding for its hover fill, so its text still lines up |
| 16px (`gap-(--grid-gutter)`, `--grid-gutter`) | Between two different containers, in every direction: cards in a grid, photo and details, stacked panels. 8px only between parts of one thing (a card's photo and its text) |
| 24 / 32px (`--page-top`) | Top of every page, above its title or breadcrumbs (built into `PageContainer`) |
| 24 / 32px (`--title-gap`) | Page title → first container (built into `PageHeader`) |
| 40 / 48px (`--section-gap`) | Before a titled `PageSection` further down a page |
| 32 / 48px (`--page-bottom`) | Below the last container |

Phones / from `md`. **Pages never add their own top padding or margins between blocks** (no `pt-3` on a header, no `mt-…` between containers): the tokens in `globals.css` do it, so every page starts and breathes the same way.

Half steps (`px-2.5`, `py-1.5`) are only for padding inside small controls and pills. Never between things.

**Shadows sit straight behind.** A container's only lift is a soft grey shadow the same on every side (`--surface-lift`, `--bar-lift`, `--menu-lift`), never offset down or sideways, and never a line round it.

### Page titles

| Kind of page | Its heading | Example |
| --- | --- | --- |
| A main tab | The place, as a big `PageHeader` title | Your sewing |
| A browsing tab | No visible title: the sticky search bar is the header (`ShopLayout`), with everything that narrows what you see in it | Explore, Shop |
| Your own profile | **Your name**, in your small card at the top (`ProfileBar`); no page title. The tab already says where you are | You |
| A thing | **Its own name**, with breadcrumbs above | Cap-Sleeve Button Top, Mia Johansson |
| A sub-page | Its name, with a breadcrumb back | Settings, Pattern studio |

Every page also names itself in the browser tab, then Sigrid: "Explore · Sigrid" (the root layout's template). Client pages get theirs from a small `layout.tsx` beside them; patterns and makers use their own name.

### Browsing: Explore and Shop

Both use `ShopLayout`: one glass bar, 8px from the top like the rail, that stays while the products scroll under it to the screen's edges. The bar holds, at one 40px height, Explore's Patterns / Makers switch (`lead`), the search, and the level dropdown (Explore). The bag isn't in it: it's in the navigation, the same everywhere. Under it, both have the same row of `CategoryBubble`s in a `CategoryRow`, each with a picture of the thing itself. **The Shop**: its categories on the way in, which never filters; picking one opens its own page (`/fabric?category=…`) with breadcrumbs, its kinds as bubbles, and sort and filters lying free beside the products, never in a container. **Explore** works exactly like the Shop: on the way in, a bubble per kind (Tops, Blouses, Shirts, Skirts, Shorts, Trousers, Jeans, Dresses, Jackets, Coats, only those with patterns; no "All patterns") and a row of patterns per kind with Show all; nothing filters on the way in, so the level dropdown only appears inside a kind or a search (`lib/pattern-types.ts`, read from each pattern's name and description, so studio patterns sort themselves). Picking one opens `/explore?type=tops`, and where a kind splits further its bubbles become the kinds inside it, as in the shop: All tops, T-shirts and short sleeves, Tank tops and sleeveless, Long sleeves (`/explore?type=tops&sub=sleeveless`); skirts by length, trousers and jeans by leg. Breadcrumbs lead back up, and a pattern's own breadcrumbs name both. A row that scrolls sideways keeps room inside for the shadows, so nothing is ever cut. On phones the dropdowns move into a Filters sheet behind a button in the bar.

- **Filters** take 3 of 12 columns on a laptop and 2 from xl (`shop-side`), one narrower than a side panel; the products take the rest.
- **A category bubble or item tile is as wide as its name**, however long: never shortened with an ellipsis, never squeezed. A long name just makes a wider bubble or tile; a row of bubbles scrolls, a group of tiles wraps.
- **Rows that scroll sideways** (products, category bubbles) never fade what fits. A side fades out only while a card or bubble is cut by it, as you scroll: the cut thing turns see-through towards the side of the page. At rest nothing is faded, and the arrows page by whole cards so the row settles with nothing cut.
- **The product page**: each block answers one question, in the order a person asks them. Photo and details 16px apart; the details take 7 of 12 columns on lg and 6 from xl; only the photo stays put. **The buy box** (one white container) holds everything you decide and act by: the maker or shop as a `Byline` (their picture or logo and name, nothing else), the name with the price right under it (read together), `ProductFacts` (at most three soft tiles: can I do this? level, time, sizes as letters; fibre, width), any choice (size, colour), then **one** button and under it one quiet line on what you get when you press it. On a pattern that button is **Get the pattern**: the dialog then asks just the pattern (to the bag, you stay) or what it takes too (the wizard). The phone's bar says the price in the button, since the box has scrolled away. Under it: your project once started (`status`), **About** in its own container (the description, then any other details as a `DetailList`), then further containers (What you need, where it's from). On phones the action rides in the `ActionBar` above the tab bar instead, since the box scrolls away. No floating action bar on a laptop.

### The sewing guide

Like a recipe app's cook mode: **one step at a time, everything about it in one place, the overview on demand.**

- **Every Start sewing goes to the guide**, from the pattern's page, an order, or Sew it again (`?again=1`): never a modal first. With nothing started the guide opens with **Before you start** (`GuideSetup`): a dialog over the guide, whose step 1 shows behind it. It opens with a welcome ("Time to sew the *Toiletry Bag*", the three things as rows, **Get started**), then one thing at a time, built like the guide's step card: one size through every step (`setup-dialog`), the step's title at the top, and at the foot the progress line in three pieces over ‹ back and **Continue** (on What you need, **Get what's missing** in outline after it): **Choose your size** (a drawing of a tape measure on a square of the mat, `SizeArt`: a pointer slides to the size's main measurement with all its numbers over it; then every size one under the other in the middle of the dialog, each chip the full width with what it comes out as on it: "M · 20 × 12 × 12 cm" for a bag, "M · EU 38 · bust 88, waist 70, hips 96 cm" for clothes, whose profile size is said under them; `SizePicker stacked`), **What you need** (the pattern page's list; **Get what's missing** opens the buy dialog), **Print your pattern** (a drawing of the printed pages with a piece and the 10 cm test square, `PrintArt`; **Print the pattern** full width, then the box **It's printed**; left out when the pattern has nothing to print, such as the toiletry bag, whose pieces are measured on the fabric). On the last one the button is **Start sewing**. Closing it goes back to the pattern.
- **Details** in the guide's top bar, the only button there, opens the same content as a side sheet (`GuideDetails`): the size with **Change** (the size choice, which says what would be lost), what you need, and the pattern to print again.
- **The step card** (`StepCard`, on the left with the film beside it; in the middle when the step has none) answers one question: what do I do now? It holds only the **title**, the **rows** (`StepText`, short and numbered, one action each, with its measurement, in Step text) and the **tip** as small plain text under them (`StepTip`, always shown). No pictures: the shelf and the film show the parts. **The number before a row is a button** (32px, 40 on touch): it plays the film from that row, and the same numbers stand on the film's line. The rows themselves never light up or change; without a film, or its rows' times, the number is a plain soft bubble. At the foot (`StepFoot`), the same on every step and the whole width of the card: **Step 13 of 25** over a line for how far you've got (beside it on phones), then ‹ **Mark done** ›, the button as wide as there's room. Never a short row of small buttons. Pressing the count opens All steps. **Mark done never changes its words or meaning**, on the last step too: while you look at another step it can't be pressed, and the way back is the count, where your step says Now. After the last step comes one page more: finished, with **View summary**. That opens the celebration (`CompletionDialog`, 672px wide from `sm`): **You *made* Toiletry Bag**, whose pattern it is right under it (`PatternBy`: "Pattern by …"), the photo (the pattern's until you add your own; 4:3 on phones, 2:1 wider), then `MakeRecord`, and **Post review** / **Skip** at the foot, which both go on to Home. Post review can be pressed once there are stars. No badge, box, icon, divider, stage name or tool list inside: stages are in All steps, everything you need is in Details, and a tool that matters is a row of its own ("Change to the zip foot"). Where the text is longer than the card, its edge fades as in a pop-up. The card fills the screen's height so the buttons sit in the same place on every step.
- **How a step is written.** The film shows how; the text says what, in which order and with which measurements. One row is one action, starts with the verb (or the piece, when cutting) and has about 12 words at most. At most four rows; more is really two steps (sewing a binding on is one, stitching it down by hand the next). A single action is a plain sentence, no number. **How cutting is split up depends on how the pattern is cut.** With printed paper pieces, they are all laid on the fabric, so everything is seen in one view and cut in one step. Without paper, when the pieces are measured straight on the fabric (the toiletry bag), each kind of piece is a step of its own with its own film, in the order they are used: two alike are cut together, but different pieces never share a step, and are never grouped by coming in pairs or singly. Only measurements and what's easy to miss are marked (`**1.5 cm**`, medium weight). The tip is only there when it prevents a mistake or says how it should look, never to explain why. A hard word is explained the first time: "right sides together (the printed sides facing)". **Every length to cut or sew is said**, in centimetres or millimetres, never "as long as the side" or "close to the edge"; where a piece must fit something, it's also laid against it ("Lay the strip along each short side and cut it level, **11.4 cm**"). **Back and forth** at both ends is a row of its own the first time a guide sews two pieces together, a few words where it matters again, and left out where nothing hangs on it (quilting, topstitching). **The same thing done several times is done all at once**: pin all four corners, then sew all four. What's left over and needed later is said to be kept, and what for, in the tip. In the data the rows are lines (`\n`), and `rows` says at which second of the film each begins, one time per row, the first at 0 (a row that isn't a moment of its own gets the time it happens). The toiletry bag is written this way, and every new guide is.
- **The film** (`GuideFilm`) shows how, straight on the page beside the card with no container: the step's films play one after another, then again. Under it the player, the same on every screen: pause, a line to drag to any moment (the picture follows; the arrow keys move two seconds) "0:08 / 0:29", and over the line the rows' numbers, each where its row begins, the one being shown in ink (pressing one goes there), and the speed (a `Select`: 0.5× to 2×, 1.5× until you choose; kept on the device for every film, `useFilmSpeed`). Pointing at the line, or dragging it, shows a small picture of that moment with its time right over it (`FilmPeek`, from the film's fast version). Pressing the picture pauses too. One film has no name of its own, since the step's title says it; with several, each is a chip on a line below (phones name the one that's on and have a button to the next). **It ends with everything the step made, finished, in one picture**, and rests there. Going on to the next step in the middle of a film (Mark done or ›) plays all that's left of it in **1.5 s, always, however long the film is and wherever you were in it**: quickly up to speed, then slower and slower as what's finished comes into the picture, and a 0.5 s rest, so you always see what you've made before it moves up to its square. Mark done on the last step does the same before the celebration opens. Every step's film starts from the beginning each time you come to it, and plays over and over until you pause it. The winding is only in a guide with a shelf, and not when jumping to another step or going back. A step without a film yet has its card alone, centred.
- **Measurements over the film** (`FilmMeasures`; the whole toiletry bag: the sides of every piece as it's marked and cut, the seam allowance, the space between pins and quilting lines, and what a pressed part should measure): while something is measured, a thin 1px line with short ends lies along that side with its number beside it, off the cloth where there's room, otherwise on it in dark ink (`label`). **Every step that needs a measurement shows it, just when you need it**: with the ruler or the chalk line it's for, gone before the scissors come; for a fold, when it has been folded and rests, before the iron comes; for a seam's distance from the edge, as the sewing starts; for a piece cut to fit, while it lies against what it must fit. The film waits there long enough to read it (about 1.5 s). Never more than two at once, and never in steps with nothing to measure, or where the side measured isn't seen straight on (the boxed corners). The numbers lie over the film, never drawn into it: the film is drawn in one size, and the numbers are the size being sewn, the same as in the step's text. They are written on the step (`measures` in `lib/guides.ts`: the size's number, the place in the 1280 × 960 picture and the seconds). Hidden while the film winds on.
- **Light on slow phones and computers.** Nothing in the guide is drawn again by React for every picture: what follows the film (its line) moves with a CSS variable (`--at`, `Slider live`), and only the clock changes, once a second. Films load one at a time: the step's own, then its fast version, then the next step's (not with data saving or a slow line). The browser keeps them for a day (`proxy.ts`). Code a step rarely needs is loaded when it's needed.
- **The shelf** (`PartsShelf`, over the film in `GuideBench`) holds the parts of what you're making as small squares, each a picture of the part exactly as it looks at that moment with its name under it. **White** holds a part you've made and put aside. **An ink line with a faint picture** is the part you're working on now, out on the table: the app's own sign for chosen. **Dashed with a faint picture** is what this step makes (`rowAt`). Never the whole guide's parts from the start: only what you have and what this step gives, never a zip or a tool. They stand in the order they were first made, new ones to the right, and **a part keeps its place** however often you go back to it. Going to the next step is clear moves, never at once: **first** what you made is put aside (the part hops into its square from the film, the very hop a photo makes into the bag, with the same small bounce as it lands; **while it's in the air** the square's dashed edge fades into a whole line and its white fades in, so all of it is one movement), **then**, after a breath, what's needed is taken out: its square gets the ink line first, so you see which one, then the part hops back out, **the very same hop played backwards**, lands where the film begins with it and lies still a moment with its name under it before the name goes and the film plays. A part you go on working on in the next step stays on the table; it's put aside only when you're done with it for now. **When a step puts parts together** (`joinedBy`: used and not left), nothing leaves the table: it lies still in the big view while its squares lose their names, slide into one where the first of them stood, and become the new part with its name (three squares become Bag). Then the film begins. Only if the next step doesn't use it does it hop into that square. When a step needs several, they all hop out, one after another, and lie side by side in the big view before the film shows how they're put together. **A part is the same colour everywhere**: in the film, in the air and in its square. **When a step has changed a part** (two pieces are now one), the picture in its square fades from what it was to what it has become, 0.6 s, never a sudden swap. Pressing a square shows the step it was last worked on; it never changes what's done. Looking at another step shows the shelf as it is there. A guide has a shelf once its `parts`, and each step's `uses` and `leaves`, are described in `lib/guides.ts`; its pictures are cut from the films by `design/objects/films/parts.mjs`. **A part that is no longer what its name says gets a new one** (`names` on the step): what's left of the Binding after the short sides is the Corner strip, so it's clear why it's still there. Off with reduced motion: the parts are simply in their new places.
- **All steps** (the count at the foot of the card) opens the whole guide in a sheet (`StepsList`): stages fold open to their steps, "Now" marks where you are, picking one shows it and closes the sheet.
- **The studio writes the same screen.** The guide editor (`/studio/[id]/guide`, `StudioGuide`) is this screen with the text typed in place: the same top line (the size, the pattern pieces), the same step card (its title, instruction and tip are write-in-place fields) with the same place in the middle of the page; only a pattern piece being measured gets its drawing beside the card. The main button is **Add step** instead of Mark done. The count opens the whole guide in a sheet, where steps and sections are added, renamed, dragged and deleted, and the pattern pieces are measured in the card. Likewise the studio's pattern page is the garment page with its content editable.
- **Viewing is never doing.** Looking at another step changes nothing, and Mark done can't be pressed there. Only Mark done moves progress, and the progress line never shows the step you're looking at.

### The garment page

From md, two halves. The photos (`GarmentGallery`, no frame round them, the product lift) run from under the breadcrumbs to the foot of the screen and stay there while you scroll. Beside them, in a column that scrolls: the buy box (maker, name, €12, Level · Time · Sizes, **Get the pattern**, then "A PDF to print at home, and a 25-step guide in Sigrid."); once started, **Your project** (the next step, Print); **About this pattern**; then **What you need** (`PatternNeeds`): Materials (everything that becomes the garment, each with how much to buy) and Tools, with the size switch (letters) beside the title. **Sizes are always letters on a product page** (S, M, L; XS–XL from four on): the facts, What you need and your project alike. Never "What’s included": what you buy is the pattern and guide, and the price line says so. On phones: breadcrumbs, photo, the same blocks, the action in the `ActionBar`.

**Reviews** (`Reviews`, last in the column; `RatingLink`, "★ 4.6 · 12 reviews" under the price, leads down to it and isn't there before the first one) are what people who finished the pattern say about it: stars, name, date and words, newest first, ten at a time, then **Show more**. Good and bad alike, never sorted or picked. With none it says "No reviews yet".

- **Only someone who has the pattern and has done every step can post**, once per pattern; the server checks (`lib/reviews-db.ts`). A pattern from the studio has no reviews.
- **Nothing is public until Post review is pressed.** Stars and words are kept as your own draft until then. The (i) at **Your review** says that everyone can read it, where, and under which name ("Lisa G.": first name and initial), and the toast after posting says it again; no line under the field. Changed afterwards, Post review posts the change. Photos are never shown to anyone else.
- Your own review has **Delete**, everyone else's **Report**. A report emails Sigrid, who takes a review down by hand (`hidden_at`); its writer is told by the review.
- A maker's page shows the average over all their patterns, as a line among their facts.

### Checkout

**One checkout for every purchase** (`/checkout`, `?pattern=id` for a pattern; `checkoutHref()`): buying a pattern, Go to checkout at the end of the wizard, and Go to checkout in the bag all land on the same page, not Stripe's. The old `/garment/[id]/checkout` redirects there. The page is Sigrid's, and the card fields inside it are Stripe's (Checkout Elements, `CheckoutForm`), so the card goes straight to Stripe. They're drawn with the field tokens (fully rounded, dashed at rest, a crisp ink edge while typing) and follow light and dark.

- **One checkout for everything**: whichever way you arrive (the wizard, the bag, a pattern's Buy), it holds the whole bag: shop things, patterns from Explore, and the wizard's pattern, which goes in the bag when you choose to get things with it. The bag bubble isn't shown on checkout.
- **Digital, then physical**: the summary (checkout and the order page) puts patterns under **Digital** and the shops' things under **Physical**. At checkout a short line under each says how it reaches you (in the app as soon as you've paid; a parcel from each shop); on the order page there's none.
- **Breadcrumbs, always**: while an order is being put together in the wizard they lead back to it (pattern › Your order › Checkout), so nothing chosen is lost; otherwise to the pattern or the shop.
- **Everything is paid here, in one payment.** The shops are only who sends what: Sigrid gets the order and places each shop's part by hand (`lib/server/orders.ts`: the order is kept in `orders`, and an email grouped by shop goes to `ORDERS_EMAIL` through Resend, or to the server log until that's set). Prices and delivery are worked out on the server from each shop's own product; the browser only says what, how many and which delivery.
- **The page is titled Checkout. Summary on the left, delivery and payment on the right, kept calm.** Left, sticky from md: `CheckoutSummary` (titled **Summary**), only what you buy (the pattern, then each shop's things under its name), then the totals, the usual way down: **Subtotal**, **Delivery** ("Delivery, 2 parcels" with more than one shop; Free at 0), **VAT, included** (a row like the others, saying it's already in the prices), then **Total**. The totals are said only here; Pay carries the same total. Right: one glass `Panel` per step, one under the other: **Delivery address** (a saved one as plain lines with **Change** in the header), **Delivery** (each shop's name with what's left for free delivery at the far right of the same line, then its ways of sending as one radio choice, chosen already when the shop has one), **Payment** ("Encrypted" in the header; the country in Sigrid's dropdown when nothing is sent; Stripe's card fields; the one agreement checkbox; **Pay €39.50**). Nothing is said twice. Phones: the order first.
- **The address fills itself in.** Typing the street brings up matching addresses (`/api/address`, from Photon, OpenStreetMap's free address search, in the chosen country); picking one fills in street, postcode and city. Typing by hand always works too.
- **Pay says what's missing only when pressed.** Until everything is in, Pay looks unavailable but can still be pressed: then each address field that needs a look says so under it, and one red line under Pay names what's left ("Fill in your card details above.", "Tick the box to agree to the terms."). Nothing is written under Pay before that.
- **Stripe's fields are Sigrid's fields.** The card fields are drawn with the field tokens (`appearance()` in `checkout-form.tsx`): 40px, fully rounded, the control fill and 1px stroke, the hover grey, the ink edge while typing, a red edge with a problem, the quiet 13px label. No box round the payment method; Stripe's card logos stay, and `PaymentMethods` shows every card taken (Visa, Mastercard, Maestro, Amex) at the top of the Payment panel, since Stripe's field shows fewer when narrow. Tabs layout: with only a card there's no method header, just the fields. Stripe asks for no address of its own: the country (and the delivery address) come from Sigrid's fields and go with the payment; with a pattern alone, the Payment panel asks for the country in Sigrid's dropdown. To see the real fields: `node --env-file=.env.development.local scripts/stripe-preview.mjs`, then the Checkout › Stripe fields story with `&secret=…&pk=…`.
- **Countries carry their flag**, a small round one (`CountryFlag`, real SVG flags from `country-flag-icons`, never emoji), in the country dropdown and the saved address.
- **One agreement, always a checkbox**, the same on every order: "I agree to the terms", and with a pattern, that it opens straight away and can't be cancelled once it's open (the law asks for that consent actively).
- **Delivery per shop** is set in `shopShipping` in `lib/checkout.ts`: its ways of sending and the limit for free standard delivery. Placeholder figures until each shop's own are entered.
- **An open order follows you.** From the first step of the wizard until you pay or cancel, the order is kept on your account (`lib/open-order.ts`, Clerk metadata) and on the device. Home shows it at the top (`OpenOrderPanel`): the pattern, how far you got, **Continue** to the step you were on, **Cancel order** (asks first; what you chose comes out of the bag). On every page but the wizard, checkout and an order's own, it's a small card at the bottom (`OrderDock`) with **Continue** and an **×** that cancels it, asking first in the same way.
- **Delivery** (glass `Panel`, `CheckoutDelivery`): only when something is sent (a pattern is a PDF). Full name, address, postcode and city side by side, country; the browser's autofill names, and last time's address filled in.
- **Shops take orders through Sigrid one by one** (`connectedShops` in `lib/checkout.ts`; their orders through each shop's own API, their share paid out by Sigrid). Until a shop is connected its things sit in Your order with **Finish at <shop>** and are paid there, and the total is "Paid here". None is connected yet: that backend is its own project.
- Nothing to pay here: the payment panel says so in a `StatusMessage`. An empty bag: an `Empty` with Go to the shop.
- **Payment** (glass `Panel`): "Secured by Stripe" (with Stripe's mark) in the header; Stripe's card fields, whose own card logos are the only ones shown; one checkbox, **I agree to the terms**, centred on its line (the terms say a pattern can't be returned once opened, so with a pattern it's also the waiver); then **Pay €12** with a lock, the one primary. What's missing is said under Pay only once it's pressed.
- **Trust, said once and plainly**: "Encrypted" in the panel's header and one line at the bottom: the card goes straight to Stripe and never reaches Sigrid. No badges, no seals.
- **Cards, Apple Pay and Google Pay only**, through one named Stripe setup ("Sigrid checkout", made by `paymentMethodSetup` in `lib/stripe.ts`). No Link form, no bank redirects. The account's own defaults are left alone.
- **VAT**: every price shown already includes VAT, as the law asks for consumer prices. The order says how much of the total is VAT at the delivery country's rate (`vatRates`, `vatIn` in `lib/checkout.ts`). Fill in the VAT number in `lib/legal.ts` and check the rates with an accountant before charging for real.
- A declined card shows Stripe's reason in a `StatusMessage` above Pay; nothing is charged. After paying you land on the order's own page (`/orders/[id]`, `OrderDetail`), titled **Order summary**, the same later from You, with as few words as possible. On the right (first on phones): **Your new pattern**, the way on: each pattern's photo (80px) and name (`title-sm`) over a full-width **Start sewing →** (`lg`; the first is the page's primary), which opens the guide (Before you start, or the step you're on). Then **Delivery address**, only the address. On the left, **Summary**: a `DetailList` (Sigrid order number, Order date, and Payment date only once it's paid), then the groups **Digital** and **Physical** with no text under them, and **Total paid**. No "All your orders" button: the breadcrumbs (You › Orders › Order #1001) lead there. **Every order sent has Sigrid's own number** (#1001, #1002 …, given when Pay is pressed, paid or not; `orders.number`, `placeOrder`): in the Summary's line, the breadcrumbs, each row of Orders on You ("Order #1001", then the date and what it was) and the order email. Shops' own order numbers are never shown. The order-in-progress card is gone from here. The page asks Stripe itself if the webhook hasn't said yet. Tracking and confirmations are the shops', so the page says nothing about them.
- **Several patterns in one order.** Patterns go in the same bag as the shop's things and are paid together (`garmentIds` on the checkout); each is unlocked by the one payment.

### Button hierarchy

**One primary per view** (the filled black button): the one thing the person most likely came to do. Secondary is `outline`, tertiary `ghost`, destructive a quiet red outline (red-filled only as the final confirm in a delete dialog). A dialog or sheet is its own view. **Buttons always sit on the left, the primary first**, then secondary, then tertiary: in pop-ups, sheets, containers and on pages, never pushed right. Browsing, reading and settings pages have no primary. The full rules, with examples, are in `.claude/skills/button-hierarchy`.

### Search

Both browsing searches are `SearchSuggest`, a combobox like a store's: from the first letter, a container opens under the field with what matches, grouped, each row with a picture and the typed letters in medium weight. Explore suggests patterns and makers (straight from the page's data); the Shop suggests categories (at once) and products (from `/api/shop`, after a 180ms pause, within the category you're in). Clicking a row opens it (products open the shop's page in a new tab, like their cards). Enter, or the pinned **See all results** row, searches everything; arrows move, Escape closes. The container is placed at the end of the page, outside the bar, because glass inside glass can't blur. A failed lookup says so with **Try again**.

### Pop-ups

Dialogs, confirmations, sheets and phone drawers all read the same way: 16px padding, the title and description left-aligned at the top, actions at the bottom, **on the left, the primary first** (stacked on phones, the primary on top). Choices that fit on one row stay on one row (up to five sizes).

**Scrolling in a pop-up fades its edges.** Where there's more above or below, that edge of the scroll area fades out softly, so it's clear there's more; an end with nothing more, or a list that fits, is never faded. It's automatic on every `overflow-y-auto` inside a dialog, sheet or drawer that really scrolls (`ScrollFades` in the root layout marks it `data-scrolls`; "Scrolling in a pop-up" in `globals.css`); without a scroll there's no fade at all; never add a fade of your own. What scrolls runs right down to the line over the foot, with no space above that line, so the fade ends at it (automatic when the foot has `divider-top`).

### Motion in the navigation

The rail's and tab bar's current-page marker is one round white bubble with a 1px ink line, the same shape as the hover under it and the avatar, that glides between destinations (including the avatar for You) on a soft spring with a little give (`bounce: 0.22`, 0.5s). It glides across page frames too, through the app-wide `LayoutGroup` in `MotionProvider`. Links ease their hover in, lift the icon 1px on hover, and give way slightly when pressed. All of it switches off with reduced motion.

### Errors

Every failure says **what happened**, **why** (usually a connection problem) and **what's safe** ("nothing was charged", "your bag is safe"). When something can be done about it, the message carries the button that does it: a `StatusMessage` with an action where content didn't load, or a toast with `action: { label, onClick }` after something you did. "Please try again" without a button is never enough.

| Failure | What people see |
| --- | --- |
| Content didn't load (shop, fabric, your patterns, a guide, more products) | `StatusMessage` or empty state in its place, with **Try again** |
| An action failed (checkout, deleting data, a photo) | Toast saying what didn't change, with **Try again** or **Choose another** |
| Couldn't check which patterns you own | **Check again** instead of Buy, so nobody buys a pattern twice |
| A payment couldn't be confirmed | Toast that stays until dismissed, with **Check again** |
| A link to a pattern, maker or page that doesn't exist | `NotFoundMessage`: what's missing, why, and a way on. Never something else in its place |
| Offline | One toast that stays until you're back online; sewing saves on the device and syncs by itself |
| Nothing can be done (device storage full, browser won't save) | An explanation of what wasn't saved and why, with no button |
| A page crashes | `app/error.tsx`: **Try again** and **Go home** |

## 6. Controls

Every control is a shadcn component in `components/ui`, built the shadcn way: its whole look is its own Tailwind classes and `cva` variants over the tokens in `globals.css` ("The control system"). **Nothing styles a control from outside**: no rule in `globals.css` reaches into a component, no page adds `bg-…`, `h-…`, `rounded-…` or `shadow-…` to one, and no value is hardcoded. To change how a control looks, change its component; to change a colour, change a token. Patterns compose these components and never rebuild them.

| Kind | What it's for | Component | Variants and sizes |
| --- | --- | --- | --- |
| **Button** | Does something | `Button` | `default` (filled ink: the one main action), `outline` (white with a stroke: secondary), `ghost` (no fill: tertiary, toolbars), `destructive` (red words and line), `link` (underlined words inside text). Sizes: `lg` 44 (only the one main action and a button paired with it), `default` 40, `sm` 32 (in rows, cards, filter tags), `icon` 40, `icon-sm` 32 |
| **Field** | You type | `Input`, `Textarea`, `InputGroup` (a field with an icon or a button in it, e.g. search), `SearchSuggest` | One size: 40 (44 on touch). Textarea grows from 80 |
| **Dropdown** | Pick one from more than about six, or options that needn't be seen at once | `Select` (`FilterDropdown`, `PriceDropdown` open a popover with the same trigger, `selectTriggerClass`) | `default` 40, `sm` 32. A dropdown is a field with a chevron, never a button |
| **Menu** | Actions on something (⋯) | `DropdownMenu` | Rows 32 |
| **Choice chip** | Pick one (or a few) of up to about six, shown at once | `Toggle` / `ToggleGroup`: `ChipGroup`, `SizePicker` (`outline`, 40); `CategoryBubble` (`outline`, `tile`: the picture over the name, 72 tall) | `default` 40, `sm` 32, `tile` 72 |
| **Segmented control** | Two or three views of the same thing (Patterns / Makers) | `Tabs` (default variant): `CategoryTabs` | 40 |
| **Page tabs** | Parts of one page (Details, Tools, Patterns) | `Tabs variant="line"`: `PageTabs` | Words over one line |
| **Filter tag** | A chosen filter you can take off | `Button variant="outline" size="sm" aria-pressed` with an × at the end: `FilterTags` | 32 |
| **Tag** | Says something, does nothing | `Badge`: `default` (white, on photos: `PhotoLabel`), `secondary` (grey: `Pill`, levels, things you can't choose), `success`, `warning`, `destructive`, `info` (`StatusBadge`), `solid` (ink, rare) | 24 |
| **Yes / no** | A setting / an agreement / one of a few in a form | `Switch` (28 × 48) / `Checkbox` (20) / `RadioGroup` (20) | One size each |
| **Rating** | How something went, one to five | `Rating`: stars close together, filled up to the one under the pointer, then up to the one you press; pressing it again takes it back. Never a ring or a chip round a star | Stars 32, 40 tall (44 on touch) |
| **Slider** | A range you can also type | `Slider` (name each handle with `thumbLabels`) | 2px track, 20 handles |
| **A row that works like a button** | A row you press in a panel or a list, a search suggestion, a guide step, the rail's links, breadcrumbs, text typed in place | `PanelRow` (`press-row`), `.menu-option`, `.guide-step`, `.inline-field`, or `data-control` on anything new | Takes the same film as a button (below) |

**When to use which.** An action: a `Button`. Up to about six options that all fit: choice chips. More, or options that don't need to be seen at once: a `Select`. Two or three views: the segmented control. A yes/no setting: `Switch`. An agreement: `Checkbox`. A status: a `Badge`. Never a button styled as a choice, a chip used as an action, a tag that can be pressed, or a raw `<button>`/`<input>` in a page.

**Icons in controls.** Any button may have an icon before its words (`data-icon="inline-start"`), `ghost` included; an arrow or chevron after them (`data-icon="inline-end"`) says it goes somewhere or opens something. **`link` never has an icon**: it's words in a sentence. Icon-only buttons are `icon` / `icon-sm` with an `aria-label`. Icons are 16px in every control; don't size them.

**Sizes, the whole scale.** Heights: 44 (the one main action; the least anything is tapped at on a phone), 40 (every other button, field, dropdown, chip and segmented control), 32 (small buttons, small dropdowns, filter tags; 40 on touch), 28 (switches), 24 (tags), 20 (checkboxes, radios, slider handles). Tiles 72. Nothing in between: there is no `xs`, no `icon-lg`, no `secondary` button.

**Sort and filters, quietly.** Beside the shop's products they lie free on the page with nothing written above them: no "Sort by", "Filter by" or result count. Sort comes first, marked by its sort icon; each filter dropdown names itself.

**Containers name themselves with a title, and say what they're for.** Every `Panel`, `ProductGrid`, `SettingsSection` and `FormPanel` has its name in `title-md`; on You (and wherever a container's purpose isn't obvious) a `description` adds one short line under it in `text-sm` muted: what it holds and why it's there. Rows in a panel are not boxes: nothing filled, a hairline between (`.panel-row`), the film when they can be pressed.

**States, the same for every control** (the tokens are `--film-*`, `--control`, `--input`, `--ring`):
- **Rest:** white (`bg-control`) with one 1px stroke (`border-input`). Only the one main action is filled ink. Ghost and rows have no fill. **No shadow behind any control or popup**: they're told apart by their stroke.
- **Hover:** a see-through film over the control's own colour, never a grey fill: **black at 5%** on white and light things, **white at 12%** on the ink button. In dark mode it flips: white 5% on dark things, black 8% on the light main button. `hover:inset-shadow-film` (`-ink` on ink).
- **Pressed:** the same film, twice as strong (10% / 20%; dark 10% / 16%). `active:inset-shadow-film-press`. **Nothing moves or changes size** on hover or press.
- **Chosen** (a pressed toggle, a selected chip, the current page, an active filter, the current tab): **white with ink words and one 1px ink line** (`aria-pressed:border-foreground`). In a list (a dropdown, a menu, a picker) the chosen row keeps an **active background, the pressed film**, with medium words and a check.
- **Focus** (keyboard): a 2px ink outline, 2px outside. **Typing or open** (fields, dropdowns): the 1px ink edge alone, no ring round it, so a field never reaches past its box and nothing is cut at an edge (Stripe's frame included). **Problem:** a red edge and the error under the field (`aria-invalid`). **Disabled:** 50%.
- **Tags** never take these states: no hover, no film, no line.

- Labels: 13px regular (400) in the soft text colour, 8px above the field; the (i) beside them is drawn as thin (1.5 stroke) to match. Every field has a visible label; placeholders are examples.
- **Every field has an (i).** Each field's label carries an `InfoTip` (`LabelWithTip`) saying what goes in it and what it's for.
- **Never text under a field or a setting.** What it means goes in an `InfoTip` after the label. Only an error sits under a field.
- A dropdown is full width unless a row of controls needs a set size (`w-40`). Its open list is exactly as wide as the field and scrolls after about 8 rows.
- Touch targets are at least 44×44px on phones.

**Motion, matched to the control** (all on `--ease-out-soft`, off with reduced motion): films fade in 200ms. A button's end arrow nudges 2px on hover; + and × turn a quarter, a bin wiggles, a loader spins. A dropdown's chevron turns over when it opens; lists and popovers fade and grow in from 95%. Chosen rows' check pops in. A toggle's icon lifts 1px on hover; a heart fills when chosen. The tabs' marker glides to the chosen tab (500ms). A switch's thumb slides (300ms). A checkbox's tick draws itself in; a radio's dot grows from nothing. A slider's handle gets a halo under the pointer.

## 7. Layout

- **Mobile first** (375px). Screens use `PageContainer` and `PageHeader` inside `AppShell`.
- **Vary the treatment.** Siblings don't all share one shape: a product grid leads with a `GarmentCard lead` (twice as wide and tall, with its description), and adjacent sections use different patterns.
- **Navigation**: from `md`, an icon rail (`AppSidebar`) with no container: the logo (the S cut from the logo, `Logomark`) and each destination are white bubbles of their own with the blue lift, and the current one is a white bubble with a 1px ink line that glides between them. Nothing that scrolls is ever cut at a line beside it. The browsing bar starts 24px from the top (`--rail-inset`), level with the logo bubble, with 24px (`--bar-gap`) under it; on phones, a floating glass tab bar (`AppTabBar`). Pages leave room with `pb-tabbar`. The phone's main action goes in an `ActionBar` above the tab bar.
- **12 columns, always.** Every screen sits on one 12-column grid with one 16px gutter (`--grid-gutter`), and everything that sits side by side takes a whole number of columns that divides 12: halves (6), thirds (4), quarters (3), sixths (2), or a side and a main (4 + 8, 3 + 9). Never 5 across, never a fixed width or `max-w-*` to lay out a page, never one-off `grid-cols-[…]`. Columns sit one gutter (12px) apart, nothing more. (A row of choices inside one control, like the seven sizes, is a control, not layout.)
  - `grid-12` is the page grid; its children span all 12 unless told otherwise (`md:col-span-…` works inside it).
  - `col-side` (4 columns on `lg`, 3 from `xl`, sticky 8px from the top like the rail) and `col-main` (8 / 9) make the two-column workspace: You, a maker, Home, the shop inside a category.
  - `col-wide`: one column of forms or settings, 12 on phones, 8 from `lg` (Settings).
  - `col-center`: a single message or step, 12 on phones, 8 centred from `md`, 6 centred from `lg` (errors, not found, onboarding).
  - Product pages: photo 6 + details 6 from `md`, photo 7 + details 5 from `xl`, one gutter between. Checkout: payment 6, summary 4 from `lg`. The guide: step card 6 + film 6 from `md`, 5 + 7 from `lg`, 4 + 8 from `xl`; without a film the card alone, 8 centred from md, 6 from lg.
  - `tiles` is every grid of cards with images, and there is one rule for how many fit a row. The count follows the width of the container, never the screen or the page: **under 600px 2, 600–879px 3, 880–1119px 4, 1120–1599px 5 (a laptop), 1600px and up 6**. Cards are the one exception to the 12 columns: five fit a laptop best. Pages never set their own count. The space between cards is the same across and down (`--grid-gutter`, 16px). Cards that don't fit go to the next row, every row is the same height, and a short last row leaves its spots empty.
  - `tiles-wide` is for bigger cards without images, such as plans: 1, then 2, then 3 per row. Makers (`maker-rows`) likewise: 1, 2, 3.
- **Top line**: `PageHeader` (or `TopBar`) shows back, breadcrumbs and quick actions as plain text on the page, no container.
- **The wizard fits the screen** from `md`: its panel stands still on every step, and only the products beside it scroll.
- **Going on from a dialog or sheet**: it stays open until the next page is there (that page is prefetched), so the page under it never shows in between.
- **Side sheets**: `PanelSheet` (full width on phones, 448px from `sm`).
- **Show only what's needed.** Fewer panels, fewer words, one main action.

## 8. Which component to use

| Need | Use |
| --- | --- |
| A page title | `PageHeader` (optional `kicker`) |
| The pattern studio's list | Your patterns as `GarmentCard`s in a `ProductGrid`, tagged Draft or Published; delete is on the pattern's own page |
| Main / secondary / quiet action | `Button` (filled ink) / `variant="outline"` (white with a stroke) / `variant="ghost"` (no fill) |
| Delete or reset | `Button variant="destructive"` (outlined text) + `AlertDialog` that says what will be lost |
| Icon-only action | `Button size="icon"` (40; `icon-sm` 32 in rows and cards) + `aria-label` |
| Text input | `Field` > `FieldLabel` + `Input` |
| Choose one of 6+ | `Select` |
| A setting / an agreement | `Switch` / `Checkbox` |
| Filter by category | `CategoryTabs` |
| Parts of one page | `PageTabs`: words over one 1px stroke; the chosen one ink and medium, with a 1px ink line under it that glides to the next on the navigation's spring. You uses it (Details, Tools, Patterns). Never for filtering |
| The way into Explore | Like the store's: on the way in (no kind chosen, nothing searched) a `ProductRow` per kind of garment (Tops, Blouses, Skirts…): its name, **Show all** with the count, and up to 12 patterns in a row that scrolls sideways. Show all opens the kind (`/explore?type=tops`), with every pattern in a grid and its own kinds as bubbles |
| One row of a browsing front | `ProductRow` inside `ProductRows`, the same in the Shop and Explore |
| The way into the store | `ShopHome`: **never filters on the way in.** Under the bar and the category bubbles, each category is its own row: its name, a "Show all" button with the count, and up to 12 products in a `ProductGrid` that scrolls sideways (`.tiles-row`, the same cards per row as `tiles`), ending in another "Show all". You reach the filter panel by going into a category or searching. |
| Chosen filters | `FilterTags`, above the products on the right: a removable tag per chosen filter (colours with their dot), plus "Clear all" when there are two or more. Colour dots have no stroke; white and cream get a soft shadow so they still show on white. |
| The store, inside a category or a search | `ShopBrowse` in a `ShopLayout`: the page fits the screen and the products scroll inside their container, never the page. No "Shop" title. A bar at the top holds search and the bag, and is the only thing that always stays, with the filter panel staying in view beside the products. Under the bar, category bubbles with icons (`category-icons.ts`) that drill down (the one you're in is chosen: ink with white text, like every chosen chip), with breadcrumbs above them as the way back up, and scroll away with the products. They stay on one line in `CategoryRow`, fading out softly at an edge where there's more: swipe, or use the arrows floating over the ends. The bar is fully rounded and floats over the products with nothing filled behind it (`lib/shop/taxonomy.ts`), and a side panel on the page grid (`col-side`: 4 of 12 columns, 3 from `xl`) where every filter is a dropdown (`FilterDropdown`, `PriceDropdown`), which come from the head category. Categories are never in a dropdown. |
| What a pattern needs | On its page, `PatternNeeds`: a `Panel` with `PageTabs` (Materials, Tools) of `NeedRow`s. In the guide, the top bar's What you need opens `WhatYouNeedDialog`, every thing with its picture from `supplyIcon()` |
| Before buying a pattern | The main button is **Get the pattern** until it's yours. It opens `BuyNeedsDialog`, baby simple: **one question first**, "Buy fabric and supplies too?", as two `PanelRow`s that act at once, written as your own answer: **Yes, choose what I need** (under it the pattern's own first things, "Fabric, lining fabric, zip and more.") and **No, just the pattern** ("I have it, or I'll buy it elsewhere.") (the pattern goes in the bag and you go straight to checkout). Once the pattern is yours the main button never opens this: it goes to the guide. What it needs is already listed on the page, so the dialog doesn't repeat it before you answer. Only Yes shows **Choose what you need**: `ItemTiles` of what the Sigrid shop sells (picture, name, amount; tools in Your tools last, "You have it"), none chosen, then one quiet line "Our shop doesn’t have: …". **Back** (ghost) and **Continue with N things** (disabled until something is chosen) go on to the wizard, then checkout. Never a table here. No pre-ticked purchases anywhere in the app |
| Getting what you ticked | The wizard (`/garment/[id]/get?step=…`, `components/shop/get-wizard.tsx`): one step per thing ticked, in the dialog's order; past the last one is the checkout, its own page. It looks like the shop but holds only that one thing. Laid out as the guide: from `md` **`GetWizardPanel`** is the narrow column (5 / 4 / 3 of 12), built exactly as the guide's `StepCard`: one glass container as tall as the screen; the pattern (photo, "Getting what you need for", its name) and every thing as the guide lists its steps (`guide-step` rows with a `StepDot`: its picture, once a product is chosen its photo instead (a small rounded square), its name and how much or what you chose; the one on screen has the chosen line). Only the list scrolls. The foot, always in view under a line: the thing's name and "1 of 3 chosen", the progress line (a piece filled per thing chosen), then **‹**, **Skip** (outline) and **Next** (primary, disabled until something is chosen). Any row opens its thing, in any order; choosing a product sends you to the first thing still without one; with everything chosen you stay, and Next reads **Go to checkout**. A product's page inside the wizard keeps the same panel beside it (`GetWizardLayout`), with breadcrumbs back to the pattern and to all of that kind; its **‹** goes back to all of that kind. On a phone the panel sits above the products. There is no bar on top. **Every move shows where you're taken**: the chosen line glides from the row you left to the row you're on (`layoutId`, the navigation's spring), the list scrolls that row into view inside the panel, pressing **+** flies the product's photo into the thing's row, where it takes the icon's place as a small square with rounded corners (`--thumb-radius`; `WizardFly`: a hop, as into a cart. The photo lifts and tilts as you press, arcs up (slowing at the top, never off screen) and drops faster into the icon's place, shrinking on the way (0.75 s); the icon stays until it lands, then the photo takes its place with a small bounce as the next thing comes in. Also from a product's own page), so you see what you chose for each thing, each piece of the line fills from where it was, and the wizard is **one page the whole way through** (`GetFlow`): moving between things only changes the address (`history.pushState`), so the panel never rebuilds, and the products of every thing still to come are fetched ahead with their first photos (`wizard-data.ts`), so the next thing's cards are there at once. Moving between things is **one movement, like pages side by side** (`StepTrack`): as the photo lands, the whole products area is pushed along, the old thing out to one side while the next comes in from the other (from the right going on, the left going back), both seen on the way, never cut. Within one thing the cards settle from just below once loaded (`wizard-wave.ts`). Transform only, never opacity; the track clips just past its edge so nothing slides over the panel. Text that changes in the panel (what a row says, the count, Next becoming **Go to checkout**) rolls over: the old up and away, the new up from below. All off with reduced motion. Under it the products that suit it (the fabric with chips for the kinds of fabric); **+** chooses one, puts it in the bag in place of anything chosen before, and goes on. A product's photo opens its page with the same bar and one button, **Choose this and go on**; nothing else to wander off to. The checkout lists the same things again |
| Your tools | `YourTools` on You: empty until you add something, then one tool per row with its picture and an × to take it off, under a search that spans the rows. **Add** opens a search over the tools Sigrid knows (`kitCatalog()`), each with +, and anything it doesn't know is added by its name. No pattern asks you to buy a tool in it |
| Sizes | Always the letter (S, M, L), everywhere, through `sizeLabel(size, garment)`: clothes add the EU size ("M / 38"), accessories don't. Accessories (`isWorn()` false, a bag) show their finished size from `sizeDetails` under the letter, and your profile's size never applies to them: nothing starts chosen. The size is chosen in the guide's **Before you start**; `SizeSheet` only changes it later, saying what will be lost |
| Numbers that change with the size in a guide | `{name}` in a step's text and `values` per size on the guide, filled in by `fillSteps()` |
| What the store carries | `curate()` in `lib/shop/curate.ts`: a quota per subcategory, one of each kind of thing, about 150 in all |
| Buying for a garment | Always the same dialog, `BuyNeedsDialog`: its choosing step is `NeedsPicker` (what the shop sells as chips to tap, then "Our shop doesn't have: …"), then the wizard (`useGetNeeds`) and checkout. Buying a pattern asks first; with the pattern yours (`owned`, from Before you start and Details) it opens at choosing and only things are bought. There is no page of a pattern's fabric in the shop |
| Things you fill in and save together | `FormPanel`: a real title (`title-md`), the fields with 24px between them, then **Save** at the bottom left. Save is disabled until something changes, with "Unsaved changes" beside it; nothing saves on its own. Your details and Sewing in Settings |
| Group things | `Panel` (solid; `glass` when it holds controls), rows in `PanelRow`, plain white blocks in `Inset` |
| Label–value details | `DetailList`: the label on the left, the answer right-aligned on the right, on every screen |
| Any products, on a page or in a section | One `ProductGrid` around a `tiles` grid (or a `tiles-row`). Every product tile, in Explore (patterns and makers), Home, You, the studio and the shop alike, is the same: **one white container** (a large surface: 20px corners, the lift) with the square photo inside it, 8px in from the top and sides (its corners 12px, parallel: 20 − 8), and under it the name, one quiet detail line (one line, cut short) and the price or progress, with **+** at the far right. Products sit apart with the gutter between them, nothing shared round them. `separate={false}` keeps one shared container for what isn't a grid of tiles (an empty state, the one project on Home, the makers) |
| A product's own page (a pattern, a shop product, the studio's pattern page) | `ProductDetail`, the same on all three. Breadcrumbs above everything, with the bag at their end; the photo on the left, sticky. On the right: the buy box (`header` kicker, name and price, `summary` as `ProductFacts`, `buy` for a choice, `action` for the one button and its line; `barAction` for the phone's bar), then `status`, then About (`about` + `details`, titled by `aboutTitle`), then children. Related products under everything |
| A garment in a grid | `GarmentCard` in a `ProductGrid` (pass `photos`: several can be swiped through on the tile) |
| A pattern's photos | `GarmentGallery`: one photo at a time, swipe or arrows on hover, dots for how many. One photo is just `GarmentImage`. Studio patterns keep up to 6 (`setPhotos()`), the first is the cover |
| The picture for a supply or tool | `supplyIcon()`: from the shop's own icons (`components/shop/category-icons.ts`), the thing itself. Anything without a picture of its own gets `ItemIcon`, a box, never a shopping bag |
| An icon in a round bubble | `.icon-bubble` (`size-7` to `size-10`): a soft fill, no outline. `StepDot` "upcoming" is the same |
| A row you press in a panel or dialog | `PanelRow` with `href` or `onClick` (or `data-control` on anything new): nothing filled at rest, the control film on hover and press, the pressed film when chosen. Never `hover:bg-…` |
| Text typed in place (studio) | `InlineText`, `InlineTextarea`, `InlinePick` (`.inline-field`): reads like the page, the field's hover and typing states |
| A product in the store | `ShopCard` (`FabricCard` plus its choice of size or colour) in a `ProductGrid separate`. One white container holds the square photo (`aspect-square`, 8px in from the top and sides), then the name, one line with only what matters for that kind of thing (`shopDetails()`: fibre and width for fabric, brand and fibre for thread, what needles are for; at most two facts, never what the name already says), and the price with a round **+** to its right (a check once it's in the bag). Products sit apart with the gutter between them. A row that scrolls sideways fades out at an end where there's more (the products themselves turn see-through over a short eased 2.5rem from the row's edge, no overlay, and no fade at an end with nothing more), and has no Show all at its end: "Show all" is a ghost text button with an arrow beside the row's title |
| A fabric for a pattern | `FabricCard` in a `ProductGrid` |
| Featured product at the start of a grid | `GarmentCard lead description={…}` |
| Light / dark / system | `useTheme()` from `next-themes`; the switch lives in Settings (from You) |
| Home | The same sections for everyone, never hidden when empty: In progress (`HomeDashboard`, or an `Empty` that says how to fill it), Finished (tiles, or an `Empty`), This week and totals (`SewingDashboard`, at 0 before the first step) in the side column (the bag is top right, never on Home), then patterns to start next. A new sewer also gets `HomeHero` on top: a title, one short line and one primary, **Explore all patterns**, in a white container, beside three patterns shown as separate photos with the product cards' corners and lift (from `lg`). Empty containers keep only their title and a few words; no second way to the same place |
| The user's picture and setting it | `UserAvatar`, `ProfilePhoto` (drop, paste or choose, then frame) |
| Started projects | `ProjectGrid` (cards: `ProjectCard`, data: `projectCardData()`): `tiles` decides how many fit a row. Only the photo, name, next step, progress and one button |
| A pattern maker | `MakerCard`, the same tile as a product: up to three of their patterns as one picture, then a white container with avatar, name, bio and count; their page is built like You: the same `ProfileHeader` in the side column, their patterns beside it |
| A person's card | `ProfileHeader`, on You and on a maker's page alike: a big round photo, the name, a line under it, a label pill, bio, facts, one action |
| How a finished project went | `MakeRecord`, all under **Review the pattern**: one to five stars (`Rating`, needed), **Your review** (optional; its (i) says it's public) and **Your photos, only you see them**: one dashed place as wide as the field, **Add photos** with its icon and "Up to 3", to press or drop photos on; once there are some they stand as 80px pictures with a small dashed **Add** after them until there are three (pressing a photo, marked with ⋯, offers Show first, Choose another and Remove). Never a row of empty squares. Saved as you go (`lib/makes.ts`). Always one under the other, on every screen. Then **Post review** (`PostReviewButton`: in the dialog's foot as its primary, `outline` on the pattern's page). The same in the celebration and on the pattern's page once it's sewn. Your first photo stands for the project under Finished on Home; everywhere the pattern is for sale it keeps its own |
| What others say about a pattern | `Reviews` and `RatingLink`; stars to read are `Stars` (16px), never `Rating` |
| A film of a sewing technique | `FilmTile`; all of them in their groups, `FilmLibrary`. The films are data in `lib/films.ts` (`getFilm(id)`), see Guide films |
| A guide step's films | `GuideBench` beside the step card: the shelf of parts (`PartsShelf`) over the film with its player (`GuideFilm`), from the ids on the step |
| A label on a photo | `PhotoLabel` |
| A small white label | `Pill` |
| Pick a size | `SizePicker`; in a guide, Before you start (`GuideSetup`), then `SizeSheet` to change it |
| This week and totals on Home | `SewingDashboard`: kept plain and always shown. The day's letter is ringed when you sewed that day; Finished, Stages done, Steps done and Time sewn each in a small container, at 0 to start |
| A settings page | One container per kind, **one under the other** in `settings-stack` (never two side by side): `FormPanel`s for what's saved with Save, `SettingsSection`s (same white container and title) for the rest, each `SettingsRow` one setting: its name with a `tip`, its control at the end, every button and dropdown one width. Settings (`/profile/settings`): App and account, Privacy, Your data, About Sigrid. Only how the app works: who you are (details, size, experience) is on You and never repeated here |
| You (`/profile`) | Your card in the side column (`ProfileHeader`: photo, name, email, Settings, Pattern studio), always in view. Beside it, `PageTabs` split the rest into **Details** (Your details and Sewing, each a `FormPanel` with its own Save), **Tools** (`YourTools`) and **Patterns** (Your patterns, then Made by you once you've made a pattern). The tab is in the address (`?tab=tools`). Who you are lives here, never in Settings |
| What kind of user someone is | There is no account type: anyone can sew and make patterns. Someone who has made a pattern sees Made by you on You |
| Side panel | `PanelSheet` |
| The bag | `FabricBagSheet`, opened from the bag in the corner: "Your bag" and how many things, then patterns, then each shop's things under "From <shop>" (no boxes, no counts or subtotals per shop). Each line: photo, name and price on one row, one quiet detail line, then `QuantityStepper` (− 1.5 m +) and **Remove** (with Undo). At the bottom only Total and **Go to checkout**; while an order is open it is disabled with the reason under it |
| Your orders | You › **Orders** (`OrdersPanel`): every paid order, newest first, as rows with the date, what it was, where it went and the total; each opens the order's page (`OrderDetail`). Nothing about tracking |
| A saved delivery address | You › Details › **Delivery address** (`DeliveryAddressForm`, a `FormPanel`): optional, saved on the account; checkout starts with it filled in. Emptied and saved, it's removed |
| State (saved, failed, needs a look, info) | `StatusMessage`; `StatusBadge` for short labels |
| Quick confirmation | `toast()` from `sonner` |
| Nothing here yet | `Empty` with one next action |
| Loading | `Skeleton`, or `Spinner` in the button |
| Any progress line | `ProgressSegments`, the sewing guide's: 4px, rounded ends, ink on the faint track, cut into pieces; the piece you're on is a touch bolder and light ink, so it reads before any of it is done (things in the wizard; one piece for a plain line, as in the guide). The only progress UI; never `Progress` from `components/ui` or a hand-drawn bar |
| A table | `Table` inside an `Inset` |
| Login and sign-up | `AuthShell` around Clerk's form; its styling is in the global CSS |
| A legal page | `LegalPage` + `LegalSection`, with `LegalFooter` under it. Always a page, never a modal: long reading that has to be linkable, printable and open to anyone |
| Reaching the legal pages | `SettingsLinks` in Settings, plus a link where it matters: sign-up, the welcome's agreement, before paying. Those open in a new tab so nothing being filled in is lost. Not in a footer on every screen |
| Keep the page from jumping when a list shrinks | `KeepHeight` |

## 9. Product rules (sewing)

- **Viewing a step ≠ completing a step.** Progress changes only when the user presses "Mark done". Opening, scrolling to or moving past a step never changes it. The step on screen has `aria-current="step"`.
- Anything that resets progress (like changing size) needs a confirmation that says what will be lost.
- The recommended size is labelled, never chosen silently.
- Measurements show their unit in the field and use `inputMode="decimal"`.
- No fake social proof: example profiles are labelled "Example profile", no invented reviews or counts.

## 10. Icons

- Tabler for the interface, stroke style. Colour inherits.
- Garments, fabrics and supplies use `components/icons/sewing-icons`: Hugeicons (stroke rounded, the closest set to Tabler) and a few drawn in its style where it has none (skirt, jeans, coat, shirt, zip, needle, sewing button). Always a picture of the thing itself, never an abstract shape (no triangle for a skirt).
- In buttons, menus and inputs, don't set a size. Inline `size-4`, rows `size-5`, empty states `size-8`.
- Decorative icons get `aria-hidden`. Same meaning, same icon everywhere. No emoji.

## 11. Motion

One easing everywhere: `[0.22, 1, 0.36, 1]` (`ease` in `patterns/reveal.tsx`, `--ease-out-soft` in CSS).

| What | How |
| --- | --- |
| Atmosphere | `Atmosphere`: a cutting mat and tiny dots behind every screen. Nothing moves |
| Adding something | `launchFly` / `flyToBag` with `WizardFly` (`components/shop/wizard-fly.tsx`), the same everywhere: the photo flies on a hop, stays a photo with rounded corners and closes in to a square, then lands in a `FlyTarget` (28px, the thumbnail radius): the wizard's row, or over the bag's icon, which bounces (`fly-pop`). Never round, never a dot |
| A part in the guide, to and from its square | `GuideBench`: into its square with `hop()` (`components/patterns/hop.ts`), the one hop the bag, the wizard and the guide share, landing with `fly-pop`, the square fading from dashed to white over the same 0.75 s; out again its square gets an ink line (0.5 s before), then the same hop backwards (`hopOut()`, 0.75 s), its name coming as it lands, and rests 0.6 s; first all that's put aside, then all that's taken out; the film waits until it has landed, then takes over with a short cross-fade |
| Sliding marker (tabs, navigation) | Built into `CategoryTabs`, `AppSidebar`, `AppTabBar` |
| Hover | Controls take the see-through film (§6), never move or swap colour; `hover-zoom` on photos |

No bounce. Reduced motion is respected everywhere (`MotionConfig reducedMotion="user"` plus the global CSS rule).

## 12. Imagery

`GarmentImage` shows the garment photo from `lib/garment-photos.ts` (files in `public/garments`). The garment is the subject of the picture. A photo attached to a garment shows everywhere that garment appears, so always pass `garment.photo`. With no photo, or one that won't load, it shows a plain no-photo icon, never a drawn stand-in. Fabric photos belong to the shops.

## 13. Accessibility (WCAG 2.2 AA)

- Text ≥ 4.5:1, UI parts ≥ 3:1. The tokens pass; raw colours might not.
- Everything works by keyboard. Focus is a 2px ink outline, always visible (built in).
- Every input has a visible label. Errors are text under the field plus `aria-invalid`.
- Icon-only buttons have `aria-label`. Photos have `alt`; decorative images `alt=""`.
- Charts have the same data as text for screen readers.
- One `h1` per screen; headings in order.

## 14. Voice

Sigrid sounds like a calm, experienced friend at the sewing table. Every sentence should leave a nervous first-time sewer calmer and clearer.

- Calm, not cheerful: no exclamation marks, no hype, no emoji.
- One thing at a time: short sentences, one action each, numbers with units ("Sew 1.5 cm from the edge").
- Honest about progress, data and money ("Nothing changes without telling you first").
- Body-neutral: sizes and measurements, never "flattering".
- Buttons: a verb first, 1–3 words, saying the result ("Start sewing", "Agree and continue").
- No step numbers like "01" or percentages where a plain "6/25" or words will do. (Product rule wins over the skill's numbered-index suggestion.)

### Words, the same everywhere

The same thing is always called the same, said the same way.

- **Your, never my.** Sigrid speaks to the person: Your details, Your size, Your tools, Your bag, Your photo, Delete your account, Download your data, Save your size. Never "My …" or a bare "Delete account".
- **Sigrid is "we"** in errors about itself ("We couldn’t save that, so nothing changed."). A container that didn't load names the thing: "Your patterns didn’t load", "The shop didn’t open", "The shops didn’t answer".
- **One word per thing:**

| Say | Never |
| --- | --- |
| Level (Beginner, Intermediate, Advanced); on You, Your level | Difficulty, Experience |
| What you need | What you’ll need, You’ll need, Supplies list |
| Your bag; View your bag | Fabric bag, basket, cart, View bag |
| Your photo | Profile picture, avatar |
| Your tools | Sewing kit, kit |
| Your size | My size, Your usual size |
| Pattern (what you buy), project (what you sew) | Product for a pattern |
| Maker | Designer, creator |
| Zip, zip foot, hand needle | Zipper, zipper foot, hand sewing needle |
| Log in, Log out | Sign in, Sign out |
| Print the pattern | Print pattern |
| Sort | Sort by |

- **Titles and labels** are sentence case, no full stop: "Your details", "Fabric and supplies".
- **Toasts and descriptions** are whole sentences with a full stop: "Added to your bag.", "Step deleted.", "Your photo is saved."
- **Where things live:** who you are (details, size, level, photo, tools, patterns) is on You; how the app works is in Settings. Copy points to the right one.

## 15. Before you call UI work done

- [ ] Built only from components and patterns shown in Storybook (or new ones were added with stories)
- [ ] No raw colours, arbitrary values, emoji icons or extra fonts
- [ ] Glass is real frost over the atmosphere; nothing nested blurs inside glass; nothing blended sits above the page
- [ ] At most one primary button per view
- [ ] Right at 375px and on a laptop, **in light and dark**; keyboard works; Accessibility panel clean
- [ ] Progress only changes on an explicit action
- [ ] Copy is calm, specific and plain
- [ ] The honesty check: does it have a signature moment and varied composition, or does it look like a template?

## Site structure

Each main page answers one question. **Home:** what am I sewing and how is it going (no browsing). **My patterns:** every pattern I've bought, kept for good, whether I've started it or finished it. **Patterns** (`/explore`, the hanger icon): what could I sew next, the patterns you buy (every pattern and maker). **Supplies** (`/fabric`, needle and thread): what do I sew it with: fabric and every other supply for a pattern. The shopping bag icon means only the bag. Older text here may still call them Explore and the Shop. Each pattern page has a "What you'll need" list (`lib/fabric/supplies.ts`, only what its guide or description says), and each row opens that supply in the shop for that pattern. **Profile:** my account and settings. **Everything needs an account:** `proxy.ts` sends anyone logged out to the login screen, and only login and the legal pages are open. A *pattern* is what you find and buy, a *project* is what you're sewing. Main pages have no breadcrumbs, because the menu shows where you are; deeper pages do.

**No entrance animations.** Pages and their content are simply there when you arrive: no rising, fading, wiping or staggering. Motion only answers something you do, like a hover, a press or opening a panel.
The one exception is the login, the first thing anyone sees: first the mat fades in from the bottom left to the top right, then the form rises from the bottom edge, and only then do the pieces start coming onto the mat: a piece of cloth with a garment drawn on it, then a photo of a garment filling its square, in turn. Once, and not at all with reduced motion.

## Guide films

**The film library** (`lib/films.ts`, in the Storybook under Film library) is the textbook: 163 techniques in 16 groups, in the order you sew, each on a plain piece of cloth. It shows how everything works, moves and looks. **A guide's own films are never clips from the library**: each step gets a film made for that pattern, in the library's style and with its building blocks, showing the pattern's real pieces, shapes and measurements. Every film starts exactly where the step before ended, so the thing grows from cut pieces to finished, **and ends with everything the step made in the picture**, laid out neatly in true size: a step that cuts two things ends with both (`blocks/finished.js`). The pattern's own instructions (its PDF, text and figures) decide what each film shows; the walk-through is written first, as in `design/objects/TOILETRY-BAG.md`.

- **One source.** Names, texts, groups and order are written only in `lib/films/catalogue.json`; the film is `public/films/<id>.mp4`, its still `<id>.webp`. How to make one: `design/objects/FILMS.md`.
- **Names** start with the verb and use the app's words: Sew a dart, Press a seam open. The id is the name in lower case with hyphens.
- **Playing** (`FilmTile`): a still at rest and nothing loaded. The film plays while the pointer is on it, or from its round button or a tap; only one on the page at a time, and it stops out of sight. With reduced motion only the button starts it.
- **Dark mode has its own film** (`<id>-dark.mp4`, `<id>-dark.webp`), never the white one dimmed: the ground is the panel's own colour, so there is no box; cloth and tools stay white, eased down a little; ink with only the ground beside it (a thread in the air, an arrow) turns light; a tool's outline gets a fine pale line. If dark `--app-panel` changes, the dark films are rendered again.
- **A guide's films** are listed in `guideFilms` in `lib/films.ts`, with files in `public/films/<pattern>/`, and each step names its own (`films` in `lib/guides.ts`). A step never points at a library film.
- **Straight on the page** a film gets `.film-on-page`, which shifts the ground it's drawn on to the page's own colour, so no edge shows. If `--app-grey` changes, so do its two numbers. The film files say that their colours are sRGB (`design/objects/films/srgb.sh`, run by `make.sh`); without it the browser shows a film lighter than a picture of the same colour.

### How a film looks

- **Layout:** the step card takes 6 of 12 columns on md, 5 on lg, 4 from xl; the film the rest, straight on the page with no container, grid or background. The guide hides the atmosphere (mat and dots). On phones the film lies over the card, the whole width, the app's tab bar is hidden while you sew, and the card runs to the screen's edges with its buttons at the bottom. All of a step's rows must fit without scrolling at 375 × 812 (the tip may be under the fold); if they don't, the text is too long.
- **A little more perfect than life.** The films should feel calm and satisfying to watch: cloth moves in one even, soft curve, with clean edges, no creases, no fraying and no tool shadows staining it. What the hands do stays true to reality.
- **The cloth** is white, and looks like what it's made of: cotton a soft matt mottle of yarn with the threads' faint grain, never a grid or check; soft light from the top left, a shadow where it lifts. It lives: loose cloth breathes slowly, and a fold is one even movement with a little air under it that settles flat. Lining is smoother with a soft sheen in long bands, wadding thick, felted and matt with tufts of fibre, the pattern is smooth white paper with its lines printed on, the zip is dark tape with its teeth.
- **Cutting** (one kind of piece per film when there's no paper pattern): two alike are cut through a fold, all at once: the fabric folds in half, the rectangle is marked once (ruler and chalk), the scissors cut through both layers, the rest lifts away and the two pieces lie apart. A single piece is cut from one layer. **Every piece lies against the fabric's own edges**, in a corner, so only the sides inside the fabric are marked and cut, to save time: an edge already there is never cut again (`againstEdges` in the scene). The steps' text doesn't say so; the films just always do it. A hole always lies seamlessly round its piece until the piece is lifted out.
- **Tools** are drawn like the interface (white with a 1.5px ink line, from above), always the same size on screen, at their working point and heading the way they go: scissors that snip, the machine's foot with its needle going up and down (the zip foot for zips), the iron, the hand needle with its thread, chalk and ruler. Pins go in one after another and come out as the machine reaches them. The same tool used again soon glides to its next line; it never vanishes and comes back.
- **What the step is about is always in sight.** If a fold hides it (the zip's second side), the whole work is turned over in the picture, as you would on the table, so the thing you pin and sew lies on top. Two steps that do the same thing are seen from the same side.
- **Every tool moves along the whole line** it works on, and the camera follows the work, pulling back for the result.
- **A close-up is the work itself, nearer.** The bubble shows the very same model at the same moment, from the same side: the same cloth, seams, pins and direction, never a drawing of its own. What happens in it happens at the same time in the big picture, stitch by stitch, and when it closes the work goes on the same way. If the place is hard to see, the whole work is turned or laid flat in the big picture, as you would at the machine; the bubble never shows it from another side.
- **What has been done stays done.** Once the wadding is in, everything it's in is puffy, on both sides and in every film after; seams, stitches and colours stay as they were made.
- **Seams that hold are locked**: the machine goes three stitches forward, back, and on, at both ends.
- **In the order you'd do it yourself:** everything alike is pinned first, then sewn, with as few turns as possible, and the work is left the way the next step needs it: never turned back only to look right. Parts are whole in the picture from the start, and move to their place in a soft arc.
- **Labels** name the pieces the way the step does ("Outer 1", "Lining"), as small white pills.
- Reduced motion shows the result, still.
