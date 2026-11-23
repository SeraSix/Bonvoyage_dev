import { defineConfig } from 'vite'
import { journalEditor } from './scripts/journal-editor.mjs'

export default defineConfig({
  base: './',
  plugins: [journalEditor()],
  // A watched draft directory cannot be renamed on Windows during save.
  server: { watch: { ignored: ['**/.journal-save-*', '**/.journal-save-*/**'] } }
})
