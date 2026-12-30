#!/usr/bin/env bash
# Build dsh-matrix-studio, ensure the latest build is installed into DSH web profile
# (skipping reinstall if already linked/up-to-date), and launch local deepseek-harness web.
#
# Configuration via `.env` (gitignored, see `.env.example`):
#   DSH_REPO_DIR=/path/to/deepseek-harness
#   DSH_HOME=~/.dsh                        (optional)
#   DSH_PROFILE=web                        (optional)
#   DSH_WEB_START_CMD="pnpm run start:web" (optional, used with --start)
#   DSH_WEB_DEV_CMD="pnpm run dev:web"     (optional, used with --dev)
#
# Usage:
#   bash scripts/dev-web.sh --start
#   bash scripts/dev-web.sh --dev
#   bash scripts/dev-web.sh --force-install
#   bash scripts/dev-web.sh --no-start
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="start"
FORCE_INSTALL=0
NO_START=0

usage() {
  cat <<'EOF'
Usage: ./scripts/dev-web.sh [options]

  --dev             Rebuild & launch deepseek-harness web (default cmd: pnpm run dev:web)
  --start           Directly launch deepseek-harness web without rebuilding it (default cmd: pnpm run start:web)
  --force-install   Re-run `dsh plugin add` even if already linked to this workspace
  --no-start        Build and ensure installed without launching deepseek-harness web
  -h, --help        Show this help message
EOF
}

log() { printf '==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --) ;;
    --dev) MODE="dev" ;;
    --start) MODE="start" ;;
    --force-install) FORCE_INSTALL=1 ;;
    --no-start) NO_START=1 ;;
    -h|--help) usage; exit 0 ;;
    *) usage >&2; die "unknown argument: $1" ;;
  esac
  shift
done

