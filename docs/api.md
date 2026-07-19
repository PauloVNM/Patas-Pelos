# API Contract (Contrato de Comunicação Externa)

Este documento especifica a interface de comunicação da aplicação "Patas & Pelos", detalhando a URL base, os mecanismos de autenticação, os endpoints disponíveis, a padronização de erros e a integração segura das APIs externas de mensageria (Twilio e EmailJS) centralizadas no back-end[cite: 2, 4].

---

## 1. Overview (Visão Geral)

A API do sistema funciona localmente sob o padrão arquitetural REST, trafegando dados exclusivamente no formato JSON.

* **Base URL (Local):** `http://localhost:3000/api`[cite: 4]
* **Headers Padrão:**
  * `Content-Type: application/json`
  * `Accept: application/json`

---

## 2. Authentication (Autenticação)

O controle de acesso é realizado via tokens baseados em cabeçalho HTTP (Bearer Token). 
* Após um login bem-sucedido, o cliente recebe um token de sessão gerado pelo back-end.
* Todas as requisições subsequentes para rotas protegidas (sejam de clientes ou de administradores) devem incluir o token no cabeçalho da requisição.

**Exemplo de Cabeçalho de Autenticação:**
```http
Authorization: Bearer <TOKEN_DE_SESSAO_AQUI>
```

### 2.1. Diagrama de Sequência de Autenticação (diagram: sequence)

O fluxo abaixo ilustra como a interface web estática interage com o back-end em Express e com o banco de dados PostgreSQL para autenticar o usuário de forma segura, validando a senha criptografada sem expor dados sensíveis no front-end[cite: 4].

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente (Navegador)
    participant API as Back-end (Express)
    participant Banco as Banco de Dados (PostgreSQL)
    
    Cliente->>API: POST /api/auth/login {email, password}
    API->>Banco: SELECT * FROM users WHERE email = $1
    Banco-->>API: Retorna dados do usuário e password_hash
    API->>API: Valida senha em texto limpo contra password_hash (bcrypt)
    
    alt Credenciais Válidas
        API->>API: Gera Token de Sessão (Bearer Token)
        API-->>Cliente: 200 OK { token, user: { id, role } }
    else Credenciais Inválidas
        API-->>Cliente: 401 Unauthorized { status: "error", message: "E-mail ou senha inválidos." }
    end
```

---

## 3. Endpoints Public (Rotas Abertas e do Cliente)

Esta seção lista as rotas acessíveis sem autenticação (como login) e rotas acessíveis por clientes comuns autenticados (`UserRole = CLIENT`)[cite: 3].

### 3.1. Autenticação e Registro (Acesso Público)
* **`POST /auth/register`** -> Cadastra uma nova conta de cliente[cite: 3].
  * **Payload (Request):**
    ```json
    {
      "name": "Paulo Victor",
      "email": "paulo@example.com",
      "phone": "92999999999",
      "password": "SenhaSegura123"
    }
    ```
  * **Response (201 Created):**
    ```json
    {
      "id": "e3b0c442-98fc-11e6-9c9d-168fc8910121",
      "name": "Paulo Victor",
      "email": "paulo@example.com"
    }
    ```

* **`POST /auth/login`** -> Realiza a autenticação do usuário[cite: 3].
  * **Payload (Request):**
    ```json
    {
      "email": "paulo@example.com",
      "password": "SenhaSegura123"
    }
    ```
  * **Response (200 OK):**
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "e3b0c442-98fc-11e6-9c9d-168fc8910121",
        "role": "CLIENT"
      }
    }
    ```

### 3.2. Gerenciamento de Pets (Requer Token - Perfil Cliente)
* **`POST /pets`** -> Cadastra um novo pet (Limite de até 3 animais por conta)[cite: 2].
  * **Payload (Request):**
    ```json
    {
      "name": "Rex",
      "species": "DOG",
      "breed": "Pastor Alemão",
      "age": 4
    }
    ```
  * **Response (201 Created):**
    ```json
    {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "name": "Rex",
      "status": "success"
    }
    ```

* **`GET /pets`** -> Retorna a lista de pets associados ao cliente autenticado.

### 3.3. Agendamento Online (Requer Token - Perfil Cliente)
* **`POST /appointments`** -> Solicita a reserva de um serviço (Validado contra inadimplência)[cite: 2].
  * **Payload (Request):**
    ```json
    {
      "petId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "serviceId": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "professionalId": "c7d8e9f0-a1b2-3c4d-5e6f-7a8b9c0d1e2f",
      "date": "2026-07-25",
      "timeSlot": "14:00"
    }
    ```
  * **Response (201 Created):**
    ```json
    {
      "id": "7b8c9d0e-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
      "status": "PENDING",
      "totalPrice": 120.00
    }
    ```

---

## 4. Endpoints Admin (Rotas Restritas da Recepção)

