# Arquitetura e Plano de Ação - Nixcon Fiscal

Este documento descreve a arquitetura de nuvem implementada para o projeto Nixcon Fiscal e detalha os próximos passos para finalizar a configuração da infraestrutura antes de prosseguir com o desenvolvimento das funcionalidades principais.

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
