# Frontend (Detalhamento da Interface e Client-Side)

Este documento especifica a organização estrutural, os padrões de comportamento e a arquitetura cliente-side da interface web do sistema "Patas & Pelos", construída estritamente com tecnologias nativas da web (HTML5, CSS3 e Vanilla JavaScript) para assegurar simplicidade e máxima previsibilidade[cite: 4].

---

## 1. Structure (Organização Física de Páginas e Assets)

O front-end é estruturado como uma aplicação de múltiplas páginas (Multi-Page Application - MPA) servida estritamente a partir do diretório público do servidor local[cite: 4]. A separação de arquivos garante manutenibilidade no ambiente do VS Code[cite: 4].

```text
public/
│
├── assets/
│   └── images/             # Logotipos e ícones da clínica veterinária
│
├── css/
│   ├── variables.css       # Definição de paleta de cores, fontes e espaçamentos
│   ├── global.css          # Estilos globais (resets, botões, tipografia)
│   ├── auth.css            # Estilos específicos para telas de login/cadastro
│   ├── customer.css        # Estilos do portal do cliente e agendamento
│   └── admin.css           # Estilos do painel da recepção (Márcia/Roberto)
│
├── js/
│   ├── api.js              # Cliente HTTP centralizado utilizando Fetch API nativa
│   ├── storage.js          # Utilitários de persistência local (Tokens e Sessão)
│   ├── auth.js             # Lógica de login, cadastro e logout
│   ├── customer.js         # Manipulação do formulário de pets e fluxo de reservas
│   └── admin.js            # Manipulação do painel administrativo em tempo real
│
├── admin/
│   └── dashboard.html      # Painel da recepção para gerenciamento da agenda do dia
│
├── index.html              # Landing page informativa e portal de entrada
├── login.html              # Tela de autenticação unificada
├── register.html           # Formulário de cadastro de novos clientes
└── dashboard.html          # Portal do cliente (Gerenciar pets e solicitar reservas)
```

---

## 2. Routing (Navegação e Proteção de Páginas)

Por se tratar de uma aplicação de páginas estáticas nativas (MPA), a navegação ocorre por meio do redirecionamento tradicional do navegador (`window.location.href`). 

### Proteção Lógica de Páginas (Client-Side)
Como o front-end roda inteiramente no navegador do cliente, a proteção de páginas impede que usuários desautenticados visualizem elementos de interface de forma acidental.
* **Scripts de Barreira:** No topo de `dashboard.html` e `admin/dashboard.html`, um script síncrono consulta o `storage.js` antes da renderização do corpo da página.
* **Fluxo de Redirecionamento:** 
  * Se um cliente comum tentar acessar `/admin/dashboard.html`, o script lê a propriedade `role` e o redireciona imediatamente para o login (`/login.html`).
  * Se o token de sessão não for localizado em nenhuma página restrita, o usuário é jogado de volta à tela inicial.

> **⚠️ Alerta de Segurança Intermediário:**
> O bloqueio visual feito no front-end por JavaScript serve unicamente para a experiência do usuário (UX). Qualquer usuário consegue burlar essa barreira desabilitando o JavaScript ou alterando o código localmente pelo console do navegador. A **verdadeira segurança** é exercida pelas rotas do back-end em Express, que rejeitarão requisições sem tokens válidos ou perfis inadequados ao consultar o PostgreSQL[cite: 4].

---

## 3. Components (Responsabilidade e Manipulação do DOM)

Em falta de frameworks reativos, o conceito de "componentes" é implementado via funções de renderização modulares no JavaScript que manipulam diretamente a Árvore do DOM (*Document Object Model*).

* **Convenção de Nomenclatura:** Funções que geram ou injetam elementos visuais de forma dinâmica são prefixadas com `render` (ex: `renderPetCard(pet)`, `renderAppointmentRow(appointment)`).
* **Isolamento de Estado:** Os componentes visuais não tomam decisões de negócio. Eles capturam os eventos (ex: clique no botão de envio) e repassam os dados brutos para os arquivos de serviço em `js/customer.js` ou `js/admin.js`.

