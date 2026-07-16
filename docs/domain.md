# Domain Model (O Modelo de Domínio)

Este documento descreve as entidades centrais do sistema "Patas & Pelos", seus relacionamentos lógicos, valores fixos (Enums), as regras da Máquina de Estados de um agendamento e os casos de uso que orquestram o sistema[cite: 1].

---

## 1. Entities (Entidades)

As entidades representam os conceitos de negócio persistentes do sistema. Para garantir um padrão profissional de desenvolvimento, todos os atributos e nomes de classes foram definidos em inglês.

### 1.1. `User` (Usuário / Autenticação)
Representa qualquer usuário que necessita de credenciais de login no sistema[cite: 1]. É uma entidade base para controle de acesso.
* **`id`** (UUID / Integer): Identificador único do usuário.
* **`name`** (String): Nome completo do usuário[cite: 1].
* **`email`** (String): E-mail único (utilizado como login)[cite: 1].
* **`password_hash`** (String): Hash seguro da senha gerado criptograficamente (nunca texto limpo)[cite: 1].
* **`phone`** (String): Telefone para contato do usuário[cite: 1].
* **`role`** (Enum `UserRole`): Perfil de acesso do usuário no sistema[cite: 1].

### 1.2. `Pet` (Animal de Estimação)
Representa o animal que receberá os cuidados da clínica[cite: 1]. Sempre pertence a um cliente cadastrado[cite: 1].
* **`id`** (UUID / Integer): Identificador único do animal.
* **`name`** (String): Nome do pet[cite: 1].
* **`species`** (Enum `PetSpecies`): Espécie do animal (ex: cão, gato)[cite: 1].
* **`breed`** (String): Raça do animal[cite: 1].
* **`age`** (Integer): Idade do animal em anos[cite: 1].
* **`owner_id`** (UUID / Integer): Referência (Foreign Key) para o `User` do tipo cliente que é dono do pet[cite: 1].

### 1.3. `Service` (Serviço)
Representa os tipos de atendimento fornecidos pela clínica "Patas & Pelos"[cite: 1].
* **`id`** (UUID / Integer): Identificador único do serviço.
* **`name`** (String): Nome do serviço (ex: "Banho e Tosa", "Consulta Geral")[cite: 1].
* **`base_price`** (Decimal): Preço base cobrado pelo serviço[cite: 1].

### 1.4. `Professional` (Profissional / Prestador)
Representa os veterinários ou tosadores que prestam os serviços na clínica[cite: 1]. No MVP acadêmico, não possuem acesso direto ao sistema, mas são referenciados nos agendamentos[cite: 1].
* **`id`** (UUID / Integer): Identificador único do profissional.
* **`name`** (String): Nome completo do profissional[cite: 1].
* **`specialty`** (Enum `Specialty`): Especialidade de atuação do profissional (ex: veterinário, tosador)[cite: 1].

### 1.5. `Appointment` (Agendamento)
Representa a marcação de um atendimento específico, associando todas as partes do domínio[cite: 1].
* **`id`** (UUID / Integer): Identificador único do agendamento.
* **`client_id`** (UUID / Integer): Referência ao cliente que solicitou o agendamento[cite: 1].
* **`pet_id`** (UUID / Integer): Referência ao animal que receberá o serviço[cite: 1].
* **`service_id`** (UUID / Integer): Referência ao tipo de serviço agendado[cite: 1].
* **`professional_id`** (UUID / Integer): Referência ao profissional que executará o serviço[cite: 1].
* **`date`** (Date): Data de execução do serviço[cite: 1].
* **`time_slot`** (Time): Horário agendado (ex: 14:00)[cite: 1].
* **`total_price`** (Decimal): O preço calculado e cobrado no fechamento do agendamento[cite: 1].
* **`status`** (Enum `AppointmentStatus`): Estado atual do agendamento no ciclo de vida (ver seção 5)[cite: 1].

### 1.6. Diagrama de Classes

Este diagrama apresenta as entidades do seu modelo de domínio, seus atributos técnicos (mantendo a boa prática de atributos em inglês para correspondência direta com o banco de dados) e a relação lógica entre elas em português.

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

    %% Relacionamentos do Domínio
    User "1" --> "0..*" Pet : possui
    User "1" --> "0..*" Appointment : solicita
    Pet "1" --> "0..*" Appointment : recebe
    Service "1" --> "0..*" Appointment : é oferecido em
    Professional "1" --> "0..*" Appointment : executa

