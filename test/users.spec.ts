import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './create-test-app.js';

const john = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  photoUrl: 'https://example.com/john.png',
};
const unknownId = '64b000000000000000000000';

describe('/users', () => {
  let app: INestApplication<App>;
  let clearDatabase: () => Promise<void>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, clearDatabase } = await createTestApp('users'));
  });
  beforeEach(() => clearDatabase());
  afterAll(() => app?.close());

  it('cadastra um usuário', async () => {
    const res = await http().post('/users').send(john).expect(201);
    expect(res.body).toMatchObject(john);
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body).not.toHaveProperty('_id');
    expect(res.body).not.toHaveProperty('__v');
  });

  it('aceita usuário sem foto', async () => {
    const { photoUrl: _, ...withoutPhoto } = john;
    const res = await http().post('/users').send(withoutPhoto).expect(201);
    expect(res.body.photoUrl).toBeNull();
  });

  it.each([
    ['nome ausente', { firstName: undefined }],
    ['nome em branco', { firstName: '   ' }],
    ['e-mail inválido', { email: 'john' }],
    ['foto que não é URL', { photoUrl: 'foto' }],
    ['foto com protocolo inseguro', { photoUrl: 'javascript:alert(1)' }],
    ['campo desconhecido', { admin: true }],
  ])('rejeita %s', async (_, change) => {
    await http()
      .post('/users')
      .send({ ...john, ...change })
      .expect(400);
    const list = await http().get('/users').expect(200);
    expect(list.body).toEqual([]);
  });

  it('rejeita e-mail repetido, mesmo com outra caixa', async () => {
    await http().post('/users').send(john).expect(201);
    await http()
      .post('/users')
      .send({ ...john, email: ' JOHN@example.com ' })
      .expect(409);
  });

  it('lista e consulta usuários', async () => {
    const { body } = await http().post('/users').send(john);
    const list = await http().get('/users').expect(200);
    expect(list.body).toEqual([body]);
    const one = await http().get(`/users/${body.id}`).expect(200);
    expect(one.body).toEqual(body);
  });

  it('atualiza só os campos enviados e permite remover a foto', async () => {
    const { body } = await http().post('/users').send(john);
    const res = await http()
      .patch(`/users/${body.id}`)
      .send({ firstName: 'Johnny', photoUrl: null })
      .expect(200);
    expect(res.body).toMatchObject({
      firstName: 'Johnny',
      lastName: 'Doe',
      photoUrl: null,
    });
  });

  it('valida a atualização', async () => {
    const { body } = await http().post('/users').send(john);
    await http()
      .post('/users')
      .send({ ...john, email: 'ana@example.com' });
    const patch = (data: object) =>
      http().patch(`/users/${body.id}`).send(data);
    await patch({ firstName: null }).expect(400);
    await patch({ email: 'x' }).expect(400);
    await patch({ email: 'ana@example.com' }).expect(409);
  });

  it('responde 404 para usuário inexistente e 400 para id inválido', async () => {
    await http().get(`/users/${unknownId}`).expect(404);
    await http().patch(`/users/${unknownId}`).send({}).expect(404);
    await http().get('/users/abc').expect(400);
  });
});
