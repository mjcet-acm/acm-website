// "Syeda Afifah Altaf" -> "SA": first letters of the first and last words, ignoring punctuation.
export const initials = (name: string): string => {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter((letter): letter is string => Boolean(letter))
  if (!letters.length) return ''
  return (letters[0] + (letters.length > 1 ? letters[letters.length - 1] : '')).toUpperCase()
}
