# Architectural Decisions Record (Registro de Decisões Técnicas)

Este documento registra as decisões de engenharia de software, escolhas de stack, padrões arquiteturais e os trade-offs de segurança adotados no sistema "Patas & Pelos". Ele serve como bússola técnica e registro histórico para justificar as soluções simples e proporcionais implementadas face às restrições do projeto acadêmico.

---

## 1. Stack (Escolhas de Tecnologia)

### 1.1. Unificação do Ecossistema em JavaScript (Node.js & Express)
* **Decisão:** Escolha do Node.js com o microframework Express para o ecossistema de back-end.
* **Justificativa:** Permite que a execução do projeto utilize uma única linguagem de programação (JavaScript) de ponta a ponta (front-end e back-end). Isso otimiza a curva de aprendizado da equipe, elimina a necessidade de alternar o modelo mental de sintaxe durante o ciclo de desenvolvimento ágil e acelera a entrega do software. O Express foi preferido por sua natureza minimalista, fornecendo controle absoluto sobre rotas e respostas sem impor regras estruturais rígidas.

### 1.2. Banco de Dados Relacional Robusto (PostgreSQL)
* **Decisão:** Adoção do PostgreSQL como motor de persistência de dados.
* **Justificativa:** O sistema possui regras críticas de integridade referencial e restrições de concorrência (ex: garantir que um profissional não tenha agendamentos simultâneos). O PostgreSQL oferece suporte maduro a chaves estrangeiras (`FOREIGN KEY`), restrições de verificação (`CHECK constraints`) e índices atômicos. Sendo um software de código aberto e amplamente mantido pela comunidade mundial, alinha-se à preferência por soluções transparentes e maduras.

### 1.3. Front-end Nativo (HTML5, CSS3, Vanilla JS)
* **Decisão:** Construção da interface visual utilizando tecnologias nativas da web, sem o uso de empacotadores ou frameworks de renderização reativa.
* **Justificativa:** O uso de ferramentas como React ou Vue introduziria uma camada severa de complexidade desnecessária (*over-engineering*) para o escopo do projeto, exigindo configurações de compilação (Vite/Webpack), gerenciamento de estado complexo e tratamento rigoroso de CORS. A abordagem multi-página nativa (MPA) servida localmente garante previsibilidade total, alta velocidade de desenvolvimento e risco zero de quebras de infraestrutura durante a apresentação prática.

### 1.4. Mensageria Isolada no Back-end (Twilio & EmailJS REST API)
* **Decisão:** Centralização dos disparos de e-mail (EmailJS) e mensagens de WhatsApp (Twilio Sandbox) exclusivamente na camada de servidor.
* **Justificativa:** O EmailJS é comumente integrado de forma direta no front-end em projetos iniciantes, expondo tokens públicos de acesso no navegador. Trazer essa lógica para o Express e consumir as APIs externas de servidor para servidor (`Server-to-Server`) resolve duas vulnerabilidades: isola completamente as credenciais privadas em variáveis de ambiente `.env` e garante a consistência transacional (a notificação só ocorre se o registro for confirmado com sucesso no PostgreSQL).

---

## 2. Architecture (Padrões Estruturais Macro e Micro)

### 2.1. Arquitetura em Camadas Desacopladas (Separation of Concerns)
* **Decisão:** Organização física do código do servidor dividida estritamente em `Routes`, `Controllers`, `Services` e `Repositories`.
* **Justificativa:** Isolar as responsabilidades de rede, captura de entrada, lógica de domínio e persistência garante um baixo acoplamento e previsibilidade estrutural. 
  * As rotas apenas mapeiam os caminhos.
  * Os `Controllers` lidam puramente com o protocolo HTTP (captura de inputs e respostas JSON).
  * Os `Services` orquestram as regras puras de negócio (como limite de pets e inadimplência).
  * Os `Repositories` executam a comunicação física com o banco de dados.

