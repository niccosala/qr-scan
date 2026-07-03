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

Prima del primo deploy con `wrangler deploy`, completa una di queste due opzioni su Cloudflare:

- registra il sottodominio `workers.dev` dell'account dalla pagina Workers onboarding;
- oppure aggiungi una route custom nel file `wrangler.jsonc`, se vuoi pubblicare su un dominio gia gestito da Cloudflare.

Se Cloudflare ti chiede `Build command` e `Deploy command`, usa:

```text
Build command: npm install --prefix frontend && npm run build --prefix frontend
Deploy command: npx wrangler deploy
```

Il deploy usa `wrangler.jsonc`: pubblica `frontend/dist` come asset statici e serve l'endpoint backend:

```text
POST /api/submit
```

Se il deploy fallisce con `You need to register a workers.dev subdomain`, vai su:

```text
Workers & Pages -> Overview -> Start building / Workers onboarding
```

e registra il sottodominio `workers.dev`. In alternativa, configura una route su un dominio Cloudflare, ad esempio:

```jsonc
"routes": [
  {
    "pattern": "qr.tuodominio.it/*",
    "zone_name": "tuodominio.it"
  }
]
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
