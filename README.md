# Casa e Conforto — catálogo Cloudflare (versão consolidada)

## Inclui
- Catálogo público responsivo com identidade preto, branco e dourado.
- Painel protegido por `ADMIN_PASSWORD` e `SESSION_SECRET`.
- Produtos: criar, editar, excluir, preço opcional, descrição, categoria/subcategoria, tecido, fios, acabamentos, múltiplas fotos, destaque.
- Categorias e subcategorias editáveis.
- Classificações editáveis de tecidos e acabamentos.
- Três slides configuráveis, com rotação automática a cada 3 segundos e upload de imagem.
- Produtos em destaque configuráveis.
- WhatsApp com mensagem automática usando `{produto}`, Instagram, Facebook e texto institucional.
- Backup JSON completo e restauração.
- D1 para dados e R2 para imagens.

## Infraestrutura existente
O `wrangler.toml` mantém os bindings D1 `DB` e R2 `PHOTOS` já utilizados pelo Worker existente.

## Publicação
1. Substitua os arquivos do repositório pelos arquivos deste pacote, mantendo o `wrangler.toml` com os IDs e nomes de recursos já configurados.
2. Cloudflare Pages/Workers fará o deploy pelo GitHub.
3. Os secrets existentes `ADMIN_PASSWORD` e `SESSION_SECRET` devem permanecer configurados.
4. Não é necessário recriar D1 ou R2.

## Observações
- O cadastro de produtos aceita preço vazio.
- Fotos são redimensionadas no navegador e enviadas para o R2.
- O backup exportado é JSON e inclui produtos e configurações; imagens que já estão no R2 permanecem referenciadas por seus caminhos `/media/...`.
- Antes de divulgar, testar login, cadastro de produto, upload, edição, exclusão, slides, categorias, WhatsApp e backup.
