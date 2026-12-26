# Casa e Conforto — catálogo Cloudflare

Projeto inicial para Cloudflare Workers + D1 + R2. O painel fica em `/` e o catálogo público no mesmo endereço.

## Antes de publicar
- Não apague o HTML antigo nem o arquivo `.ccbackup`.
- O backup enviado foi reconhecido como `casa-conforto-full-backup` e contém os dados `cc_products`, `cc_categories` e `cc_home_slides`.
- A importação aceita o `.ccbackup` gzipado exportado pelo catálogo antigo e transfere as fotos base64 para o bucket R2.
- Configure `ADMIN_PASSWORD` e `SESSION_SECRET` como secrets do Worker. Não coloque senhas neste repositório.

## Recursos desta versão inicial
- Login administrativo por senha e sessão HttpOnly.
- CRUD básico de produtos, preço opcional, categorias/subcategorias, descrição, tecido, fios, fotos múltiplas e destaque.
- Importação do backup `.ccbackup`.
- D1 para produtos/configurações e R2 para fotografias.
- Catálogo público responsivo, filtros por categoria e link WhatsApp.
- Slides exibem a primeira configuração importada. Editor visual de slides, editor de acabamentos e recursos avançados ainda precisam ser concluídos antes de considerar o sistema finalizado.

## Configuração
1. Instale Node.js LTS e Git.
2. Na pasta do projeto: `npm install`.
3. Faça login: `npx wrangler login`.
4. Crie o D1: `npx wrangler d1 create casa-e-conforto-db`.
5. Copie o `database_id` retornado para `wrangler.toml`, substituindo `PREENCHER_APOS_CRIAR_O_D1`.
6. Crie o bucket: `npx wrangler r2 bucket create casa-e-conforto-fotos`.
7. Aplique a migração: `npx wrangler d1 migrations apply casa-e-conforto-db --remote`.
8. Defina segredos (escolha senhas fortes, não as envie no chat):
   - `npx wrangler secret put ADMIN_PASSWORD`
   - `npx wrangler secret put SESSION_SECRET` (use uma sequência aleatória longa, diferente da senha administrativa).
9. Teste: `npm run dev`.
10. Publique: `npm run deploy`.

## Conexão com GitHub
Envie o conteúdo desta pasta para a raiz do repositório `casa-e-conforto-catalogo`. Não envie `.ccbackup`, senhas ou arquivos de configuração pessoal.
Depois, a implantação pode ser feita com Wrangler ou configurada na integração Git da Cloudflare. Para o primeiro deploy, Wrangler é mais previsível porque o D1 precisa ser criado e o ID inserido antes.

## Limitações e cuidados
- Este é um primeiro esqueleto funcional, não um produto final auditado.
- A importação deve ser feita uma vez, após configurar D1/R2 e criar o usuário administrador.
- Teste primeiro em ambiente de desenvolvimento; confirme produtos e fotos antes de divulgar o endereço público.
- Não há recuperação de senha automática nem múltiplos usuários nesta versão.
