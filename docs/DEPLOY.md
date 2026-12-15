# Deploy do Oneda CRM

## Produção

- URL: `https://crm.136-248-111-213.sslip.io`
- VPS: Oracle, usuário `ubuntu`, IP `136.248.111.213`
- Diretório: `/home/ubuntu/apps/ONEDACRM`
- Processo: PM2 `oneda-crm-app`
- Health check: `/api/health`

## Dados que não podem ser substituídos

O diretório `data/` contém CSVs, snapshots e caches atualizados pela operação. Um deploy
de código deve abortar se o commit remoto trouxer alterações inesperadas nesses arquivos.
As regras do módulo Alertas são versionadas em `alerts-engine.js`; o arquivo legado
`data/alert_rules.json`, caso exista, não é carregado pelo aplicativo.

## Atualização segura

Use o histórico do GitHub para o código. Não arquive o checkout, fotos ou caches
na VPS. Preserve as imagens diárias, o índice e os caches ativos em disco e RAM.
Confirme a pasta de relatórios usada pelo PM2 antes do backup. O script espera
a pasta padrão e grava dados, PDFs, registros e SHA anterior em uma pasta privada
em `~/backups`. Interrompa o deploy se o backup falhar ou se os dados mudarem
durante a verificação. Só o arquivo `operational-before.tar.gz` indica conclusão.

```bash
cd /home/ubuntu/apps/ONEDACRM
set -e
git fetch origin main
git diff --name-only HEAD..origin/main
bash deploy/backup-operacional.sh
git pull --ff-only origin main
npm test
pm2 restart oneda-crm-app --update-env
pm2 save
curl -fsS https://crm.136-248-111-213.sslip.io/api/health
```

Antes do `git pull`, confirme que a relação de arquivos não inclui dados operacionais.
Reinicie somente `oneda-crm-app`; os demais aplicativos da VPS não fazem parte deste
deploy.

## Login administrativo

A senha não fica no Git nem no navegador. A VPS recebe somente o hash scrypt em
`CRM_ADMIN_PASSWORD_HASH`. Ao entrar, o servidor cria uma sessão de até 8 horas em um
cookie `HttpOnly`, `Secure` e `SameSite=Strict`.

Gere um hash compatível sem expor a senha no histórico do terminal:

```bash
node scripts/generate-admin-hash.js
```

Em produção, configure também `CRM_PUBLIC_ORIGIN` com a URL HTTPS exata e
`CRM_TRUST_PROXY=1` e `CRM_TRUSTED_PROXY_IPS=127.0.0.1,::1`, pois o Caddy local
encaminha o endereço real do cliente. O cabeçalho só é aceito quando a conexão imediata
vem desses endereços, evitando falsificação e mantendo o limite separado por usuário.

A chave anterior permanece temporariamente como recuperação em:

```text
/home/ubuntu/.config/oneda-crm/admin-token
```

O arquivo deve permanecer com permissão `600`. O PM2 recebe as variáveis
`CRM_ADMIN_PASSWORD_HASH` e, durante a transição, `CRM_ADMIN_TOKEN`; sua lista de
processos persistida mantém a configuração após reboot. Nunca copie senha, hash ou
chave para documentação, commit, log ou canal público.

## Rollback

Consulte `previous-commit` na pasta do backup operacional do deploy. Em publicações
antigas, confira também `/home/ubuntu/.config/oneda-crm/previous-commit`.
Recupere apenas os arquivos de código afetados pelo deploy a partir do GitHub.

Antes de qualquer rollback, faça backup dos dados operacionais e confirme o commit alvo.
Depois do rollback, rode os testes, reinicie somente `oneda-crm-app` e valide o health
check e as telas principais.
