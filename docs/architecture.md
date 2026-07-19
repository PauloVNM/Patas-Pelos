# Architecture (Visão Arquitetural Macro)

Este documento descreve a arquitetura em alto nível do sistema "Patas & Pelos", detalhando a divisão de responsabilidades entre o cliente, o servidor, o banco de dados e as integrações externas, bem como as estratégias de implantação e segurança adotadas para o ambiente acadêmico.

---

## 1. Overview (Visão Geral)

O sistema "Patas & Pelos" segue uma arquitetura clássica de Cliente-Servidor (Client-Server) em três camadas (Three-Tier Architecture). O ecossistema é projetado de forma desacoplada, onde uma interface de usuário leve consome serviços de uma API RESTful centralizada, que por sua vez gerencia a persistência em um banco de dados relacional. 

### 1.1. Diagrama de Componentes (diagram: component)

O diagrama abaixo ilustra a separação lógica e estrutural dos grandes blocos do sistema e como as fronteiras de comunicação se conectam localmente e externamente.

```mermaid
graph TD
    subgraph Cliente [Camada de Apresentação: Cliente Web]
        Browser[Navegador Web<br/>HTML5 / CSS3 / JS Puro]
    end

    subgraph Servidor [Camada de Aplicação: Ambiente Local]
        API[API Node.js / Express.js<br/>Validações & Regras de Negócio]
    end

    subgraph Dados [Camada de Persistência: Relacional]
        DB[(Banco PostgreSQL<br/>Porta 5432)]
    end

    subgraph Provedores [Serviços de Mensageria Externos]
        Twilio[API do Twilio<br/>Simulação WhatsApp]
        EmailJS[API do EmailJS<br/>Envio de E-mails]
    end

    %% Fluxos de Comunicação
    Browser <-- "Requisições HTTP REST (JSON)" --> API
    API <-- "Consultas SQL Parametrizadas" --> DB
    API -->|Protocolo HTTPS / Token Secret| Twilio
    API -->|Protocolo HTTPS / Private Key| EmailJS
```

### 1.2. Diagrama de Sequência Macro (diagram: sequence)

Este diagrama representa o fluxo dinâmico de comunicação entre as camadas durante a execução da principal atividade lúdica do sistema: a solicitação de um novo agendamento.

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente (Interface)
    participant F as Frontend (JS Nativo)
    participant B as Backend (Express)
    participant D as Banco (PostgreSQL)
    participant M as Mensageria (Provedores)

    C->>F: Preenche os dados e clica em "Agendar"
    F->>B: POST /api/appointments (Bearer Token + JSON Payload)
    Note over B: Middleware valida sessão e perfil.<br/>Service checa inadimplência e limite de pets.
    B->>D: Executa SELECT e INSERT parametrizados
    D-->>B: Retorna confirmação de persistência
    B->>M: Dispara chamadas de API (Twilio para WhatsApp & EmailJS)
    M-->>B: Resposta de sucesso do envio
    B-->>F: Retorna HTTP 201 (Status: PENDING + Preço Total)
    F-->>C: Limpa formulário e renderiza banner de sucesso na tela
