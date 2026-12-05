# 🏢 Sistema de Gerenciamento de Condomínio e Ocorrências

Aplicação Web completa desenvolvida para a disciplina de **Desenvolvimento Front-end**, permitindo o gerenciamento estrutural de um condomínio (blocos, unidades e moradores) e o registro/acompanhamento de ocorrências com controle de acesso por perfil.

🔗 **Aplicação Publicada:** [Acessar na Vercel](https://sistema-condominio-nine.vercel.app/)  
🎥 **Demonstração em Vídeo:** [Assistir no YouTube](https://youtu.be/xzIt2XNJD3Q)

---

## 🚀 Tecnologias Utilizadas

* **Frontend:** React + Vite
* **Roteamento:** React Router DOM (com Rotas Protegidas e RBAC)
* **Gerenciamento de Estado Remoto:** TanStack Query (`@tanstack/react-query`)
* **Backend & Banco de Dados:** Supabase (PostgreSQL, Authentication e Row Level Security)
* **Versionamento e Deploy:** Git, GitHub e Vercel

---

## 🔐 Perfis de Acesso e Segurança (RLS)

A segurança da aplicação é garantida em duas camadas: no **Frontend** (rotas protegidas e renderização condicional) e no **Banco de Dados** através de políticas **RLS (Row Level Security)** no Supabase.

* **Usuário Comum (`usuario`):**
  * Realiza cadastro e autenticação.
  * Registra novas ocorrências vinculadas a uma unidade.
  * Visualiza apenas as suas próprias ocorrências e acompanha o status em tempo real.
  * Bloqueado de acessar rotas administrativas (`/gerenciar`).

* **Administrador (`admin`):**
  * Acesso completo ao painel **Gerenciar Condomínio** (CRUD de Blocos, Unidades e Moradores).
  * Visualiza todas as ocorrências registradas no condomínio.
  * Atualiza o status dos chamados (*Aberta*, *Em andamento*, *Resolvida*) e gerencia registros.

---

## 🗄️ Estrutura do Banco de Dados

O modelo relacional no PostgreSQL (Supabase) é composto por 5 tabelas principais:

1. `perfis`: Armazena o vínculo com `auth.users`, nome e tipo de perfil (`admin` ou `usuario`).
2. `blocos`: Cadastro das torres ou blocos do condomínio.
3. `unidades`: Apartamentos vinculados a um bloco (`id_bloco`), contendo número, andar e status.
4. `moradores`: Cadastro de moradores vinculados a uma unidade (`id_unidade`).
5. `ocorrencias`: Registros de chamados vinculados à unidade (`id_unidade`) e ao autor (`user_id`), com título, descrição, data e status.

---

## 📁 Organização do Projeto

```text
src/
├── components/
│   ├── Navbar.jsx           # Barra de navegação dinâmica por perfil
│   ├── ProtectedRoute.jsx   # Controle de acesso e proteção de rotas
│   └── Toast.jsx            # Componente reutilizável de feedback visual
├── contexts/
│   └── AuthContext.jsx      # Gerenciamento global de sessão e perfil
├── lib/
│   └── supabase.js          # Configuração do cliente Supabase
├── pages/
│   ├── Cadastro.jsx         # Criação de conta e perfil inicial
│   ├── Dashboard.jsx        # Listagem e abertura de ocorrências
│   ├── GerenciarCondominio.jsx # CRUD administrativo (Blocos, Unidades, Moradores)
│   └── Login.jsx            # Autenticação de usuários
├── App.jsx                  # Configuração de rotas e QueryClientProvider
└── index.css                # Estilização global e responsiva
```

---

## 💻 Como Executar Localmente

1. Clone este repositório:
   ```bash
   git clone https://github.com
   ```
2. Acesse a pasta do projeto e instale as dependências:
   ```bash
   cd sistema-condominio
   npm install
   ```
3. Crie um arquivo `.env.local` na raiz do projeto com suas credenciais do Supabase:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

---

## 👨‍💻 Autor

**Christiano Ferreira Mendes**
