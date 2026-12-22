# Project Manager API

API REST para gerenciar usuários e tarefas de um quadro Kanban com as colunas
To Do, In Progress e Done. Feita com NestJS, MongoDB (Mongoose) e Docker.

## Como executar

Com o Docker instalado:

```bash
docker compose up --build
```

- API: http://localhost:3000
- Documentação interativa (Swagger): http://localhost:3000/docs

Para parar, use `docker compose down`. Os dados ficam em um volume e só são
apagados com `docker compose down -v`.

### Desenvolvimento

Requer Node.js 24 ou superior.

```bash
npm install
docker compose up -d mongo
npm run start:dev
```

As variáveis `PORT` e `MONGODB_URI` têm valores padrão. Para mudá-los, copie
`.env.example` para `.env`.

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| POST | `/users` | Cadastra um usuário |
| GET | `/users` | Lista os usuários |
| GET | `/users/:id` | Consulta um usuário |
| PATCH | `/users/:id` | Atualiza um usuário |
| POST | `/tasks` | Cria uma tarefa |
| GET | `/tasks` | Lista as tarefas |
| GET | `/tasks/:id` | Consulta uma tarefa |
| PATCH | `/tasks/:id` | Atualiza uma tarefa |
| DELETE | `/tasks/:id` | Remove uma tarefa |
| PATCH | `/tasks/:id/status` | Move a tarefa entre as colunas |
| PATCH | `/tasks/:id/progress` | Atualiza o progresso (%) |
| POST | `/tasks/:id/participants` | Associa um ou mais usuários |

### Exemplo

`POST /users`

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "photoUrl": "https://example.com/john.png"
}
```

`POST /tasks`, usando o `id` devolvido acima:

```json
{
  "title": "Task 3",
  "description": "Criar a API",
  "priority": "MID",
  "createdBy": "64b7f0c2a1d3e4f5a6b7c8d9",
  "participants": ["64b7f0c2a1d3e4f5a6b7c8d9"],
  "startDate": "2026-12-01",
  "endDate": "2026-12-10"
}
```

`PATCH /tasks/:id/status` recebe `{ "status": "IN_PROGRESS" }`,
`PATCH /tasks/:id/progress` recebe `{ "progress": 40 }` e
`POST /tasks/:id/participants` recebe `{ "userIds": ["..."] }`.

## Regras

- `status`: `TODO` (padrão), `IN_PROGRESS` ou `DONE`.
- `priority`: `LOW`, `MID` ou `HIGH`.
- `progress`: inteiro de 0 a 100 (padrão 0), independente do status.
- O criador é obrigatório, precisa estar cadastrado e não pode ser alterado.
- Os participantes precisam estar cadastrados e não se repetem. Para remover
  alguém, envie a nova lista `participants` em `PATCH /tasks/:id`.
- `endDate` não pode ser anterior a `startDate`.
- O e-mail do usuário é único; a foto (`photoUrl`) é opcional.
- Campos desconhecidos são rejeitados.

Erros: `400` para dados inválidos, `404` para registro inexistente e `409` para
e-mail já cadastrado.

## Modelagem

- **users**: `firstName`, `lastName`, `email` (índice único), `photoUrl`.
- **tasks**: dados da tarefa e os ids do criador e dos participantes. Nome e foto
  são buscados em `users` a cada consulta, então o quadro mostra sempre os dados
  atuais.

## Testes

```bash
npm test
```

Os testes usam um MongoDB em memória, baixado na primeira execução, e não
precisam do Docker.
