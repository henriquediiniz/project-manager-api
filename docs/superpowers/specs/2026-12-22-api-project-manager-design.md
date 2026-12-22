# API do Project Manager: desenho

Aprovado em 22/12/2026. Origem: "Desafio 01 – API do Project Manager".

## Objetivo
API REST para usuários e tarefas de um quadro Kanban (To Do, In Progress, Done),
base para uma interface web futura.

Fora do escopo: frontend, autenticação, upload de fotos, comentários e subtarefas.

## Abordagens
- **Escolhida: tarefa guarda os IDs do criador e dos participantes**, e a
  resposta é preenchida com os dados atuais dos usuários.
- Descartada: copiar nome e foto para dentro da tarefa. Evita uma consulta, mas
  deixa dados antigos no quadro quando o usuário muda a foto.

## Decisões
- NestJS com Mongoose, módulos `users` e `tasks`.
- Criador obrigatório, existente e imutável.
- Participantes existentes e sem repetição; a lista pode ficar vazia.
- Progresso inteiro de 0 a 100, independente do status.
- Data de término nunca anterior à de início.
- Campos desconhecidos são rejeitados.
- Erros: 400 (dados inválidos), 404 (registro inexistente), 409 (e-mail repetido).

## Decisões da implementação
- Status inicial `TODO` e progresso inicial `0`; os demais campos do enunciado
  são obrigatórios na criação, exceto participantes e foto.
- Para remover participantes, `PATCH /tasks/:id` substitui a lista inteira.
