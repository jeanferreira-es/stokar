# Changelog — stokar-web

Segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/). A versão fica em `package.json`.

## 1.5.0 — 2026-12-02

### Adicionado
- Análise de uso com o **Umami**: páginas visitadas (ids das URLs trocados por `:id`, sem query string), identificação
  só por id e função, Core Web Vitals e eventos de negócio (solicitações, notas, estoque, oficina, conta, chat, tutorial)
  declarados no `useAction` com `event`/`eventData`, além de `acao_com_erro` quando uma ação falha.
- `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_SCRIPT_URL` e `VITE_UMAMI_DOMAINS` no `.env.example`. Sem o ID nada é carregado.

## 1.4.0 — 2026-11-14

### Adicionado
- Pagamento na solicitação: cartão **Pagamento** (a receber/pago), **Registrar pagamento** (forma, data e observação)
  e **Desfazer pagamento**; filtro **A receber / Pagas** e etiqueta na coluna Total da lista.
- Configurações → **Pagamento**: chave PIX (com validação por tipo), cidade da conta, instruções de pagamento e a regra
  opcional **Concluir só depois do pagamento** (com aviso no lugar do botão de concluir).
- Notificação de pagamento confirmado.

## 1.3.0 — 2026-11-13

### Adicionado
- Tutorial de primeiro acesso (driver.js): destaca o menu, o sininho, o tema e a conta, com textos por perfil
  (equipe, gestores e solicitantes). Abre sozinho uma vez por usuário e pode ser revisto em
  **menu da conta → Ver tutorial**, em **Mais** (celular) ou em **Configurações → Tutorial**.

## 1.2.0 — 2026-11-13

### Adicionado
- Botão de mostrar/ocultar a senha no login e no cadastro (`PasswordInput`).
- Cadastro: campo "Repita a senha".

## 1.1.0 — 2026-11-12

### Adicionado
- **Atendimento**: caixa de entrada e conversa para responder as mensagens enviadas pelos clientes no aplicativo.
- **Clientes**: cadastro de empresas e pessoas, veículos, acessos ao aplicativo, contratos e últimos serviços.
- **Contratos**: vigência, mensalidade, desconto e tabela de preços negociados.
- **Serviços e valores**: catálogo de serviços e tipos de serviço.
- **Notas de serviço**: lista, PDF e cancelamento; botão **Emitir nota** na solicitação concluída.
- Solicitação: cliente, veículo, contrato, serviços com valor, valor das peças, desconto e totais.
- Produto: preço de venda. Configurações: dados da oficina.

### Alterado
- A equipe pode editar a solicitação até a conclusão.
- O perfil de cliente (aplicativo) não acessa o site.

## 1.0.0

- Painel, produtos, movimentações, solicitações, cadastros, notificações e configurações.
