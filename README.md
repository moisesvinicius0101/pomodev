# Pomodev

Aplicação de foco para estudos de programação, com timer Pomodoro, painel de
atividade e mentor de IA.

## Estrutura

- `frontend/`: React + Vite, servido como site estático.
- `backend/`: API FastAPI + PostgreSQL.

## Desenvolvimento local

### Backend

1. Crie `backend/.env` a partir de `backend/.env.example`.
2. Preencha `DATABASE_URL` e `JWT_SECRET`. Configure `GROQ_API_KEY` para habilitar
   o mentor de IA.
3. Na pasta `backend`, instale as dependências e inicie a API:

   ```sh
   python -m venv .venv
   # Ative o ambiente virtual conforme seu sistema operacional.
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

A API fica em `http://localhost:8000`; o endpoint `/` retorna o status de saúde.

### Frontend

1. Crie `frontend/.env` a partir de `frontend/.env.example`.
2. Na pasta `frontend`, instale e inicie:

   ```sh
   npm ci
   npm run dev
   ```

O frontend local usa `http://localhost:8000` como API por padrão.

## Deploy

Faça o deploy do frontend e do backend como serviços separados, ou configure um
proxy para disponibilizar a API e o frontend sob a mesma origem.

### Backend

- Configure o diretório de trabalho como `backend`.
- Instale com `pip install -r requirements.txt`.
- Use como comando de inicialização:

  ```sh
  uvicorn app.main:app --host 0.0.0.0 --port $PORT
  ```

- Cadastre no ambiente do serviço `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` e
  `GROQ_API_KEY`. Defina `GROQ_MODEL` se quiser usar outro modelo.
- Use PostgreSQL gerenciado e um segredo JWT forte e exclusivo. Não publique
  arquivos `.env` nem credenciais no repositório.
- `CORS_ORIGIN` deve conter a origem pública do frontend (sem barra no final).
  Várias origens podem ser separadas por vírgula.

### Frontend

- Configure o diretório do projeto como `frontend`.
- Comando de build: `npm ci && npm run build`.
- Diretório de publicação: `dist`.
- Configure fallback/rewrite de rotas para servir `index.html` em caminhos da
  aplicação (por exemplo, `/login`, `/chat` e `/dashboard`).
- Para API em outro domínio, defina `VITE_API_URL` com a URL pública da API
  **antes do build**. Se não definida, o frontend usa a mesma origem; em
  desenvolvimento usa `http://localhost:8000`.
- Se a hospedagem usar domínios diferentes, confira se a origem do site está
  listada em `CORS_ORIGIN` no backend.

## Verificações

Na pasta `frontend`, execute `npm run lint` e `npm run build`. A API pode ser
verificada em `GET /` após configurar suas variáveis e banco de dados.
