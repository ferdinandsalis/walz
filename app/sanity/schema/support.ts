import { HandHeart } from '@phosphor-icons/react'
import { defineArrayMember, defineField, defineType } from 'sanity'

/**
 * Texts and figures of the donation page /unterstuetzen. Every field is
 * optional: the page leaves out what is empty. Bank details stay in the code.
 */
export const support = defineType({
  name: 'support',
  title: 'Unterstützen',
  type: 'document',
  icon: HandHeart,
  fields: [
    defineField({
      name: 'intro',
      type: 'text',
      title: 'Einleitung',
      description: 'Was eine Spende möglich macht. Absätze mit Leerzeile.',
    }),
    defineField({
      name: 'examples',
      type: 'array',
      title: 'Was deine Spende bewirkt',
      of: [
        defineArrayMember({
          name: 'example',
          type: 'object',
          title: 'Beispiel',
          fields: [
            defineField({
              name: 'amount',
              type: 'number',
              title: 'Betrag in €',
              validation: Rule => Rule.required().greaterThan(0),
            }),
            defineField({
              name: 'text',
              type: 'string',
              title: 'Was er bewirkt',
              validation: Rule => Rule.required(),
            }),
          ],
          preview: { select: { title: 'text', subtitle: 'amount' } },
        }),
      ],
    }),
    defineField({
      name: 'scholarships',
      type: 'object',
      title: 'Stipendien',
      fields: [
        defineField({ name: 'count', type: 'number', title: 'Anzahl' }),
        defineField({
          name: 'schoolYear',
          type: 'string',
          title: 'Schuljahr',
          description: 'Zum Beispiel „25/26“',
        }),
        defineField({ name: 'note', type: 'text', title: 'Satz dazu' }),
      ],
    }),
    defineField({
      name: 'story',
      type: 'text',
      title: 'Der Gedanke',
      description: 'Die Geschichte der Initiative. Absätze mit Leerzeile.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Unterstützen' }) },
})
