// 本機電腦對手：用時間軸模擬獨立的 5×5 盤面，不讀取玩家答案。
const STEP_MS = 12000;
const BOT_REASON_STEP = 18;
const botOrder = [12, 3, 19, 7, 0, 24, 5, 16, 10, 21, 1, 14, 8, 23, 4, 17, 11, 20, 6, 15, 2, 18, 9, 13, 22];
export const botFinishMs = BOT_REASON_STEP * STEP_MS;

export function botSnapshot(startedAt, now = Date.now()) {
  const steps = Math.min(25, Math.max(0, Math.floor((now - startedAt) / STEP_MS)));
  const cells = Array(25).fill('open');
  let done = 0;
  for (let i = 0; i < steps; i++) {
    const success = i % 7 !== 4;
    cells[botOrder[i]] = success ? 'done' : 'fail';
    if (success) done++;
  }
  return { cells, challenged: steps, done, learning: done * 100, clues: Math.min(5, Math.floor(done / 3)), reasoned: steps >= BOT_REASON_STEP };
}

export function duelOutcome(stage, now = Date.now()) {
  const playerCorrect = stage.reasoning?.correct === true;
  const playerMs = stage.reasoning?.submittedAt ? stage.reasoning.submittedAt - stage.duelStartedAt : now - stage.duelStartedAt;
  const botMs = botFinishMs;
  if (playerCorrect) return playerMs < botMs ? 'player' : playerMs > botMs ? 'bot' : stage.learning >= 1600 ? 'player' : 'bot';
  return 'bot';
}
