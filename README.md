# Alex — Prime Realty Property Assistant

A RAG-powered real estate chatbot built with Botpress ADK. Alex helps users browse 
Prime Realty's live property listings, answers FAQs about buying/renting, captures 
leads, and automatically books viewings into Google Calendar.

[🔴 Live demo](https://cdn.botpress.cloud/webchat/v3.6/shareable.html?configUrl=https://files.bpcontent.cloud/2026/07/02/07/20260702071905-MQ4DVF2B.json)

1. Live listings — fetches 21 updatable properties in real time from Google Sheets 
   (`src/actions/fetch-properties.ts`). No redeploy needed when data changes (client can add, edit, or remove listings without touching the code).
2. Knowledge base — `src/knowledge/faq.md` covers buying/renting process; 
   responses are RAG-grounded and cited.
3. Lead capture — `bookViewing` saves name/phone/preferences to LeadsTable.
4. Calendar booking — `createCalendarEvent` (`src/actions/create-calendar-event.ts`) 
   creates a Google Calendar event automatically on booking confirmation.

## Features
![Botpress ADK](https://img.shields.io/badge/Botpress-ADK-blue)
![Google Sheets](https://img.shields.io/badge/Google-Sheets%20API-green)
![Google Calendar](https://img.shields.io/badge/Google-Calendar%20API-orange)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add your documents to `src/knowledge/` (markdown, PDF, or text files)

3. Start development server:

   ```bash
   adk dev
   ```

4. Deploy your agent:
   ```bash
   adk deploy
   ```

## Adding Documents

Place your documents in `src/knowledge/`. Supported formats:

- Markdown (`.md`)
- PDF (`.pdf`)
- Text (`.txt`)

The knowledge base automatically indexes all supported files. After adding new documents, run `adk kb sync` or restart `adk dev` to re-index.

## Project Structure

- `src/knowledge/docs.ts` - Knowledge base definition
- `src/knowledge/*.md` - Your source documents
- `src/conversations/index.ts` - Conversation handler with RAG execution
- `src/actions/` - Add custom actions (e.g. programmatic KB search for API access)
- `src/tables/` - Data storage (extend as needed)
- `src/triggers/` - Event subscriptions (extend as needed)
- `src/workflows/` - Long-running processes (extend as needed)

## How Citations Work

The conversation handler passes the knowledge base to `execute()`. The AI automatically searches relevant documents when answering questions and cites its sources. This is handled by the Botpress runtime -- no manual citation logic is required.

## Customization

- **Model**: Change `defaultModels` in `agent.config.ts` to use a different LLM
- **Instructions**: Edit the `instructions` in `src/conversations/index.ts` to change the agent's personality
- **Knowledge sources**: Add website crawling or table-based sources in `src/knowledge/docs.ts`
- **Tools**: Convert the search action to a tool with `.asTool()` for more control

## Learn More

- [ADK Documentation](https://botpress.com/docs/adk)
- [Botpress Platform](https://botpress.com)
