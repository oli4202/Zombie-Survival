from .environment import ACTIONS, encode
from .policy import epsilon_greedy
from .q_learning import QLearning

class Trainer:
    """All zombies share one Q-table; learning happens while you play."""
    def __init__(self):
        self.agent, self.epsilon, self.last = QLearning(), 0.3, {}
        self.reset_stats()

    def reset_stats(self):
        self.history, self.total, self.count = [], 0.0, 0
        self.updates = 0
        self.last_trace = None
        self.style = {"samples": 0, "far": 0, "right": 0, "still": 0}

    def step(self, z, learn=True):
        self.total += z.reward
        self.count += 1
        self.style["samples"] += 1
        self.style["far"] += z.distance >= 200
        self.style["right"] += z.player_move == 2
        self.style["still"] += z.player_move == 0
        s = encode(z.distance, z.side, z.player_move)
        if learn and z.id in self.last:
            prev_s, prev_a = self.last[z.id]
            trace = self.agent.update(prev_s, prev_a, z.reward, s, z.done)
            self.updates += 1
            if self.last_trace is None or z.reward != 0 or self.updates % 5 == 0:
                self.last_trace = trace
        if z.done:
            self.last.pop(z.id, None)
            return None
        a = epsilon_greedy(self.agent.values(s), self.epsilon)
        self.last[z.id] = (s, a)
        return ACTIONS[a]

    def end_episode(self):
        self.last.clear()
        if self.count:
            self.history = (self.history + [self.total / self.count])[-50:]
        self.total, self.count = 0.0, 0
        self.epsilon = max(0.05, self.epsilon * 0.95)
