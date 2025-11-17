# Caryo MVP - Lista de Funcionalidades

## 1. Cadastro e Autenticação
- [x] Cadastro de usuário (passageiro) com nome, CPF, email, telefone, forma de pagamento
- [x] Cadastro de motorista com nome, CPF, CNH, dados do carro, forma de pagamento
- [x] Upload de documentos para motoristas
- [ ] Verificação de conta via SMS ou email (OTP)
- [x] Aceite obrigatório de Termos de Uso e Política de Privacidade
- [x] Sistema de assinatura mensal de R$200 para motoristas
- [x] Controle de status de assinatura (ativo/inativo)

## 2. Matching Geográfico e Solicitação de Corrida
- [ ] Integração com API de mapas (Google Maps)
- [x] Seleção de ponto de partida e destino pelo usuário
- [x] Cálculo automático de distância e preço (R$15 até 3km + R$0,80 a cada 100m)
- [x] Busca de motoristas em raio de 5km
- [x] Filtro por forma de pagamento compatível
- [x] Ordenação por proximidade e avaliação média
- [x] Exibição de até 3 motoristas disponíveis
- [x] Sistema de notificação push para motorista aceitar corrida

## 3. Sistema de Corridas
- [x] Geração de código único de 8 caracteres alfanuméricos
- [x] Vinculação automática de ID usuário, ID motorista, locais e data/hora
- [x] Exibição do código para motorista e usuário
- [x] Rastreamento de status da corrida
- [x] Confirmação de pagamento pelo usuário
- [x] Confirmação de recebimento pelo motorista
- [x] Registro de status "Finalizado"

## 4. Sistema de Avaliação
- [x] Notificação push para avaliação após término da corrida
- [x] Avaliação de 1 a 5 estrelas por ambas as partes
- [x] Justificativa opcional para avaliações
- [x] Justificativa obrigatória para avaliações < 3 estrelas
- [x] Geração automática de ticket de suporte para avaliações < 3 estrelas
- [x] Exibição de média de estrelas nas telas de matching
- [x] Armazenamento de justificativas apenas para suporte

## 5. Sistema de Suporte e Resolução de Conflitos
- [x] Abertura de ticket via botão "Suporte"
- [x] Campo obrigatório de código da corrida
- [x] Identificação automática de IDs envolvidos
- [x] Fluxo de disputa: motorista não recebeu pagamento
- [ ] Notificação ao usuário com prazo de 24h para comprovante
- [x] Upload de comprovante de pagamento
- [ ] Validação automática via OCR (nome, valor, CPF/CNPJ)
- [x] Fluxo de banimento por não comprovação de pagamento
- [x] Fluxo de abuso ou má conduta do motorista
- [x] Upload de provas (foto, vídeo, áudio)
- [x] Sistema de banimento imediato com B.O.
- [x] Encaminhamento de dados às autoridades
- [x] Geração de código único de ticket vinculado à corrida

## 6. Painel Administrativo Web
- [x] Login seguro para admin
- [x] Visualização de todos os tickets de suporte
- [x] Busca por ID da corrida, ID do usuário ou ID do motorista
- [x] Atualização de status de tickets (em análise, resolvido, banido, encaminhado)
- [x] Visualização de justificativas de avaliações < 3 estrelas
- [ ] Relatório de motoristas mais denunciados
- [ ] Relatório de usuários reincidentes
- [ ] Relatório de tempo médio de resposta
- [x] Relatório de assinaturas ativas/inativas

## 7. Infraestrutura de Notificações
- [x] Notificação push para verificação de conta
- [x] Notificação push para corrida disponível/aceita
- [x] Notificação push para início e fim da corrida
- [x] Notificação push para avaliação pendente
- [x] Notificação push para solicitação de comprovante em disputa
- [x] Notificação push para bloqueios ou banimentos
- [ ] Fallback via email quando push falhar

## 8. Gestão Financeira (Assinaturas)
- [x] Registro de status de assinatura (Ativo/Inativo)
- [x] Registro de data de pagamento e vencimento
- [x] Bloqueio de motoristas com assinatura expirada
- [x] Relatório mensal de receita (quantidade x R$200)

