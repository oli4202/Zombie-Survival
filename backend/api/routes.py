from fastapi import APIRouter
from pydantic import BaseModel, Field
from database import db
from ml.environment import ACTIONS
from ml.training import Trainer

router = APIRouter(prefix="/api")
db.init()
trainer = Trainer()
db.load_brain(trainer)

class Zombie(BaseModel):
    id: str
    distance: float
    side: int = Field(ge=0, le=3)
    player_move: int = Field(ge=0, le=4)
    reward: float = 0
    done: bool = False

class Score(BaseModel):
    name: str = Field("Player", max_length=16)
    seconds: float
    kills: int

@router.post("/ai/step")
async def step(zombies: list[Zombie], learn: bool = True):
    return {z.id: trainer.step(z, learn) for z in zombies}

@router.post("/game/over")
async def game_over(s: Score):
    db.run("INSERT INTO runs(name, seconds, kills) VALUES(?, ?, ?)", (s.name, s.seconds, s.kills))
    trainer.end_episode()
    db.save_brain(trainer)
    return {"ok": True}

@router.get("/leaderboard")
async def leaderboard():
    rows = db.run("SELECT name, seconds, kills FROM runs ORDER BY seconds DESC LIMIT 5")
    return [{"name": n, "seconds": s, "kills": k} for n, s, k in rows]

@router.get("/ai/stats")
async def stats():
    rows = list(trainer.agent.q.values())
    q = {a: sum(r[i] for r in rows) / max(1, len(rows)) for i, a in enumerate(ACTIONS)}
    return {"q": q, "history": trainer.history, "style": trainer.style,
            "episodes": len(trainer.history), "epsilon": trainer.epsilon,
            "alpha": trainer.agent.alpha, "gamma": trainer.agent.gamma}

@router.post("/ai/reset")
async def reset():
    global trainer
    trainer = Trainer()
    db.save_brain(trainer)
    return {"ok": True}
