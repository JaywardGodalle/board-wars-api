const { normalizeQuestion } = require('../../src/validators/question.validator');

test('two correct indices get the same 400 validation error as no correct index', () => {
  for (const correct_index of [[0, 1], undefined]) {
    expect(() => normalizeQuestion({ text: 'Pick one.', choices: ['A', 'B'], correct_index }))
      .toThrow(expect.objectContaining({ status: 400, code: 'VALIDATION_FAILED' }));
  }
});
