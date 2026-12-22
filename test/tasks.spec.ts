import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './create-test-app.js';

const unknownId = '64b000000000000000000000';

describe('/tasks', () => {
  let app: INestApplication<App>;
  let clearDatabase: () => Promise<void>;
  let john: { id: string };
  let ana: { id: string };
  const http = () => request(app.getHttpServer());

  const createUser = async (firstName: string) => {
    const res = await http()
      .post('/users')
      .send({
        firstName,
        lastName: 'Silva',
        email: `${firstName}@example.com`,
        photoUrl: `https://example.com/${firstName}.png`,
      })
      .expect(201);
    return res.body;
  };
  const payload = () => ({
    title: 'Task 3',
    description: 'Criar a API',
    priority: 'MID',
    createdBy: john.id,
    startDate: '2026-12-01',
    endDate: '2026-12-10T18:00:00Z',
  });
  const createTask = async (change: object = {}) => {
    const res = await http()
      .post('/tasks')
      .send({ ...payload(), ...change })
      .expect(201);
    return res.body;
  };

  beforeAll(async () => {
    ({ app, clearDatabase } = await createTestApp('tasks'));
  });
  beforeEach(async () => {
    await clearDatabase();
    john = await createUser('john');
    ana = await createUser('ana');
  });
  afterAll(() => app?.close());

  it('cria uma tarefa com valores iniciais', async () => {
    const task = await createTask();
    expect(task).toMatchObject({
      title: 'Task 3',
      description: 'Criar a API',
      status: 'TODO',
      priority: 'MID',
      progress: 0,
      createdBy: john,
      participants: [],
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2026-12-10T18:00:00.000Z',
    });
    expect(task.id).toEqual(expect.any(String));
    expect(task.createdAt).toEqual(expect.any(String));
    expect(task).not.toHaveProperty('_id');
  });

  it('cria com participantes e devolve nome e foto', async () => {
    const task = await createTask({ participants: [john.id, ana.id] });
    expect(task.participants).toEqual([john, ana]);
  });

  it.each([
    ['título ausente', { title: undefined }],
    ['título em branco', { title: '  ' }],
    ['descrição ausente', { description: undefined }],
    ['criador ausente', { createdBy: undefined }],
    ['criador com id inválido', { createdBy: 'abc' }],
    ['status fora do quadro', { status: 'BLOCKED' }],
    ['status nulo', { status: null }],
    ['prioridade inválida', { priority: 'URGENT' }],
    ['progresso negativo', { progress: -1 }],
    ['progresso acima de 100', { progress: 101 }],
    ['progresso fracionado', { progress: 1.5 }],
    ['progresso em texto', { progress: '50' }],
    ['data inexistente', { startDate: '2026-02-30' }],
    ['data sem fuso', { startDate: '2026-12-01T10:00:00' }],
    ['término antes do início', { endDate: '2026-11-30' }],
    ['participantes fora de lista', { participants: 'abc' }],
    ['participante inválido', { participants: ['abc'] }],
    ['campo desconhecido', { comments: [] }],
  ])('rejeita %s', async (_, change) => {
    await http()
      .post('/tasks')
      .send({ ...payload(), ...change })
      .expect(400);
    const list = await http().get('/tasks').expect(200);
    expect(list.body).toEqual([]);
  });

  it('rejeita participantes repetidos', async () => {
    await http()
      .post('/tasks')
      .send({ ...payload(), participants: [ana.id, ana.id.toUpperCase()] })
      .expect(400);
  });

  it('responde 404 para criador ou participante inexistente', async () => {
    const post = (change: object) =>
      http()
        .post('/tasks')
        .send({ ...payload(), ...change });
    await post({ createdBy: unknownId }).expect(404);
    await post({ participants: [ana.id, unknownId] }).expect(404);
  });

  it('lista e consulta tarefas', async () => {
    const task = await createTask({ participants: [ana.id] });
    const list = await http().get('/tasks').expect(200);
    expect(list.body).toEqual([task]);
    const one = await http().get(`/tasks/${task.id}`).expect(200);
    expect(one.body).toEqual(task);
  });

  it('mostra a foto atual do participante', async () => {
    const task = await createTask({ participants: [ana.id] });
    const photoUrl = 'https://example.com/nova.png';
    await http().patch(`/users/${ana.id}`).send({ photoUrl }).expect(200);
    const res = await http().get(`/tasks/${task.id}`);
    expect(res.body.participants[0].photoUrl).toBe(photoUrl);
  });

  it('atualiza os dados e substitui os participantes', async () => {
    const task = await createTask({ participants: [john.id] });
    const res = await http()
      .patch(`/tasks/${task.id}`)
      .send({ title: 'Novo', priority: 'HIGH', participants: [ana.id] })
      .expect(200);
    expect(res.body).toMatchObject({
      title: 'Novo',
      description: 'Criar a API',
      priority: 'HIGH',
      participants: [ana],
      createdBy: john,
    });
  });

  it('valida a atualização, inclusive contra as datas já salvas', async () => {
    const task = await createTask();
    const patch = (data: object) =>
      http().patch(`/tasks/${task.id}`).send(data);
    await patch({ endDate: '2026-11-30' }).expect(400);
    await patch({ startDate: '2026-12-11' }).expect(400);
    await patch({ startDate: '2027-01-01', endDate: '2027-01-02' }).expect(200);
    await patch({ title: null }).expect(400);
    await patch({ createdBy: ana.id }).expect(400);
    await patch({ participants: [unknownId] }).expect(404);
  });

  it('move entre as colunas sem mexer no progresso', async () => {
    const task = await createTask({ progress: 40 });
    for (const status of ['IN_PROGRESS', 'DONE', 'TODO']) {
      const res = await http()
        .patch(`/tasks/${task.id}/status`)
        .send({ status })
        .expect(200);
      expect(res.body).toMatchObject({ status, progress: 40 });
    }
    const patch = (data: object) =>
      http().patch(`/tasks/${task.id}/status`).send(data);
    await patch({ status: 'BLOCKED' }).expect(400);
    await patch({}).expect(400);
  });

  it('atualiza o progresso nos limites de 0 a 100', async () => {
    const task = await createTask();
    const patch = (data: object) =>
      http().patch(`/tasks/${task.id}/progress`).send(data);
    for (const progress of [100, 0]) {
      const res = await patch({ progress }).expect(200);
      expect(res.body).toMatchObject({ progress, status: 'TODO' });
    }
    await patch({ progress: 101 }).expect(400);
    await patch({ progress: -1 }).expect(400);
    await patch({}).expect(400);
  });

  it('associa participantes sem duplicar', async () => {
    const task = await createTask({ participants: [john.id] });
    const post = (userIds: unknown) =>
      http().post(`/tasks/${task.id}/participants`).send({ userIds });
    const res = await post([john.id, ana.id]).expect(200);
    expect(res.body.participants).toEqual([john, ana]);
    await post([]).expect(400);
    await post(['abc']).expect(400);
    await post([unknownId]).expect(404);
  });

  it('remove uma tarefa', async () => {
    const task = await createTask();
    await http().delete(`/tasks/${task.id}`).expect(204);
    await http().get(`/tasks/${task.id}`).expect(404);
    await http().delete(`/tasks/${task.id}`).expect(404);
  });

  it('responde 404 para tarefa inexistente e 400 para id inválido', async () => {
    const url = `/tasks/${unknownId}`;
    await http().get(url).expect(404);
    await http().patch(url).send({ title: 'x' }).expect(404);
    await http().patch(`${url}/status`).send({ status: 'DONE' }).expect(404);
    await http().patch(`${url}/progress`).send({ progress: 1 }).expect(404);
    await http()
      .post(`${url}/participants`)
      .send({ userIds: [ana.id] })
      .expect(404);
    await http().get('/tasks/abc').expect(400);
  });
});
