/** Short lists read faster with an ampersand: "Fabric for the tabs & binding". Only for names in lists, never sentences. */
export const amp = (text: string) => text.replace(/\s+and\s+/g, ' & ')
