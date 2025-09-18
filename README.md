# 🏠 HomeCare - Plataforma de Marketplace para Cuidados Domiciliares

<div align="center">

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21.2-green.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-blue.svg)](https://neon.tech/)
[![Drizzle](https://img.shields.io/badge/Drizzle-ORM-orange.svg)](https://orm.drizzle.team/)

</div>

## 📋 Sobre o Projeto

**HomeCare** é uma plataforma web completa que conecta clientes a profissionais de saúde qualificados para serviços de cuidados domiciliares. A solução oferece um marketplace seguro e intuitivo para contratação de cuidadores, enfermeiros, fisioterapeutas e outros profissionais da área da saúde.

### 🎯 Objetivo Principal
Desenvolver o Produto Mínimo Viável (MVP) de uma plataforma de marketplace que facilite a conexão entre pessoas que necessitam de cuidados domiciliares e profissionais qualificados.

## 🏗️ Arquitetura

### Stack Tecnológico
- **Frontend**: React 18 + Vite + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript + Passport.js
- **Database**: PostgreSQL (Neon) + Drizzle ORM
- **Pagamentos**: Stripe
- **Autenticação**: Sessions com PostgreSQL store
- **UI Components**: Radix UI + shadcn/ui
- **Roteamento**: Wouter
- **Validação**: Zod + React Hook Form

### Estrutura Monorepo
```
homecare/
├── client/          # React Frontend
├── server/          # Express Backend  
├── shared/          # Schemas e tipos compartilhados
└── .github/         # Instruções para AI Agents
```

## 👥 Perfis de Usuário

### 🧑‍⚕️ Profissionais
- **Cuidador** - Cuidados básicos e companhia
- **Enfermeiro** - Cuidados médicos especializados
- **Fisioterapeuta** - Reabilitação e fisioterapia
- **Técnico de Enfermagem** - Suporte técnico especializado
- **Terapeuta Ocupacional** - Terapia ocupacional

### 👤 Clientes
- Busca e contratação de profissionais
- Agendamento de serviços
- Avaliações e reviews
- Gestão de pagamentos

### 🛡️ Administradores
- Verificação de profissionais
- Gestão da plataforma
- Suporte ao cliente

## ✨ Funcionalidades Principais

### 🔍 Para Clientes
- **Busca Avançada**: Filtros por localização, categoria, preço e disponibilidade
- **Perfis Detalhados**: Visualização completa do histórico e qualificações dos profissionais
- **Agendamento Fácil**: Sistema intuitivo de reservas com calendário
- **Pagamento Seguro**: Integração com Stripe para transações protegidas
- **Sistema de Avaliações**: Reviews e ratings para garantir qualidade

### 💼 Para Profissionais
- **Perfil Profissional**: Cadastro completo com documentos e certificações
- **Gestão de Agenda**: Controle total sobre disponibilidade e horários
- **Dashboard Financeiro**: Acompanhamento de ganhos e pagamentos
- **Verificação de Credenciais**: Processo de validação para garantir confiabilidade

### 🛡️ Para Administradores
- **Painel de Controle**: Visão geral da plataforma e métricas
- **Verificação de Profissionais**: Aprovação de documentos e credenciais
- **Gestão de Disputas**: Resolução de conflitos entre usuários
- **Analytics**: Relatórios detalhados de uso e performance

## 🚀 Começando

### Pré-requisitos
- Node.js 18+
- PostgreSQL (ou Neon Database)
- Conta Stripe para pagamentos

### Instalação
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/homecare.git
cd homecare

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas configurações

# Execute as migrações do banco
npm run db:push

# Inicie o servidor de desenvolvimento
npm run dev
```

### Comandos Disponíveis
```bash
npm run dev          # Desenvolvimento (client + server)
npm run build        # Build de produção
npm run start        # Servidor de produção
npm run check        # Verificação TypeScript
npm run db:push      # Sincronizar schema do banco
```

## 📱 Protótipo - Principais Telas

### 🏠 Página Inicial
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/4f46e5/ffffff?text=Home+Page+%7C+Busca+Profissionais" alt="Homepage" />
  <p><em>Interface principal com busca de profissionais por categoria e localização</em></p>
</div>
```

### 🔍 Resultados da Busca
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/0891b2/ffffff?text=Search+Results+%7C+Lista+de+Profissionais" alt="Search Results" />
  <p><em>Lista de profissionais com filtros, ratings e informações básicas</em></p>
</div>
```

### 👤 Perfil do Profissional
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/059669/ffffff?text=Professional+Profile+%7C+Detalhes+Completos" alt="Professional Profile" />
  <p><em>Perfil detalhado com bio, qualificações, agenda e sistema de agendamento</em></p>
</div>
```

### 📅 Sistema de Agendamento
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/dc2626/ffffff?text=Booking+System+%7C+Agendamento+e+Pagamento" alt="Booking System" />
  <p><em>Interface de agendamento com seleção de datas, horários e processamento de pagamento</em></p>
</div>
```

### 💼 Dashboard do Profissional
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/7c3aed/ffffff?text=Professional+Dashboard+%7C+Gestao+de+Agenda" alt="Professional Dashboard" />
  <p><em>Dashboard para profissionais gerenciarem agenda, clientes e financeiro</em></p>
</div>
```

### 🛡️ Painel Administrativo
```html
<div align="center">
  <img src="https://via.placeholder.com/800x600/ea580c/ffffff?text=Admin+Panel+%7C+Verificacao+e+Gestao" alt="Admin Panel" />
  <p><em>Painel administrativo para verificação de profissionais e gestão da plataforma</em></p>
</div>
```

## 🔐 Segurança e Confiabilidade

- **Autenticação Robusta**: Sistema de sessões com PostgreSQL
- **Verificação de Profissionais**: Processo rigoroso de validação de documentos
- **Pagamentos Seguros**: Integração com Stripe PCI-compliant
- **Criptografia de Senhas**: Hash seguro com scrypt
- **Validação de Dados**: Schemas Zod em frontend e backend

## 🌟 Diferenciais

- **Interface Moderna**: Design responsivo com shadcn/ui
- **Monorepo TypeScript**: Tipagem segura end-to-end
- **Real-time**: Suporte a WebSockets para atualizações instantâneas
- **Escalável**: Arquitetura preparada para crescimento
- **Mobile-First**: Experiência otimizada para dispositivos móveis

## 📈 Roadmap

### Fase 1 - MVP ✅
- [x] Sistema de autenticação
- [x] Cadastro de profissionais e clientes
- [x] Busca e filtros
- [x] Sistema de agendamento
- [x] Integração com pagamentos

### Fase 2 - Melhorias 🚧
- [ ] Chat em tempo real
- [ ] Notificações push
- [ ] App mobile
- [ ] Sistema de geolocalização avançado
- [ ] Analytics avançado

### Fase 3 - Expansão 📋
- [ ] Marketplace de produtos
- [ ] Telemedicina
- [ ] Planos de saúde
- [ ] Expansão regional

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Contato

**Equipe HomeCare**
- 📧 Email: contato@homecare.com.br
- 🌐 Website: [www.homecare.com.br](https://homecare.com.br)
- 📱 WhatsApp: (11) 99999-9999

---

<div align="center">
  <strong>Feito com ❤️ para conectar pessoas e cuidar melhor de quem amamos</strong>
</div>