```

---

## 2. Stack (Tecnologias Principais)

Para evitar complexidade desnecessária (*over-engineering*) e manter o controle total sobre o código, o projeto adota uma stack enxuta e direta:

* **Frontend:** HTML5, CSS3 e JavaScript puro (Vanilla JS).
* **Backend:** Node.js com o microframework Express.js.
* **Database:** PostgreSQL.
* **Integrations (Mensageria):** Twilio API (para simulação de WhatsApp) e EmailJS API (para disparo de e-mails de confirmação).

---

## 3. Backend (O Papel do Servidor)

O back-end em Node.js/Express atua como o motor central e o único guardião das regras de negócio do sistema. 

**Responsabilidades Macro:**
* **API REST:** Expor *endpoints* padronizados para o consumo do front-end.
* **Business Logic:** Processar as regras de inadimplência (`MISSED_UNPAID`), limite de pets por conta e gerenciar a máquina de estados do ciclo de vida dos agendamentos (`AppointmentStatus`).
* **Integrations Wrapper:** Isolar a comunicação com serviços de terceiros. As chamadas para o Twilio e EmailJS são feitas exclusivamente pelo servidor, garantindo que a lógica de notificação não dependa do cliente.

---

## 4. Frontend (O Papel da Interface)

O front-end atua como um "cliente burro" (*dumb client*), cuja única responsabilidade é a apresentação dos dados e a captura das interações do usuário.

**Responsabilidades Macro:**
* **UI/UX:** Renderizar as páginas de forma responsiva para smartphones e desktops utilizando CSS puro, sem a sobrecarga de frameworks como React ou Angular.
* **Event Handling:** Capturar submissões de formulários e cliques.
* **Data Fetching:** Comunicar-se com a API do back-end através da `Fetch API` nativa do navegador, tratando os retornos visuais (sucesso, *loading* ou erro) para o cliente e para a recepção.

---

## 5. Database (A Persistência)

Optou-se pelo PostgreSQL devido à sua robustez, gratuidade e forte suporte a restrições de integridade relacional.

**Responsabilidades Macro:**
* **Data Integrity:** Garantir que o limite de dados, a tipagem estrita (uso de Enums e UUIDs) e os relacionamentos lógicos (chaves estrangeiras) sejam mantidos de forma segura.
* **Single Source of Truth:** Atuar como a fonte única da verdade para o estado atual da clínica, impedindo que requisições concorrentes agendem o mesmo profissional no mesmo horário.

---

## 6. Security (Estratégia de Segurança)

Embora o sistema "Patas & Pelos" seja um MVP acadêmico, práticas profissionais de proteção foram adotadas para demonstrar maturidade técnica, enquanto outras foram abstraídas devido ao escopo local.

### 6.1. Proteções Implementadas
* **Credentials Isolation:** Chaves privadas de APIs externas (Twilio Auth Token e EmailJS Private Key) estão estritamente isoladas no back-end por meio de variáveis de ambiente (`.env`). Ao mover o EmailJS do front-end para o back-end, eliminamos o risco de interceptação de credenciais pelo navegador do cliente.
* **Password Hashing:** As senhas dos usuários são submetidas a funções de derivação criptográfica (*hash*) antes da persistência no banco de dados.
* **Backend Validation:** Nenhuma regra de negócio (como o limite de 3 pets ou o bloqueio de inadimplentes) confia exclusivamente na validação do front-end (HTML). O back-end é a barreira final de verificação.

### 6.2. Trade-offs Acadêmicos (Riscos Aceitos)
Por se tratar de um ambiente focado em demonstração local:
* **Ausência de SSL/TLS:** A comunicação ocorrerá via protocolo HTTP padrão, uma vez que certificados HTTPS não são práticos de se configurar e manter em um ambiente *localhost* temporário.
* **Rate Limiting e WAF:** Não foram implementadas proteções contra ataques de força bruta, negação de serviço (DDoS) ou *Web Application Firewalls*, por não refletirem o cenário de risco da apresentação escolar.

---

## 7. Deployment (Implantação e Execução)

O sistema foi arquitetado para execução local (*Localhost*). A implantação do ambiente de demonstração acadêmica segue os padrões de um ambiente de desenvolvimento Linux/Debian.

* **Database Service:** O PostgreSQL deve estar rodando localmente (porta nativa `5432`), alimentado pelo script SQL de inicialização e migrações do projeto.
* **Backend Runtime:** A API Express será executada localmente via Node.js (ex: `http://localhost:3000`), exigindo a configuração prévia do arquivo `.env` com as credenciais do banco e das APIs de mensageria.
* **Frontend Serving:** Os arquivos estáticos (HTML/CSS/JS) poderão ser servidos através de um servidor HTTP simples (como a extensão *Live Server* do VS Code ou um pacote como `http-server`) para evitar problemas com políticas de CORS ao abrir arquivos diretamente via protocolo `file://`.