## 9. Segurança e LGPD
- [ ] Criptografia de dados armazenados
- [ ] Retenção de histórico por 12 meses
- [ ] Política de privacidade clara com aceite obrigatório
- [x] Garantia de não armazenamento de dados bancários
- [ ] Exportação de dados para autoridades em caso de B.O.

## 10. Interface do Usuário (Passageiro)
- [ ] Tela de cadastro de usuário
- [ ] Tela de login
- [ ] Tela principal com seleção de destino
- [ ] Tela de matching com motoristas disponíveis
- [ ] Tela de corrida ativa
- [ ] Tela de histórico de corridas
- [ ] Tela de avaliação
- [ ] Tela de suporte
- [ ] Seletor de idioma (PT-BR, EN, ES, RU)

## 11. Interface do Motorista
- [ ] Tela de cadastro de motorista
- [ ] Tela de login
- [ ] Tela de upload de documentos
- [ ] Tela principal com status de disponibilidade
- [ ] Tela de notificação de corrida disponível
- [ ] Tela de corrida ativa com código
- [ ] Tela de histórico de corridas
- [ ] Tela de avaliação
- [ ] Tela de suporte
- [ ] Tela de gerenciamento de assinatura
- [ ] Seletor de idioma (PT-BR, EN, ES, RU)

## 12. Design e UX
- [ ] Definir paleta de cores (Azul para usuário, Verde para motorista, Cinza para admin)
- [ ] Implementar layout minimalista e limpo
- [ ] Criar feedbacks visuais claros
- [ ] Implementar botões grandes e acessíveis
- [ ] Garantir textos curtos e objetivos
- [ ] Implementar design responsivo

## 13. Dados de Teste
- [ ] Criar dados simulados de usuários
- [ ] Criar dados simulados de motoristas
- [ ] Criar dados simulados de corridas
- [ ] Criar dados simulados de avaliações
- [ ] Criar dados simulados de tickets de suporte

## 14. Documentação
- [ ] Documentar endpoints REST da API
- [ ] Criar guia de uso do sistema
- [ ] Documentar fluxos principais
- [ ] Criar README do projeto


## 15. Integração Google Maps (Nova Solicitação)
- [x] Componente de mapa reutilizável
- [x] Busca de endereços com autocomplete
- [x] Cálculo de rotas entre origem e destino
- [x] Exibição de distância e tempo estimado
- [x] Página de solicitação de corrida para passageiro
- [x] Visualização de motoristas disponíveis no mapa
- [x] Página de corridas disponíveis para motorista
- [x] Backend para matching geográfico (raio de 5km)
- [x] Atualização de localização do motorista
- [x] Cálculo de preço baseado em rota real


## 16. Rastreamento em Tempo Real (Nova Solicitação)
- [x] Adicionar campos de localização atual ao schema de corridas
- [x] Endpoint para motorista atualizar localização durante corrida
- [x] Endpoint para passageiro obter localização atual do motorista
- [x] Página de acompanhamento de corrida para passageiro
- [x] Visualização do motorista no mapa em tempo real
- [x] Atualização automática de localização a cada 5 segundos
- [x] Cálculo de ETA (tempo estimado de chegada) atualizado
- [x] Página de corrida ativa para motorista
- [x] Indicador visual de status da corrida
- [x] Botões de ação (iniciar, completar corrida)


## 17. Sistema de Avaliações Detalhado (Nova Solicitação)
- [x] Atualizar schema de ratings com categorias específicas
- [x] Backend para validar regras de justificativa (3 estrelas obrigatória, 1-2 obrigatória + ticket)
- [x] Geração automática de ticket para avaliações 1-2 estrelas
- [x] Interface de avaliação para passageiro avaliar motorista
- [x] Categorias para motorista: pontualidade, direção, veículo, educação, pagamento
- [x] Interface de avaliação para motorista avaliar passageiro
- [x] Categorias para passageiro: comportamento, higiene, pontualidade, pagamento
- [x] Sistema de estrelas visual (1-5) com validação
- [x] Campo de justificativa com validação condicional
- [x] Página de histórico de avaliações no perfil do motorista
- [x] Página de histórico de avaliações no perfil do passageiro
- [x] Controle de visibilidade (justificativas de 1-2 estrelas só para admin)
- [x] Exibição de média de avaliações e total de avaliações
