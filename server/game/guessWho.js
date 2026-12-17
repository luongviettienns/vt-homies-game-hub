const MAX_PLAYERS = 4;
const MIN_PLAYERS = 2;

function assertCharacters(characters) {
  if (!Array.isArray(characters) || characters.length < MAX_PLAYERS) {
    throw new Error('At least four characters are required');
  }
  for (const character of characters) {
    if (!character || typeof character.id !== 'string' || !character.attributes) {
      throw new Error('Invalid character metadata');
    }
  }
}

function assignSecrets(players, characters, random = Math.random) {
  if (!Array.isArray(players) || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('A room must have between two and four players');
  }
  assertCharacters(characters);
  const pool = [...characters];
  return players.map((player) => {
    const index = Math.floor(random() * pool.length);
    const character = pool.splice(index, 1)[0];
    return { playerId: player.id, characterId: character.id };
  });
}

function getQuestionKey(question) {
  if (!question || typeof question.attribute !== 'string') throw new Error('Invalid question');
  return question.attribute;
}

function answerQuestion(secretCharacter, question) {
  const key = getQuestionKey(question);
  if (!(key in secretCharacter.attributes)) throw new Error('Unsupported question');
  return Boolean(secretCharacter.attributes[key]) === Boolean(question.value);
}

function validateAction(state, playerId) {
  if (!state || state.status !== 'playing') throw new Error('Game is not active');
  if (state.turnPlayerId !== playerId) throw new Error('It is not your turn');
}

function scoreGuess(state, playerId, targetPlayerId, guessedCharacterId) {
  validateAction(state, playerId);
  const target = state.secrets.find((secret) => secret.playerId === targetPlayerId);
  if (!target || targetPlayerId === playerId) throw new Error('Invalid target');
  if (state.guessedTargets?.includes(targetPlayerId)) throw new Error('Target already guessed');
  const correct = target.characterId === guessedCharacterId;
  const points = correct ? 100 : -25;
  return { correct, points, targetPlayerId, guessedCharacterId };
}

function nextTurn(state) {
  const index = state.playerIds.indexOf(state.turnPlayerId);
  return state.playerIds[(index + 1) % state.playerIds.length];
}

function publicState(state, viewerId) {
  return {
    ...state,
    secrets: state.secrets.map((secret) => secret.playerId === viewerId ? secret : { playerId: secret.playerId }),
  };
}

module.exports = {
  MAX_PLAYERS,
  MIN_PLAYERS,
  assignSecrets,
  answerQuestion,
  validateAction,
  scoreGuess,
  nextTurn,
  publicState,
};
