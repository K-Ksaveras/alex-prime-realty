import { z, defineConfig } from '@botpress/runtime'

export default defineConfig({
  name: 'alex-prime-realty',
  description: 'Alex, a friendly property assistant for Prime Realty — browse listings, book viewings, and answer buying/renting FAQs',

  defaultModels: {
    autonomous: 'openai:gpt-4.1-mini-2025-04-14',
    zai: 'openai:gpt-4.1-2025-04-14',
  },

  // Per-bot persistent state
  bot: {
    state: z.object({}),
  },

  // Per-user persistent state
  user: {
    state: z.object({}),
  },

  // Integrations extend your agent with actions, channels, and events.

  secrets: {
    GOOGLE_SERVICE_ACCOUNT_KEY: {
      description: 'Full JSON key of the Google service account used to read the live property listings spreadsheet',
      optional: true,
    },
  },
})
