const assert = require('node:assert/strict');
const test = require('node:test');
const {
  assignSecrets, answerQuestion, publicState, scoreGuess, nextTurn,
} = require('./guessWho');

const characters = [
  { id: 'a', attributes: { glasses: true } },
  { id: 'b', attributes: { glasses: false } },
  { id: 'c', attributes: { glasses: true } },
  { id: 'd', attributes: { glasses: false } },
];

test('assigns unique private secrets and answers metadata questions', () => {
  const players = [{ id: 'one' }, { id: 'two' }];
  const secrets = assignSecrets(players, characters, () => 0);
  assert.equal(new Set(secrets.map((secret) => secret.characterId)).size, 2);
  assert.equal(answerQuestion(characters[0], { attribute: 'glasses', value: true }), true);
  assert.equal(answerQuestion(characters[0], { attribute: 'glasses', value: false }), false);
  const state = { secrets, status: 'playing', turnPlayerId: 'one', playerIds: ['one', 'two'] };
  assert.equal(publicState(state, 'one').secrets[1].characterId, undefined);
});

test('scores guesses and advances clockwise', () => {
  const state = {
    status: 'playing', turnPlayerId: 'one', playerIds: ['one', 'two'],
    secrets: [{ playerId: 'one', characterId: 'a' }, { playerId: 'two', characterId: 'b' }],
  };
  assert.deepEqual(scoreGuess(state, 'one', 'two', 'b'), {
    correct: true, points: 100, targetPlayerId: 'two', guessedCharacterId: 'b',
  });
  assert.equal(nextTurn(state), 'two');
});
