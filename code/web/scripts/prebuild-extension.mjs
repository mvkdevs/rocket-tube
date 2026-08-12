// Prebuild opcional da extensão RocketTube — cross-platform (Windows/Linux/macOS).
// Substitui o script bash inline do package.json, que quebrava no cmd.exe do Windows.
// Comportamento:
//   - Extensão existe  -> roda pnpm install + pnpm build nela
//   - Extensão não existe (clone parcial) -> avisa e sai com código 0
//   - Build da extensão falha -> loga o erro e continua (exit 0):
//     o build do web NUNCA deve depender da extensão em dev nem derrubar o deploy.

import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

// Diretório da extensão relativo a este script:
// code/web/scripts -> sobe 3 níveis -> raiz do repo -> extensions/rocketube
const extDir = resolve(import.meta.dirname, '../../../extensions/rocketube')

if (!existsSync(extDir)) {
  console.log(`[prebuild-extension] extensão não encontrada em ${extDir} — pulando (clone parcial?)`)
  process.exit(0)
}

console.log(`[prebuild-extension] buildando extensão em ${extDir} ...`)

// shell: true apenas no Windows para resolver o shim pnpm.cmd via cmd.exe;
// em Linux/macOS usa execução direta.
const opts = { cwd: extDir, stdio: 'inherit', shell: process.platform === 'win32' }

function run(label, args) {
  const r = spawnSync('pnpm', args, opts)
  if (r.error) throw new Error(`${label} não pôde ser executado: ${r.error.message}`)
  if (r.status !== 0) throw new Error(`${label} falhou com exit code ${r.status}`)
}

try {
  run('pnpm install da extensão', ['install', '--frozen-lockfile', '--prefer-offline'])
  run('pnpm build da extensão', ['build'])
  console.log('[prebuild-extension] extensão buildada com sucesso')
} catch (err) {
  console.error(`[prebuild-extension] AVISO: ${err.message}`)
  console.error('[prebuild-extension] continuando o build do web sem a extensão.')
}