const { test } = require('node:test');
const assert = require('node:assert/strict');
const Game = require('./game.js');

test('a thrown mace returns to its owner', () => {
  const g = Game.create();
  Game.throwMace(g);
  for (let i = 0; i < 120; i++) Game.update(g, 1 / 60, {});
  assert.equal(g.mace.active, false);
});

test('the mace knocks out Robo Man when it reaches him', () => {
  const g = Game.create();
  g.player.z = 4;
  Game.throwMace(g);
  for (let i = 0; i < 90 && g.state === 'playing'; i++) Game.update(g, 1 / 60, {});
  assert.equal(g.state, 'won');
});

test('retry restores the fight after a loss', () => {
  const g = Game.create();
  g.health = 0;
  Game.update(g, 1 / 60, {});
  assert.equal(g.state, 'lost');
  const retry = Game.create();
  assert.equal(retry.state, 'playing');
  assert.equal(retry.health, 3);
});

test('a laser hitting the mace reflects toward Robo Man', () => {
  const g = Game.create();
  g.mace = {active:true,returning:false,x:0,y:1,z:3};
  g.lasers = [{x:0,y:1,z:3.05,vx:0,vy:0,vz:-3}];
  Game.update(g, 0.01, {});
  assert.equal(g.lasers.length, 1);
  assert.ok(g.lasers[0].vz > 0);
});
