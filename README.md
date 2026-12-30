# Casa e Conforto — catálogo Cloudflare

Projeto para publicar catálogo público e painel administrativo no mesmo endereço, usando Cloudflare Workers, D1 e R2.

## Recursos implementados nesta versão
- Catálogo público responsivo com filtro por categoria e consulta via WhatsApp.
- Painel administrativo com autenticação por senha e sessão HttpOnly.
- Cadastro, edição e exclusão de produtos.
- Preço opcional, descrição, categoria, subcategoria, tecido, fios e acabamentos.
- Seleção de múltiplas fotografias; novas imagens são armazenadas no R2.
- Produtos em destaque.
- Edição de categorias, contato, WhatsApp, Instagram e conteúdo textual dos slides.
- Importação do backup `.ccbackup` no formato `casa-conforto-full-backup`, com envio das fotos em base64 ao R2.
- Banco D1 e bucket R2 vinculados pelo `wrangler.toml`.

## Antes de publicar
Não apague o catálogo antigo nem o backup `.ccbackup`. A importação deve ser feita depois da primeira publicação e da configuração dos secrets. O arquivo de backup não acompanha este ZIP.

## Configuração já presente
- D1: `casa-e-conforto-db`
- ID D1: `c1ceb035-7be6-48ab-825e-f1f05b770080`
- R2: `casa-e-conforto-fotos`
- Worker: `casa-e-conforto-catalogo`

## Segredos obrigatórios
O painel não aceitará login até que existam os dois secrets no Worker:
- `ADMIN_PASSWORD`: senha que será usada para entrar na Área administrativa.
- `SESSION_SECRET`: valor aleatório longo, diferente da senha.

Configure-os no terminal dentro desta pasta:
```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
```
O terminal solicitará os valores sem publicá-los no repositório. Não envie esses valores por mensagem.

## Instalação e publicação
Com Node.js LTS instalado e autenticação Cloudflare concluída:
```bash
npm install
npx wrangler d1 migrations apply casa-e-conforto-db --remote
npx wrangler deploy
```

O `package.json` inclui Wrangler e os comandos `npm run dev` e `npm run deploy`.

## Observações importantes
- O painel de slides permite editar o conteúdo em JSON; as imagens dos slides devem usar URL HTTPS pública ou caminho `/media/` já existente.
- Este projeto não inclui integração com domínio próprio.
- A primeira importação do backup deve ser conferida antes de divulgar o catálogo.
