# Zombie Survival: Human vs Learning AI

A top-down 2D zombie survival shooter where enemies **learn and adapt** to your playstyle in real time using **Reinforcement Learning (Q-Learning)**.

---

## Features

- **Adaptive Zombie AI (Q-Learning)**: Zombies observe your movement, distance, and combat patterns via `/ai/step` and update a shared Q-table to choose between chasing, flanking, ambushing, and surrounding.
- **Weapon Switching**: Swap between **Shotgun** (`1`, 3-bullet spread) and **Pistol** (`2`, fast single shot) mid-fight.
- **AI Brain · Q-Table Dashboard**: Inspect the zombie policy matrix, average reward per episode chart, and training parameters (`Episodes`, `Epsilon`, `Alpha`, `Gamma`).
- **Hall of Survivors**: Persistent leaderboard backed by SQLite (`game.db`) with `HUMAN`, `MACHINE`, and `ALL` filters.
- **Wave & Progression System**: Survive escalating waves to reach **You Win!** at Wave 10, or review what the zombies learned on the **Game Over** screen.

---

## Tech Stack

- **Frontend**: React 18, Phaser 3, Vite
- **Backend**: Python, FastAPI, Uvicorn, SQLite (`game.db`), Q-Learning (`backend/ml/`)

---

## Controls

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` | Move |
| `Mouse` | Aim |
| `Left Click` | Shoot |
| `1` / `2` | Switch Shotgun / Pistol |
| `R` | Reload |
| `Esc` | Pause / Resume |

---

## Getting Started

### 1. Run Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```
The API runs at `http://127.0.0.1:8000`.

### 2. Run Frontend (second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser to play.

---

## Contributors

- [@oli4202](https://github.com/oli4202)
- [@monisha0665](https://github.com/monisha0665)

