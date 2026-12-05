# Pomodev

<p align="center">
  <img src="./frontend/public/img-pomodev.png" alt="Pomodev - mentor de estudos e timer Pomodoro" width="900">
</p>

Demo: https://pomodev-three.vercel.app

<p align="center">
  Uma aplicação para estudar com mais foco, acompanhar sessões Pomodoro e conversar com um mentor de programação por IA.
</p>

## Sobre o projeto

O **Pomodev** nasceu da minha vontade de criar uma ferramenta que me ajudasse a organizar os estudos de programação e entender melhor as dificuldades que aparecem durante o dia.

No projeto, eu reuni um timer Pomodoro, cadastro e login, histórico de sessões de estudo, chat com IA e um painel com resumo das minhas perguntas. Eu fiz bastante coisa tanto no front quanto no back, passando pela interface, pelas rotas da API, pela autenticação, pelo banco de dados e pela integração com inteligência artificial.

Não foi tudo simples no início. Tivemos dificuldades — principalmente quando eu precisava entender a comunicação entre React e FastAPI, cuidar dos dados com PostgreSQL e lidar com respostas de IA que nem sempre eram previsíveis. Também precisei revisar CORS, variáveis de ambiente, JWT, estado do frontend e persistência de sessões. Mesmo quando algo não funcionava de primeira, eu usava os erros para entender o fluxo inteiro e continuar aprimorando o projeto.

## Funcionalidades

- Timer Pomodoro com modos de foco e pausas curta e longa.
- Contagem baseada no horário de término para continuar correta mesmo quando a aba fica em segundo plano.
- Registro de minutos estudados no banco de dados.
- Cadastro e login com autenticação JWT.
- Chat diário com histórico de conversas.
- Mentor com três modos de ajuda:
  - **Dica**: ajuda no raciocínio sem entregar a solução.
  - **Exemplo**: apresenta o conceito em outro contexto.
  - **Sênior**: mostra uma solução mais enxuta e orientada por boas práticas.
- Painel com total de estudo, dias estudados e resumo das principais dificuldades.
- Resumo automático das perguntas feitas nos últimos 14 dias.
- Proteção de rotas no frontend e limitação de requisições na API.

## Tecnologias

### Frontend

- React 19
- Vite
- React Router DOM
- Lucide React
- JavaScript
- CSS
- Fetch API
- Local Storage

### Backend

- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Pydantic Settings
- JWT
- Bcrypt
- SlowAPI
- Groq

## Como funciona

```text
React + Vite
     |
     | requisições HTTP com token JWT
     v
FastAPI
     |
     +--> PostgreSQL (usuários, chats, mensagens e sessões)
     |
     +--> API da Groq (mentor e resumo das dificuldades)
```

No frontend, o arquivo `frontend/src/api.js` centraliza as chamadas HTTP, envia o token Bearer quando necessário e transforma as respostas de erro em mensagens amigáveis. No backend, o FastAPI valida os dados, protege os endpoints e conecta as informações ao PostgreSQL.

## Estrutura do projeto

```text
pomodev/
├── frontend/
│   ├── public/
│   │   └── img-pomodev.png
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── api.js
│       └── index.css
└── backend/
    └── app/
        ├── routers/
        ├── services/
        ├── config.py
        ├── database.py
        ├── models.py
        ├── schemas.py
        └── main.py
```

## Rodando localmente

### Pré-requisitos

- Node.js
- Python 3.10 ou superior
- PostgreSQL
- Uma chave da Groq, caso queira usar o mentor com IA

### 1. Clone o repositório

```sh
git clone https://github.com/moisesvinicius0101/pomodev.git
cd pomodev
```

### 2. Configure o backend

```sh
cd backend
python -m venv .venv
```

Ative o ambiente virtual:

```sh
# Windows
.venv\Scripts\activate

# Linux/macOS
source .venv/bin/activate
```

Instale as dependências e crie o arquivo de ambiente:

```sh
pip install -r requirements.txt
copy .env.example .env
```

No Linux/macOS, use `cp .env.example .env`.

Preencha as variáveis do backend:

