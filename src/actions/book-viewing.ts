import { Action, z, context } from '@botpress/runtime'
import { LeadsTable } from '../tables'

/**
 * Persists a lead/viewing booking to the leads table.
 *
 * Exposed as a tool so Alex can save collected lead details as soon as
 * they're gathered during the conversation, instead of only mentioning them.
 */
export const bookViewing = new Action({
  name: 'bookViewing',
  description: 'Save a buyer/renter lead and, if provided, book a property viewing',

  input: z.object({
    name: z.string().describe("The lead's full name"),
    phone: z.string().describe("The lead's phone number"),
    propertyOfInterest: z.string().optional().describe('The property the lead is interested in'),
    preferredDateTime: z.string().optional().describe('Preferred date and time for the viewing'),
    budget: z.string().optional().describe("The lead's budget"),
    preferences: z.string().optional().describe('Other preferences mentioned by the lead'),
  }),

  output: z.object({
    id: z.string().describe('The id of the saved lead record'),
  }),

  async handler({ input }) {
    const client = context.get('client')

    const row = await client.createTableRows({
      table: LeadsTable.name,
      rows: [
        {
          name: input.name,
          phone: input.phone,
          propertyOfInterest: input.propertyOfInterest,
          preferredDateTime: input.preferredDateTime,
          budget: input.budget,
          preferences: input.preferences,
          status: input.preferredDateTime ? 'viewing_booked' : 'new',
        },
      ],
    })

    return { id: String(row.rows[0].id) }
  },
}).asTool()
