import random

def epsilon_greedy(values, epsilon):
    if random.random() < epsilon:
        return random.randrange(len(values))
    best = max(values)
    return random.choice([i for i, v in enumerate(values) if v == best])
