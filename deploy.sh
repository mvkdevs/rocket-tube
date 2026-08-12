#!/usr/bin/env bash
#
# deploy.sh — Release + deploy do web app do RocketTube (code/web) para a Vercel.
#
# Fluxo:
#   1. Bump de versão semver em code/web/package.json (via node, preservando
#      a formatação do JSON — sem sed).
#   2. Commit convencional: chore(release): vX.Y.Z
#   3. Tag anotada: vX.Y.Z (mensagem "Release vX.Y.Z")
#   4. Push: git push origin <branch> --follow-tags
#   5. Deploy: vercel --prod -y (a partir de code/web)
#
# Uso em Git Bash no Windows (ou qualquer bash POSIX):
#   chmod +x deploy.sh        # opcional
#   ./deploy.sh               # bump patch + release + deploy
#   ./deploy.sh --help        # todas as opções
#
# Requisitos:
#   - git (rodar dentro do repositório RocketTube)
#   - node >= 18 (bump de versão)
#   - Vercel CLI instalado E autenticado (`vercel whoami` deve responder).
#     Se não autenticado, o script aborta ANTES de qualquer commit/tag,
#     com instruções: rode `vercel login` ou use `--token <token>`.
#
# Observações:
#   - Se o remote 'origin' não existir, o script aborta com instruções
#     (ou adiciona automaticamente via --remote <url>). Nunca usa --force.
#   - code/web/vercel.json está vazio ({}); o Vercel auto-detecta Next.js,
#     mas o script avisa para adicionar { "framework": "nextjs" }.
#   - A extensão (extensions/rocketube) é versionada independentemente e
#     NÃO é tocada por este script.
#   - Por padrão o script aborta se o working tree estiver sujo (evita
#     misturar trabalho em andamento no commit de release). Use -d/--dirty
#     para permitir — nesse caso o commit inclui TUDO via git add -A.
#
set -euo pipefail

# ===== Config =====

PROJECT_DIR="code/web"                      # diretório do projeto Vercel (Next.js)
PKG_FILE="$PROJECT_DIR/package.json"

# Cores: verde/amarelo/vermelho somente se stdout for um terminal
C_RESET=""; C_RED=""; C_GREEN=""; C_YELLOW=""; C_BOLD=""
if [ -t 1 ]; then
  C_RESET=$'\033[0m'
  C_RED=$'\033[31m'
  C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'
  C_BOLD=$'\033[1m'
fi

# Estado (flags)
bump_kind="patch"                           # patch | minor | major (default: patch)
explicit_version=""
version_flags=0
allow_dirty=0
remote_url=""

die() {
  printf '%s%sErro: %s%s\n' "$C_RED" "$C_BOLD" "$1" "$C_RESET" >&2
  exit "${2:-1}"
}
ok()   { printf '%s[OK] %s%s\n'    "$C_GREEN"  "$1" "$C_RESET"; }
warn() { printf '%s[Aviso] %s%s\n' "$C_YELLOW" "$1" "$C_RESET"; }
info() { printf '%s[Info] %s%s\n'  "$C_BOLD"   "$1" "$C_RESET"; }

# ===== Help/usage =====

usage() {
  cat <<'EOF'
Uso: deploy.sh [opções]

Fluxo: bump semver -> commit -> tag anotada -> push -> deploy Vercel (code/web)

Opções:
  -p, --patch           Bump de patch (padrão): 0.1.0 -> 0.1.1
  -m, --minor           Bump de minor:          0.1.0 -> 0.2.0
  -M, --major           Bump de major:          0.1.0 -> 1.0.0
      --version X.Y.Z  Usa uma versão explícita (sem bump automático)
  -d, --dirty           Permite commit com working tree sujo (git add -A)
      --remote URL      Adiciona o remote 'origin' se ausente e faz o push
  -t, --token TOKEN     Define VERCEL_TOKEN para autenticar o Vercel CLI
  -h, --help            Mostra esta ajuda

Exemplos:
  ./deploy.sh
  ./deploy.sh --minor -d
  ./deploy.sh --version 1.2.0 --remote https://github.com/user/rockettube.git
  ./deploy.sh --token "$VERCEL_TOKEN"

Requisitos: git, node e Vercel CLI autenticado (vercel login / --token).
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    -p|--patch)        bump_kind="patch";  version_flags=$((version_flags + 1)) ;;
    -m|--minor)        bump_kind="minor";  version_flags=$((version_flags + 1)) ;;
    -M|--major)        bump_kind="major";  version_flags=$((version_flags + 1)) ;;
    --version)
      shift
      [ $# -ge 1 ] || die "--version requer uma versão (formato X.Y.Z)"
      explicit_version="$1"
      version_flags=$((version_flags + 1))
      ;;
    -d|--dirty|--force-dirty)
      allow_dirty=1
      ;;
    --remote)
      shift
      [ $# -ge 1 ] || die "--remote requer uma URL"
      remote_url="$1"
      ;;
    -t|--token)
      shift
      [ $# -ge 1 ] || die "--token requer um valor"
      export VERCEL_TOKEN="$1"
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      die "Opção desconhecida: $1 (use --help)"
      ;;
  esac
  shift
done

# Validações de argumentos
if [ "$version_flags" -gt 1 ]; then
  die "Use apenas UMA das opções: --patch, --minor, --major ou --version"
fi
if [ -n "$explicit_version" ] && ! printf '%s' "$explicit_version" | grep -qE '^[0-9]+\.[0-9]+\.[0-9]+$'; then
  die "Versão inválida: '$explicit_version' (use o formato X.Y.Z)"
fi
if [ -n "$remote_url" ]; then
  case "$remote_url" in
    *" "*) die "URL de remote inválida (contém espaços): $remote_url" ;;
  esac
