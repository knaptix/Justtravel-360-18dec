import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({ collections: {
  trips: defineCollection({ label: 'Sample trips', body: false, titleField: 'title', schema: z.object({ title: z.string(), location: z.string(), duration: z.string(), category: z.string(), price: z.number().optional(), image: fields.image(), description: fields.textarea(), itinerary: fields.textarea().optional(), sourceItinerary: fields.textarea().optional(), region: z.string(), featured: z.boolean().default(false), status: z.enum(['draft', 'published']) }) })
} })