Rotas exclusivas protegidas pelo middleware `requireRole('ADMIN')`, acessíveis apenas por funcionários (Márcia e Roberto)[cite: 3].

* **`GET /appointments/today`** -> Retorna todos os agendamentos da clínica filtrados pelo dia atual.
* **`PATCH /appointments/:id/status`** -> Altera o estado do agendamento dentro da máquina de estados[cite: 3].
  * **Payload (Request):**
    ```json
    {
      "status": "CONFIRMED"
    }
    ```
  * **Response (200 OK):**
    ```json
    {
      "id": "7b8c9d0e-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
      "status": "CONFIRMED"
    }
    ```

---

## 5. Errors (Formato Padrão de Erro)

Caso uma regra de negócio seja violada (como tentativa de cadastrar o 4º pet ou agendar estando inadimplente), o back-end interceptará a requisição e retornará um formato consistente de erro[cite: 2, 4]:

* **Estrutura do JSON de Erro:**
  ```json
  {
    "status": "error",
    "message": "Descrição amigável do erro ocorrido."
  }
  ```

### Códigos HTTP mais comuns da API:
* `400 Bad Request`: Erros de sintaxe ou payloads incompletos.
* `401 Unauthorized`: Ausência ou invalidez do token de autenticação.
* `403 Forbidden`: Cliente tentando acessar rotas administrativas (`/api/appointments/today`).
* `422 Unprocessable Entity`: Violação de regras de negócio (Inadimplência ou Limite de Pets)[cite: 2].

---

## 6. External Integrations (Contrato de Mensageria no Back-end)

Para assegurar o isolamento das credenciais e chaves secretas do projeto local, a comunicação com as APIs externas de mensageria ocorre estritamente de servidor para servidor (Server-to-Server)[cite: 4]. O front-end nunca se comunica diretamente com o Twilio ou com o EmailJS.

### 6.1. Fluxo Interno de Integração
Quando o caso de uso `CreateAppointment` ou `HandleAppointmentLifecycle` é executado com sucesso e os dados são salvos no PostgreSQL, o back-end dispara chamadas HTTP assíncronas para os fornecedores externos[cite: 3, 4]:

```
[Cliente / Admin] ──> [API Express] ──(Persiste)──> [PostgreSQL]
                            │
                            ├──(Dispara HTTP)──> [Twilio API] ──> WhatsApp Cliente
                            └──(Dispara HTTP)──> [EmailJS API] ──> E-mail Cliente
```

### 6.2. Estrutura de Payload das Mensagens Externas

* **Integração Twilio (WhatsApp):**
  O back-end consome o endpoint oficial da API do Twilio enviando as credenciais protegidas via variáveis de ambiente (`process.env.TWILIO_AUTH_TOKEN`) e injeta no corpo o telefone do usuário registrado no banco de dados[cite: 4]:
  ```json
  {
    "from": "whatsapp:+14155238886",
    "to": "whatsapp:+5592999999999",
    "body": "Olá! Seu agendamento na clínica Patas & Pelos foi recebido e está PENDENTE de confirmação."
  }
  ```

* **Integração EmailJS (E-mail):**
  A requisição é despachada do back-end em Node.js para o endpoint da API do EmailJS. Ao centralizar no servidor, mantemos a chave privada (`process.env.EMAILJS_PRIVATE_KEY`) totalmente oculta do cliente web, eliminando a falha comum de segurança de expor tokens no front-end[cite: 4]:
  ```json
  {
    "service_id": "service_patas_pelos",
    "template_id": "template_confirmacao",
    "user_id": "user_public_key_a1b2",
    "accessToken": "CHAVE_PRIVADA_ISOLADA_NO_ENV",
    "template_params": {
      "client_name": "Paulo Victor",
      "client_email": "paulo@example.com",
      "appointment_details": "Consulta Veterinária em 25/07/2026 às 14:00"
    }
  }
  ```

---

## 7. Examples (Exemplos Práticos de Chamada Sem Sucesso)

### Exemplo: Tentativa de agendamento por cliente inadimplente (`MISSED_UNPAID`)[cite: 2]
* **Request:** `POST /api/appointments` com token de cliente bloqueado.
* **Response (422 Unprocessable Entity):**
  ```json
  {
    "status": "error",
    "message": "Agendamento bloqueado. Constam pendências financeiras por falta não justificada em atendimentos anteriores."
  }
  ```

### Exemplo: Tentativa de cadastro de pet acima do limite da conta (4º Pet)[cite: 2]
* **Request:** `POST /api/pets` enviado por cliente que já possui 3 pets salvos no PostgreSQL.
* **Response (422 Unprocessable Entity):**
  ```json
  {
    "status": "error",
    "message": "Limite de cadastros atingido. É permitido o registro de no máximo 3 pets por cliente."
  }
  ```