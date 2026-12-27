import catalogue from './films/catalogue.json'

/**
 * The film library: every sewing technique Sigrid can show, one short film each. A film shows a technique on a
 * plain piece of cloth, never a certain garment, so any pattern's step can use it by its id.
 *
 * `films/catalogue.json` is the only place a film's name, text, group and order are written, in the order you sew. The
 * film is `public/films/<id>.mp4` and its still `<id>.webp`,
 * with `<id>-dark` for dark mode. How the films are made: `design/objects/FILMS.md`.
 */
export interface Film {
  /** The name in lower case with hyphens, e.g. "sew-a-dart" */
  id: string
  /** What you do, verb first: "Sew a dart" */
  name: string
  /** What to look at in the film */
  text: string
  group: string
}

export const films: Film[] = catalogue.map(({ id, name, text, group }) => ({ id, name, text, group }))

const byId = new Map(films.map((film) => [film.id, film]))

export function getFilm(id: string): Film | undefined {
  return byId.get(id)
}

/** The films of a step, in its order. An id the library doesn't know is left out */
export function getFilms(ids: string[] = []): Film[] {
  return ids.flatMap((id) => byId.get(id) ?? [])
}

/** The films in their groups, both in the order you sew */
export const filmGroups: { name: string; films: Film[] }[] = [...new Set(films.map((film) => film.group))].map((name) => ({
  name,
  films: films.filter((film) => film.group === name),
}))

/** Each film is drawn twice: on white, and on dark mode's panel colour with its thin ink turned light */
const file = (id: string, dark?: boolean) => `/films/${id}${dark ? '-dark' : ''}`

export const filmSrc = (id: string, dark?: boolean) => `${file(id, dark)}.mp4`
export const filmStill = (id: string, dark?: boolean) => `${file(id, dark)}.webp`
