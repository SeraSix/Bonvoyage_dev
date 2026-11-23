import { defineConfig } from 'vite'
import { journalEditor } from './scripts/journal-editor.mjs'

export default defineConfig({ base: './', plugins: [journalEditor()] })
