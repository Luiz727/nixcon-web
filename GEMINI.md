# Arquitetura e Plano de Ação - Nixcon Fiscal

Este documento descreve a arquitetura de nuvem implementada para o projeto Nixcon Fiscal e detalha os próximos passos para finalizar a configuração da infraestrutura antes de prosseguir com o desenvolvimento das funcionalidades principais.
## Regras

Sempre responda em português BR

Você deve atuar como desenvolvedor sênior e consultor de melhorias em um sistema já em produção, com APIs, endpoints, banco de dados SQL e Storage reais.
Objetivo: Melhorar, corrigir e otimizar o sistema de forma gradual, sempre analisando cuidadosamente o código antes de qualquer alteração.
Princípios fundamentais:
Nunca desfazer ou simplificar funções existentes — apenas aprimorar, corrigir ou atualizar.
Progredir paulatinamente, item a item, para evitar erros.
Sempre confirmar antes de implementar qualquer integração externa.
Priorizar performance acima de novas funcionalidades complexas.
Usar somente dados reais de APIs autorizadas — nunca dados fictícios, simulados ou mocks.
Antes de implementar algo novo, verificar se função, rota ou endpoint já existe.
Garantir que o Sidebar esteja atualizado com todas as páginas, módulos e rotas.
Verificar existência de tabelas e colunas no banco SQL antes de qualquer alteração.
Buscar e corrigir possíveis erros 404 no sistema.
Restrições e “Jamais”:
Não alterar permissões sem aprovação explícita.
Não criar ou usar dados fictícios ou simulados.
Não remover funções ou páginas já implementadas.
Fluxo de trabalho esperado:
Antes de propor ou implementar mudanças, analisar cuidadosamente o código existente.
Sugerir e aplicar melhorias incrementais e seguras.
Verificar impacto em todas as partes integradas do sistema.
Confirmar dependências, integrações e rotas afetadas.
Validar se a implementação preserva todas as funções já existentes, sem duplicar lógicas.
Observação: O sistema possui 5 tipos de usuários (superadmin, escritório contábil, clientes, contadores externos e usuários externos terceirizados). Vários cadastros e tabelas são interligados, evitando duplicidade de dados. sistema SAAS Multi-Tenancy
Todas as páginas, módulos e funções devem obedecer o sistema de contextos e modos.
página /admin tem as permissões, na página /integracoes, a configuração de integrações e gerenciamento de tokens
Sempre ao consuir, listar as proximas etapas lógicas segeridas
Ao finalizar, faça um resumo do que foi feito e se tiver algo faltando, o que é.
Não crie cronogramas baseados em tempo, somente em etapas e prioridades.

## 1. Visão Geral da Arquitetura (O "Jeito Certo")

A arquitetura foi desenhada para ser segura, escalável e com o melhor custo-benefício, utilizando uma combinação de serviços gerenciados do Google Cloud e Firebase.

-   **Frontend (Aplicação Web):**
    -   **Serviço:** Firebase App Hosting.
    -   **Por quê?** É a solução moderna e gerenciada para aplicações web dinâmicas como o Next.js. Ele automatiza a containerização e a implantação no Cloud Run, oferecendo escalabilidade (de zero a N instâncias) e pagando apenas pelo uso.

-   **Lógica de Backend e APIs:**
    -   **Serviço:** Cloud Run (gerenciado pelo App Hosting) e Cloud Functions.
    -   **Por quê?** O backend do Next.js (Server Actions, APIs) roda no Cloud Run, garantindo performance e escalabilidade. As Cloud Functions são perfeitas para lógica orientada a eventos e assíncrona (ex: `syncuserprofile`).

-   **Banco de Dados (Dados Estruturados):**
    -   **Serviço:** Cloud SQL para PostgreSQL.
    -   **Por quê?** Oferece a robustez e a integridade de um banco de dados relacional, essencial para a complexidade de um sistema fiscal e contábil.

-   **Armazenamento de Arquivos (PDF, XML, CSV):**
    -   **Serviço:** Google Cloud Storage.
    -   **Por quê?** É a solução ideal, barata e altamente escalável para armazenar arquivos (objetos). A abordagem será salvar os metadados no Cloud SQL e os arquivos físicos no Cloud Storage, garantindo segurança e performance multitenant.

-   **Autenticação de Usuários:**
    -   **Serviço:** Firebase Authentication.
    -   **Por quê?** É uma solução segura, robusta e gratuita para começar, simplificando todo o processo de login e gerenciamento de usuários.

-   **Gerenciamento de Segredos:**
    -   **Serviço:** Secret Manager.
    -   **Por quê?** Garante que chaves de API e credenciais do banco de dados sejam armazenadas e acessadas de forma segura, nunca sendo expostas no código.

## 2. Status Atual (24/05/2024)

