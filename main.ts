import { cpSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { buildDossier, DossierError } from './vendor/makefun-game.ts'

const root = fileURLToPath(new URL('.', import.meta.url))
const destination = resolve(root, process.env.MAKEFUN_OUTPUT_DIR ?? '/output')
const caps = {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
}
try {
  if (!readdirSync(resolve(root,'screenshots')).length) throw Error('Empty screenshots directory')
  for (const folder of ['game','screenshots']) {
    cpSync(resolve(root,folder),resolve(destination,folder),{recursive:true})
  }
  writeFileSync(resolve(destination,'dossier.json'),buildDossier(destination,caps))
} catch (error) {
  console.error(error instanceof DossierError ? error.toString() : error)
  process.exitCode=1
}
