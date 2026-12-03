import { describe, it, expect } from 'vitest'
import { pikocDesktop } from '.'

describe('vite plugin', () => {
  it('has a name', () => {
    expect(pikocDesktop().name).toBe('pikoc-desktop')
  })
})
