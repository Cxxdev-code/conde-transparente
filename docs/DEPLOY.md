# Produção — como o site está no ar

## Visão geral

```
Visitante
   │
   ├─► https://condetransparente.netlify.app   (Netlify, grátis)
   │        site React compilado
   │        /api/*  ──repassa──►  VPS (arquivo site/public/_redirects)
   │
   └─► https://189-24-38-121.sslip.io          (direto na VPS)

VPS Hostinger (KVM 1, Campinas, Ubuntu 24.04, IP 189.24.38.121)
   Docker Compose em /opt/conde/deploy
   ├─ site     Caddy: entrega o site e faz HTTPS automático (Let's Encrypt)
   ├─ api      Spring Boot (Java 21), sem porta exposta
   ├─ banco    PostgreSQL 18, sem porta exposta, dados num volume
   └─ coletor  roda toda segunda às 6h (cron) e termina
```

| Item | Onde | Observação |
|---|---|---|
| VPS | Hostinger, plano KVM 1 **mensal** | 1 CPU, 4 GB de RAM, 50 GB. Backups semanais da Hostinger |
| Site principal | Netlify, projeto `condetransparente` | O plano grátis mostra o selo "Powered by Netlify" |
| Domínio grátis da VPS | `189-24-38-121.sslip.io` | O sslip.io transforma o IP em nome; o certificado é renovado pelo Caddy |
| Acesso SSH | só por chave: `C:\Users\Caina\.ssh\conde_vps` | Login por senha está desligado |
| Senha do banco | só no servidor, em `/opt/conde/deploy/.env` | Gerada aleatoriamente na instalação; nunca vai para o Git |

## Publicar uma atualização

Rode no **Git Bash**, dentro da pasta do projeto, a partir da `main` atualizada.

| O que mudou | Comando |
|---|---|
| Só o site (visual, textos, fotos) | `bash deploy/publicar-netlify.sh "o que mudou"` |
| API, banco, coletor ou config do servidor | `bash deploy/publicar.sh 189.24.38.121` |
| Os dois | rode os dois comandos |

- **`publicar-netlify.sh`** compila o site e envia para a Netlify. Precisa de `npx netlify-cli login` feito uma vez neste computador.
- **`publicar.sh`** compila o site, empacota `api/`, `coletor/`, `deploy/` e `site/dist`, envia para a VPS e roda `docker compose up -d --build`. O `.env` do servidor é preservado.

O pacote é montado com `git archive HEAD`: **só o que está commitado vai para o servidor**.

## Comandos úteis na VPS

```bash
ssh -i ~/.ssh/conde_vps root@189.24.38.121
cd /opt/conde/deploy

docker compose ps                                  # o que está rodando
docker compose logs -f api                         # logs da API ao vivo
docker compose logs site                           # logs do Caddy (HTTPS)
docker compose --profile coleta run --rm coletor   # roda o coletor agora
docker compose restart api                         # reinicia só a API
cat /var/log/conde-coletor.log                     # histórico do coletor automático
```

Para entrar no banco:

```bash
docker compose exec banco psql -U conde -d conde_transparente
```

## Instalar um servidor do zero

Se a VPS for recriada:

1. Na Hostinger, crie a VPS com **Ubuntu 24.04** e a chave pública `~/.ssh/conde_vps.pub`.
2. Envie e rode o instalador:
   ```bash
   scp -i ~/.ssh/conde_vps deploy/instalar-servidor.sh root@IP:/root/
   ssh -i ~/.ssh/conde_vps root@IP 'bash /root/instalar-servidor.sh'
   ```
   Ele instala o Docker, liga o firewall (portas 22, 80 e 443), cria 2 GB de swap, desliga o login por senha, gera o `.env` com senha aleatória e `DOMINIO=<ip>.sslip.io`, e agenda o coletor.
3. Publique com `bash deploy/publicar.sh IP`.
4. Carregue os dados com `docker compose --profile coleta run --rm coletor`. Leva uns 2 minutos.
5. Se o IP mudou, atualize o endereço da VPS em `site/public/_redirects` e publique na Netlify.

## Domínio próprio no futuro

1. Registre o domínio (por exemplo, `condetransparente.com.br` no Registro.br).
2. No painel de DNS do domínio, crie um registro **A** apontando para `189.24.38.121`.
3. No servidor, troque `DOMINIO=` no `/opt/conde/deploy/.env` pelo domínio novo e rode `docker compose up -d`. O Caddy pede o certificado sozinho.

## Problemas comuns

| Sintoma | O que verificar |
|---|---|
| Site abre, mas os números não carregam | `docker compose ps`: a API está `Up`? Veja `docker compose logs api` |
| A Netlify mostra erro nos dados | O endereço em `site/public/_redirects` aponta para a VPS certa? |
| Certificado HTTPS com erro | `docker compose logs site`. As portas 80 e 443 precisam estar abertas (`ufw status`) |
| Dados de um bimestre novo não aparecem | Veja `/var/log/conde-coletor.log`, ou rode o coletor na mão |
| Servidor lento ou sem memória | `free -h` e `docker stats`. A API está limitada a 512 MB de heap |

## Arquivos de deploy

| Arquivo | Para que serve |
|---|---|
| `api/Dockerfile` | Compila a API com Maven e gera uma imagem só com o Java 21 |
| `coletor/Dockerfile` | Imagem do coletor Python |
| `deploy/docker-compose.yml` | Define banco, API, site (Caddy) e coletor |
| `deploy/Caddyfile` | Site, repasse de `/api`, HTTPS, gzip, cache e rotas do React |
| `deploy/.env.example` | Modelo das variáveis (o `.env` real só existe no servidor) |
| `deploy/instalar-servidor.sh` | Prepara uma VPS nova (roda uma vez) |
| `deploy/publicar.sh` | Publica na VPS |
| `deploy/publicar-netlify.sh` | Publica o site na Netlify |
| `site/public/_redirects` | Regras da Netlify: repasse de `/api` e rotas do React |
