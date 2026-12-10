import json, sqlite3
from contextlib import closing

def run(sql, args=()):
    with closing(sqlite3.connect("game.db")) as con, con:
        return con.execute(sql, args).fetchall()

def init():
    run("CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, name TEXT, seconds REAL, kills INTEGER)")
    run("CREATE TABLE IF NOT EXISTS memory(id INTEGER PRIMARY KEY, data TEXT)")

def save_brain(t):
    run("REPLACE INTO memory VALUES(1, ?)", (json.dumps({"q": t.agent.q, "eps": t.epsilon, "history": t.history, "style": t.style}),))

def load_brain(t):
    rows = run("SELECT data FROM memory WHERE id=1")
    if rows:
        d = json.loads(rows[0][0])
        t.agent.q, t.epsilon = d["q"], d["eps"]
        t.history = d.get("history", t.history)
        t.style = d.get("style", t.style)
