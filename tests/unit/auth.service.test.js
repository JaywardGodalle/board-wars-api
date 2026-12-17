jest.mock('../../src/repositories/user.repository', () => ({ findForLogin: jest.fn() }));
jest.mock('../../src/security/token', () => ({ issue: jest.fn() }));

const auth = require('../../src/services/auth.service');
const users = require('../../src/repositories/user.repository');
const { hash } = require('../../src/security/password');
const token = require('../../src/security/token');

test('unknown account and wrong password throw the same error', async () => {
  const stored = await hash('BoardWarsExample1');
  users.findForLogin.mockResolvedValueOnce(null).mockResolvedValueOnce({ password_hash: stored });
  const outcomes = [];
  for (const id of ['2020-1010', '2020-1111']) {
    const error = await auth.login({ school_id: id, password: 'WrongPassword2' }).catch((err) => err);
    outcomes.push([error.status, error.code, error.message]);
  }
  expect(outcomes[0]).toEqual([401, 'INVALID_CREDENTIALS', 'School ID or password is incorrect.']);
  expect(outcomes[1]).toEqual(outcomes[0]);
  expect(token.issue).not.toHaveBeenCalled();
});