---

## 4. State Management (Gerenciamento de Estado Local)

O estado da aplicação é dividido de maneira simples entre variáveis voláteis em memória e persistência local temporária.

* **Estado Persistente (Sessão):** Gerenciado via `sessionStorage` nativo, armazenando apenas três strings chaves em formato JSON:
  * `token`: O token Bearer enviado pelo back-end[cite: 4].
  * `userId`: Identificador único do usuário logado.
  * `userRole`: Nível de acesso do usuário (`CLIENT` ou `ADMIN`)[cite: 3].
* **Estado Volátil (Em Memória):** Matrizes locais nas variáveis globais de script (ex: `let currentPets = []`) que retêm as informações trazidas pela API durante o ciclo de vida da página atual para evitar requisições duplicadas.

---

### 4.1. Diagrama de Fluxo de Dados (diagram: data-flow)

O diagrama abaixo descreve como um dado flui a partir da interação física do cliente na interface até a persistência no servidor local e o consequente retorno visual na tela[cite: 4].

```mermaid
flowchart LR
    A[Cliente clica em Agendar] --> B[JS captura Evento submit]
    B --> C[storage.js injeta Bearer Token]
    C --> D[api.js efetua Fetch POST]
    D -->|Trafega JSON via HTTP| E[Back-end Express]
    E -->|Valida & Salva| F[(PostgreSQL)]
    F -->|Retorna Sucesso| E
    E -->|JSON status: PENDING| D
    D --> G[customer.js limpa formulário]
    G --> H[DOM atualiza: Exibe Alerta Verde]
```

---

## 5. Styling (Convenções de CSS e Interface Responsiva)

A estilização visual apoia-se estritamente em CSS nativo moderno, sem a inclusão de bibliotecas ou pré-processadores pesados.

* **Mobile-First e Layouts Flexíveis:** Toda a interface de formulários de agendamento e o painel de listagem de consultas utilizam **CSS Grid** e **Flexbox**[cite: 1]. A folha de estilo garante adaptabilidade completa para smartphones, cumprindo integralmente o requisito de usabilidade e responsividade (`RNF01`)[cite: 1].
* **Centralização de Temas:** O arquivo `css/variables.css` centraliza os tokens de design por meio de variáveis nativas do CSS (ex: `--primary-color: #2b6cb0;`). Isso possibilita a manutenção ágil de cores e consistência visual em todas as páginas da aplicação.

---

## 6. API Integration (Integração HTTP e Tratamento Visual)

O arquivo `js/api.js` centraliza o objeto de comunicação HTTP encapsulando chamadas globais de `fetch()`.

* **Tratamento de Estados de Carregamento (Loadings):** Antes de iniciar qualquer chamada assíncrona para o back-end local, o script ativa uma classe utilitária `.is-loading` no botão ou formulário, exibindo um indicador visual de carregamento e desabilitando novos cliques para evitar requisições em duplicidade.
* **Captura de Erros e Exibição Amigável:** A integração intercepta falhas lógicas do back-end (status HTTP `400` ou `422`)[cite: 4]. Caso o back-end acuse inadimplência (`MISSED_UNPAID`) ou limite de 3 pets estourado, o front-end captura o payload JSON padronizado e injeta um banner vermelho dinâmico no topo do formulário com a mensagem exata retornada pelo servidor[cite: 2, 4]:

```javascript
// Exemplo conceitual de consumo em js/api.js
async function requestAppointment(appointmentData) {
    showLoadingSpinner();
    const response = await fetch('http://localhost:3000/api/appointments', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Storage.getToken()}`
        },
        body: JSON.stringify(appointmentData)
    });

    const data = await response.json();
    hideLoadingSpinner();

    if (!response.ok) {
        // Renderiza dinamicamente a mensagem de erro do Express na tela do usuário
        DOM.showErrorMessage(data.message);
        return;
    }

    DOM.showSuccessMessage("Agendamento solicitado com sucesso!");
    // Dispara a atualização visual da tela local
}
```