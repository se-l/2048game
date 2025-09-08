from dataclasses import dataclass

from api.lib.direction import Direction


@dataclass
class BoardSimulated:
    board: 'Board'
    p: float
    direction: Direction
