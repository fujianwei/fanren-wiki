#!/usr/bin/env bash
# Portable entry point: Bash, Git and OpenSSH; no local build or local asset cache.
set -euo pipefail
target=${1:?Usage: publish.sh root@host /path/to/private-key}
key=${2:?Private key file required}
[[ "$target" =~ ^[a-zA-Z0-9_.@:-]+$ ]] || exit 1
cd "$(git rev-parse --show-toplevel)"
git diff --quiet
git diff --cached --quiet
commit=$(git rev-parse HEAD)
work=$(mktemp -d)
archive=$work/$commit.tar.gz
trap 'rm -f -- "$archive"; rmdir -- "$work"' EXIT
git archive --format=tar.gz HEAD -o "$archive"
opts=(-i "$key" -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes)
if [[ -n ${SSH_KNOWN_HOSTS:-} ]]; then opts+=(-o "UserKnownHostsFile=$SSH_KNOWN_HOSTS"); fi
ssh "${opts[@]}" "$target" 'mkdir -p /opt/fanren/incoming'
scp "${opts[@]}" "$archive" "$target:/opt/fanren/incoming/$commit.tar.gz"
# The server executes the exact script in the uploaded committed archive.
ssh "${opts[@]}" "$target" "tar -xOf /opt/fanren/incoming/$commit.tar.gz deploy/release.sh | bash -s -- $commit"
