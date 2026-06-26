# WidCup Web — TODO

## Banco de Dados / Schema
- [x] Tabela `waitlist` (id, name, email, country, language, ip, source, status, createdAt, updatedAt)
- [x] Tabela `app_files` (id, platform, filename, fileKey, fileUrl, version, size, status, uploadedAt)
- [x] Tabela `email_queue` (id, waitlistId, type, status, sentAt, errorMsg, attempts)
- [x] Tabela `system_logs` (id, level, type, message, ip, userAgent, createdAt)
- [x] Tabela `app_settings` (id, key, value, updatedAt)
- [x] Tabela `download_stats` (id, platform, fileId, ip, userAgent, downloadedAt)
- [x] Tabela `admin_sessions` (id, token, ip, userAgent, expiresAt, createdAt)

## Backend — tRPC Routers
- [x] Router `admin` com autenticação por Admin Key (sem OAuth)
- [x] Router `waitlist` — cadastro público, validação, deduplicação, rate limiting
- [x] Router `adminWaitlist` — listagem, paginação, busca
- [x] Router `adminFiles` — upload APK/AAB/IPA, histórico de versões, delete
- [x] Router `adminEmails` — fila, status, reenvio, stats
- [x] Router `adminSettings` — CRUD de configurações
- [x] Router `adminLogs` — registro e consulta de logs com filtros
- [x] Router `downloads` — registro de downloads, estatísticas
- [x] Router `adminPublish` — publicação atômica, envio de emails em lote
- [x] Router `adminHealth` — status do servidor, banco, emails, storage
- [x] Router `dashboard` — métricas consolidadas em tempo real
- [x] Router `appStatus` — status público do app para landing page
- [x] Serviço de email (confirmação + lançamento) com template HTML

## Landing Page (Pública)
- [x] Navbar com logo, links de navegação e botão dinâmico
- [x] Hero Section com mockup do app, slogan e CTAs
- [x] Seção de notificação de lançamento (formulário de cadastro inline)
- [x] Seção de Recursos (6 cards com ícones)
- [x] Seção de Screenshots (6 cards)
- [x] Seção de Estatísticas (64 partidas, 48 seleções, etc.)
- [x] Seção Roadmap + Sobre o Projeto
- [x] Seção FAQ com accordion
- [x] Footer completo com links e redes sociais
- [x] Comportamento dinâmico: estado "Em Desenvolvimento" → exibe lista de espera
- [x] Comportamento dinâmico: estado "Pré-Lançamento" → exibe contador regressivo
- [x] Comportamento dinâmico: estado "Publicado" → exibe botões de download
- [x] Formulário de lista de espera com validação e feedback visual
- [x] Proteção anti-spam (rate limiting no backend)
- [x] Status pill dinâmico no hero (Em Desenvolvimento / Pré-Lançamento / Disponível)

## Painel Administrativo
- [x] Página de login com Admin Key (rota /admin/login)
- [x] Layout do painel com sidebar conforme design
- [x] Dashboard com cards de métricas (usuários, emails, downloads, status)
- [x] Gráfico de cadastros dos últimos 30 dias
- [x] Tabela de últimos cadastros
- [x] Status do sistema (servidor, banco, API, emails, site)
- [x] Arquivos enviados (Android/iOS) com botões de upload
- [x] Resumo rápido e ações rápidas
- [x] Logs recentes no dashboard
- [x] Página Lista de Espera com paginação e busca
- [x] Página Emails com fila, status e reenvio
- [x] Página Uploads com cards Android/iOS e histórico
- [x] Página Lançamento com modal de confirmação e progresso
- [x] Página Analytics com gráficos detalhados
- [x] Página Logs do Sistema completa com filtros
- [x] Página Status do Sistema com health checks em tempo real
- [x] Página Configurações com formulários editáveis
- [x] Página Sobre

## Sistema de Publicação
- [x] Modal de confirmação detalhado antes de publicar
- [x] Progresso visual durante publicação
- [x] Disparo automático de emails ao publicar (fila em lotes de 10)
- [x] Atualização automática da Landing Page ao publicar
- [x] Registro de log da publicação

## Sistema de Emails
- [x] Email de confirmação de cadastro na lista de espera
- [x] Email de lançamento para todos os usuários cadastrados
- [x] Fila de envio em lotes com controle de status
- [x] Template HTML responsivo para emails

## Testes
- [x] Testes do router admin (autenticação Admin Key)
- [x] Testes do sistema de logout

## Ajustes Finais
- [x] Responsividade completa (mobile, tablet, desktop)
- [x] Animações suaves (framer-motion)
- [x] Configuração de variáveis de ambiente (Admin Key)
- [x] Status pill dinâmico no hero baseado no estado do app
- [ ] Checkpoint final e push para GitHub
