import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readCddl } from './from-cddl'
import { generatePikoc } from './generate-pikoc'

const here = (path: string) => resolve(import.meta.dirname, path)

describe('the host services contract', () => {
  it('generates communicator-pikoc/generated/host.pi', async () => {
    const contract = readCddl(here('../../communicator-pikoc/contracts/host.cddl'))
    const pikoc = generatePikoc(contract, { source: 'the host services contract (contracts/host.cddl)', dispatchers: false })
    await expect(pikoc).toMatchFileSnapshot('../../communicator-pikoc/generated/host.pi')
  })
})
