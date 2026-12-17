const path = require('node:path');
const http = require('node:http');
const express = require('express');
const { Server } = require('socket.io');
const { assignSecrets, answerQuestion, nextTurn, publicState, scoreGuess } = require('./game/guessWho');

const characters = require('./game/characters');
const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: true, credentials: true } });
const rooms = new Map();

app.get('/health', (_req, res) => res.json({ ok: true, rooms: rooms.size }));
app.use(express.static(path.join(__dirname, '..', 'dist')));

function roomView(room, viewerId) {
  return { code: room.code, hostId: room.hostId, players: room.players.map(({ id, name, ready }) => ({ id, name, ready })), game: room.game ? publicState(room.game, viewerId) : null };
}
function sendRoom(room) { room.players.forEach((player) => io.to(player.id).emit('room:update', roomView(room, player.id))); }
function findRoom(socket) { return rooms.get(socket.data.roomCode); }
function fail(socket, message) { socket.emit('room:error', { message }); }

io.on('connection', (socket) => {
  socket.on('room:create', ({ name } = {}) => {
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    const room = { code, hostId: socket.id, players: [{ id: socket.id, name: String(name || 'Player').slice(0, 20), ready: true }], game: null };
    rooms.set(code, room); socket.data.roomCode = code; socket.join(code); sendRoom(room);
  });
  socket.on('room:join', ({ code, name } = {}) => {
    const room = rooms.get(String(code || '').toUpperCase());
    if (!room) return fail(socket, 'Room not found');
    if (room.players.length >= 4) return fail(socket, 'Room is full');
    if (room.game) return fail(socket, 'Game already started');
    room.players.push({ id: socket.id, name: String(name || 'Player').slice(0, 20), ready: false });
    socket.data.roomCode = room.code; socket.join(room.code); sendRoom(room);
  });
  socket.on('room:ready', ({ ready = true } = {}) => { const room = findRoom(socket); const player = room?.players.find((p) => p.id === socket.id); if (!player) return; player.ready = Boolean(ready); sendRoom(room); });
  socket.on('game:start', () => {
    const room = findRoom(socket); if (!room || room.hostId !== socket.id) return fail(socket, 'Only the host can start');
    if (room.players.length < 2 || room.players.some((p) => !p.ready)) return fail(socket, 'Everyone must be ready');
    const secrets = assignSecrets(room.players, characters);
    room.game = { status: 'playing', round: 1, turnPlayerId: room.players[0].id, playerIds: room.players.map((p) => p.id), secrets, scores: Object.fromEntries(room.players.map((p) => [p.id, 0])), guessedTargets: [], history: [] };
    sendRoom(room);
  });
  socket.on('game:question', ({ targetPlayerId, question } = {}) => {
    const room = findRoom(socket); if (!room?.game) return fail(socket, 'Game is not active');
    const game = room.game; if (game.turnPlayerId !== socket.id) return fail(socket, 'It is not your turn');
    const targetSecret = game.secrets.find((s) => s.playerId === targetPlayerId); const character = characters.find((c) => c.id === targetSecret?.characterId);
    if (!character || targetPlayerId === socket.id) return fail(socket, 'Choose a valid opponent');
    let yes; try { yes = answerQuestion(character, question); } catch { return fail(socket, 'Unsupported question'); }
    game.history.unshift({ kind: 'question', askerId: socket.id, targetPlayerId, question, yes }); game.turnPlayerId = nextTurn(game); sendRoom(room);
  });
  socket.on('game:guess', ({ targetPlayerId, characterId } = {}) => {
    const room = findRoom(socket); if (!room?.game) return fail(socket, 'Game is not active');
    const game = room.game; let result; try { result = scoreGuess(game, socket.id, targetPlayerId, characterId); } catch (error) { return fail(socket, error.message); }
    game.scores[socket.id] += result.points; game.guessedTargets.push(targetPlayerId); game.history.unshift({ kind: 'guess', ...result, askerId: socket.id });
    if (game.guessedTargets.length >= game.playerIds.length - 1) game.status = 'complete'; else game.turnPlayerId = nextTurn(game);
    sendRoom(room);
  });
  socket.on('disconnect', () => { const room = findRoom(socket); if (!room) return; room.players = room.players.filter((p) => p.id !== socket.id); if (!room.players.length) rooms.delete(room.code); else { if (room.hostId === socket.id) room.hostId = room.players[0].id; sendRoom(room); } });
});

if (require.main === module) httpServer.listen(process.env.PORT || 3000, () => console.log('VTH Game Hub listening on http://localhost:3000'));
module.exports = { app, io, rooms };