```

---

## 2. Relationships (Relacionamentos)

* **`User` (Client) 1 : N `Pet`**
  * Um cliente pode cadastrar e possuir múltiplos animais de estimação associados à sua conta[cite: 1].
  * Um pet pertence a apenas um cliente (tutor) por simplicidade de regras de negócio[cite: 1].

* **`User` (Client) 1 : N `Appointment`**
  * Um cliente pode ter vários agendamentos passados, presentes ou futuros[cite: 1].

* **`Pet` 1 : N `Appointment`**
  * Um mesmo pet pode possuir diversos históricos de agendamento na clínica.

* **`Service` 1 : N `Appointment`**
  * Um serviço de banho ou consulta pode ser selecionado em múltiplos agendamentos diferentes[cite: 1].

* **`Professional` 1 : N `Appointment`**
  * Um profissional de saúde ou de estética animal pode ter múltiplos agendamentos vinculados ao seu nome ao longo do dia[cite: 1].

---

## 3. Enums (Valores Fixos e Categorizados)

Usar enums no código previne erros de digitação e padroniza as opções permitidas no sistema.

* **`UserRole`** (Níveis de Acesso)
  * `CLIENT`: Usuários comuns da clínica que agendam serviços[cite: 1].
  * `ADMIN`: Funcionários administrativos (Roberto e Márcia) que operam a agenda geral[cite: 1].

* **`PetSpecies`** (Espécies Permitidas)
  * `DOG`: Cão[cite: 1].
  * `CAT`: Gato[cite: 1].
  * `OTHER`: Outros animais autorizados.

* **`Specialty`** (Especialidades de Trabalho)
  * `VETERINARIAN`: Realiza consultas médicas[cite: 1].
  * `GROOMER`: Realiza banhos, tosas e higienizações[cite: 1].

* **`AppointmentStatus`** (Ciclo de Vida do Agendamento)
  * `PENDING`: Criado pelo cliente na web, aguardando validação ou atendimento[cite: 1].
  * `CONFIRMED`: Validado e garantido pela equipe administrativa da clínica[cite: 1].
  * `COMPLETED`: Serviço executado física e presencialmente e com pagamento realizado no balcão[cite: 1].
  * `CANCELLED`: Cancelado pelo cliente ou pela clínica por imprevistos[cite: 1].

---

## 4. Appointment State Machine (Ciclo de Vida do Agendamento)

Para garantir a consistência de dados, o agendamento funciona como uma Máquina de Estados de via única para fluxos de sucesso, com ramificações de cancelamento[cite: 1]. Abaixo estão especificadas as transições e restrições lógicas aplicadas no sistema.

### 4.1. Matriz de Transição de Estados

| Estado de Origem | Ação / Gatilho (Trigger) | Autorizador (Actor) | Estado de Destino | O que ocorre no sistema? |
| :--- | :--- | :--- | :--- | :--- |
| **Nenhum (Inexistente)** | Solicitar Reserva | `Client` | `PENDING` | O agendamento é inserido no banco de dados[cite: 1]. Um e-mail automático é disparado para o cliente e um alerta é enviado em tempo real ao painel da recepção[cite: 1]. |
| `PENDING` | Confirmar Horário | `Admin` | `CONFIRMED` | A equipe confirma a disponibilidade do profissional e valida a agenda da clínica[cite: 1]. |
| `PENDING` | Alterar Dados | `Admin` | `PENDING` | Data, horário ou profissional são alterados para resolver imprevistos[cite: 1]. Um e-mail de notificação de alteração é enviado ao cliente[cite: 1]. |
| `CONFIRMED` | Finalizar Atendimento | `Admin` | `COMPLETED` | O serviço foi concluído presencialmente na clínica e o acerto financeiro foi realizado de forma física no balcão[cite: 1]. |
| `PENDING` ou `CONFIRMED` | Cancelar Reserva | `Client` ou `Admin` | `CANCELLED` | O agendamento é interrompido. O horário do profissional e do animal de estimação é imediatamente liberado na agenda[cite: 1]. |

### 4.2. Regras de Integridade e Segurança da Máquina de Estados
1. **Estados Terminais Imutáveis:** Os estados `COMPLETED` e `CANCELLED` são considerados finais e terminais[cite: 1]. Uma vez que o agendamento atinge qualquer um destes dois estados, nenhuma transição de alteração de status é permitida para este registro.
2. **Prevenção de Fraudes e Inconsistências:** O back-end deve barrar requisições que tentem reverter um agendamento finalizado (`COMPLETED`) ou cancelado (`CANCELLED`) de volta para `PENDING` ou `CONFIRMED`[cite: 1].
3. **Desbloqueio de Recursos:** No exato momento em que um agendamento passa para `CANCELLED`, o horário e o profissional vinculados devem voltar a constar como disponíveis para novas consultas e banhos de outros clientes no banco de dados.

### 4.3 Diagrama de Ciclo de Vida / Estados

```mermaid

stateDiagram-v2
    [*] --> PENDING : Cliente realiza agendamento no site
    
    state PENDING {
        [*] --> Aguardando_Confirmacao
    }
    
    PENDING --> PENDING : Recepcionista altera dados (Data/Hora/Profissional)
    PENDING --> CONFIRMED : Recepcionista confirma horário no painel
    
    PENDING --> CANCELLED : Cliente ou Recepcionista cancela a reserva
    CONFIRMED --> CANCELLED : Cliente ou Recepcionista cancela a reserva
    
    CONFIRMED --> COMPLETED : Serviço concluído + Pagamento físico no balcão
    
    COMPLETED --> [*] : Registro arquivado (Estado Terminal)
    CANCELLED --> [*] : Horário liberado (Estado Terminal)

