import { Action, z, secrets } from '@botpress/runtime'
import { google } from 'googleapis'

const SPREADSHEET_ID = '14Iv17dvQ9XmWajkpOb9WCt0_WXJHDoRAOQaDMHAKLfU'
const SHEET_RANGE = 'Sheet1!A2:J'

/**
 * Column layout for the spreadsheet (A through J, data starting row 2):
 * A: id, B: title, C: type, D: price, E: size, F: bedrooms,
 * G: bathrooms, H: location, I: features, J: status
 */
const propertySchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.string(),
  price: z.string(),
  size: z.string(),
  bedrooms: z.string(),
  bathrooms: z.string(),
  location: z.string(),
  features: z.string(),
  status: z.string(),
})

/**
 * Fetches live property listings from the Prime Realty Google Sheet.
 *
 * Exposed as a tool so Alex can pull current listings instead of relying
 * solely on the static knowledge base. On any failure (missing secret,
 * auth error, network error, empty sheet), returns success: false so the
 * conversation can fall back to the knowledge base.
 */
export const fetchProperties = new Action({
  name: 'fetchProperties',
  description: 'Fetch live property listings from the Prime Realty Google Sheet',

  input: z.object({}),

  output: z.object({
    success: z.boolean().describe('Whether the live sheet was fetched successfully'),
    properties: z.array(propertySchema).describe('Live property listings, empty if the fetch failed'),
    error: z.string().optional().describe('Error message if the fetch failed'),
  }),

  async handler() {
    if (!secrets.GOOGLE_SERVICE_ACCOUNT_KEY) {
      return { success: false, properties: [], error: 'GOOGLE_SERVICE_ACCOUNT_KEY secret is not set' }
    }

    try {
      const credentials = JSON.parse(secrets.GOOGLE_SERVICE_ACCOUNT_KEY)
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
      })
      const sheets = google.sheets({ version: 'v4', auth })

      const { data } = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: SHEET_RANGE,
      })

      const rows = data.values ?? []
      const properties = rows
        .filter((row) => row.length > 0 && row[0])
        .map((row) => ({
          id: row[0] ?? '',
          title: row[1] ?? '',
          type: row[2] ?? '',
          price: row[3] ?? '',
          size: row[4] ?? '',
          bedrooms: row[5] ?? '',
          bathrooms: row[6] ?? '',
          location: row[7] ?? '',
          features: row[8] ?? '',
          status: row[9] ?? '',
        }))

      return { success: true, properties }
    } catch (err) {
      return { success: false, properties: [], error: err instanceof Error ? err.message : String(err) }
    }
  },
}).asTool()
