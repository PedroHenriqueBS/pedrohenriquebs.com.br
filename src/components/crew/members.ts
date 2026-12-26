export interface CrewMember {
  name: string
  color: string
  /** Text color with enough contrast over `color`. */
  ink: string
}

/** The cursors that put the page together, named after AI models. */
export const crewMembers: readonly CrewMember[] = [
  { name: 'Opus 5.6', color: '#e08a66', ink: '#2b1008' },
  { name: 'Sonnet 5.6', color: '#2f6fd0', ink: '#ffffff' },
  { name: 'Haiku 5.5', color: '#f2c14e', ink: '#2b2005' },
  { name: 'Fable 5.2', color: '#c7307f', ink: '#ffffff' },
]
