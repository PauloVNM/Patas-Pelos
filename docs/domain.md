# Domain Model (O Modelo de Domínio)

Este documento descreve as entidades centrais do sistema "Patas & Pelos", seus relacionamentos lógicos, valores fixos (Enums), as regras da Máquina de Estados de um agendamento e os casos de uso que orquestram o sistema[cite: 3].

---

## 1. Entities (Entidades)

As entidades representam os conceitos de negócio persistentes do sistema. Para garantir um padrão profissional de desenvolvimento, todos os atributos e nomes de classes foram definidos em inglês, compatíveis com mapeamento em PostgreSQL.

### 1.1. `User` (Usuário / Autenticação)
Representa qualquer usuário que necessita de credenciais de login no sistema[cite: 3]. É uma entidade base para controle de acesso.
* **`id`** (UUID / Integer): Identificador único do usuário.
* **`name`** (String): Nome completo do usuário[cite: 3].
* **`email`** (String): E-mail único (utilizado como login)[cite: 3].
* **`password_hash`** (String): Hash seguro da senha gerado criptograficamente (nunca texto limpo)[cite: 3].
* **`phone`** (String): Telefone para contato do usuário[cite: 3].
* **`role`** (Enum `UserRole`): Perfil de acesso do usuário no sistema[cite: 3].

### 1.2. `Pet` (Animal de Estimação)
Representa o animal que receberá os cuidados da clínica[cite: 3]. Sempre pertence a um cliente cadastrado[cite: 3].
* **`id`** (UUID / Integer): Identificador único do animal.
* **`name`** (String): Nome do pet[cite: 3].
* **`species`** (Enum `PetSpecies`): Espécie do animal (ex: cão, gato)[cite: 3].
* **`breed`** (String): Raça do animal[cite: 3].
* **`age`** (Integer): Idade do animal em anos[cite: 3].
* **`owner_id`** (UUID / Integer): Referência (Foreign Key) para o `User` do tipo cliente que é dono do pet[cite: 3].

### 1.3. `Service` (Serviço)
Representa os tipos de atendimento fornecidos pela clínica "Patas & Pelos"[cite: 3].
* **`id`** (UUID / Integer): Identificador único do serviço.
* **`name`** (String): Nome do serviço (ex: "Banho e Tosa", "Consulta Geral")[cite: 3].
* **`base_price`** (Decimal): Preço base cobrado pelo serviço[cite: 3].

### 1.4. `Professional` (Profissional / Prestador)
Representa os veterinários ou tosadores que prestam os serviços na clínica[cite: 3]. No MVP acadêmico, não possuem acesso direto ao sistema, mas são referenciados nos agendamentos[cite: 3].
* **`id`** (UUID / Integer): Identificador único do profissional.
* **`name`** (String): Nome completo do profissional[cite: 3].
* **`specialty`** (Enum `Specialty`): Especialidade de atuação do profissional (ex: veterinário, tosador)[cite: 3].

### 1.5. `Appointment` (Agendamento)
Representa a marcação de um atendimento específico, associando todas as partes do domínio[cite: 3].
* **`id`** (UUID / Integer): Identificador único do agendamento.
* **`client_id`** (UUID / Integer): Referência ao cliente que solicitou o agendamento[cite: 3].
* **`pet_id`** (UUID / Integer): Referência ao animal que receberá o serviço[cite: 3].
* **`service_id`** (UUID / Integer): Referência ao tipo de serviço agendado[cite: 3].
* **`professional_id`** (UUID / Integer): Referência ao profissional que executará o serviço[cite: 3].
* **`date`** (Date): Data de execução do serviço[cite: 3].
* **`time_slot`** (Time): Horário agendado (ex: 14:00)[cite: 3].
* **`total_price`** (Decimal): O preço calculado e cobrado no fechamento do agendamento[cite: 3].
* **`status`** (Enum `AppointmentStatus`): Estado atual do agendamento no ciclo de vida (ver seção 5)[cite: 3].

### 1.6. Diagrama de Classes estrutural (diagram: class)