```

---

## 5. Use Cases (Lógicas de Aplicação / Casos de Uso)

Os casos de uso explicam como o sistema orquestra e valida os dados de acordo com as regras de negócio reais da clínica.

### UC01: Register Client (Cadastrar Cliente)
* **Objetivo:** Permitir que novos tutores de animais usem a plataforma[cite: 1].
* **Lógica e Fluxo:**
  1. O sistema recebe as informações do formulário (Nome, E-mail, Telefone, Senha)[cite: 1].
  2. O sistema valida se o E-mail enviado já está cadastrado em outro usuário. Se sim, rejeita com erro.
  3. O sistema gera um hash criptográfico seguro a partir da senha fornecida (não armazenando a senha em texto limpo)[cite: 1].
  4. Salva o registro no banco com a role definida como `CLIENT`[cite: 1].

### UC02: Register Pet (Cadastrar Pet)
* **Objetivo:** Vincular um animal de estimação ao usuário autenticado[cite: 1].
* **Lógica e Fluxo:**
  1. O sistema verifica se o usuário autenticado atual possui permissão de escrita.
  2. Recebe os dados do pet (Nome, Espécie, Raça, Idade) e vincula o `owner_id` ao ID do cliente logado[cite: 1].
  3. Salva o animal no banco de dados.

### UC03: Create Appointment (Criar Agendamento)
* **Objetivo:** Reservar um horário para o animal de estimação do cliente[cite: 1].
* **Lógica e Fluxo:**
  1. O cliente escolhe o pet cadastrado, o serviço desejado, o profissional, o dia e o horário[cite: 1].
  2. O sistema valida se o profissional escolhido possui compatibilidade técnica com o serviço (ex: um Tosador não pode realizar uma Consulta de Veterinário).
  3. O sistema valida se o profissional já possui algum agendamento ativo com status `CONFIRMED` ou `PENDING` no mesmo dia e horário selecionado. Se houver conflito, rejeita o agendamento.
  4. O sistema calcula o valor total (`total_price`) com base no preço cadastrado no serviço selecionado[cite: 1].
  5. Salva o agendamento com o status inicial definido como `PENDING`[cite: 1].
  6. Dispara o envio de um e-mail de confirmação ao cliente e um sinal em tempo real para a recepção[cite: 1].

### UC04: Handle Appointment Lifecycle (Gerenciar Ciclo do Agendamento)
* **Objetivo:** Permitir que o administrador mude o estado dos agendamentos do dia[cite: 1].
* **Lógica e Fluxo:**
  1. O administrador acessa a lista de atendimentos do dia[cite: 1].
  2. Caso o administrador selecione a opção de **Confirmar**: O status do agendamento é alterado para `CONFIRMED`[cite: 1].
  3. Caso o administrador selecione a opção de **Alterar**: Um novo horário/data ou profissional é definido, o status volta para `PENDING` (ou `CONFIRMED`) e o sistema notifica o cliente por e-mail sobre a alteração[cite: 1].
  4. Caso o administrador selecione a opção de **Cancelar**: O status muda para `CANCELLED`, liberando a agenda do profissional e do animal para outros atendimentos no mesmo horário[cite: 1].
  5. Caso o administrador selecione a opção de **Finalizar**: O status muda para `COMPLETED` após a comprovação de que o serviço físico foi realizado e o acerto financeiro foi feito de forma offline no balcão[cite: 1].

## Diagrama de Ciclo de Vida

Este diagrama de estados ilustra de forma clara e profissional como o agendamento muda de status a partir das ações do cliente e da recepcionista Márcia na clínica, respeitando as regras de transição estabelecidas.

```mermaid

flowchart TD
    %% Nós de Início e Fim
    Start([Início: Cliente solicita agendamento]) --> Input[Receber: Cliente, Pet, Serviço, Profissional, Data e Hora]

    %% Passo de Validação 1: Especialidade do Profissional
    Input --> CheckSpecialty{Validação 1:<br/>O profissional atende a esta especialidade?}
    
    CheckSpecialty -- Não --> ErrSpecialty[Lançar Exceção:<br/>Profissional não habilitado para este serviço]
    ErrSpecialty --> EndFail([Fim: Agendamento Rejeitado])
    
    %% Passo de Validação 2: Conflito de Agenda
    CheckSpecialty -- Sim --> CheckAvailability{Validação 2:<br/>Profissional possui horário livre nesta Data/Hora?}
    
    CheckAvailability -- Não --> ErrConflict[Lançar Exceção:<br/>Conflito de Horário na Agenda]
    ErrConflict --> EndFail
    
    %% Orquestração e Cálculo (Regra de Negócio)
    CheckAvailability -- Sim --> CalcPrice[Orquestração:<br/>Calcular total_price baseado na tabela do Service]
    
    %% Persistência
    CalcPrice --> SaveDb[Persistir Agendamento no Banco<br/>com Status inicial: PENDING]
    
    %% Efeitos Colaterais / Notificações
    SaveDb --> DispatchNotifications[Disparar Notificações:<br/>Enviar e-mail para Cliente & Alerta em tempo real para Recepção]
    
    DispatchNotifications --> EndSuccess([Fim: Agendamento Registrado])

```