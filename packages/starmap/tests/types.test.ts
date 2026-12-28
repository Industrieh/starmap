import { expectTypeOf, test } from 'vitest'

import type { CreateGalaxyOptions, Galaxy, GalaxyInput } from '../src/index'

/**
 * The optional fields of `T`, at any depth, that refuse an `undefined` written out.
 *
 * None should. `exactOptionalPropertyTypes` is on in a project made by `tsc --init`, and `?` alone
 * then means "a value, or no key at all": what is decided at run time would not fit.
 */
type RefusesUndefined<T> = T extends readonly (infer Item)[]
  ? RefusesUndefined<Item>
  : T extends object
    ? { [K in keyof T]-?: Refused<T, K> | RefusesUndefined<T[K]> }[keyof T]
    : never

type Refused<T, K extends keyof T> =
  Record<K, undefined> extends Pick<T, K>
    ? never
    : Partial<Pick<T, K>> extends Pick<T, K>
      ? K
      : never

test('an optional field takes an undefined written out', () => {
  // Vitest runs nothing here: `bun run typecheck` is what fails, and names the field.
  expectTypeOf<RefusesUndefined<GalaxyInput>>().toBeNever()
  expectTypeOf<RefusesUndefined<Galaxy>>().toBeNever()
  expectTypeOf<RefusesUndefined<CreateGalaxyOptions>>().toBeNever()
})
