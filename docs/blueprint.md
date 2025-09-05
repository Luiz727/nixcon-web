# **App Name**: Nixcon Fiscal

## Core Features:

- Provisionamento do Banco de Dados: Provisionar uma instância Cloud SQL (PostgreSQL) com acesso privado e configurar as variáveis de ambiente.
- Sincronização de Perfil de Usuário: Implementar uma Cloud Function (Node.js) acionada pela criação de um novo usuário no Firebase Authentication para criar o perfil do usuário, uma empresa padrão e a associação usuário-empresa no Cloud SQL.
- Contexto Multi-Empresa: Implementar uma Server Action no Next.js para buscar a lista de empresas associadas a um usuário e disponibilizá-la em um contexto para seleção no frontend.
- Autenticação Firebase: Integrar Firebase Authentication para gerenciamento de usuários.
- Seleção de Empresa: Componente de UI para selecionar a empresa ativa do usuário.

## Style Guidelines:

- Cor primária: Azul suave (#A0CFEC), transmitindo profissionalismo e confiança no gerenciamento fiscal.
- Cor de fundo: Branco acinzentado (#F5F5F5) para uma interface limpa e fácil de usar.
- Cor de destaque: Verde escuro (#386641) para botões de ação e notificações importantes.
- Fonte principal: 'Inter', uma sans-serif para garantir uma leitura fácil e um visual moderno em todo o aplicativo (tanto para títulos quanto para corpo do texto).
- Fonte para código: 'Source Code Pro', para exibição de snippets de código.
- Ícones minimalistas e consistentes para facilitar a navegação e compreensão das funcionalidades.
- Layout responsivo e intuitivo, adaptado a diferentes tamanhos de tela e dispositivos.