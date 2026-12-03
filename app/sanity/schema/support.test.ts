import { validateDocument } from '@sanity/validation'
import { createSchema } from 'sanity'
import { describe, expect, it } from 'vitest'
import seed from '../../../scripts/support-seed.json' with { type: 'json' }
import { schemaTypes } from './index.ts'

const schema = createSchema({ name: 'test', types: schemaTypes })

const supportDocument = (fields: Record<string, unknown>) => ({
  _id: 'support',
  _type: 'support',
  _createdAt: '2026-11-29T00:00:00Z',
  _updatedAt: '2026-11-29T00:00:00Z',
  _rev: '1',
  ...fields,
})

async function errors(fields: Record<string, unknown>) {
  const { markers } = await validateDocument({
    document: supportDocument(fields),
    schema,
  })
  return markers.filter(marker => marker.level === 'error')
}

describe('Unterstützen document', () => {
  it('is a known type', () => {
    expect(schema.get('support')).toBeDefined()
  })

  it('accepts the seed with today’s texts', async () => {
    const { _id, _type, ...fields } = seed
    expect({ _id, _type }).toEqual({ _id: 'support', _type: 'support' })
    expect(await errors(fields)).toEqual([])
  })

  it('accepts a document with no fields filled in', async () => {
    expect(await errors({})).toEqual([])
  })

  it('rejects an example without an amount', async () => {
    const examples = [{ _key: 'a', _type: 'example', text: 'ein Monat Walz' }]
    expect(await errors({ examples })).not.toHaveLength(0)
  })

  it('rejects an example with an amount of zero', async () => {
    const examples = [
      { _key: 'a', _type: 'example', amount: 0, text: 'ein Monat Walz' },
    ]
    expect(await errors({ examples })).not.toHaveLength(0)
  })
})
