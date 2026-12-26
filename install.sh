#!/bin/sh
# Red Diamond one-command installer (macOS / Linux).
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/rddbank/rdd/main/install.sh | sh
#
# Or, inside an existing clone:
#   ./install.sh
#
# Non-interactive / overrides via environment:
#   DOMAIN=pay.example.com TON_API_KEY=... REPO_URL=https://... sh install.sh
#   INSTALL_DIR=/opt/red-diamond  — target directory (default: ~/red-diamond)

set -eu

REPO_URL="${REPO_URL:-https://github.com/rddbank/rdd.git}"
INSTALL_DIR="${INSTALL_DIR:-$HOME/red-diamond}"

info()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
warn()  { printf '\033[1;33m[warn]\033[0m %s\n' "$*"; }
die()   { printf '\033[1;31m[error]\033[0m %s\n' "$*" >&2; exit 1; }

# Read a value: env var first, then prompt on /dev/tty (works under `curl | sh`).
ask() {
    # ask VAR_NAME "prompt" [default]
    eval "val=\${$1:-}"
    if [ -n "$val" ]; then return 0; fi
    if [ -t 0 ] || [ -r /dev/tty ]; then
        if [ -n "${3:-}" ]; then
            printf '%s [%s]: ' "$2" "$3" > /dev/tty
        else
            printf '%s: ' "$2" > /dev/tty
        fi
        IFS= read -r val < /dev/tty || true
        [ -n "$val" ] || val="$3"
    fi
    eval "$1=\"\$val\""
}

detect_os() {
    OS="$(uname -s)"
    ARCH="$(uname -m)"
    case "$OS" in
        Darwin) OS_NAME=macos ;;
        Linux)  OS_NAME=linux ;;
        *)      die "Unsupported OS: $OS. This installer supports macOS and Linux." ;;
    esac
    case "$ARCH" in
        x86_64|amd64)   ARCH_NAME=amd64 ;;
        arm64|aarch64)  ARCH_NAME=arm64 ;;
        *)              die "Unsupported architecture: $ARCH" ;;
    esac
    info "Detected: $OS_NAME/$ARCH_NAME"
}

check_docker() {
    if command -v docker >/dev/null 2>&1; then
        if docker info >/dev/null 2>&1; then
            DOCKER_PRESENT=1
            return 0
        fi
        # Binary exists but the daemon is unreachable for this user —
        # either it is stopped or the user lacks the 'docker' group.
        if command -v sudo >/dev/null 2>&1 && sudo -n docker info >/dev/null 2>&1; then
            export DOCKER_SUDO=1
            DOCKER_PRESENT=1
            return 0
        fi
        # Fall through: daemon may simply be stopped — treat as "needs install/start".
    fi
    DOCKER_PRESENT=0
    return 1
}

install_docker_macos() {
    if command -v brew >/dev/null 2>&1; then
        info "Installing Docker Desktop via Homebrew..."
        brew install --cask docker
        info "Starting Docker Desktop..."
        open -a Docker || true
    else
        warn "Homebrew not found. Install Docker Desktop manually:"
        warn "  https://docs.docker.com/desktop/setup/install/mac-install/"
        warn "Or install OrbStack/Colima which are lighter alternatives."
        die "Docker is required. Install it and re-run this script."
    fi
}

install_docker_linux() {
    if [ "$(id -u)" -eq 0 ]; then
        SUDO=""
    elif command -v sudo >/dev/null 2>&1; then
        SUDO="sudo"
    else
        die "Docker is required and this script needs root or sudo to install it."
    fi
    info "Installing Docker Engine via get.docker.com..."
    curl -fsSL https://get.docker.com | $SUDO sh
    info "Enabling and starting docker.service..."
    $SUDO systemctl enable --now docker 2>/dev/null \
        || $SUDO service docker start 2>/dev/null \
        || die "Could not start docker. Start it manually and re-run."
    if [ -n "$SUDO" ] && ! groups | grep -qw docker; then
        warn "User '$USER' is not in the 'docker' group."
        warn "Run: sudo usermod -aG docker $USER  then log out/in — or re-run with sudo."
        warn "Continuing; docker commands may need sudo."
        export DOCKER_SUDO=1
    fi
}

install_docker() {
    case "$OS_NAME" in
        macos) install_docker_macos ;;
        linux) install_docker_linux ;;
    esac
    info "Waiting for Docker daemon..."
    tries=0
    until docker_cmd info >/dev/null 2>&1; do
        tries=$((tries + 1))
        [ "$tries" -le 60 ] || die "Docker daemon did not become ready in time."
        sleep 2
    done
}

