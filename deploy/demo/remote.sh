#!/usr/bin/env bash
# Runs on the demo VPS (Ubuntu 24.04) as root, from .github/workflows/demo.yml.
#   remote.sh setup <domain>        install Caddy + rsync, write the Caddyfile (idempotent)
#   remote.sh activate <release>    point /srv/synkopa-demo/current at an uploaded release, keep the last 5
set -euo pipefail
ROOT=/srv/synkopa-demo

case "${1:-}" in
  setup)
    domain="${2:?domain}"
    export DEBIAN_FRONTEND=noninteractive
    if ! command -v caddy >/dev/null || ! command -v rsync >/dev/null; then
      apt-get update -q
      apt-get install -y -q caddy rsync
    fi
    if command -v ufw >/dev/null && ufw status | grep -q '^Status: active'; then
      ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
    fi
    mkdir -p "$ROOT/releases" /var/log/caddy
    chown caddy:caddy /var/log/caddy
    sed "s|__DEMO_DOMAIN__|$domain|" /tmp/synkopa-demo.Caddyfile > /etc/caddy/Caddyfile.new
    caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile.new >/dev/null
    mv /etc/caddy/Caddyfile.new /etc/caddy/Caddyfile
    systemctl enable --now caddy >/dev/null
    systemctl reload caddy
    ;;
  activate)
    rel="${2:?release}"
    test -f "$ROOT/releases/$rel/index.html"
    chmod -R a+rX "$ROOT/releases/$rel"
    ln -sfn "releases/$rel" "$ROOT/current.new"
    mv -T "$ROOT/current.new" "$ROOT/current"
    # keep the five newest releases for a quick manual rollback
    ls -1dt "$ROOT"/releases/*/ | tail -n +6 | xargs -r rm -rf
    ;;
  *) echo "usage: remote.sh setup <domain> | activate <release>" >&2; exit 2 ;;
esac
