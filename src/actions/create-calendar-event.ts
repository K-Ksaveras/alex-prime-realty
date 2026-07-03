import { Action, z, secrets } from '@botpress/runtime'
import { google } from 'googleapis'

const CALENDAR_ID = '53e590d87c654a000f2a2c32a80481b6f2ce3bc21f31188a114fdae0755c6b2e@group.calendar.google.com'
const TIME_ZONE = 'Europe/Vilnius'

/**
 * Adds 1 hour to a local "YYYY-MM-DDTHH:mm:ss" string using UTC-based
 * calendar math (leap years, month/day rollover) without any real timezone
 * conversion, since the string is wall-clock time in TIME_ZONE, not UTC.
 */
function addOneHour(localDateTime: string): string {
  const [datePart, timePart] = localDateTime.split('T')
  const [year, month, day] = datePart.split('-').map(Number)
  const [hour, minute, second] = timePart.split(':').map(Number)
  const end = new Date(Date.UTC(year, month - 1, day, hour + 1, minute, second ?? 0))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${end.getUTCFullYear()}-${pad(end.getUTCMonth() + 1)}-${pad(end.getUTCDate())}T${pad(end.getUTCHours())}:${pad(end.getUTCMinutes())}:${pad(end.getUTCSeconds())}`
}

/**
 * Creates a Google Calendar event for a confirmed property viewing.
 *
 * Uses the same GOOGLE_SERVICE_ACCOUNT_KEY secret as fetchProperties.
 * CALENDAR_ID is 'primary', which for a service account is its own calendar —
 * invisible to human calendar users unless that calendar is shared, or unless
 * CALENDAR_ID is swapped for a real calendar's ID that has been shared with
 * the service account's client_email as an editor.
 */
export const createCalendarEvent = new Action({
  name: 'createCalendarEvent',
  description: 'Create a Google Calendar event for a confirmed property viewing',

  input: z.object({
    clientName: z.string().describe("The client's full name"),
    phone: z.string().describe("The client's phone number"),
    propertyTitle: z.string().describe('The property being viewed, e.g. "Modern 2-Bed Apartment — Vilnius Old Town"'),
    propertyDetails: z.string().optional().describe('Additional property details for the event description, e.g. location and price'),
    startDateTime: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, 'Expected format YYYY-MM-DDTHH:mm:ss')
      .describe('The confirmed viewing start date and time, local to Europe/Vilnius, format YYYY-MM-DDTHH:mm:ss'),
  }),

  output: z.object({
    success: z.boolean(),
    eventId: z.string().optional(),
    eventLink: z.string().optional(),
    error: z.string().optional(),
  }),

  async handler({ input }) {
    if (!secrets.GOOGLE_SERVICE_ACCOUNT_KEY) {
      return { success: false, error: 'GOOGLE_SERVICE_ACCOUNT_KEY secret is not set' }
    }

    try {
      const credentials = JSON.parse(secrets.GOOGLE_SERVICE_ACCOUNT_KEY)
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/calendar.events'],
      })
      const calendar = google.calendar({ version: 'v3', auth })

      const startDateTime = input.startDateTime.split(':').length === 3 ? input.startDateTime : `${input.startDateTime}:00`
      const endDateTime = addOneHour(startDateTime)

      const description = [
        `Client: ${input.clientName}`,
        `Phone: ${input.phone}`,
        `Property: ${input.propertyTitle}`,
        input.propertyDetails ? `Details: ${input.propertyDetails}` : null,
      ]
        .filter(Boolean)
        .join('\n')

      const { data } = await calendar.events.insert({
        calendarId: CALENDAR_ID,
        requestBody: {
          summary: `Property Viewing — ${input.propertyTitle}`,
          description,
          start: { dateTime: startDateTime, timeZone: TIME_ZONE },
          end: { dateTime: endDateTime, timeZone: TIME_ZONE },
        },
      })

      return { success: true, eventId: data.id ?? undefined, eventLink: data.htmlLink ?? undefined }
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) }
    }
  },
}).asTool()
