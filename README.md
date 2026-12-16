# Agência Valen — página comercial, funil de aplicação e CRM

- `/` página comercial
- `/aplicacao` funil de aplicação (7 etapas)
- `/privacidade` aviso de privacidade
- `/admin` CRM (quadro e planilha), `/admin/metricas`, `/admin/pagina` (vídeo da página), com login da equipe em `/auth`

Stack: TanStack Start + React + Tailwind, servidor Node.js e banco **MySQL/MariaDB** (Hostinger).
Migrado do Lovable em dez/2026: o banco saiu do Supabase e o login passou a ser e-mail + senha próprio.

## Rodar no computador

Precisa de Node.js 20+ e de um MySQL/MariaDB acessível.

```sh
npm install
cp .env.example .env     # preencha DB_* e ADMIN_*
npm run dev              # http://localhost:3000
```

As tabelas são criadas sozinhas no primeiro acesso ao banco. O primeiro acesso da equipe é criado com
`ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Publicar na Hostinger (hospedagem Business ou Cloud, app Node.js)

1. **Banco:** hPanel → Bancos de dados → crie um banco MySQL e um usuário. Anote nome, usuário e senha.
2. **App:** hPanel → Sites → Adicionar site → **Node.js** → importar do GitHub (`adm-agenciavalen/aplicacao`).
   - Comando de build: `npm run build`
   - Arquivo de entrada / start: `.output/server/index.mjs` (ou `npm start`)
   - Versão do Node: 20 ou 22
3. **Variáveis de ambiente:** cadastre as de `.env.example` (`DB_HOST=localhost`, `DB_NAME`, `DB_USER`,
   `DB_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`).
4. **Domínio:** aponte `agenciavalen.com.br` para o app (hoje ele aponta para o Lovable). Ative o SSL.
5. Acesse `/auth`, entre com o e-mail e a senha do passo 3 e confira o CRM.

## Equipe

Para dar acesso a mais alguém (ou trocar uma senha), com o `.env` configurado:

```sh
npm run create-admin -- pessoa@agenciavalen.com.br "senha-com-8-ou-mais"
```

## Testes

```sh
npm test
```
