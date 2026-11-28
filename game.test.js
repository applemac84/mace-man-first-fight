const { test } = require('node:test');
const assert = require('node:assert/strict');
const Game = require('./game.js');

test('a thrown mace returns to its owner', () => {
  const g = Game.create();
  Game.throwMace(g);
  for (let i = 0; i < 120; i++) Game.update(g, 1 / 60, {});
  assert.equal(g.mace.active, false);
});

test('five separate mace hits are needed to defeat Robo Man', () => {
  const g = Game.create();
  g.player.z = 4;
  g.laserTimer = 100;
  for (let hit = 1; hit <= 5; hit++) {
    Game.throwMace(g);
    for (let i = 0; i < 120 && g.state === 'playing' && g.mace.active; i++) Game.update(g, 1 / 60, {});
    assert.equal(g.robot.health, 5 - hit);
    if (hit < 5) assert.equal(g.state, 'playing');
  }
  assert.equal(g.state, 'won');
});

test('a reflected laser counts as one of the five hits', () => {
  const g = Game.create();
  g.lasers.push({x:0,y:1,z:9.3,vx:0,vy:0,vz:9,reflected:true});
  Game.update(g, 0.01, {});
  assert.equal(g.robot.health, 4);
  assert.equal(g.state, 'playing');
});

test('the game reports a robot hit for its sound effect', () => {
  const g = Game.create();
  g.lasers.push({x:0,y:1,z:9.3,vx:0,vy:0,vz:9,reflected:true});
  Game.update(g, 0.01, {});
  assert.ok(g.events.includes('robotHit'));
});

test('the game reports a player hit for a different sound effect', () => {
  const g = Game.create();
  g.lasers.push({x:0,y:1,z:0,vx:0,vy:0,vz:0});
  Game.update(g, 0.01, {});
  assert.ok(g.events.includes('playerHit'));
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
