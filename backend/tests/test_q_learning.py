from ml.q_learning import QLearning

def test_update():
    q = QLearning(alpha=0.5)
    q.update("a", 0, 10, "b")
    assert q.values("a")[0] == 5
