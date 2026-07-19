# Backend (Detalhamento Técnico do Servidor)

Este documento descreve a arquitetura interna, a organização estrutural e os padrões de implementação do servidor Node.js (Express) do sistema "Patas & Pelos", servindo como guia de manutenção e desenvolvimento técnico[cite: 3, 4].

---

## 1. Structure (Estrutura de Pastas)

Para manter o projeto simples, previsível e com baixo acoplamento, adotamos uma arquitetura em camadas bem definida dentro do diretório `src/`. A separação física isola a entrada de dados, as regras de negócio e a persistência no banco de dados[cite: 4].

```text
src/
│
├── config/
│   └── database.js         # Configuração e pool de conexão com o PostgreSQL
│
├── routes/
│   ├── auth.routes.js      # Rotas de cadastro e login de usuários
│   ├── pet.routes.js       # Rotas de gerenciamento de pets
│   └── appointment.routes.js # Rotas do ciclo de vida dos agendamentos
│
├── controllers/
│   ├── auth.controller.js  # Captura inputs HTTP e direciona para os serviços
│   ├── pet.controller.js
│   └── appointment.controller.js
│
├── services/
│   ├── auth.service.js     # Validações lógicas, hash de senhas e regras de negócio
│   ├── pet.service.js
│   └── appointment.service.js
│
├── repositories/
│   ├── user.repository.js  # Consultas SQL brutas isoladas da lógica de negócio
│   ├── pet.repository.js
│   └── appointment.repository.js
│
├── middlewares/
│   ├── auth.middleware.js  # Validação de sessão e barreiras de acesso (Roles)
│   └── validator.middleware.js # Validação sintática de payloads
│
├── app.js                  # Inicialização do Express, middlewares globais e rotas
└── server.js               # Ponto de entrada (Bootstrap) do servidor HTTP local
```

---

## 2. Routing (Mapeamento de Rotas)

O Express gerencia o roteamento de forma modular através do `Express.Router`. As rotas atuam como a primeira linha de recebimento de requisições, mapeando caminhos HTTP diretamente para os métodos dos controladores (`Controllers`).

* **Desacoplamento:** Nenhuma lógica de validação ou regra de negócio reside nos arquivos de rotas; eles servem estritamente como um mapa de direcionamento de tráfego.
* **Ordem de Execução:** Uma rota intercepta a requisição, injeta os middlewares de validação/segurança necessários e, se aprovada, entrega o controle ao controlador correspondente.

### 2.1. Ciclo de Vida da Requisição (diagram: sequence)

O diagrama abaixo ilustra o fluxo macro de execução de uma chamada HTTP na API, demonstrando a passagem pelas camadas e a interceptação por middlewares até a persistência no PostgreSQL e o disparo da mensageria externa.

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente / Recepção
    participant Router as Express Router
    participant Middleware as Middlewares (Auth / Valid)
    participant Controller as Controller
    participant Service as Service
    participant Repository as Repository
    participant Database as PostgreSQL

    Cliente->>Router: Envia requisição HTTP (ex: POST /appointments)
    Router->>Middleware: Encaminha para validação de formato e token
    
    alt Token inválido ou Payload corrompido
        Middleware-->>Cliente: Retorna erro imediato (401 Unauthorized / 400 Bad Request)
    else Validação com sucesso
        Middleware->>Controller: Repassa o controle da requisição
        Controller->>Service: Invoca a lógica correspondente (ex: createAppointment)
        Service->>Repository: Solicita validação de regras (Pets/Inadimplência)
        Repository->>Database: Executa query SQL parametrizada
        Database-->>Repository: Retorna registros do banco
        
        alt Regra violada (Inadimplente ou > 3 Pets)
            Repository-->>Service: Dados dos registros
            Service-->>Controller: Lança exceção interna de negócio
            Controller-->>Cliente: Retorna erro lógico (422 Unprocessable Entity)
        else Fluxo de sucesso
            Service->>Repository: Solicita inserção do novo registro
            Repository->>Database: Executa comando INSERT parametrizado
            Database-->>Repository: Confirma persistência
            Service->>Service: Orquestra chamadas de mensageria (Twilio & EmailJS)
            Service-->>Controller: Retorna DTO com dados criados
            Controller-->>Cliente: Retorna resposta de sucesso (201 Created)
        end
    end
