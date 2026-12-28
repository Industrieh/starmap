import { generate, parse, type ParseOptions, type TokenType } from 'sugar-high/core'
import * as html from 'sugar-high/lang/html'
import * as typescript from 'sugar-high/lang/typescript'

/**
 * The colors of a block of code, from the design guidelines: a keyword, a
 * string, a name and a property each have one, comments and signs are gray, the
 * rest is plain. Same highlighter and same colors as the site of Industrieh UI.
 */

export type Language = 'ts' | 'tsx' | 'bash' | 'json' | 'xml' | 'md' | 'text'

export interface Word {
  text: string
  /** Its color, as a Tailwind class. Without one, it takes the color of the text. */
  color?: string | undefined
}

const COLORS: Partial<Record<TokenType, string>> = {
  keyword: 'text-code-keyword',
  string: 'text-code-string',
  class: 'text-code-name',
  entity: 'text-code-name',
  property: 'text-code-property',
  comment: 'text-muted',
  sign: 'text-muted',
}

/** A command reads as one sentence: only the program, its first word, stands out. */
function command(line: string): Word[] {
  if (line.trimStart().startsWith('#')) return [{ text: line, color: COLORS.comment }]
  const [, indent = '', program = '', rest = ''] = /^(\s*)(\S*)(.*)$/.exec(line) ?? []
  return [{ text: indent }, { text: program, color: COLORS.keyword }, { text: rest }]
}

/** The lines of a code, cut into words with their color. Put together, they give the code back. */
export function highlight(code: string, language: Language): Word[][] {
  if (language === 'text' || language === 'md') {
    return code.split('\n').map((text) => [{ text }])
  }
  if (language === 'bash') return code.split('\n').map(command)
  // The types of `html` name an older shape of the same options, hence the detour.
  const options = language === 'xml' ? (html as unknown as ParseOptions) : typescript
  return generate(parse(code, options)).map((line) =>
    line.children.map((token) => ({
      text: token.children.map((child) => child.value).join(''),
      color: COLORS[token.tokenType],
    })),
  )
}
