# Product (O Produto e o Negócio)

Este documento descreve a visão de produto, o escopo de entrega, os atores, a Linguagem Ubíqua, as regras puras de negócio e o levantamento de requisitos do sistema "Patas & Pelos".

---

## 1. Vision (Visão)

Atualmente, a clínica veterinária "Patas & Pelos" realiza todas as suas marcações de serviços de maneira manual, utilizando agendas de papel. Esse modelo operacional gera gargalos no atendimento, pois a linha telefônica da clínica permanece ocupada constantemente, provocando insatisfação e reclamações por parte dos clientes. 

A visão deste projeto é disponibilizar um sistema web intuitivo e de autoatendimento, permitindo que os donos de animais realizem os agendamentos de banhos e consultas veterinárias diretamente pela internet, a qualquer hora. Isso otimizará o fluxo de trabalho da recepção e aumentará a satisfação do cliente ao remover a barreira do atendimento telefônico congestionado[cite: 4].

---

## 2. Scope (Escopo)

### O que o sistema faz (MVP)
* **Cadastro e Autenticação de Clientes**: Criação de contas de usuários para clientes comuns acessarem a plataforma de forma isolada[cite: 4].
* **Gerenciamento de Pets**: Permite que clientes cadastrados vinculem até 3 (três) animais (pets) às suas respectivas contas.
* **Agendamento Online**: Fluxo interativo de reserva de banhos e consultas, selecionando o serviço, o profissional (tosador ou veterinário), a data e o horário disponível, com validação de inadimplência do cliente.
* **Cálculo Prévio de Preços**: Exibição automática do valor estimado do agendamento antes da confirmação do usuário[cite: 4].
* **Notificação Multicanal**: Disparo automático de mensagens de confirmação via E-mail e simulação de WhatsApp pelo back-end após a conclusão da reserva.
* **Painel de Controle da Recepção**: Painel exclusivo para o perfil administrativo visualizar as marcações diárias e ter flexibilidade para alterar, confirmar, marcar faltas ou cancelar registros[cite: 4].
* **Design Responsivo**: Interface adaptável (HTML/CSS puro) para uma excelente usabilidade em dispositivos móveis (smartphones)[cite: 4].

### O que o sistema NÃO faz
* **Pagamento Online**: Não haverá integração com gateways de pagamento (ex: Stripe, Pix, Cartão de Crédito). Todas as transações financeiras ocorrerão fisicamente na recepção da clínica[cite: 4].
* **Gerenciamento Complexo de Prontuários**: O sistema foca no agendamento e triagem de serviços, não incluindo prontuários médicos detalhados ou histórico clínico cirúrgico neste momento[cite: 4].
* **Sincronização com Agendas Externas**: Não há integração com Google Calendar ou ferramentas externas de calendário corporativo[cite: 4].

---

## 3. Actors (Atores)

* **`Client` (Cliente)**: Usuário comum do sistema. É o dono do pet que acessa a interface para gerenciar seus dados cadastrais, seus animais de estimação e realizar agendamentos[cite: 4].
* **`Administrator` (Administrador / Recepcionista)**: Funcionários da clínica (representados por Roberto e Recepcionista) que possuem acesso total ao painel de controle administrativo para gerenciar a agenda diária global da clínica[cite: 4].

---

## 4. Glossary (Glossário - Linguagem Ubíqua)

* **`Client`**: Pessoa física cadastrada que é dona de um ou mais animais de estimação[cite: 4].
* **`Pet`**: Animal sob a responsabilidade de um cliente, elegível para receber serviços na clínica[cite: 4].
* **`Service`**: Tipo de atividade disponibilizada pela clínica veterinária. No escopo atual, divide-se entre *Consulta* (realizada por um Veterinário) e *Banho/Tosa* (realizado por um Tosador)[cite: 4].
* **`Professional`**: Colaborador técnico da clínica responsável por executar o serviço (ex: `Veterinarian` ou `Groomer`)[cite: 4].
* **`Appointment`**: Reserva formalizada no sistema que associa um `Client`, um `Pet`, um `Service`, um `Professional` e um intervalo de tempo específico (data e hora)[cite: 4].
* **`AdminPanel`**: Interface restrita onde a equipe da clínica monitora, edita e valida os agendamentos gerais do dia[cite: 4].