fi

# ===== Pre-flight =====

info "=== Pre-flight checks ==="

# 1. Repositório git (válido a partir de qualquer subdiretório)
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  die "Não é um repositório git. Rode o script dentro do repositório RocketTube."
fi
REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"
ok "Repositório git: $REPO_ROOT (branch $(git branch --show-current 2>/dev/null || echo desconhecida))"

# 2. Vercel CLI instalado
if ! command -v vercel >/dev/null 2>&1; then
  die "Vercel CLI não encontrado. Instale com: npm install -g vercel"
fi
ok "Vercel CLI: $(vercel --version 2>&1)"

# 3. Vercel autenticado — aborta ANTES de qualquer commit/tag.
#    Obs.: em Git Bash no Windows o output do whoami vai para o stderr,
#    por isso usamos 2>&1 em todos os pontos.
if ! vercel whoami >/dev/null 2>&1; then
  die "Vercel não autenticado. Rode 'vercel login' ou passe --token <token> (ou exporte VERCEL_TOKEN)."
fi
ok "Vercel autenticado como: $(vercel whoami 2>&1)"

# 4. Working tree limpo (a menos que -d/--dirty)
dirty="$(git status --porcelain)"
if [ -n "$dirty" ]; then
  if [ "$allow_dirty" -eq 1 ]; then
    warn "Working tree sujo — prosseguindo (modo -d/--dirty; o commit incluirá tudo via git add -A)."
  else
    printf '%s\n' "$dirty" >&2
    die "Working tree não está limpo. Faça commit/stash do trabalho em andamento ou use -d/--dirty para forçar."
  fi
else
  ok "Working tree limpo"
fi

# 5. Node disponível (bump de versão)
if ! command -v node >/dev/null 2>&1; then
  die "Node.js não encontrado (necessário para o bump de versão)."
fi
ok "Node: $(node --version)"

# 6. Remote 'origin' — detectar ausência e abortar cedo (evita commit/tag
#    órfãos quando o push seria impossível). --remote <url> adiciona na hora.
if ! git config --get remote.origin.url >/dev/null 2>&1; then
  if [ -n "$remote_url" ]; then
    git remote add origin "$remote_url"
    ok "Remote origin adicionado: $remote_url"
  else
    die "Nenhum remote 'origin' configurado. Passe --remote <url> (adiciona e faz push) ou rode: git remote add origin <url>"
  fi
else
  if [ -n "$remote_url" ]; then
    warn "--remote ignorado: o remote origin já existe ($(git config --get remote.origin.url))"
  fi
  ok "Remote origin: $(git config --get remote.origin.url)"
fi

# 7. Aviso (não fatal): vercel.json vazio
vc_json="$PROJECT_DIR/vercel.json"
if [ -f "$vc_json" ]; then
  vc_content="$(tr -d '[:space:]' < "$vc_json")"
  if [ -z "$vc_content" ] || [ "$vc_content" = "{}" ]; then
    warn "$vc_json está vazio. O Vercel auto-detecta Next.js, mas recomenda-se adicionar: { \"framework\": \"nextjs\" }"
  fi
else
  warn "$vc_json não existe. Recomenda-se criar com: { \"framework\": \"nextjs\" }"
fi

# ===== Bump version =====

if [ ! -f "$PKG_FILE" ]; then
  die "package.json não encontrado: $PKG_FILE"
fi

old_version="$(node -p "require('./$PKG_FILE').version")"