Este diagrama apresenta a estrutura estática das entidades do modelo de domínio, detalhando seus atributos técnicos e a multiplicidade lógica das associações em português[cite: 3].

```mermaid
classDiagram
    direction TB
    
    class User {
        +UUID id
        +String name
        +String email
        +String password_hash
        +String phone
        +UserRole role
    }

    class Pet {
        +UUID id
        +String name
        +PetSpecies species
        +String breed
        +Integer age
        +UUID owner_id
    }

    class Service {
        +UUID id
        +String name
        +Decimal base_price
    }

    class Professional {
        +UUID id
        +String name
        +Specialty specialty
    }

    class Appointment {
        +UUID id
        +UUID client_id
        +UUID pet_id
        +UUID service_id
        +UUID professional_id
        +Date date
        +Time time_slot
        +Decimal total_price
        +AppointmentStatus status
    }

    %% Relacionamentos do Domínio com Multiplicidades Atualizadas
    User "1" --> "0..3" Pet : possui / limita
    User "1" --> "0..*" Appointment : solicita
    Pet "1" --> "0..*" Appointment : recebe
    Service "1" --> "0..*" Appointment : é oferecido em
    Professional "1" --> "0..*" Appointment : executa
```

---


## 2. Relationships (Relacionamentos)

* **`User` (Client) 1 : 0..3 `Pet`**
  * Um cliente pode cadastrar no máximo 3 (três) animais de estimação associados à sua conta, evitando abusos no sistema.
  * Um pet pertence a apenas um cliente (tutor) por simplicidade de regras de negócio[cite: 3].

* **`User` (Client) 1 : N `Appointment`**
  * Um cliente pode ter vários agendamentos passados, presentes ou futuros[cite: 3].

* **`Pet` 1 : N `Appointment`**
  * Um mesmo pet pode possuir diversos históricos de agendamento na clínica[cite: 3].

* **`Service` 1 : N `Appointment`**
  * Um serviço de banho ou consulta pode ser selecionado em múltiplos agendamentos diferentes[cite: 3].

* **`Professional` 1 : N `Appointment`**
  * Um profissional de saúde ou de estética animal pode ter múltiplos agendamentos vinculados ao seu nome ao longo do dia[cite: 3].

---

## 3. Enums (Valores Fixos e Categorizados)

Usar enums no banco de dados (PostgreSQL) previne erros de digitação e padroniza as opções permitidas no sistema.

* **`UserRole`** (Níveis de Acesso)
  * `CLIENT`: Usuários comuns da clínica que agendam serviços[cite: 3].
  * `ADMIN`: Funcionários administrativos (Roberto e Márcia) que operam a agenda geral[cite: 3].

* **`PetSpecies`** (Espécies Permitidas)
  * `DOG`: Cão[cite: 3].
  * `CAT`: Gato[cite: 3].
  * `OTHER`: Outros animais autorizados[cite: 3].

* **`Specialty`** (Especialidades de Trabalho)
  * `VETERINARIAN`: Realiza consultas médicas[cite: 3].
  * `GROOMER`: Realiza banhos, tosas e higienizações[cite: 3].

* **`AppointmentStatus`** (Ciclo de Vida do Agendamento)
  * `PENDING`: Criado pelo cliente na web, aguardando validação ou atendimento[cite: 3].
  * `CONFIRMED`: Validado e garantido pela equipe administrativa da clínica[cite: 3].
  * `COMPLETED`: Serviço executado física e presencialmente e com pagamento realizado no balcão[cite: 3].
  * `CANCELLED`: Cancelado pelo cliente ou pela clínica por imprevistos[cite: 3].
  * `MISSED_UNPAID`: Cliente não compareceu ao serviço agendado e possui débito pendente.

---

## 4. Appointment State Machine (Ciclo de Vida do Agendamento)

Para garantir a consistência de dados, o agendamento funciona como uma Máquina de Estados de via única para fluxos de sucesso, com ramificações de cancelamento e inadimplência.

### 4.1. Matriz de Transição de Estados