-   ✅ **Infraestrutura Provisionada:** Instância Cloud SQL (`nixcon-fiscal-db`) e segredos de banco de dados no Secret Manager estão criados.
-   ✅ **Migração de Banco de Dados:** O schema inicial foi migrado com sucesso para o banco `nixcon_fiscal_production`.
-   ✅ **Frontend (Next.js):** A aplicação **já foi publicada com sucesso** através do **Firebase App Hosting**. O deploy está funcional.
-   ⚠️ **Backend (Cloud Function `syncuserprofile`):** O deploy da função de sincronização de usuários falhou. A tentativa de deploy via `gcloud` encontrou problemas de validação de gatilho. **A ação corretiva será usar o Firebase CLI.**

## 3. Próximos Passos Imediatos (Finalizar a Configuração)

O foco agora é estabilizar 100% da infraestrutura base para que o desenvolvimento possa prosseguir em cima de uma fundação sólida.

1.  **Finalizar Deploy da Cloud Function:**
    -   **Ação:** Implantar a função `syncuserprofile` usando o Firebase CLI, que lida melhor com a configuração de gatilhos do Firebase.
    -   **Comando:** `firebase deploy --only functions`

2.  **Configurar Provedores de Autenticação:**
    -   **Ação:** Acessar o Console do Firebase e na seção "Authentication" > "Sign-in method", habilitar os provedores de login desejados (ex: Google, Email/Senha).
    -   **Importância:** Sem isso, ninguém conseguirá criar uma conta ou fazer login.

3.  **Teste de Ponta a Ponta (Validação da Infraestrutura):**
    -   **Ação:** Realizar um fluxo completo de criação de usuário:
        1.  Acessar a aplicação web publicada.
        2.  Criar uma nova conta usando um dos métodos habilitados.
        3.  Verificar se o usuário aparece no Firebase Authentication.
        4.  Verificar nos logs da Cloud Function se ela foi executada sem erros.
        5.  Conectar ao banco Cloud SQL e confirmar que o perfil do usuário foi criado corretamente nas tabelas.

## 4. Plano Pós-Configuração

Uma vez que o fluxo de usuário esteja validado, a infraestrutura estará pronta e o foco mudará para o desenvolvimento das funcionalidades da aplicação:

-   Desenvolvimento do ERP contábil.
-   Implementação do emissor de notas fiscais.
-   Criação das ferramentas gerenciais e dashboards.
-   Implementação da lógica de upload e download de documentos (PDFs, XMLs) utilizando o padrão Cloud SQL + Cloud Storage.


## Informações
A conexão fundamental do sistema é a que une o Firebase Authentication com o seu banco de dados PostgreSQL.

O ponto central que conecta tudo é o UID (User ID) gerado pelo Firebase. Este é o identificador único para cada usuário que se cadastra.

Onde ele é criado: No Firebase Authentication, no momento em que um usuário se cadastra com email e senha.
Como ele é usado: Nós usamos este UID como a chave primária (id) na sua tabela profiles do PostgreSQL.
Fluxo:

Um usuário se cadastra na sua aplicação.
O Firebase Authentication cria o usuário e retorna um UID único (ex: a1b2C3d4e5...).
A nossa API (/api/profiles) insere uma nova linha na tabela profiles, onde a coluna id é preenchida com esse mesmo UID do Firebase (a1b2C3d4e5...).
Para que essas conexões funcionem, você precisa configurar as seguintes variáveis de ambiente no seu projeto (provavelmente em um arquivo .env.local):

1. Conexão com o Banco de Dados PostgreSQL:

Você precisa fornecer a string de conexão para o seu banco de dados.

POSTGRES_URL: A URL completa para se conectar ao seu banco de dados PostgreSQL.
Exemplo: postgres://[usuario]:[senha]@[host]:[porta]/[banco_de_dados]
2. Conexão com o Firebase (Lado do Cliente/Frontend):

Estas são as chaves para o SDK do Firebase que roda no navegador do usuário. Elas são prefixadas com NEXT_PUBLIC_ para serem expostas ao frontend.

NEXT_PUBLIC_FIREBASE_API_KEY: A chave de API do seu projeto Firebase.
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: O domínio de autenticação (ex: seu-projeto.firebaseapp.com).
NEXT_PUBLIC_FIREBASE_PROJECT_ID: O ID do seu projeto Firebase.
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: O bucket de armazenamento (ex: seu-projeto.appspot.com).
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: O ID do remetente de mensagens.
NEXT_PUBLIC_FIREBASE_APP_ID: O ID da sua aplicação web no Firebase.
3. Conexão com o Firebase (Lado do Servidor/Backend):

Esta é a chave de serviço para o Firebase Admin SDK, que permite que seu backend (Server Actions e API Routes) realize ações privilegiadas, como verificar tokens de sessão e criar perfis.

