#!/usr/bin/env bash
# Run on the existing OpenCloudOS host as root, after uploading the Git archive.
set -euo pipefail
commit=${1:?Usage: release.sh full-commit-sha}
[[ "$commit" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid commit'; exit 1; }
[[ $(id -u) == 0 ]] || { echo 'Run as server administrator'; exit 1; }
exec 9>/opt/fanren/deploy.lock
flock -n 9 || { echo 'Another deployment is running'; exit 1; }
source_dir=/opt/fanren/builds/$commit
runtime=/opt/fanren/releases/$commit
archive=/opt/fanren/incoming/$commit.tar.gz
test -f "$archive"
test ! -e "$runtime" || { echo 'This release already exists; use its current symlink to roll back'; exit 1; }
test -L /opt/fanren/current
previous=$(readlink -f /opt/fanren/current)
[[ "$previous" == /opt/fanren/releases/* ]] || exit 1
install -d -o fanren -g fanren "$source_dir"
tar -xzf "$archive" -C "$source_dir"
chown -R fanren:fanren "$source_dir"
cd "$source_dir"
runuser -u fanren -- env PATH=/usr/local/bin:/usr/bin:/bin /usr/bin/node-22 /usr/lib/node_modules_22/npm/bin/npm-cli.js ci --prefer-offline --no-audit --no-fund
runuser -u fanren -- env PATH=/usr/local/bin:/usr/bin:/bin NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1200 /usr/bin/node-22 node_modules/next/dist/bin/next build
mkdir "$runtime"
cp -a .next/standalone/. "$runtime/"
cp -a public "$runtime/public"
cp -a .next/static "$runtime/.next/static"
mkdir -p "$runtime/.next/cache"
printf '{"commit":"%s","deployedAt":"%s"}\n' "$commit" "$(date -u +%FT%TZ)" > "$runtime/public/version.json"
chown -R root:root "$runtime"
chown -R fanren:fanren "$runtime/.next/cache"
test -f "$runtime/server.js"
nginx -t
ln -s "$runtime" /opt/fanren/current.next
mv -Tf /opt/fanren/current.next /opt/fanren/current
rollback() {
  ln -s "$previous" /opt/fanren/current.rollback
  mv -Tf /opt/fanren/current.rollback /opt/fanren/current
  systemctl restart fanren
  echo "Rolled back to $previous"
}
trap rollback ERR
systemctl restart fanren
healthy=false
for attempt in {1..20}; do
  if curl -fsS http://127.0.0.1:3000/version.json | grep -q "$commit" && curl -fsS -o /dev/null http://127.0.0.1:3000/game; then healthy=true; break; fi
  sleep 1
done
test "$healthy" = true
trap - ERR
printf '%s %s previous=%s\n' "$(date -u +%FT%TZ)" "$commit" "$previous" >> /opt/fanren/deployments.log
echo "Deployed $commit; previous=$previous"