# Bump via node (preserva a indentação original do JSON — sem sed)
if [ -n "$explicit_version" ]; then
  new_version="$explicit_version"
  node -e "
    const fs = require('fs');
    const fp = '$PKG_FILE';
    const raw = fs.readFileSync(fp, 'utf8');
    const im = raw.match(/\n([ \t]+)\"version\"/);
    const indent = im ? im[1] : '  ';
    const pkg = JSON.parse(raw);
    pkg.version = process.argv[1];
    fs.writeFileSync(fp, JSON.stringify(pkg, null, indent) + '\n');
  " "$new_version"
else
  new_version="$(node -e "
    const fs = require('fs');
    const fp = '$PKG_FILE';
    const raw = fs.readFileSync(fp, 'utf8');
    const im = raw.match(/\n([ \t]+)\"version\"/);
    const indent = im ? im[1] : '  ';
    const pkg = JSON.parse(raw);
    const [maj, min, pat] = pkg.version.split('.').map(Number);
    const kind = process.argv[1];
    let M = maj, m = min, p = pat;
    if (kind === 'major') { M += 1; m = 0; p = 0; }
    else if (kind === 'minor') { m += 1; p = 0; }
    else { p += 1; }
    const out = M + '.' + m + '.' + p;
    pkg.version = out;
    fs.writeFileSync(fp, JSON.stringify(pkg, null, indent) + '\n');
    console.log(out);
  " "$bump_kind")"
fi

info "Versão: $old_version -> $new_version"

# ===== Commit + tag =====

info "=== Commit + tag ==="

# Tag já existente? Aborta antes de criar qualquer commit.
if git rev-parse -q --verify "refs/tags/v$new_version" >/dev/null; then
  die "A tag v$new_version já existe. Escolha outra versão ou apague a tag existente."
fi

# Stage seletivo por padrão: apenas package.json (+ lockfiles se mudarem).
# Com -d/--dirty, inclui todo o working tree.
if [ "$allow_dirty" -eq 1 ]; then
  git add -A
  ok "Staging completo (git add -A) — modo -d/--dirty"
else
  git add "$PKG_FILE"
  for lock in package-lock.json yarn.lock pnpm-lock.yaml; do
    if [ -f "$PROJECT_DIR/$lock" ] && [ -n "$(git status --porcelain -- "$PROJECT_DIR/$lock")" ]; then
      git add "$PROJECT_DIR/$lock"
      ok "Lockfile incluído no commit: $PROJECT_DIR/$lock"
    fi
  done
fi

if git diff --cached --quiet; then
  die "Nada para commitar (a versão '$new_version' já está registrada no package.json?)."
fi

if ! git commit -m "chore(release): v$new_version"; then
  die "Falha ao criar o commit."
fi
commit_hash="$(git rev-parse --short HEAD)"
ok "Commit criado: $commit_hash (chore(release): v$new_version)"

if ! git tag -a "v$new_version" -m "Release v$new_version"; then
  die "Falha ao criar a tag v$new_version."
fi
ok "Tag anotada criada: v$new_version"

# ===== Push =====

info "=== Push ==="

branch="$(git branch --show-current 2>/dev/null || git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
if [ -z "$branch" ] || [ "$branch" = "HEAD" ]; then
  die "Detached HEAD — faça checkout de uma branch antes do push."
fi

# Nunca usamos --force aqui. --follow-tags envia apenas tags anotadas
# (por isso a tag é criada com -a acima).
if ! git push origin "$branch" --follow-tags; then
  die "Push falhou. O commit e a tag locais já existem — corrija o problema e reenvie manualmente."
fi
ok "Push concluído: origin $branch (v$new_version)"

# ===== Vercel deploy =====

info "=== Deploy Vercel (produção) ==="

deploy_log="$(mktemp)"
trap 'rm -f "$deploy_log"' EXIT

set +e
(cd "$PROJECT_DIR" && vercel --prod -y 2>&1 | tee "$deploy_log")
deploy_rc=$?
set -e

if [ "$deploy_rc" -ne 0 ]; then
  die "Deploy Vercel falhou (exit $deploy_rc). Veja o log acima." "$deploy_rc"
fi
ok "Deploy Vercel concluído"

deploy_url="$(grep -oE 'https://[a-z0-9-]+\.vercel\.app' "$deploy_log" | head -n1 || true)"

# ===== Summary =====

echo
info "=== Resumo do release ==="
printf '  Versão: v%s\n' "$new_version"
printf '  Commit: %s (chore(release): v%s)\n' "$commit_hash" "$new_version"
printf '  Tag   : v%s\n' "$new_version"
if [ -n "$deploy_url" ]; then
  printf '  Deploy: %s\n' "$deploy_url"
else
  warn "Deploy concluído, mas a URL não foi detectada no output do Vercel."
fi
if [ "$allow_dirty" -eq 1 ]; then
  warn "O commit de release incluiu o working tree sujo (modo -d/--dirty)."
fi
echo
ok "Release v$new_version finalizado."
