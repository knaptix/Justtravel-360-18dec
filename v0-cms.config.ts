import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({ collections: {
  trips: defineCollection({ label: 'Sample trips', body: false, titleField: 'title', schema: z.object({ title: z.string(), location: z.string(), duration: z.string(), category: z.string(), price: z.number().optional(), image: fields.image(), description: fields.textarea(), itinerary: fields.textarea().optional(), sourceItinerary: fields.textarea().optional(), region: z.string(), featured: z.boolean().default(false), status: z.enum(['draft', 'published']) }) }),
  destinations: defineCollection({ label: 'Featured destinations', body: false, titleField: 'title', schema: z.object({ title: z.string(), description: fields.textarea(), image: fields.image(), region: z.enum(['India', 'International']), status: z.enum(['draft', 'published']).default('published') }) }),
  companyStats: defineCollection({ label: 'Company stats', body: false, titleField: 'title', schema: z.object({ title: z.string(), eyebrow: z.string(), heading: z.string(), highlightedHeading: z.string(), description: fields.textarea(), stats: z.array(z.object({ value: z.string(), label: z.string() })).min(1), status: z.enum(['draft', 'published']).default('published') }) })
} })
