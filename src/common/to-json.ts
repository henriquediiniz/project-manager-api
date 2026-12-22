/** Formato das respostas: expõe `id` no lugar de `_id` e omite `__v`. */
export const toJSON = {
  versionKey: false,
  transform: (_doc: unknown, ret: Record<string, any>) => {
    const { _id, ...rest } = ret;
    return { id: String(_id), ...rest };
  },
};
