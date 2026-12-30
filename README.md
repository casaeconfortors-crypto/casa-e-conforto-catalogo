# Casa e Conforto — catálogo Cloudflare

## Estrutura
- Cloudflare Worker: `casa-e-conforto-catalogo`
- D1 binding: `DB` → `casa-e-conforto-db`
- R2 binding: `PHOTOS` → `casa-e-conforto-fotos`
- Assets: `public/`

## Secrets obrigatórios
Configure no ambiente Produção do Worker:
- `ADMIN_PASSWORD` (Secret)
- `SESSION_SECRET` (Secret; valor aleatório forte, com pelo menos 32 caracteres)

Não coloque os valores dos secrets neste arquivo nem no GitHub.

## Publicação
O repositório deve preservar os caminhos:
- `src/index.js`
- `public/app.js`
- `public/index.html`
- `migrations/0001_init.sql`
- `wrangler.toml`

O `wrangler.toml` deste pacote mantém os IDs e nomes de D1/R2 já utilizados no projeto. Não recrie os recursos existentes.

## Inicialização
Na primeira chamada a `/api/public` ou ao painel, o Worker cria as configurações padrão que estiverem ausentes e insere 18 produtos demonstrativos (um por subcategoria), somente se a tabela de produtos estiver vazia. Os produtos demonstrativos não têm preço; podem ser editados ou excluídos no painel.

## Funcionalidades
- Cadastro, edição e exclusão de produtos.
- Upload de múltiplas imagens para R2.
- Categoria, subcategoria, descrição, preço opcional, tecido, fios e acabamentos.
- Gerenciamento de categorias e subcategorias.
- Gerenciamento de tecidos e acabamentos.
- Três slides editáveis, com rotação automática de 3 segundos.
- Seleção de produtos em destaque.
- WhatsApp, Instagram, Facebook e texto institucional.
- Exportação e importação de backup JSON.

## Verificações realizadas nesta entrega
- Sintaxe JavaScript do Worker e do painel (`node --check`).
- Teste automatizado das rotas públicas e administrativas com D1 simulado: inicialização, 18 produtos demonstrativos, 5 categorias, 3 slides, login, leitura administrativa, gravação e persistência de produto.
- Verificação de IDs HTML duplicados e referências estáticas do painel.

Observação: os testes locais não substituem a validação final no ambiente Cloudflare com os recursos reais e os secrets da conta.