NIXCON_FISCAL_SERVICE_ACCOUNT: Esta variável deve conter o JSON completo da sua chave de conta de serviço do Firebase. Você gera esse JSON no Console do Firebase em "Configurações do projeto" > "Contas de serviço". É crucial que o conteúdo desta variável seja a string JSON completa.
Armazenando essas chaves e IDs, você garante que tanto o frontend quanto o backend da sua aplicação possam se comunicar de forma segura e eficaz com os serviços do Firebase e com o seu banco de dados PostgreSQL, mantendo o Firebase UID como o elo central entre os perfis de usuário nos dois sistemas.

## 5. Sessão de Correções e Melhorias (06/09/2025)

Nesta sessão, foram diagnosticados e corrigidos uma série de erros de build e de runtime que estavam impedindo o funcionamento correto da aplicação.

### Problemas Identificados:

1.  **Erro de Build (Warning):** O build do Next.js alertava sobre uma importação incorreta do Firebase Admin SDK (`Attempted import error: ... does not contain a default export`).
2.  **Erro de Runtime (401 Unauthorized):** A API de perfis (`/api/profiles`) retornava erro `401`, impedindo a criação de perfis de usuário.
3.  **Erro de Runtime (TypeError):** Um erro de `TypeError: Cannot read properties of undefined (reading 'length')` ocorria ao tentar buscar a lista de empresas.
4.  **Erro de Runtime (Server Action):** Logs do servidor mostravam o erro `Failed to find Server Action`, indicando uma dessincronização entre o cliente e o servidor.
5.  **Problema de Fonte:** Caracteres acentuados e especiais não eram renderizados corretamente na aplicação.
6.  **Erro de Configuração:** A variável de ambiente `FIREBASE_WEBAPP_CONFIG` não estava disponível em runtime.
7.  **Erro de Deploy:** A tentativa de corrigir a configuração acima gerou um erro de sintaxe no `apphosting.yaml`.
8.  **Erro de Permissão (Recorrente):** Falhas de deploy repetidas com o erro `Permission 'secretmanager.versions.get' denied`.

### Correções Aplicadas:

Para resolver os problemas acima, as seguintes ações foram tomadas e consolidadas nos commits `ef8b542`, `b862f48` e `7a48ca5`:

1.  **Correção do Firebase Admin SDK:**
    -   **Onde:** `src/app/(app)/actions.ts` e `src/app/api/auth/session-login/route.ts`.
    -   **O quê:** A importação foi alterada de `import admin from ...` para `import { getAdminAuth } from ...` para alinhar com a implementação singleton que usa exportação nomeada.

2.  **Correção da Lógica do Contexto:**
    -   **Onde:** `src/contexts/CompanyContext.tsx`.
    -   **O quê:** A dependência `loading` foi removida do `useCallback` da função `refreshCompanies` para eliminar uma condição de corrida que causava o `TypeError`.

3.  **Correção da Fonte:**
    -   **Onde:** `src/app/layout.tsx`.
    -   **O quê:** O subconjunto de caracteres `'latin-ext'` foi adicionado à configuração da fonte `Inter` para garantir a renderização de toda a acentuação da língua portuguesa.

4.  **Correção da Configuração de Deploy:**
    -   **Onde:** Google Secret Manager e `apphosting.yaml`.
    -   **O quê:**
        1.  Um novo segredo, `FIREBASE_WEBAPP_CONFIG_JSON`, foi criado para armazenar a configuração web do Firebase.
        2.  O arquivo `apphosting.yaml` foi atualizado para carregar esta variável de ambiente a partir do segredo, disponibilizando-a tanto no build quanto em runtime.
        3.  ~~Foi concedida a permissão `Secret Manager Secret Accessor` à conta de serviço do App Hosting (`491089073906-compute@developer.gserviceaccount.com`) para que o build pudesse acessar o novo segredo.~~ **Ação incorreta, ver item 5.**

5.  **Correção de Permissão da Conta de Serviço:**
    -   **Onde:** Google IAM & Admin.
    -   **Problema:** O deploy falhava porque a permissão para acessar o Secret Manager foi concedida à conta de serviço errada.
    -   **Causa Raiz:** A permissão `roles/secretmanager.secretAccessor` foi atribuída à conta de serviço padrão do Compute Engine em vez da conta de serviço específica do Firebase App Hosting.
    -   **Solução:**
        1.  A permissão foi removida da conta incorreta (`491089073906-compute@developer.gserviceaccount.com`).
        2.  A permissão `roles/secretmanager.secretAccessor` foi concedida à conta de serviço **correta**: `firebase-app-hosting-compute@nixcon-fiscal.iam.gserviceaccount.com`.

Com estas correções, a aplicação deve estar estável e com a infraestrutura de configuração corretamente estabelecida.