### 2.2. Acesso a Dados Manual via Repositórios com SQL Puro
* **Decisão:** Abstração de ORMs (como Sequelize ou Prisma) em prol do uso do driver nativo `pg` (Node-Postgres) com queries SQL parametrizadas.
* **Justificativa:** ORMs adicionam uma camada opaca de abstração que pode esconder o comportamento real das consultas e gerar complexidades acidentais em configurações de migrações em curto espaço de tempo. Implementar os repositórios manualmente escrevendo as consultas em SQL puro oferece total legibilidade, previsibilidade de desempenho e controle absoluto sobre as transações exigidas pelas regras da clínica veterinária.

### 2.3. Monolito Simples Compartilhado
* **Decisão:** Criação de uma aplicação unificada onde o Express atua tanto como API RESTful quanto como servidor de arquivos estáticos para o diretório público (`public/`).
* **Justificativa:** Evita a fragmentação do projeto em múltiplos repositórios e elimina barreiras operacionais complexas de implantação local. No ambiente Linux/Debian de desenvolvimento, basta executar um único comando no terminal para colocar todo o ecossistema de software em pleno funcionamento.

---

## 3. Abstractions (Simplificações e Escopo Deliberado)

### 3.1. Chamadas de APIs Síncronas no Fluxo da Rota
* **Decisão:** Execução das chamadas HTTP para Twilio e EmailJS de forma sequencial e direta dentro do ciclo de vida da requisição do Express, sem o uso de filas de segundo plano (Background Queues/Workers).
* **Justificativa:** Em sistemas de larga escala em produção, delegar requisições externas para filas (ex: usando Redis com BullMQ) é mandatório para evitar travamentos por latência de rede (*timeout*). Contudo, para um protótipo com poucos usuários e tempo de apresentação restrito, assumir o risco de um pequeno atraso de segundos na resposta HTTP é um atalho inteligente que economiza horas de configuração de infraestrutura complexa desproporcional ao porte atual do projeto.

### 3.2. Abstração de Módulos Financeiros (Liquidação Presencial)
* **Decisão:** Omissão completa de gateways de pagamento integrados (Pix, Stripe) no software. O cálculo de preços é puramente conceitual/exibido em tela.
* **Justificativa:** Atendendo à regra do mundo real da clínica, onde as transações financeiras ocorrem fisicamente no balcão da recepção, o software limita-se a fechar o ciclo logístico mudando o status do agendamento para `COMPLETED`. Isso poupa o projeto de lidar com conformidades rígidas de segurança financeira e integrações complexas de Webhooks de pagamento que estourariam o prazo de entrega.

### 3.3. Colaboradores Operacionais como Recursos Passivos
* **Decisão:** Os tosadores (`Groomers`) e veterinários (`Veterinarians`) não possuem contas de login ou portais individuais no sistema. Eles funcionam estritamente como dados (recursos) cadastrados na base de dados.
* **Justificativa:** Desenvolver fluxos de autenticação, controle de acessos complexos e interfaces clínicas para cada funcionário geraria um esforço maciço de engenharia de software desnecessário para o objetivo central do MVP (resolver o problema da agenda telefônica congestionada). Centralizar as ações operacionais e modificações de status exclusivamente no painel da recepcionista Márcia mantém o escopo enxuto e altamente controlável.

---

## 4. Security Trade-offs (Riscos Aceitos e Diretrizes de Proteção)

### 4.1. Armazenamento de Sessões e Tokens em Memória Volátil
* **Decisão:** O servidor Express emite tokens de sessão que são validados em memória e os clientes armazenam os dados de acesso temporariamente no `sessionStorage` do navegador.
* **Riscos Aceitos:** Se o processo do Node.js for reiniciado no terminal Debian, todos os usuários (administradores e clientes) serão desconectados de forma instantânea. 
* **Cenário de Adequação:** Esse atalho temporário é perfeitamente aceitável para a curta duração da apresentação acadêmica e elimina a necessidade de parear e manter um banco de dados de cache volátil (como o Redis) na máquina local, reduzindo o custo operacional e a complexidade do código.

