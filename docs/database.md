# Database Manual (Manual Técnico da Persistência)

Este documento detalha a implementação física da camada de dados do sistema "Patas & Pelos" utilizando o sistema gerenciador PostgreSQL, servindo como referência para a estrutura de tabelas, integridade relacional e rotinas locais de inicialização[cite: 3, 4].

---

## 1. Schema (Detalhamento Físico das Tabelas)

A modelagem física adota tipos nativos do PostgreSQL para garantir performance e conformidade com padrões profissionais de mercado. Todas as tabelas e colunas utilizam nomenclaturas em inglês, facilitando a portabilidade e mapeamento direto no código do back-end[cite: 4].

### 1.1. Tabela `users`
Armazena os registros de clientes e administradores do sistema[cite: 3].
* **`id`** (`UUID`): Chave primária gerada via `gen_random_uuid()`. Garante que IDs não sejam previsíveis de forma sequencial, aumentando a segurança.
* **`name`** (`VARCHAR(150)`): Nome completo do usuário (obrigatório)[cite: 3].
* **`email`** (`VARCHAR(100)`): E-mail do usuário utilizado como login (obrigatório, restrição `UNIQUE`)[cite: 3].
* **`password_hash`** (`VARCHAR(255)`): Criptograma gerado via biblioteca de hash no back-end (obrigatório)[cite: 3].
* **`phone`** (`VARCHAR(20)`): Telefone celular no formato internacional (obrigatório)[cite: 3].
* **`role`** (`VARCHAR(20)`): Tipo de conta (`CLIENT` ou `ADMIN`) (obrigatório)[cite: 3].

### 1.2. Tabela `pets`
Armazena os animais vinculados aos clientes[cite: 3].
* **`id`** (`UUID`): Chave primária.
* **`name`** (`VARCHAR(80)`): Nome do animal (obrigatório)[cite: 3].
* **`species`** (`VARCHAR(30)`): Espécie do animal (ex: `DOG`, `CAT`) (obrigatório)[cite: 3].
* **`breed`** (`VARCHAR(50)`): Raça do animal (obrigatório)[cite: 3].
* **`age`** (`INTEGER`): Idade em anos (obrigatório)[cite: 3].
* **`owner_id`** (`UUID`): Chave estrangeira ligada à tabela `users(id)` com restrição `ON DELETE CASCADE`.

### 1.3. Tabela `services`
Registra os tipos de procedimentos ofertados na clínica[cite: 3].
* **`id`** (`UUID`): Chave primária.
* **`name`** (`VARCHAR(100)`): Nome do serviço (obrigatório)[cite: 3].
* **`base_price`** (`NUMERIC(10,2)`): Preço base cobrado pelo atendimento (obrigatório)[cite: 3].

### 1.4. Tabela `professionals`
Registra os funcionários que executam as atividades físicas da clínica[cite: 3].
* **`id`** (`UUID`): Chave primária.
* **`name`** (`VARCHAR(150)`): Nome completo do prestador (obrigatório)[cite: 3].
* **`specialty`** (`VARCHAR(50)`): Especialidade técnica (`VETERINARIAN` ou `GROOMER`) (obrigatório)[cite: 3].

### 1.5. Tabela `appointments`
Orquestra o relacionamento macro conectando todas as pontas do fluxo de agendamento[cite: 3].
* **`id`** (`UUID`): Chave primária.
* **`client_id`** (`UUID`): Chave estrangeira referenciando `users(id)`[cite: 3].
* **`pet_id`** (`UUID`): Chave estrangeira referenciando `pets(id)`[cite: 3].
* **`service_id`** (`UUID`): Chave estrangeira referenciando `services(id)`[cite: 3].
* **`professional_id`** (`UUID`): Chave estrangeira referenciando `professionals(id)`[cite: 3].
* **`date`** (`DATE`): Data de execução do serviço (obrigatório)[cite: 3].
* **`time_slot`** (`TIME`): Horário agendado (obrigatório)[cite: 3].
* **`total_price`** (`NUMERIC(10,2)`): Preço final gravado no ato da reserva (obrigatório)[cite: 3].
* **`status`** (`VARCHAR(30)`): Estado atual na máquina de estados (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `MISSED_UNPAID`)[cite: 3].

