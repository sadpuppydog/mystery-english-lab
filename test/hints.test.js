import test from 'node:test';
import assert from 'node:assert/strict';
import { hintUnlocked, loadSave, newStageState, spendCoins, topicSet, unlockHint } from '../src/game.js';
import { ITEMS } from '../src/data/events.js';

test('a regular cell presents one question and charges five coins only once', () => {
  const stage = newStageState(1, 3);
  const topic = Object.keys(stage.questionIndex)[0];
  assert.equal(topicSet(stage, topic).qs.length, 1);
  stage.learning = 100;
  stage.coins = 5;
  unlockHint(stage, '1:A1:0');
  unlockHint(stage, '1:A1:0');
  assert.equal(stage.coins, 0);
  assert.equal(stage.learning, 100);
  assert.equal(stage.usage.hints, 1);
  assert.equal(hintUnlocked(stage, '1:A1:0'), true);
});

test('an item expense can leave too few coins to unlock the next hint', () => {
  const stage = newStageState(1, 3);
  stage.coins = ITEMS.coffee.price + 4;
  assert.equal(spendCoins(stage, ITEMS.coffee.price), true);
  unlockHint(stage, '1:A1:0');
  assert.equal(stage.coins, 4);
  assert.equal(hintUnlocked(stage, '1:A1:0'), false);
  assert.equal(stage.usage.hints, 0);
});

test('legacy saves keep hint access, coin balance and completed results', (t) => {
  const hint = '1:A1:0';
  const raw = JSON.stringify({
    contentVersion: 3,
    stages: { 1: { learning: 700, coins: 20, assist: 1450,
      paid: { [hint + ':hint']: true, [hint + ':ai:GPT']: true },
      usage: { hints: 1, ai: 1, aiQuestions: 2 } } },
    results: { 1: { learning: 700, hints: 1, assist: 1450, ai: 1, aiQuestions: 2 } },
  });
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => raw } });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });
  const saved = loadSave('test');
  const stage = saved.stages[1];
  assert.equal(hintUnlocked(stage, hint), true);
  assert.deepEqual(stage.paid, { [hint + ':hint']: true });
  unlockHint(stage, hint);
  assert.equal(stage.coins, 20);
  assert.deepEqual(stage.usage, { hints: 1 });
  assert.equal('assist' in stage, false);
  assert.deepEqual(saved.results[1], { learning: 700, hints: 1 });
});
