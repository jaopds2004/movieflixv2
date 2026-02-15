# MovieFlix - Lista de Tarefas

## Backend & Banco de Dados
- [x] Criar schema do banco de dados com tabelas: contents, favorites, watch_history, ratings, notifications
- [x] Gerar e aplicar migrations do banco de dados
- [x] Criar helpers de banco de dados para queries de conteúdo, favoritos, histórico e avaliações
- [x] Implementar integração com API EmbedMovies (playerflixapi.com)
- [x] Criar rotas tRPC para busca de conteúdo (por título, IMDB ID, TMDB ID)
- [x] Criar rotas tRPC para gerenciamento de favoritos
- [x] Criar rotas tRPC para histórico de visualização
- [x] Criar rotas tRPC para sistema de avaliações e comentários
- [x] Implementar sistema de notificações para novos conteúdos
- [x] Implementar sistema de recomendações personalizadas usando LLM

## Frontend & Interface
- [x] Configurar tema dark mode elegante com paleta de cores inspirada em Netflix/Prime Video
- [x] Criar componente de navegação principal com categorias (Filmes, Séries, Animes)
- [x] Criar página inicial (Home) com destaques e categorias
- [x] Criar página de listagem de Filmes
- [x] Criar página de listagem de Séries
- [x] Criar página de listagem de Animes
- [x] Criar componente de card de conteúdo reutilizável
- [x] Criar página de detalhes de conteúdo com player de vídeo
- [x] Implementar player de vídeo em iframe responsivo com controles fullscreen
- [x] Criar seletor de temporadas e episódios para séries
- [x] Implementar sistema de busca com filtros por categoria
- [x] Criar página de favoritos do usuário
- [x] Criar página de histórico de visualização
- [x] Implementar seção de avaliações e comentários nas páginas de detalhes
- [x] Criar página de recomendações personalizadas
- [x] Implementar notificações in-app para novos conteúdos

## Testes & Finalização
- [x] Criar testes unitários para rotas principais
- [x] Testar integração com API EmbedMovies
- [x] Testar responsividade em diferentes dispositivos
- [x] Verificar funcionalidade de autenticação e proteção de rotas
- [x] Criar checkpoint final

## Correções
- [x] Corrigir erro de tags <a> aninhadas nos componentes Link

## Painel Administrativo
- [x] Criar rotas tRPC para operações CRUD de conteúdos (admin only)
- [x] Criar rotas tRPC para gerenciamento de episódios
- [x] Criar página principal do painel admin
- [x] Criar formulário de adicionar/editar conteúdo
- [x] Criar interface de gerenciamento de episódios
- [x] Implementar validação e proteção de rotas admin
- [x] Testar todas as funcionalidades do painel admin

## Correções de Bugs
- [x] Corrigir getUserRating retornando undefined quando não há avaliação

## Sistema de Banners com Trailers
- [x] Criar tabela de banners no schema do banco de dados
- [x] Gerar e aplicar migration para tabela de banners
- [x] Criar rotas tRPC admin para CRUD de banners
- [x] Criar página de gerenciamento de banners no painel admin
- [x] Implementar exibição de banners na página inicial
- [x] Adicionar player de trailer do YouTube nos banners
- [x] Testar sistema completo de banners

## Melhorias de Banners - Autoplay
- [x] Implementar autoplay automático do trailer em background
- [x] Adicionar controle de mudo/som com ícone visual
- [x] Configurar trailer para iniciar mutado por padrão
- [x] Testar funcionalidade de autoplay e controle de áudio

## Ajustes de Interface dos Banners
- [x] Remover botão "Ver em Tela Cheia" para não interferir no vídeo
- [x] Reduzir tamanho do botão de mudo para ficar mais discreto
- [x] Testar visualização sem interferências

## Remoção de Sistema de Autenticação
- [x] Remover botões e links de login da Navbar
- [x] Remover verificações de autenticação das páginas
- [x] Tornar todas as funcionalidades públicas (favoritos, histórico, avaliações)
- [x] Ajustar rotas protectedProcedure para publicProcedure
- [x] Testar acesso completo sem login
- [ ] Exportar projeto completo em ZIP