```env
DATABASE_URL=postgresql+psycopg://postgres:SUA_SENHA@localhost:5432/pomodev
JWT_SECRET=troque-por-um-segredo-grande-e-aleatorio
CORS_ORIGIN=http://localhost:5173
GROQ_API_KEY=sua_chave_da_groq
GROQ_MODEL=openai/gpt-oss-120b
```

Inicie a API:

```sh
uvicorn app.main:app --reload
```

A API ficará disponível em `http://localhost:8000`. A rota `GET /` retorna o status da aplicação.

### 3. Configure o frontend

Em outro terminal:

```sh
cd frontend
npm ci
copy .env.example .env
npm run dev
```

No Linux/macOS, use `cp .env.example .env`.

O arquivo `.env` pode conter:

```env
VITE_API_URL=http://localhost:8000
```

Por padrão, o frontend de desenvolvimento usa `http://localhost:8000` como API.

## Endpoints principais

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Verifica o status da API |
| `POST` | `/auth/register` | Cria uma conta |
| `POST` | `/auth/login` | Realiza login e retorna o JWT |
| `POST` | `/pomodoro` | Registra uma sessão de foco |
| `GET` | `/chat` | Busca o histórico de chats do usuário |
| `POST` | `/chat` | Envia uma pergunta ao mentor |
| `GET` | `/dashboard` | Retorna sessões e resumo das dificuldades |

## Comandos úteis

No frontend:

```sh
npm run dev
npm run lint
npm run build
npm run preview
```

No backend:

```sh
uvicorn app.main:app --reload
```

## Dificuldades e aprendizado

Durante o desenvolvimento, eu precisei aprender e revisar vários conceitos ao mesmo tempo:

- Conectar React, FastAPI e PostgreSQL em um fluxo completo.
- Configurar CORS e autenticação sem expor dados ou credenciais.
- Salvar mensagens e sessões por usuário.
- Transformar respostas da API em estados claros no frontend.
- Lidar com dados vazios, erros de rede e respostas lentas da IA.
- Criar um timer que continue confiável quando o navegador volta do segundo plano.
- Organizar a aplicação em componentes e separar responsabilidades.
- Fazer o deploy com frontend e backend em serviços diferentes.

Eu aprendi bastante sobre integração web nesse projeto. Foram os erros e os testes que fizeram eu entender melhor como o estado do React conversa com os endpoints, como o token atravessa cada requisição e como o backend valida e persiste dados.

## Uso de inteligência artificial

Eu recebi ajuda de ferramentas de inteligência artificial para estudar e desenvolver o projeto. Usei a IA para tirar dúvidas, entender conceitos, investigar erros e melhorar a conexão entre frontend e backend. Ela foi um apoio no aprendizado, mas eu fiz a implementação, revisei o funcionamento e adaptei o código às minhas necessidades.

Também usei o **Grok**, da xAI, como apoio em explicações e ideias durante o processo de aprendizagem. Além disso, o mentor do próprio Pomodev usa a API da Groq para gerar respostas e resumos das dificuldades.

IA foi usada como ferramenta de estudo e apoio: não substituiu minha prática nem a necessidade de testar, depurar e entender o código.

## Deploy

Para o deploy em serviços separados:

- Configure o backend com `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` e `GROQ_API_KEY`.
- Configure o diretório de trabalho do backend como `backend`.
- Execute o backend com `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Configure o diretório de publicação do frontend como `frontend`.
- Execute o build com `npm ci && npm run build`.
- Publique a pasta `frontend/dist`.
- Defina `VITE_API_URL` com a URL pública da API antes de gerar o build.
- Configure o fallback do frontend para `index.html` nas rotas `/login`, `/register`, `/chat`, `/pomodoro` e `/dashboard`.

## Segurança

- Não faça commit de arquivos `.env`.
- Use uma senha forte para o banco PostgreSQL.
- Gere um `JWT_SECRET` longo e exclusivo.
- Use variáveis de ambiente diferentes para desenvolvimento e produção.
- Configure `CORS_ORIGIN` com as origens públicas permitidas.

## Autor

Projeto desenvolvido por **Moises Vinicius**.
