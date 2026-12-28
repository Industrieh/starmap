import type { Gate } from '@industrieh/starmap'

/**
 * The system a gate takes you to. None when it leads nowhere, nor when it leads to
 * several: the player would have to say which, and this app does not ask.
 *
 * The drawing and the navigation panel both read it, so a gate that travels in one
 * travels in the other.
 */
export function destinationOf(gate: Gate): string | undefined {
  return gate.links.length === 1 ? gate.links[0] : undefined
}
