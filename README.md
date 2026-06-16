# 🎙️ VozZap - Rede Social de Áudios

> Compartilhe sua voz com o mundo. A rede social focada exclusivamente em conteúdos de áudio.

![VozZap Banner](https://via.placeholder.com/800x200/075E54/25D366?text=VozZap)

## 🌐 Demo

[Acesse o VozZap em produção](#) <!-- Adicione o link da Vercel aqui -->

## ✨ Funcionalidades

- 🎵 **Feed de Áudios** - Timeline com player integrado e waveform animada
- 🎙️ **Publicação de Áudios** - Upload de arquivo ou gravação direta pelo microfone
- 👥 **Sistema de Seguidores** - Siga outros criadores e personalize seu feed
- ❤️ **Curtidas e Comentários** - Interaja com os conteúdos da comunidade
- 💬 **Chat Direto** - Mensagens em tempo real entre usuários
- 🔔 **Notificações** - Fique por dentro de todas as interações
- 👤 **Perfis Personalizáveis** - Foto, bio, nome de usuário único
- 🌓 **Modo Claro/Escuro** - Tema adaptável com persistência
- 📱 **Mobile-First** - Experiência otimizada para dispositivos móveis

## 🚀 Como rodar localmente

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta no [Supabase](https://supabase.com)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/vozzap.git
cd vozzap
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o Supabase

1. Crie um novo projeto no [Supabase](https://supabase.com)
2. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
3. Preencha as variáveis no `.env` com suas credenciais do Supabase
4. Execute a migration SQL no editor do Supabase:
   - Abra o arquivo `supabase/migrations/001_initial_schema.sql`
   - Cole no **SQL Editor** do Supabase e execute

### 4. Rode o projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`

## 🗄️ Banco de Dados

O schema inclui as seguintes tabelas:

| Tabela | Descrição |
|--------|-----------|
| `profiles` | Perfis de usuários |
| `audio_posts` | Publicações de áudio |
| `likes` | Curtidas nas publicações |
| `comments` | Comentários |
| `follows` | Relações de seguir |
| `conversations` | Conversas diretas |
| `messages` | Mensagens do chat |
| `notifications` | Notificações do sistema |

## ☁️ Deploy na Vercel

1. Faça fork/push do repositório para o GitHub
2. Acesse [vercel.com](https://vercel.com) e importe o repositório
3. Configure as variáveis de ambiente:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy! 🚀

## 🛠️ Stack Tecnológica

| Tecnologia | Uso |
|------------|-----|
| ⚡ Vite + React 19 | Frontend framework |
| 📘 TypeScript | Tipagem estática |
| 🎨 Tailwind CSS v4 | Estilização |
| 🗄️ Supabase | Auth + DB + Storage |
| 🐻 Zustand | Gerenciamento de estado |
| 🗺️ React Router v6 | Roteamento |
| 🎵 HTML5 Audio API | Player de áudio customizado |
| 🔷 Lucide React | Ícones |

## 🎨 Paleta de Cores

| Nome | Hex | Uso |
|------|-----|-----|
| Verde WhatsApp | `#25D366` | Cor primária, botões, ações |
| Verde Escuro | `#075E54` | Header, navegação |
| Cinza Claro | `#ECE5DD` | Fundos, cards |
| Branco | `#FFFFFF` | Fundo principal claro |
| Grafite | `#111827` | Fundo escuro, textos |

## 📁 Estrutura do Projeto

```
vozzap/
├── src/
│   ├── components/
│   │   ├── ui/          # Componentes base (Button, Input, Modal...)
│   │   ├── layout/      # Header, MobileNav, Layout
│   │   ├── feed/        # AudioCard
│   │   └── player/      # AudioPlayer, MiniPlayer
│   ├── pages/
│   │   ├── Feed.tsx
│   │   ├── Explore.tsx
│   │   ├── Publish.tsx
│   │   ├── Profile.tsx
│   │   ├── Messages.tsx
│   │   ├── Chat.tsx
│   │   ├── Notifications.tsx
│   │   ├── Settings.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── ForgotPassword.tsx
│   ├── store/           # Zustand store
│   ├── lib/             # Supabase client, utils, mock data
│   ├── types/           # TypeScript types
│   └── App.tsx
├── supabase/
│   └── migrations/      # SQL migrations
├── .env.example
└── README.md
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feat/nova-funcionalidade`
3. Commit: `git commit -m 'feat: adiciona nova funcionalidade'`
4. Push: `git push origin feat/nova-funcionalidade`
5. Abra um Pull Request

## 📝 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.

---

Feito com ❤️ e 🎙️ | VozZap - Compartilhe sua voz!
