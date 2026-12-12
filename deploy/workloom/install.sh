#!/usr/bin/env bash
# Workloom one-command installer for a fresh Ubuntu server (e.g. Oracle Cloud Always Free, Ampere A1).
#
# Usage (on the server):
#   curl -fsSL https://raw.githubusercontent.com/dineshgupta0809-star/plane/workloom/deploy/workloom/install.sh | sudo bash
#
# Optional: set your own domain instead of the server's public IP
#   curl -fsSL ... | sudo WORKLOOM_ADDRESS=pm.example.com bash
#
# Run on your own laptop (Docker Desktop must be running), from inside the cloned repo:
#   bash deploy/workloom/install.sh --local      -> open http://localhost
set -euo pipefail

LOCAL=0
[ "${1:-}" = "--local" ] && LOCAL=1

REPO_URL="${WORKLOOM_REPO:-https://github.com/dineshgupta0809-star/plane.git}"
BRANCH="${WORKLOOM_BRANCH:-workloom}"
INSTALL_DIR="${WORKLOOM_DIR:-/opt/workloom}"

say() { echo -e "\n\033[1;34m==> $*\033[0m"; }

if [ "$LOCAL" = 1 ]; then
  command -v docker >/dev/null 2>&1 || { echo "Install and start Docker Desktop first: https://www.docker.com/products/docker-desktop/" >&2; exit 1; }
  docker info >/dev/null 2>&1 || { echo "Docker is installed but not running. Start Docker Desktop and try again." >&2; exit 1; }
  INSTALL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
  WORKLOOM_ADDRESS="${WORKLOOM_ADDRESS:-localhost}"
elif [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (use sudo)." >&2
  exit 1
fi

if [ "$LOCAL" = 0 ]; then

say "Installing base packages"
apt-get update -y
apt-get install -y ca-certificates curl git iptables-persistent openssl

if ! command -v docker >/dev/null 2>&1; then
  say "Installing Docker"
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker

# Building the apps needs memory; add swap if the server has none.
if ! swapon --show | grep -q .; then
  say "Adding 4 GB swap"
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Oracle's Ubuntu images block ports 80/443 in iptables by default.
say "Opening ports 80 and 443 in the server firewall"
for port in 80 443; do
  iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null || iptables -I INPUT 1 -p tcp --dport "$port" -j ACCEPT
done
netfilter-persistent save || true

say "Getting the Workloom code"
if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" fetch --depth 1 origin "$BRANCH"
  git -C "$INSTALL_DIR" checkout -B "$BRANCH" FETCH_HEAD
else
  git clone --depth 1 -b "$BRANCH" "$REPO_URL" "$INSTALL_DIR"
fi
fi # end server-only setup
cd "$INSTALL_DIR"

ADDRESS="${WORKLOOM_ADDRESS:-$(curl -fsS https://ifconfig.me || hostname -I | awk '{print $1}')}"
BASE="http://${ADDRESS}"

rand() { openssl rand -hex "${1:-24}"; }

if [ ! -f .env ]; then
  say "Creating configuration for ${BASE}"
  DB_PASS=$(rand 16); MQ_PASS=$(rand 16); S3_KEY=$(rand 10); S3_SECRET=$(rand 20)
  LIVE_SECRET=$(rand 24); SECRET_KEY=$(rand 32)

  cp .env.example .env
  cp apps/api/.env.example apps/api/.env

  setv() { # setv FILE KEY VALUE
    if grep -q "^$2=" "$1"; then sed -i "s|^$2=.*|$2=\"$3\"|" "$1"; else echo "$2=\"$3\"" >> "$1"; fi
  }

  for f in .env apps/api/.env; do
    setv "$f" POSTGRES_PASSWORD "$DB_PASS"
    setv "$f" RABBITMQ_PASSWORD "$MQ_PASS"
    setv "$f" AWS_ACCESS_KEY_ID "$S3_KEY"
    setv "$f" AWS_SECRET_ACCESS_KEY "$S3_SECRET"
    setv "$f" USE_MINIO 1
    setv "$f" AWS_S3_ENDPOINT_URL "http://plane-minio:9000"
  done

  setv apps/api/.env DEBUG 0
  setv apps/api/.env SECRET_KEY "$SECRET_KEY"
  setv apps/api/.env LIVE_SERVER_SECRET_KEY "$LIVE_SECRET"
  setv apps/api/.env CORS_ALLOWED_ORIGINS "$BASE"
  setv apps/api/.env WEB_URL "$BASE"
  setv apps/api/.env APP_BASE_URL "$BASE"
  setv apps/api/.env ADMIN_BASE_URL "$BASE"
  setv apps/api/.env SPACE_BASE_URL "$BASE"
  setv apps/api/.env LIVE_BASE_URL "$BASE"
  # DATABASE_URL in the example uses ${...} expansion, which docker env files don't do.
  setv apps/api/.env DATABASE_URL "postgresql://plane:${DB_PASS}@plane-db:5432/plane"
  setv apps/api/.env REDIS_URL "redis://plane-redis:6379/"

  cat > apps/live/.env <<EOF
PORT=3100
API_BASE_URL="http://api:8000"
WEB_BASE_URL="${BASE}"
LIVE_BASE_URL="${BASE}"
LIVE_BASE_PATH="/live"
LIVE_SERVER_SECRET_KEY="${LIVE_SECRET}"
REDIS_URL="redis://plane-redis:6379/"
EOF
else
  say "Keeping existing configuration (.env already exists)"
fi

say "Building and starting Workloom (first build can take 20-40 minutes)"
docker compose -f docker-compose.yml -f deploy/workloom/docker-compose.override.yml up -d --build

say "Done! Open ${BASE}/god-mode/ to create your admin account, then ${BASE} to start using Workloom."
echo "Re-run this script any time to update to the latest code."