| Estado de Origem | Ação / Gatilho (Trigger) | Autorizador (Actor) | Estado de Destino | O que ocorre no sistema? |
| :--- | :--- | :--- | :--- | :--- |
| **Nenhum** | Solicitar Reserva | `Client` | `PENDING` | O agendamento é inserido no banco de dados[cite: 3]. Disparo de E-mail, WhatsApp (simulado) e alerta no painel. |
| `PENDING` | Confirmar Horário | `Admin` | `CONFIRMED` | A equipe confirma a disponibilidade do profissional e valida a agenda da clínica[cite: 3]. |
| `PENDING` | Alterar Dados | `Admin` | `PENDING` | Data, horário ou profissional são alterados para resolver imprevistos[cite: 3]. Canais de notificação são acionados. |
| `CONFIRMED` | Finalizar Atendimento | `Admin` | `COMPLETED` | O serviço foi concluído presencialmente na clínica e o acerto financeiro foi realizado[cite: 3]. |
| `CONFIRMED` | Reportar Falta | `Admin` | `MISSED_UNPAID` | O cliente não compareceu. O status é marcado como pendente de pagamento, bloqueando novos agendamentos do cliente. |
| `MISSED_UNPAID`| Quitar Débito | `Admin` | `COMPLETED` | O cliente regularizou o pagamento da falta presencialmente, liberando a conta. |
| `PENDING` ou `CONFIRMED` | Cancelar Reserva | `Client` / `Admin` | `CANCELLED` | O agendamento é interrompido. O horário do profissional e do animal é liberado[cite: 3]. |

### 4.2. Regras de Integridade e Segurança da Máquina de Estados
1. **Estados Terminais Imutáveis:** Os estados `COMPLETED` e `CANCELLED` são considerados finais e terminais[cite: 3]. Uma vez que o agendamento atinge qualquer um destes dois estados, nenhuma transição de alteração de status é permitida para este registro[cite: 3].
2. **Prevenção de Fraudes e Inconsistências:** O back-end em Express deve barrar requisições que tentem reverter um agendamento finalizado (`COMPLETED`) ou cancelado (`CANCELLED`) de volta para status anteriores.
3. **Desbloqueio de Recursos:** No exato momento em que um agendamento passa para `CANCELLED`, o horário e o profissional vinculados devem voltar a constar como disponíveis para novas consultas[cite: 3].

---

## 5. Use Cases (Lógicas de Aplicação / Casos de Uso)

Os casos de uso explicam como o sistema Express orquestra e valida os dados de acordo com as regras de negócio antes de persistir no PostgreSQL.

### UC01: Register Client (Cadastrar Cliente)
* **Objetivo:** Permitir que novos tutores de animais usem a plataforma[cite: 3].
* **Lógica e Fluxo:**
  1. O sistema recebe as informações do formulário (Nome, E-mail, Telefone, Senha)[cite: 3].
  2. O sistema valida no banco se o E-mail enviado já está cadastrado. Se sim, rejeita com erro.
  3. O sistema gera um hash criptográfico seguro a partir da senha fornecida[cite: 3].
  4. Salva o registro no banco com a role definida como `CLIENT`[cite: 3].

### UC02: Register Pet (Cadastrar Pet)
* **Objetivo:** Vincular um animal de estimação ao usuário autenticado[cite: 3].
* **Lógica e Fluxo:**
  1. O sistema verifica a autenticação do usuário.
  2. O back-end conta quantos registros de `Pet` já existem no PostgreSQL para o `owner_id`. Se a contagem for igual ou maior que 3, rejeita a inserção (Segurança contra by-pass de front-end).
  3. Recebe os dados do pet (Nome, Espécie, Raça, Idade) e vincula o `owner_id`[cite: 3].
  4. Salva o animal no banco de dados[cite: 3].

