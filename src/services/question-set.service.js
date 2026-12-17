const sets = require('../repositories/question-set.repository');
const { problem } = require('../errors/app-error');

async function read(id, user) {
  const set = await sets.findById(id);
  if (!set) throw problem(404, 'QUESTION_SET_NOT_FOUND', 'The question set was not found.');
  if (set.created_by !== user.user_id && user.role !== 'ADMIN') {
    throw problem(403, 'FORBIDDEN', 'This set belongs to another host.');
  }
  return set;
}

module.exports = {
  list: (user) => sets.list(user.role === 'ADMIN' ? null : user.user_id),
  read,
  create: (data, user) => sets.create({ ...data, created_by: user.user_id }),
  update: async (id, data, user) => sets.update(await read(id, user), data),
  remove: async (id, user) => sets.remove(await read(id, user)),
};
