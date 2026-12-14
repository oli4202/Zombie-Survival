const URL = 'http://localhost:8000/api';
async function call(path, body) {
  const res = await fetch(URL + path, body && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
export const aiStep = (zombies, learn) => call(`/ai/step?learn=${learn}`, zombies);
export const gameOver = (score) => call('/game/over', score);
export const leaderboard = () => call('/leaderboard');
export const aiStats = () => call('/ai/stats');
export const demoAI = (reward, distance = 60) => call(`/ai/demo?reward=${reward}&distance=${distance}`, {});
export const resetAI = () => call('/ai/reset', {});