```

---

## 3. API Contract (Contratos de Comunicação)

Toda a comunicação entre o cliente web e o back-end ocorre através de payloads no formato JSON. Os contratos seguem os padrões REST clássicos:

### 3.1. Autenticação (`/api/auth`)
* `POST /register` -> Cria um novo cliente[cite: 3].
  * Body: `{ "name": "...", "email": "...", "phone": "...", "password": "..." }`[cite: 3]
  * Response (201 Created): `{ "id": "...", "name": "...", "email": "..." }`
* `POST /login` -> Autentica um usuário[cite: 3].
  * Body: `{ "email": "...", "password": "..." }`
  * Response (200 OK): `{ "token": "...", "user": { "id": "...", "role": "..." } }`

### 3.2. Pets (`/api/pets`)
* `POST /` -> Cadastra um pet para o cliente logado (Máximo 3 por conta).
  * Body: `{ "name": "...", "species": "DOG|CAT|OTHER", "breed": "...", "age": 3 }`[cite: 3]
  * Response (201 Created): `{ "id": "...", "name": "..." }`
* `GET /` -> Lista os pets do cliente logado.

### 3.3. Agendamentos (`/api/appointments`)
* `POST /` -> Solicita um agendamento (Bloqueado se inadimplente).
  * Body: `{ "petId": "...", "serviceId": "...", "professionalId": "...", "date": "YYYY-MM-DD", "timeSlot": "HH:MM" }`[cite: 3]
  * Response (201 Created): `{ "id": "...", "status": "PENDING", "totalPrice": 120.00 }`[cite: 3]
* `PATCH /:id/status` -> Altera o estado do agendamento (Exclusivo Admin)[cite: 3].
  * Body: `{ "status": "CONFIRMED|COMPLETED|CANCELLED|MISSED_UNPAID" }`[cite: 3]

---

## 4. Services (Camada de Lógica de Negócio)

A camada de `Services` é onde as regras puras do negócio são transformadas em código de aplicação. Ela isola o fluxo lógico da infraestrutura HTTP[cite: 4].

### Orquestração Crítica de Regras:
* **Validação de Inadimplência (`CreateAppointment`):** Antes de prosseguir com qualquer agendamento, o serviço consulta o repositório buscando registros com status `MISSED_UNPAID` associados ao `clientId`. Caso encontre, lança uma exceção de negócio imediatamente, impedindo a reserva[cite: 3].
* **Validação de Limite de Pets (`RegisterPet`):** O serviço chama o repositório para contar as instâncias ativas de animais do usuário. Se `count >= 3`, o fluxo é interrompido e um erro de validação de limite é disparado.
* **Mensageria Centralizada:** Ao finalizar o agendamento com sucesso no banco, o serviço dispara os métodos internos que encapsulam as APIs do Twilio e do EmailJS, centralizando os efeitos colaterais.

---

## 5. Data Access (Acesso a Dados)

Em alinhamento com a busca por simplicidade, controle e previsibilidade, o projeto **não utiliza ORMs complexos** (como Prisma ou Sequelize)[cite: 4]. O acesso aos dados é feito manualmente através de padrões de repositório (`Repositories`) utilizando o driver nativo `pg` (PostgreSQL Client).

* **Consultas Parametrizadas:** Todas as consultas são escritas em SQL puro e estruturadas obrigatoriamente usando parâmetros lógicos (ex: `SELECT * FROM users WHERE email = $1`). 
* **Segurança Lógica:** O uso estrito de consultas parametrizadas neutraliza completamente o risco de falhas graves de **SQL Injection**, garantindo a segurança do banco PostgreSQL em nível de código[cite: 4].
* **Connection Pool:** A conexão utiliza um pool gerenciado no arquivo `config/database.js` para reaproveitar conexões locais abertas, minimizando o custo operacional de abertura e fechamento de conexões na máquina local[cite: 4].

---

## 6. Middlewares (Interceptadores Globais)

Os middlewares agem como filtros de requisição que rodam antes de atingir os controladores.

* **`validateSchema`:** Valida sintaticamente se o corpo da requisição HTTP possui os campos obrigatórios (como validar se o e-mail enviado possui formato válido) antes de gastar recursos processando a lógica no banco de dados.
* **`authenticateToken`:** Intercepta as rotas protegidas, descriptografa o token de sessão enviado pelo cliente e injeta os dados do usuário autenticado (`req.user`) no fluxo da requisição.
* **`requireRole(allowedRoles)`:** Barreira de segurança baseada em perfis. Bloqueia requisições se o `req.user.role` não for condizente com o nível exigido (ex: impede que um cliente acesse URLs do painel administrativo da recepção)[cite: 3].

---

## 7. Error Handling (Tratamento de Exceções)

O servidor adota uma estratégia de tratamento centralizado de erros para garantir consistência e evitar vazamento de dados do sistema em falhas críticas.

* **Captura Global:** Toda a aplicação é protegida por um middleware de tratamento de erros genérico posicionado ao final da cadeia de rotas do Express (`app.use((err, req, res, next) => { ... })`).
* **Padronização de Resposta:** Erros disparados por validações de regras de negócio (como limite de pets estourado ou inadimplência detectada) geram respostas limpas com status HTTP `400 Bad Request` ou `422 Unprocessable Entity` contendo uma estrutura padronizada:
  ```json
  {
    "status": "error",
    "message": "Mensagem explicativa legível da regra de negócio violada."
  }
  ```
* **Proteção contra Vazamento de Logs:** Em caso de erros internos inesperados do servidor (status `500 Internal Server Error`), o stack trace técnico detalhado é impresso apenas no terminal do ambiente local Debian/Linux do desenvolvedor, enviando uma mensagem genérica de erro para o cliente externo[cite: 4]. Isso impede que detalhes de tabelas do PostgreSQL ou variáveis de ambiente sejam expostos a usuários mal-intencionados[cite: 4].