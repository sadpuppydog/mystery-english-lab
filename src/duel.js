// 本機電腦對手：逐格作答相同題庫，時間軸與玩家答案互不影響。
import { TOPICS, BOARD_LAYOUT } from './data/topics.js';
import { EVENTS } from './data/events.js';
import { STAGES } from './data/story.js';
export const DIFFICULTIES = {
  easy: { name: '入門', stepMs: 18000, reasonStep: 20, missEvery: 5, description: '對手作答較慢，較常答錯' },
  normal: { name: '標準', stepMs: 12000, reasonStep: 18, missEvery: 7, description: '速度與答題表現均衡' },
  hard: { name: '挑戰', stepMs: 8000, reasonStep: 16, missEvery: 13, description: '對手作答快，也較少失誤' },
};
const botOrder = [12, 3, 19, 7, 0, 24, 5, 16, 10, 21, 1, 14, 8, 23, 4, 17, 11, 20, 6, 15, 2, 18, 9, 13, 22];
const configFor = (difficulty) => DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
export const botFinishMs = (difficulty = 'normal') => { const c = configFor(difficulty); return c.reasonStep * c.stepMs; };

export function botSnapshot(startedAt, now = Date.now(), stage = 1, difficulty = 'normal', board) {
  const layout = board?.layout ?? BOARD_LAYOUT;
  const config = configFor(difficulty);
  const steps = Math.min(25, Math.max(0, Math.floor((now - startedAt) / config.stepMs)));
  const cells = Array(25).fill('open');
  let done = 0;
  let lastTopic = '';
  const history = [];
  for (let i = 0; i < steps; i++) {
    const position = botOrder[i];
    const id = layout[Math.floor(position / 5)][position % 5];
    const source = id.startsWith('E') ? EVENTS[id] : TOPICS[id].sets[0];
    const index = board?.questionIndex?.[id];
    const questions = index == null ? source.qs : [source.qs[index]];
    const miss = i % config.missEvery === 4;
    const answers = questions.map((question, qi) => miss && qi === Math.min(1, questions.length - 1)
      ? (Array.isArray(question.ans) ? question.ans.slice(0, -1) : (question.ans + 1) % question.opts.length)
      : question.ans);
    const success = answers.every((answer, qi) => Array.isArray(questions[qi].ans)
      ? Array.isArray(answer) && answer.length === questions[qi].ans.length && answer.every((n) => questions[qi].ans.includes(n))
      : answer === questions[qi].ans);
    cells[position] = success ? 'done' : 'fail';
    lastTopic = id.startsWith('E') ? EVENTS[id].title : TOPICS[id].zh;
    history.push({ position, topic: lastTopic, success });
    if (success) done++;
  }
  return { layout, cells, challenged: steps, done, learning: done * 100, clues: Math.min(5, Math.floor(done / 3)), reasoned: steps >= config.reasonStep, lastTopic, history, choice: steps >= config.reasonStep ? STAGES[stage].answer : null };
}

export function duelOutcome(stage, difficulty = 'normal', now = Date.now()) {
  const playerCorrect = stage.reasoning?.correct === true;
  const playerMs = stage.reasoning?.submittedAt ? stage.reasoning.submittedAt - stage.duelStartedAt : now - stage.duelStartedAt;
  const botMs = botFinishMs(difficulty);
  const botLearning = botSnapshot(stage.duelStartedAt, stage.duelStartedAt + botMs, stage.stage, difficulty, stage).learning;
  if (playerCorrect) return playerMs < botMs ? 'player' : playerMs > botMs ? 'bot' : stage.learning >= botLearning ? 'player' : 'bot';
  return 'bot';
}

export function compareOnline(local, remote) {
  if (!local || (!remote?.reasoning && !remote?.result)) return null;
  const own = [local.correct === true ? 1 : 0, -(local.onlineElapsed ?? Infinity), local.learning];
  const other = [(remote.reasoning?.correct ?? remote.result?.correct) === true ? 1 : 0, -(remote.reasoning?.elapsed ?? Infinity), remote.result?.learning ?? remote.learning ?? 0];
  for (let i = 0; i < own.length; i++) {
    if (own[i] > other[i]) return 'player';
    if (own[i] < other[i]) return 'rival';
  }
  return 'tie';
}