### UC03: Create Appointment (Criar Agendamento)
* **Objetivo:** Reservar um horário para o animal de estimação do cliente[cite: 3].
* **Lógica e Fluxo:**
  1. O back-end busca se existe algum `Appointment` do `client_id` com status `MISSED_UNPAID`. Se verdadeiro, barra a operação imediatamente por inadimplência.
  2. O cliente escolhe o pet cadastrado, o serviço desejado, o profissional, o dia e o horário[cite: 3].
  3. O sistema valida se o profissional escolhido possui compatibilidade técnica com o serviço[cite: 3].
  4. O sistema valida se o profissional possui horário livre na agenda, garantindo exclusividade[cite: 3].
  5. O sistema calcula o valor total (`total_price`) com base no preço base do serviço[cite: 3].
  6. Salva o agendamento com o status `PENDING`[cite: 3].
  7. O Express dispara as duas rotinas de notificação (E-mail real/simulado e WhatsApp simulado) e envia um alerta ao painel[cite: 3].

### UC04: Handle Appointment Lifecycle (Gerenciar Ciclo do Agendamento)
* **Objetivo:** Permitir que o administrador mude o estado dos agendamentos do dia[cite: 3].
* **Lógica e Fluxo:**
  1. O administrador acessa a lista de atendimentos do dia[cite: 3].
  2. Caso selecione **Confirmar**: O status muda para `CONFIRMED`[cite: 3].
  3. Caso selecione **Alterar**: Um novo horário/data é definido e o status volta para `PENDING` ou `CONFIRMED`, gerando novas notificações multicanal[cite: 3].
  4. Caso selecione **Cancelar**: O status muda para `CANCELLED`, liberando a agenda[cite: 3].
  5. Caso selecione **Marcar Falta**: O status muda para `MISSED_UNPAID`, bloqueando a conta do cliente.
  6. Caso selecione **Finalizar**: O status muda para `COMPLETED` após a comprovação de pagamento no balcão[cite: 3].

### 5.1. Diagrama de Atividades da Orquestração (diagram: activity)

Este diagrama UML detalha o fluxo algorítmico e a ordem exata das validações lógicas e regras de negócio que o back-end executa no caso de uso principal (**UC03: Criar Agendamento**) antes de persistir as informações no banco de dados relacional[cite: 3].

```mermaid
flowchart TD
    %% Nós de Início e Fim
    Start([Início: Cliente solicita agendamento]) --> Input[Receber dados: Cliente, Pet, Serviço, Profissional, Data e Hora]

    %% Passo de Validação 1: Bloqueio por Inadimplência (Nova Regra)
    Input --> CheckDebt{Validação 1:<br/>Cliente possui algum agendamento anterior como MISSED_UNPAID?}
    
    CheckDebt -- Sim --> ErrDebt[Lançar Exceção:<br/>Conta bloqueada por inadimplência devido a falta anterior]
    ErrDebt --> EndFail([Fim: Agendamento Rejeitado])
    
    %% Passo de Validação 2: Especialidade do Profissional
    CheckDebt -- Não --> CheckSpecialty{Validação 2:<br/>O profissional atende a especialidade deste serviço?}
    
    CheckSpecialty -- Não --> ErrSpecialty[Lançar Exceção:<br/>Profissional não habilitado para este tipo de atendimento]
    ErrSpecialty --> EndFail
    
    %% Passo de Validação 3: Conflito de Horário
    CheckSpecialty -- Sim --> CheckAvailability{Validação 3:<br/>Profissional possui este horário livre na data?}
    
    CheckAvailability -- Não --> ErrConflict[Lançar Exceção:<br/>Horário ocupado na agenda deste profissional]
    ErrConflict --> EndFail
    
    %% Orquestração, Persistência e Notificações Multicanal
    CheckAvailability -- Sim --> CalcPrice[Orquestração:<br/>Calcular total_price baseado no valor base do serviço]
    
    CalcPrice --> SaveDb[Persistir Agendamento no PostgreSQL<br/>com Status inicial: PENDING]
    
    SaveDb --> DispatchNotifications[Mensageria do Back-end:<br/>Disparar E-mail Real EmailJS & Exibir simulação WhatsApp Twilio]
    
    DispatchNotifications --> EndSuccess([Fim: Agendamento Gravado e Notificado])
```