---

## 5. Business Rules (Regras de Negócio)

> *Regras puras do domínio que regem o funcionamento da clínica veterinária, independentemente de haver ou não um software de suporte.*

* **RN01 - Vínculo de Propriedade**: Um animal (`Pet`) obrigatoriamente precisa estar associado a um tutor (`Client`) registrado na clínica para poder ser atendido[cite: 4].
* **RN02 - Exclusividade de Profissional**: Um profissional (`Professional`) não pode atender duas marcações simultâneas no mesmo intervalo de horário[cite: 4].
* **RN03 - Local de Liquidação**: Todo e qualquer acerto financeiro referente aos serviços agendados deve ser efetuado de modo estritamente presencial, nas dependências físicas da clínica veterinária[cite: 4].
* **RN04 - Bloqueio por Inadimplência**: Clientes que possuam agendamentos anteriores com status de falta não justificada/não paga não podem realizar novos agendamentos até que a situação seja regularizada presencialmente.
* **RN05 - Limite de Pets**: Para controle de infraestrutura e prevenção de abusos de uso, um mesmo cliente pode registrar o limite máximo de 3 (três) animais ativos em sua conta.

---

## 6. Requirements (Requisitos)

### Requisitos Funcionais (RF)
* **RF01 - Cadastro de Clientes**: O sistema deve permitir que o cliente crie uma conta informando nome, e-mail, telefone e senha[cite: 4].
* **RF02 - Cadastro de Pets**: O sistema deve permitir que o cliente logado cadastre até 3 animais informando nome, raça, espécie e idade.
* **RF03 - Agendamento de Serviços**: O sistema deve permitir o agendamento de banhos e consultas, validando se o cliente não possui bloqueios por inadimplência antes de liberar a escolha de serviço, profissional, data e horário disponível.
* **RF04 - Cálculo de Valor**: O sistema deve calcular e exibir o valor total do serviço para o cliente no momento do agendamento[cite: 4].
* **RF05 - Envio de Confirmações**: O sistema (via back-end) deve disparar automaticamente um E-mail e uma notificação simulada de WhatsApp para o cliente após a conclusão da reserva.
* **RF06 - Painel da Recepção**: O sistema deve exibir alertas de novos agendamentos em tempo real no painel administrativo da recepção[cite: 4].
* **RF07 - Gerenciamento de Agendamentos (Admin)**: O sistema deve permitir que o perfil administrativo (Recepcionista/dono) visualize a lista do dia, altere, confirme, marque falta ou cancele qualquer agendamento.
* **RF08 - Controle de Acesso (Perfil Cliente)**: O sistema deve permitir que o cliente visualize e altere exclusivamente os seus próprios agendamentos e dados[cite: 4].

### Requisitos Não Funcionais (RNF)
* **RNF01 - Responsividade**: A interface web (HTML/CSS puro) deve ser adaptável e funcionar perfeitamente em telas de smartphones.
* **RNF02 - Segurança de Dados**: O sistema deve criptografar as senhas dos usuários, garantindo que elas não fiquem visíveis em texto limpo no banco de dados PostgreSQL.
* **RNF03 - Restrição de Pagamento**: O sistema não deve processar pagamentos online; as transações financeiras ocorrerão apenas fisicamente na clínica[cite: 4].

## 7. Diagrama de Caso de Uso (diagram: use-case)

Este diagrama mapeia quais ações cada ator (Client ou Administrator) tem permissão de executar dentro do escopo do sistema "Patas & Pelos", incluindo as novas regras e o canal duplo de mensageria disparado pelo back-end[cite: 2, 4].

