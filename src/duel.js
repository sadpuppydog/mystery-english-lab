// 本機電腦對手：逐格作答相同題庫，時間軸與玩家答案互不影響。
import { TOPICS, BOARD_LAYOUT } from './data/topics.js';
import { EVENTS } from './data/events.js';
import { STAGES } from './data/story.js';
const STEP_MS = 12000;
const BOT_REASON_STEP = 18;
const botOrder = [12, 3, 19, 7, 0, 24, 5, 16, 10, 21, 1, 14, 8, 23, 4, 17, 11, 20, 6, 15, 2, 18, 9, 13, 22];
export const botFinishMs = BOT_REASON_STEP * STEP_MS;

export function botSnapshot(startedAt, now = Date.now(), stage = 1) {
  const steps = Math.min(25, Math.max(0, Math.floor((now - startedAt) / STEP_MS)));
  const cells = Array(25).fill('open');
  let done = 0;
  let lastTopic = '';
  for (let i = 0; i < steps; i++) {
    const position = botOrder[i];
    const id = BOARD_LAYOUT[Math.floor(position / 5)][position % 5];
    const source = id.startsWith('E') ? EVENTS[id] : TOPICS[id].sets[0];
    const questions = source.qs;
    const miss = i % 7 === 4;
    const answers = questions.map((question, qi) => miss && qi === 1
      ? (Array.isArray(question.ans) ? question.ans.slice(0, -1) : (question.ans + 1) % question.opts.length)
      : question.ans);
    const success = answers.every((answer, qi) => Array.isArray(questions[qi].ans)
      ? Array.isArray(answer) && answer.length === questions[qi].ans.length && answer.every((n) => questions[qi].ans.includes(n))
      : answer === questions[qi].ans);
    cells[position] = success ? 'done' : 'fail';
    lastTopic = id.startsWith('E') ? EVENTS[id].title : TOPICS[id].zh;
    if (success) done++;
  }
  return { cells, challenged: steps, done, learning: done * 100, clues: Math.min(5, Math.floor(done / 3)), reasoned: steps >= BOT_REASON_STEP, lastTopic, choice: steps >= BOT_REASON_STEP ? STAGES[stage].answer : null };
}

export function duelOutcome(stage, now = Date.now()) {
  const playerCorrect = stage.reasoning?.correct === true;
  const playerMs = stage.reasoning?.submittedAt ? stage.reasoning.submittedAt - stage.duelStartedAt : now - stage.duelStartedAt;
  const botMs = botFinishMs;
  if (playerCorrect) return playerMs < botMs ? 'player' : playerMs > botMs ? 'bot' : stage.learning >= 1600 ? 'player' : 'bot';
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
