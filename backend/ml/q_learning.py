from .environment import ACTIONS

class QLearning:
    def __init__(self, alpha=0.1, gamma=0.95):
        self.alpha, self.gamma, self.q = alpha, gamma, {}

    def values(self, state):
        return self.q.setdefault(state, [0.0] * len(ACTIONS))

    def update(self, s, a, reward, s2, done=False):
        future = 0.0 if done else max(self.values(s2))
        row = self.values(s)
        row[a] += self.alpha * (reward + self.gamma * future - row[a])
