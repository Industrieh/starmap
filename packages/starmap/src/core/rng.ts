/**
 * A deterministic pseudo-random generator.
 *
 * The library does not generate universes, but it ships the tool you need to
 * write a generator yourself — or to derive game content (loot, encounters,
 * events) reproducibly. `Math.random()` is never called anywhere in the library.
 *
 * Two rules to keep in mind if you build a generator on top of this:
 *
 * - **The order of draws becomes part of your contract.** Insert one extra
 *   `rng.next()` in the middle of your pipeline and everything after it shifts,
 *   so the same seed now produces a different universe. A snapshot test is the
 *   usual way to make that visible.
 * - **Keep your sequences separate.** Give each mechanic its own generator with
 *   `rng.fork('loot')`, or the equivalent seed pattern
 *   `` `${seed}:${id}:${domain}` ``, so adding a draw to one does not disturb
 *   the others.
 */

/** A weighted table entry. `w` is a relative weight, not a probability. */
export interface Weighted {
  w: number
}

/**
 * A deterministic source of randomness. Each instance carries its own state, so
 * two instances created from the same seed produce the same sequence.
 */
export interface Rng {
  /** Float in [0, 1). Every other method builds on this one. */
  next(): number
  /** Float in [min, max). */
  rand(min: number, max: number): number
  /**
   * Integer in [min, max], **both bounds included**.
   * @throws {RangeError} when no integer lies between the bounds — they are the
   * wrong way round, say — or when one of them is not a finite number.
   */
  randInt(min: number, max: number): number
  /**
   * A uniformly picked element.
   * @throws {RangeError} on an empty array — there is nothing to pick.
   */
  pick<T>(arr: readonly T[]): T
  /** True with probability `p` (`0` never, `1` always). */
  chance(p: number): boolean
  /**
   * An element picked in proportion to its weight `w`. A weight of `0` is never
   * picked.
   * @throws {RangeError} when a weight is negative or not a finite number, or
   * when no weight is positive — nothing could ever be picked.
   */
  weighted<T extends Weighted>(table: readonly T[]): T
  /**
   * An independent generator for one part of your pipeline, derived from this
   * one's seed and `label` — never from its state.
   *
   * Drawing from a fork does not move this generator, and the same label always
   * gives the same fork, however many draws were made before.
   * `rng.fork('loot')` is exactly ``createRng(`${seed}:loot`)``, and forks nest:
   * `rng.fork('sol').fork('loot')` is ``createRng(`${seed}:sol:loot`)``.
   */
  fork(label: string): Rng
}

/**
 * FNV-1a hash of a string into an unsigned 32-bit integer. Lets you use any
 * string as a seed. It reads UTF-16 code units rather than bytes, so beyond ASCII
 * the result is not the one of a byte-wise FNV-1a.
 *
 * @throws {TypeError} on anything but a string. A number has no characters to
 * read: every one of them would hash alike, and give the same universe.
 */
export function hashSeed(str: string): number {
  if (typeof str !== 'string') throw new TypeError(`a seed is a string, got ${typeof str}`)
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * mulberry32: 32 bits of state, very fast, and more than good enough for content
 * generation. It is not a cryptographic generator.
 */
export function mulberry32(a: number): () => number {
  let state = a | 0
  return function () {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Create a random source from a text seed.
 *
 * @example
 * ```ts
 * const rng = createRng('my-game-001')
 * rng.randInt(1, 6)                     // 5
 * rng.pick(['a', 'b', 'c'])             // 'b'
 * rng.weighted([{ w: 9, id: 'common' }, { w: 1, id: 'rare' }])   // { w: 9, id: 'common' }
 *
 * const loot = rng.fork('loot')         // its own sequence: drawing from it
 * loot.chance(0.1)                      // never shifts `rng`
 * ```
 *
 * @throws {TypeError} when the seed is not a string — see {@link hashSeed}.
 */
export function createRng(seed: string): Rng {
  const next = mulberry32(hashSeed(seed))
  const rand = (min: number, max: number) => min + next() * (max - min)

  return {
    next,
    rand,
    randInt(min, max) {
      const low = Math.ceil(min)
      const high = Math.floor(max)
      if (low > high || !Number.isFinite(high - low)) {
        throw new RangeError(`randInt() needs an integer between its bounds, got ${min} and ${max}`)
      }
      // Far from zero, adding the draw to `low` can round up past the last integer.
      return Math.min(high, Math.floor(rand(low, high + 1)))
    },
    pick<T>(arr: readonly T[]): T {
      if (arr.length === 0) throw new RangeError('pick() needs a non-empty array')
      return arr[Math.floor(next() * arr.length)] as T
    },
    chance: (p) => next() < p,
    weighted<T extends Weighted>(table: readonly T[]): T {
      let total = 0
      for (const { w } of table) {
        if (!Number.isFinite(w) || w < 0) {
          throw new RangeError(`weighted() needs finite, non-negative weights, got ${w}`)
        }
        total += w
      }
      if (total <= 0) throw new RangeError('weighted() needs at least one positive weight')

      let left = next() * total
      let picked: T | undefined
      for (const entry of table) {
        // Skipped, not weighed: a draw of exactly 0 would land on it.
        if (entry.w === 0) continue
        picked = entry
        left -= entry.w
        if (left <= 0) break
      }
      // Floating-point drift can leave something past the last entry: the last one
      // weighed is then the pick. There is one, since some weight is positive.
      return picked as T
    },
    fork: (label) => createRng(`${seed}:${label}`),
  }
}
