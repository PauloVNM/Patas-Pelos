# 🐾 Patas & Pelos

<div align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="JavaScript" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
</div>

<br>

> **Sistema Web de Autoatendimento e Agendamento para Clínica Veterinária**

Um sistema web completo projetado para otimizar o fluxo de atendimento de clínicas veterinárias, eliminando gargalos telefônicos através do agendamento online. O projeto contempla desde o portal do cliente (tutor) até o painel administrativo da recepção.

---

## ✨ Principais Funcionalidades

*   **👥 Gestão de Tutores e Pets:** Cadastro de clientes com limite arquitetural de até 3 animais por conta.
*   **📅 Agendamento Inteligente:** Fluxo de reserva de banhos e consultas com validação de horários concorrentes.
*   **🛡️ Proteção contra Inadimplência:** Bloqueio automático de novos agendamentos para clientes com histórico de faltas não justificadas (`MISSED_UNPAID`).
*   **🔔 Notificações Multicanal:** Disparo automático de e-mails em HTML e mensagens simuladas de WhatsApp nas mutações de status do agendamento.
*   **⚙️ Painel da Recepção:** Dashboard exclusivo para administradores confirmarem, alterarem e finalizarem os atendimentos do dia.

---

## 🛠️ Tecnologias Utilizadas

Para garantir controle, previsibilidade e simplicidade estrutural, o projeto evita abstrações prematuras e *over-engineering*:

*   **Back-end:** [Node.js](https://nodejs.org/) orquestrando rotas com o microframework [Express.js](https://expressjs.com/).
*   **Front-end:** Interface nativa e leve com **HTML5**, **CSS3** (responsivo com CSS Grid/Flexbox) e **Vanilla JavaScript** (Fetch API).
*   **Banco de Dados:** [PostgreSQL](https://www.postgresql.org/) (sem ORM, utilizando consultas em SQL puro com parâmetros preparados para máxima segurança e controle).
*   **Integrações Wrapper:** APIs REST centralizadas no servidor (Server-to-Server) utilizando [Twilio](https://www.twilio.com/) (WhatsApp Sandbox) e [EmailJS](https://www.emailjs.com/) (Disparo de E-mails).

---

## 🚀 Como Executar o Projeto Localmente

As instruções abaixo assumem o uso de um ambiente **Debian/Linux** como sistema principal de desenvolvimento.

### 1. Pré-requisitos
*   Node.js instalado na máquina.
*   Servidor PostgreSQL rodando localmente na porta nativa `5432`.

### 2. Configuração do Banco de Dados
1. Acesse seu terminal e conecte-se ao PostgreSQL:
   ```bash
   sudo -u postgres psql
   ```
2. Crie o banco de dados do projeto:
   ```sql
   CREATE DATABASE patas_pelos_dev;
   \c patas_pelos_dev
   ```
3. Execute o script de criação de tabelas (`migrations`) localizado na sua documentação em `[docs/database.md](./docs/database.md)`. Você pode salvar o conteúdo DDL em um arquivo `init.sql` e executá-lo via terminal:
   ```bash
   psql -U seu_usuario_postgres -d patas_pelos_dev -f init.sql
   ```

### 3. Instalação e Variáveis de Ambiente
1. Clone este repositório e acesse a pasta do projeto:
   ```bash
   git clone <url-do-repositorio>
   cd patas_pelos
   ```
2. Instale as dependências do Node.js:
   ```bash
   npm install
   ```
3. Crie um arquivo oculto chamado `.env` na raiz do projeto e configure suas credenciais. Utilize o modelo abaixo:

   **`.env.example`**
   ```env
   # Configurações do Servidor
   PORT=3000

   # Configurações do Banco de Dados (PostgreSQL)
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=patas_pelos_dev
   DB_USER=seu_usuario_postgres
   DB_PASSWORD=sua_senha_postgres

   # Segurança (Sessão)
   JWT_SECRET=adicione_uma_chave_aleatoria_e_segura_aqui

   # Credenciais Twilio (WhatsApp Sandbox)
   TWILIO_ACCOUNT_SID=seu_account_sid
   TWILIO_AUTH_TOKEN=seu_auth_token
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

   # Credenciais EmailJS
   EMAILJS_SERVICE_ID=seu_service_id
   EMAILJS_TEMPLATE_ID=seu_template_id
   EMAILJS_PUBLIC_KEY=sua_public_key
   EMAILJS_PRIVATE_KEY=sua_private_key
   ```

### 4. Iniciando a Aplicação
Com o banco configurado e as credenciais salvas, inicie o servidor:

```bash
npm start
# ou
node src/server.js
```

O servidor Express levantará a API e servirá os arquivos estáticos simultaneamente. Acesse no seu navegador:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📂 Estrutura do Projeto

O código-fonte segue o padrão arquitetural de camadas desacopladas (Routers, Controllers, Services e Repositories). Consulte a pasta `[docs/](./docs)` para ler as decisões arquiteturais e contratos de domínio detalhados.

```text
patas_pelos/
├── public/                 # Interface do Cliente (HTML/CSS/Vanilla JS)
│   ├── admin/              # Painel restrito da recepção
│   ├── css/                # Folhas de estilo modulares
│   └── js/                 # Lógica de consumo da API e persistência no navegador
├── src/                    # Lógica do Servidor Node.js
│   ├── config/             # Gerenciamento do Pool do PostgreSQL
│   ├── controllers/        # Controladores de requisições HTTP
│   ├── middlewares/        # Interceptadores (Validação JSON, Autenticação JWT e Roles)
│   ├── repositories/       # Queries isoladas em SQL puro
│   ├── routes/             # Definição de endpoints do Express
│   ├── services/           # Regras de Negócio Puras (Limite de Pets, Dívidas, Mensageria)
│   ├── app.js              # Inicialização do Express
│   └── server.js           # Ponto de entrada (Bootstrap)
└── docs/                   # Documentação detalhada da arquitetura e contratos (ADRs, API, etc.)
```