# Load .env from repo root (without clobbering already exported shell env vars)
if [[ -f "${ROOT}/.env" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
    if [[ "$line" =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      key="${BASH_REMATCH[1]}"
      val="${BASH_REMATCH[2]}"
      # Strip surrounding matching quotes if present
      if [[ "$val" =~ ^\"(.*)\"$ ]]; then
        val="${BASH_REMATCH[1]}"
      elif [[ "$val" =~ ^\'(.*)\'$ ]]; then
        val="${BASH_REMATCH[1]}"
      fi
      if [[ -z "${!key+x}" ]]; then
        export "${key}=${val}"
      fi
    fi
  done < "${ROOT}/.env"
fi

DSH_REPO_DIR="${DSH_REPO_DIR:-}"
[[ -n "$DSH_REPO_DIR" ]] || die "DSH_REPO_DIR is not set. Copy .env.example to .env and set DSH_REPO_DIR=/path/to/deepseek-harness"
DSH_REPO_DIR="${DSH_REPO_DIR/#\~/$HOME}"
[[ -d "$DSH_REPO_DIR" ]] || die "DSH_REPO_DIR does not exist: ${DSH_REPO_DIR}"
[[ -f "${DSH_REPO_DIR}/package.json" ]] || die "DSH_REPO_DIR is not a valid Node project: ${DSH_REPO_DIR}"

DSH_HOME_DIR="${DSH_HOME:-${HOME}/.dsh}"
DSH_HOME_DIR="${DSH_HOME_DIR/#\~/$HOME}"
DSH_PROFILE="${DSH_PROFILE:-web}"
DSH_WEB_START_CMD="${DSH_WEB_START_CMD:-pnpm run start:web}"
DSH_WEB_DEV_CMD="${DSH_WEB_DEV_CMD:-pnpm run dev:web}"

if [[ "$MODE" == "dev" ]]; then
  LAUNCH_CMD="$DSH_WEB_DEV_CMD"
else
  LAUNCH_CMD="$DSH_WEB_START_CMD"
fi

cd "$ROOT"

if [[ ! -d node_modules ]]; then
  log "Installing dependencies in ${ROOT}"
  pnpm install
fi

log "Building dsh-matrix-studio (Host + Client)"
pnpm run build

# Check whether this exact workspace is already linked & up-to-date in DSH profile
PROFILE_DIR="${DSH_HOME_DIR}/profiles/${DSH_PROFILE}"
PKG_NAME="$(node -p "require('./package.json').name")"
PKG_VERSION="$(node -p "require('./package.json').version")"

NEEDS_INSTALL=0
if [[ "$FORCE_INSTALL" -eq 1 ]]; then
  NEEDS_INSTALL=1
else
  CHECK_STATUS=0
  node - "$ROOT" "$PROFILE_DIR" "$PKG_NAME" "$PKG_VERSION" <<'NODE' || CHECK_STATUS=$?
const fs = require('node:fs')
const path = require('node:path')

const [rootDir, profileDir, pkgName, pkgVersion] = process.argv.slice(2)
const profilePkgPath = path.join(profileDir, 'package.json')
if (!fs.existsSync(profilePkgPath)) process.exit(10)

const profilePkg = JSON.parse(fs.readFileSync(profilePkgPath, 'utf8'))
const bundles = profilePkg?.dsh?.profile?.bundles
if (!Array.isArray(bundles) || !bundles.includes(pkgName)) process.exit(11)

const depSpec = profilePkg?.dependencies?.[pkgName]
if (typeof depSpec !== 'string') process.exit(12)

const installedDir = path.join(profileDir, 'node_modules', ...pkgName.split('/'))
if (!fs.existsSync(installedDir)) process.exit(13)

const realRoot = fs.realpathSync(rootDir)
const realInstalled = fs.realpathSync(installedDir)

// Fast path: symlinked directly to this local repo -> build updated lib/ in place!
if (realInstalled === realRoot) {
  console.log(`linked:${realRoot}`)
  process.exit(0)
}

// Non-link install: check if installed version & lib/host/index.js + lib/client/index.js match
try {
  const installedPkg = JSON.parse(fs.readFileSync(path.join(installedDir, 'package.json'), 'utf8'))
  const srcHost = fs.readFileSync(path.join(rootDir, 'lib/host/index.js'))
  const dstHost = fs.readFileSync(path.join(installedDir, 'lib/host/index.js'))
  const srcClient = fs.readFileSync(path.join(rootDir, 'lib/client/index.js'))
  const dstClient = fs.readFileSync(path.join(installedDir, 'lib/client/index.js'))
  if (
    installedPkg.version === pkgVersion &&
    Buffer.compare(srcHost, dstHost) === 0 &&
    Buffer.compare(srcClient, dstClient) === 0
  ) {
    console.log(`same-build:${pkgVersion}`)
    process.exit(0)
  }
} catch {
  // fall through to reinstall
}
process.exit(14)
NODE
  if [[ "$CHECK_STATUS" -ne 0 ]]; then
    NEEDS_INSTALL=1
  fi
fi

if [[ "$NEEDS_INSTALL" -eq 1 ]]; then
  log "Installing ${PKG_NAME}@${PKG_VERSION} into DSH profile '${DSH_PROFILE}'"
  if command -v dsh >/dev/null 2>&1; then
    dsh plugin --profile "$DSH_PROFILE" add "$ROOT"
  else
    (
      unset INIT_CWD PNPM_SCRIPT_SRC_DIR npm_lifecycle_event npm_lifecycle_script npm_package_json npm_package_name npm_package_version npm_execpath
      cd "$DSH_REPO_DIR"
      pnpm run dsh plugin --profile "$DSH_PROFILE" add "$ROOT"
    )
  fi
else
  log "${PKG_NAME}@${PKG_VERSION} is already installed and up-to-date in '${DSH_PROFILE}', skipping reinstall"
fi

if [[ "$NO_START" -eq 1 ]]; then
  log "Done (--no-start)"
  exit 0
fi

if [[ "$MODE" == "dev" ]]; then
  log "Building & starting local deepseek-harness web from ${DSH_REPO_DIR} (${LAUNCH_CMD})"
else
  log "Starting local deepseek-harness web from ${DSH_REPO_DIR} (${LAUNCH_CMD})"
fi
# Clear outer pnpm lifecycle env vars so the target repo runs cleanly while preserving caller's PATH (Node version)
unset INIT_CWD PNPM_SCRIPT_SRC_DIR npm_lifecycle_event npm_lifecycle_script npm_package_json npm_package_name npm_package_version npm_execpath
cd "$DSH_REPO_DIR"
exec bash -c "$LAUNCH_CMD"