---

## 2. Diagrama Entidade-Relacionamento Técnico (diagram: er)

O diagrama abaixo descreve fisicamente a cardinalidade e chaves estrangeiras que estruturam o banco de dados no PostgreSQL[cite: 3, 4].

```mermaid
erDiagram
    USERS ||--o{ PETS : "owns"
    USERS ||--o{ APPOINTMENTS : "books"
    PETS ||--o{ APPOINTMENTS : "undergoes"
    SERVICES ||--o{ APPOINTMENTS : "defines"
    PROFESSIONALS ||--o{ APPOINTMENTS : "executes"
    
    USERS {
        uuid id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        varchar role
    }
    PETS {
        uuid id PK
        varchar name
        varchar species
        varchar breed
        integer age
        uuid owner_id FK
    }
    SERVICES {
        uuid id PK
        varchar name
        numeric base_price
    }
    PROFESSIONALS {
        uuid id PK
        varchar name
        varchar specialty
    }
    APPOINTMENTS {
        uuid id PK
        uuid client_id FK
        uuid pet_id FK
        uuid service_id FK
        uuid professional_id FK
        date date
        time time_slot
        numeric total_price
        varchar status
    }
```

---

## 3. Procedures & Triggers (Lógicas Internas)

> **Decisão Estrutural (Trade-off de Engenharia):**
> Em alinhamento estrito com os princípios de simplicidade e baixo acoplamento adotados pelo projeto, optou-se por **não implementar** Stored Procedures ou Triggers acoplados diretamente no motor do PostgreSQL[cite: 4].
> 
> * **Motivo Técnico:** Centralizar validações complexas de negócio (como a contagem do limite de 3 pets por cliente e a busca por inadimplência via `MISSED_UNPAID`) na camada de serviços do Express torna o ciclo de vida do software previsível, facilita testes automatizados locais e agiliza depurações em tempo real no VS Code[cite: 2, 4]. O banco de dados fica responsável exclusivamente pela persistência consistente e integridade atômica através de chaves estrangeiras e restrições simples.

---

## 4. Migrations (Script de Criação de Tabelas)

Para recriar o banco localmente em sistemas Debian/Linux via terminal (CLI) utilizando consultas SQL brutas, execute o bloco DDL abaixo[cite: 4]:

```sql
-- Inicialização do Banco de Dados: Patas & Pelos

-- 1. Criação da Tabela de Usuários
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('CLIENT', 'ADMIN'))
);

-- 2. Criação da Tabela de Pets
CREATE TABLE pets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(80) NOT NULL,
    species VARCHAR(30) NOT NULL,
    breed VARCHAR(50) NOT NULL,
    age INTEGER NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Criação da Tabela de Serviços
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    base_price NUMERIC(10,2) NOT NULL
);

-- 4. Criação da Tabela de Profissionais
CREATE TABLE professionals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    specialty VARCHAR(50) NOT NULL CHECK (specialty IN ('VETERINARIAN', 'GROOMER'))
);

-- 5. Criação da Tabela de Agendamentos
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id),
    pet_id UUID NOT NULL REFERENCES pets(id),
    service_id UUID NOT NULL REFERENCES services(id),
    professional_id UUID NOT NULL REFERENCES professionals(id),
    date DATE NOT NULL,
    time_slot TIME NOT NULL,
    total_price NUMERIC(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'MISSED_UNPAID'))
);

-- Criação de Índices para otimização de consultas locais comuns no painel administrativo
CREATE INDEX idx_appointments_date ON appointments(date);
CREATE INDEX idx_appointments_status ON appointments(status);
```

---

## 5. Seed Data (Dados Locais de Teste)

Script SQL projetado para popular o banco local com registros fictícios, permitindo demonstrar o sistema funcionando no dia da apresentação (22/07/2026), incluindo cenários de fluxo normal, limite de pets atingido e contas inadimplentes[cite: 1, 2].

