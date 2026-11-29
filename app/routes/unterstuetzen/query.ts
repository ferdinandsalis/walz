import { defineQuery } from 'groq'

// The testimonials use the same fields as on the home page, so both can show
// them with the shared TestimonialCard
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
