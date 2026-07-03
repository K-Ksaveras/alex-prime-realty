import { Table, z } from '@botpress/runtime'

/**
 * Stores viewing bookings and buyer/renter leads captured during conversations.
 *
 * Table names must end with "Table" (e.g. LeadsTable).
 * Mark string columns as `{ searchable: true, schema: z.string() }` to enable semantic search.
 * @reserved id, createdAt, updatedAt — auto-managed by the system, do not define them.
 */
export const LeadsTable = new Table({
  name: 'leadsTable',
  description: 'Buyer/renter leads and property viewing bookings captured by Alex',
  columns: {
    name: {
      searchable: true,
      schema: z.string().describe("The lead's full name"),
    },
    phone: z.string().describe("The lead's phone number"),
    propertyOfInterest: {
      searchable: true,
      schema: z.string().optional().describe('The property the lead is interested in, e.g. "Modern 2-Bed Apartment - Vilnius Old Town"'),
    },
    preferredDateTime: z.string().optional().describe('Preferred date and time for the viewing, as stated by the lead'),
    budget: z.string().optional().describe("The lead's budget, e.g. \"up to €200,000\""),
    preferences: {
      searchable: true,
      schema: z.string().optional().describe('Other preferences mentioned by the lead, e.g. location, bedrooms, features'),
    },
    status: z.enum(['new', 'viewing_booked', 'contacted']).default('new').describe('Current status of the lead'),
  },
})