```sql
-- Limpeza prévia segura de registros locais
TRUNCATE TABLE appointments, professionals, services, pets, users CASCADE;

-- Inserção de Usuários Administradores (Senhas hasheadas simuladas)
INSERT INTO users (id, name, email, password_hash, phone, role) VALUES
('u1111111-98fc-11e6-9c9d-168fc8910121', 'Márcia Recepção', 'marcia@patasypelos.com', '$2b$10$X78dfjhksjdhfksjhfksjdhfksjdhfk', '92988887777', 'ADMIN'),
('u2222222-98fc-11e6-9c9d-168fc8910121', 'Roberto Dono', 'roberto@patasypelos.com', '$2b$10$X78dfjhksjdhfksjhfksjdhfksjdhfk', '92988886666', 'ADMIN');

-- Inserção de Clientes
INSERT INTO users (id, name, email, password_hash, phone, role) VALUES
('c3333333-98fc-11e6-9c9d-168fc8910121', 'Paulo Victor (Normal)', 'paulo@exemplo.com', '$2b$10$X78dfjhksjdhfksjhfksjdhfksjdhfk', '92999991111', 'CLIENT'),
('c4444444-98fc-11e6-9c9d-168fc8910121', 'Carlos Santos (Inadimplente)', 'carlos@exemplo.com', '$2b$10$X78dfjhksjdhfksjhfksjdhfksjdhfk', '92999992222', 'CLIENT');

-- Inserção de Pets (Paulo Victor no limite máximo de 3)
INSERT INTO pets (id, name, species, breed, age, owner_id) VALUES
('p1111111-58cc-4372-a567-0e02b2c3d479', 'Thor', 'DOG', 'Poodle', 3, 'c3333333-98fc-11e6-9c9d-168fc8910121'),
('p2222222-58cc-4372-a567-0e02b2c3d479', 'Luna', 'CAT', 'Siamês', 2, 'c3333333-98fc-11e6-9c9d-168fc8910121'),
('p3333333-58cc-4372-a567-0e02b2c3d479', 'Mel', 'DOG', 'Vira-lata', 5, 'c3333333-98fc-11e6-9c9d-168fc8910121');

-- Inserção de Pet (Carlos Santos)
INSERT INTO pets (id, name, species, breed, age, owner_id) VALUES
('p4444444-58cc-4372-a567-0e02b2c3d479', 'Rex', 'DOG', 'Pitbull', 4, 'c4444444-98fc-11e6-9c9d-168fc8910121');

-- Inserção de Serviços Básicos da Clínica
INSERT INTO services (id, name, base_price) VALUES
('s1111111-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'Banho e Tosa Completo', 80.00),
('s2222222-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'Consulta Veterinária Geral', 150.00);

-- Inserção de Profissionais (Recursos da Clínica)
INSERT INTO professionals (id, name, specialty) VALUES
('f1111111-a1b2-3c4d-5e6f-7a8b9c0d1e2f', 'Doutora Ana Paula', 'VETERINARIAN'),
('f2222222-a1b2-3c4d-5e6f-7a8b9c0d1e2f', 'Jonas Tosador', 'GROOMER');

-- Inserção de Histórico Histórico / Agendamentos de Teste
-- 1. Agendamento Pendente regular do Paulo Victor
INSERT INTO appointments (client_id, pet_id, service_id, professional_id, date, time_slot, total_price, status) VALUES
('c3333333-98fc-11e6-9c9d-168fc8910121', 'p1111111-58cc-4372-a567-0e02b2c3d479', 's1111111-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'f2222222-a1b2-3c4d-5e6f-7a8b9c0d1e2f', CURRENT_DATE, '14:00:00', 80.00, 'PENDING');

-- 2. Agendamento de Falta Não Paga do Carlos (Gera o bloqueio do UC03)
INSERT INTO appointments (client_id, pet_id, service_id, professional_id, date, time_slot, total_price, status) VALUES
('c4444444-98fc-11e6-9c9d-168fc8910121', 'p4444444-58cc-4372-a567-0e02b2c3d479', 's2222222-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'f1111111-a1b2-3c4d-5e6f-7a8b9c0d1e2f', CURRENT_DATE - INTERVAL '2 days', '10:00:00', 150.00, 'MISSED_UNPAID');
```