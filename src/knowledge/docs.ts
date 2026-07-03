import { Knowledge, DataSource } from '@botpress/runtime'

/**
 * Knowledge base that indexes all markdown files in the src/knowledge/ directory.
 *
 * Contains Prime Realty's property listings and buying/renting FAQ. The AI uses
 * this knowledge base to answer questions with accurate, source-cited responses
 * and must never state property details that aren't present here.
 *
 * Sync your knowledge base:
 *   adk kb sync      (manual sync)
 *   adk dev          (auto-syncs on startup and file changes)
 */
const docsSource = DataSource.Directory.fromPath('src/knowledge', {
  id: 'docs',
  filter: (filePath) => filePath.endsWith('.md') || filePath.endsWith('.pdf') || filePath.endsWith('.txt'),
})

export const DocsKB = new Knowledge({
  name: 'docsKB',
  description: 'Prime Realty property listings and buying/renting process FAQ',
  sources: [docsSource],
})