docker_cmd() {
    if [ "${DOCKER_SUDO:-0}" = "1" ]; then sudo docker "$@"; else docker "$@"; fi
}

dc() { docker_cmd compose "$@"; }

ensure_compose() {
    if dc version >/dev/null 2>&1; then
        info "Docker Compose v2 found: $(dc version --short 2>/dev/null || echo ok)"
        return 0
    fi
    die "Docker Compose v2 plugin is required ('docker compose'). Install docker-compose-plugin and re-run."
}

clone_repo() {
    if [ -f "$INSTALL_DIR/docker-compose.yml" ] && [ -d "$INSTALL_DIR/.git" ]; then
        info "Existing clone found at $INSTALL_DIR — pulling latest."
        git -C "$INSTALL_DIR" pull --ff-only || warn "git pull failed; continuing with current checkout."
        return 0
    fi
    if [ -z "$REPO_URL" ]; then
        # Try to derive the repo URL from the script's own location.
        SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
        if [ -d "$SCRIPT_DIR/.git" ]; then
            REPO_URL=$(git -C "$SCRIPT_DIR" remote get-url origin 2>/dev/null) || true
        fi
    fi
    [ -n "$REPO_URL" ] || die "REPO_URL is not set and the repository remote could not be detected. Pass REPO_URL=https://..."
    info "Cloning $REPO_URL into $INSTALL_DIR"
    mkdir -p "$(dirname "$INSTALL_DIR")"
    git clone "$REPO_URL" "$INSTALL_DIR"
}

gen_secret() {
    if command -v openssl >/dev/null 2>&1; then
        openssl rand -base64 64 | tr -d '\n'
    else
        head -c 64 /dev/urandom | od -An -tx1 | tr -d ' \n'
    fi
}

gen_password() {
    if command -v openssl >/dev/null 2>&1; then
        openssl rand -hex 24
    else
        head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'
    fi
}

setup_env() {
    ENV_FILE="$INSTALL_DIR/.env"
    if [ -f "$ENV_FILE" ]; then
        info ".env already exists — leaving it untouched."
        return 0
    fi

    ask DOMAIN "Public hostname for the app (no scheme, e.g. pay.example.com)" ""
    [ -n "$DOMAIN" ] || die "DOMAIN is required (e.g. pay.example.com). Re-run with DOMAIN=... set."
    ask TON_API_KEY "TON API key (https://tonconsole.com)" ""
    [ -n "$TON_API_KEY" ] || die "TON_API_KEY is required. Re-run with TON_API_KEY=... set."

    info "Generating secrets..."
    SECRET_KEY_BASE="$(gen_secret)"
    POSTGRES_PASSWORD="$(gen_password)"

    cp "$INSTALL_DIR/.env.example" "$ENV_FILE"
    # Rewrite the placeholder lines; keep comments and other defaults.
    tmp="$ENV_FILE.tmp"
    while IFS= read -r line || [ -n "$line" ]; do
        case "$line" in
            DOMAIN=*)            printf 'DOMAIN=%s\n' "$DOMAIN" ;;
            POSTGRES_PASSWORD=*) printf 'POSTGRES_PASSWORD=%s\n' "$POSTGRES_PASSWORD" ;;
            SECRET_KEY_BASE=*)   printf 'SECRET_KEY_BASE=%s\n' "$SECRET_KEY_BASE" ;;
            TON_API_KEY=*)       printf 'TON_API_KEY=%s\n' "$TON_API_KEY" ;;
            *)                   printf '%s\n' "$line" ;;
        esac
    done < "$ENV_FILE" > "$tmp"
    mv "$tmp" "$ENV_FILE"
    chmod 600 "$ENV_FILE"
    info "Wrote $ENV_FILE"
}

deploy() {
    cd "$INSTALL_DIR"
    info "Building and starting services (this can take several minutes)..."
    dc up -d --build
    info "Deployment finished."
    cat <<EOF

  Red Diamond is up.

  App:        https://$DOMAIN   (Caddy obtains a TLS certificate automatically —
              DNS for $DOMAIN must already point to this machine, ports 80/443 open)
  Manage:     cd $INSTALL_DIR && docker compose ps / logs -f / down
  Backups:    daily pg_dump into the 'backups' volume (BACKUP_* in .env)

EOF
}

detect_os

if check_docker; then
    info "Docker already installed and running."
else
    install_docker
fi
ensure_compose
clone_repo
setup_env
deploy
