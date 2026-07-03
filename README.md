# QR Lead Form

Applicazione gratuita per raccogliere dati da un QR code e inviarli via email con Resend.

## Struttura

```text
frontend/              React + Vite
backend/functions/     Cloudflare Pages Functions
```

## Variabili ambiente backend

Configura queste variabili su Cloudflare Pages:

```text
RESEND_API_KEY=...
MAIL_TO=nikline9@gmail.com
MAIL_FROM=Promos Italia | Nuovo Lead <noreply@tuodominio.it>
```

`MAIL_FROM` deve usare un dominio verificato su Resend. In fase di test puoi usare il mittente indicato da Resend.

## Deploy Cloudflare Pages

Impostazioni consigliate:

```text
Framework preset: Vite
Build command: cd frontend && npm install && npm run build
Build output directory: frontend/dist
Functions directory: backend/functions
```

L'endpoint backend sara:

```text
POST /api/submit
```

## Sviluppo locale

```bash
cd frontend
npm install
npm run dev
```

Per testare anche le Pages Functions localmente serve Wrangler:

```bash
npm install -g wrangler
wrangler pages dev frontend/dist --functions backend/functions
```
