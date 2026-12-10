ACTIONS = ["chase", "flank_left", "flank_right", "intercept", "wait"]

def encode(distance: float, side: int, player_move: int) -> str:
    """distance in px, side 0-3 (zombie relative to player), player_move 0-4."""
    bucket = 0 if distance < 80 else 1 if distance < 200 else 2
    return f"{bucket},{side},{player_move}"
