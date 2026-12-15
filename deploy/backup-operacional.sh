#!/usr/bin/env bash
# Snapshot dos dados do Oneda CRM antes de uma alteração operacional.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
reports=data/automatic-reports
if [[ ! -s data.js || -L data.js || -L data || ! -d $reports || -L $reports ||
      ${CRM_REPORTS_DIR:-$PWD/$reports} != "$PWD/$reports" ]]; then
    echo "Confira data.js e a pasta real de relatórios antes de prosseguir." >&2
    exit 1
fi
previous=$(git rev-parse HEAD)
git merge-base --is-ancestor "$previous" origin/main
mkdir -p "$HOME/backups"
target=$(mktemp -d "$HOME/backups/oneda-crm-dados-$(date -u +%Y%m%d)-XXXXXXXX")
printf '%s\n' "$previous" > "$target/previous-commit"

# Lista explícita para evitar que novos diretórios de cache entrem no pacote.
list_files() {
    printf 'data.js\0'
    find data -maxdepth 1 -type f \( -name '*.csv' -o -name '*.json' \) -print0
    find "$reports" -type f \( -iname '*.pdf' -o -name '*.json' \) -print0
}
list_files | sort -z > "$target/files"
tar --create --gzip --file="$target/partial.tar.gz" --no-recursion --null --files-from="$target/files"
tar --compare --gzip --file="$target/partial.tar.gz"
list_files | sort -z | cmp "$target/files" -
mv "$target/partial.tar.gz" "$target/operational-before.tar.gz"
printf '%s\n' "$target/operational-before.tar.gz"