```mermaid
graph LR
    %% Definição dos Atores Externos
    Cliente[Cliente]
    Admin[Administração<br/>Recepcionista / Roberto]

    subgraph Sistema_Patas_e_Pelos [Fronteira do Sistema: Patas & Pelos]
        %% Casos de Uso do Cliente
        UC1([RF01: Cadastrar Conta])
        UC2([RF02: Cadastrar Pet<br/>Máx 3 por conta])
        UC3([RF03: Agendar Serviço<br/>Valida Inadimplência])
        UC4([RF04: Visualizar Valor Calculado])
        UC5([RF08: Gerenciar Meus Agendamentos])

        %% Ações Automáticas do Sistema
        UC6([RF05: Enviar Confirmações<br/>E-mail e WhatsApp])

        %% Casos de Uso do Administrador
        UC7([RF06: Receber Alertas em Tempo Real])
        UC8([RF07: Gerenciar Agendamentos do Dia<br/>Confirmar / Alterar / Marcar Falta / Cancelar])
    end

    %% Associações do Cliente
    Cliente --> UC1
    Cliente --> UC2
    Cliente --> UC3
    Cliente --> UC5

    %% Relacionamentos Internos (Inclusões e Extensões)
    UC3 -.->|inclui| UC4
    UC3 -.->|dispara| UC6

    %% Associações do Administrador
    Admin --> UC7
    Admin --> UC8
    UC8 -.->|dispara| UC6
```

---

## 8. Diagrama de Fluxograma da Jornada (diagram: flowchart)

Este fluxo descreve a jornada completa do usuário (User Flow), detalhando as validações de barreira contra cadastros falsos (limite de 3 pets) e bloqueios de inadimplência por faltas passadas (`MISSED_UNPAID`) executadas pelo back-end antes de consolidar o agendamento[cite: 2, 4].

```mermaid
flowchart TD
    Start([Início: Cliente acessa o site]) --> Dec1{Já possui cadastro?}
    
    Dec1 -- Não --> Step1[Criar Conta<br/>Nome, E-mail, Telefone, Senha] --> Step2[Efetuar Login]
    Dec1 -- Sim --> Step2
    
    Step2 --> DecDeb{Possui débito por falta<br/>status MISSED_UNPAID?}
    DecDeb -- Sim --> ErrDeb[Exibir Erro: Conta Bloqueada por Inadimplência] --> EndFail([Fim da Jornada])
    
    DecDeb -- Não --> Dec2{Deseja cadastrar novo Pet?}
    Dec2 -- Sim --> DecCount{Já possui 3 pets?}
    DecCount -- Sim --> ErrCount[Exibir Erro: Limite de 3 pets atingido] --> Step4[Selecionar Pet Existente]
    DecCount -- Não --> Step3[Cadastrar Pet<br/>Nome, Espécie, Raça, Idade] --> Step4[Selecionar Pet Cadastrado]
    
    Dec2 -- Não --> Step4
    
    Step4 --> Step5[Selecionar Serviço<br/>Banho ou Consulta]
    Step5 --> Step6[Selecionar Profissional, Data e Hora]
    Step6 --> Step7[Sistema calcula e exibe valor na tela]
    
    Step7 --> Dec3{Confirmar agendamento?}
    Dec3 -- Não --> Cancel([Agendamento Cancelado])
    Dec3 -- Sim --> Step8[Agendamento Salvo como PENDING no PostgreSQL]
    
    Step8 --> Step9[Back-end dispara E-mail e simulação de WhatsApp]
    Step8 --> Step10[Painel da Recepção exibe alerta em tempo real]
    
    Step10 --> Step11[Recepcionista avalia a lista do dia]
    Step11 --> Dec4{Profissional/Horário disponível?}
    
    Dec4 -- Sim --> Step12[Confirmar agendamento no painel] --> EndSuccess([Fim: Serviço Confirmado])
    Dec4 -- Não --> Step13[Alterar horário ou Cancelar] --> EndSuccess
```