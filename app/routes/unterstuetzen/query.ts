import { defineQuery } from 'groq'

// The testimonials use the same fields as on the home page, so both share the
// Testimonial type and its helpers from testimonial-card.tsx
export const supportQuery = defineQuery(`{
  "support": *[_id == "support"][0]{
    intro,
    examples,
    scholarships,
    story
  },
  "testimonials": *[_type == "testimonial"] | order(orderRank) {
    _id,
    _type,
    name,
    achievement,
    quote,
    photo,
    year -> {
      graduatedAt,
      startedAt,
      letter
    }
  }
}`)
