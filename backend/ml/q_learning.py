from .environment import ACTIONS

class QLearning:
    def __init__(self, alpha=0.1, gamma=0.95):
        self.alpha, self.gamma, self.q = alpha, gamma, {}

    def values(self, state):
        return self.q.setdefault(state, [0.0] * len(ACTIONS))

    def update(self, s, a, reward, s2, done=False):
        future = 0.0 if done else max(self.values(s2))
        row = self.values(s)
        old_q = row[a]
        td_target = reward + self.gamma * future
        td_error = td_target - old_q
        new_q = old_q + self.alpha * td_error
        row[a] = new_q
        return {
            "state": s,
            "next_state": s2,
            "action_idx": a,
            "action": ACTIONS[a],
            "old_q": round(old_q, 4),
            "reward": round(float(reward), 2),
            "future_max": round(future, 4),
            "td_target": round(td_target, 4),
            "td_error": round(td_error, 4),
            "new_q": round(new_q, 4),
            "alpha": self.alpha,
            "gamma": self.gamma,
            "done": done,
        }