### 4.2. Execução Local via Protocolo HTTP sem Criptografia de Rede
* **Decisão:** O sistema executa estritamente em ambiente de desenvolvimento local (`http://localhost:3000`) utilizando o protocolo HTTP padrão, sem camada de proteção TLS/SSL (HTTPS).
* **Riscos Aceitos:** Os dados trafegados entre a interface e o servidor local (incluindo payloads de login e dados de clientes) viajam em texto limpo pela rede loopback local, estando vulneráveis a interceptações caso a máquina de trabalho estivesse em uma rede pública comprometida.
* **Cenário de Adequação:** Em produção, esta prática seria catastrófica e inadequada. Para uma demonstração estritamente local em uma unidade externa Debian isolada, configurar e emitir certificados autoassinados complexos geraria uma fricção de infraestrutura desproporcional que não agregaria valor pedagógico ao escopo da disciplina.

### 4.3. Proteção Baseada em Navegação Visual Superficial no Front-end
* **Decisão:** A validação de caminhos restritos no front-end (como ocultar o painel administrativo) apoia-se em scripts JavaScript síncronos simples que leem o perfil armazenado no navegador.
* **Riscos Aceitos:** Qualquer usuário com conhecimentos intermediários em ferramentas de desenvolvedor (F12) pode desabilitar os scripts de barreira visuais e forçar a exibição das telas do painel da recepção.
* **Cenário de Adequação:** Esta concessão de segurança visual no front-end foi assumida para manter o código cliente-side livre de bibliotecas pesadas de rotas. O risco é totalmente mitigado porque a barreira de segurança real e intransponível reside no back-end: o middleware `requireRole('ADMIN')` intercepta os requests no servidor Express e barra consultas ilegítimas diretamente no PostgreSQL, respondendo com `403 Forbidden` e impedindo o vazamento real de informações da agenda.

---

## 5. Rejected Ideas (Alternativas Descartadas)

### 5.1. Stack Inicial: Python (Flask) + SQLite
* **Por que foi considerada:** Proposta inicialmente como a solução mais limpa e direta, com configuração zero de banco de dados devido à portabilidade do arquivo local do SQLite.
* **Por que foi rejeitada:** A equipe identificou que o domínio uniforme do JavaScript aceleraria a divisão de tarefas. Além disso, a introdução das novas regras de negócio do professor (como controle rigoroso de inadimplência e limites de cadastro de pets) exigiu o uso de um banco de dados relacional robusto com restrições rígidas de integridade atômica concorrente, tornando o PostgreSQL uma escolha superior e mais madura para garantir as regras lógicas de forma nativa no armazenamento.

### 5.2. Uso de Bibliotecas de Automação para WhatsApp (Web scrapers / Selenium / APIs Cinzas)
* **Por que foi considerada:** Cogitada para realizar disparos gratuitos de mensagens utilizando números de celulares pessoais vinculados ao WhatsApp Web.
* **Por que foi rejeitada:** Ferramentas não oficiais violam frontalmente os termos de uso da Meta e acionam imediatamente os sistemas rígidos de detecção de spam anti-bot, resultando no banimento definitivo do chip de teste em poucos minutos de execução local. A equipe optou pelo Twilio WhatsApp Sandbox, que por ser uma ferramenta oficial parceira da Meta oferece risco zero de banimento e custo zero para o cenário de testes acadêmicos.

### 5.3. Integração Direta do EmailJS no Front-end
* **Por que foi considerada:** Prática padrão documentada pelo fornecedor para disparar templates de e-mail de confirmação capturando eventos de clique diretamente no navegador do cliente.
* **Por que foi rejeitada:** Expor chaves públicas e IDs de templates diretamente no código-fonte do navegador permitiria que qualquer usuário inspecionasse o código, capturasse as credenciais e as utilizasse de forma maliciosa para disparar spams externos consumindo toda a cota gratuita da conta do projeto. Mover essa lógica para a camada de serviços do Express seguindo o padrão `Server-to-Server` neutralizou completamente este risco.
