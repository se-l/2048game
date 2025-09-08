import numpy as np

from itertools import groupby
from typing import Tuple, List, Dict
from math import log2
from api.lib.board import Board
from api.lib.board_simulated import BoardSimulated
from api.lib.direction import Direction


def apply_move(board: Board, direction) -> Tuple[Board, float, bool]:
    if not board.can_move(direction):
        return None, None, False
    else:
        child = board.__copy__()
        child.collapse(direction)
        gained = board.merge(direction)
        return child, gained, True

def is_terminal(board: Board):
    return not any(board.can_move(d) for d in Direction)

def evaluate(board: Board):
    """This is from GPT-5 mostly"""
    a = board.grid
    # Simple, fast heuristic:
    empties = np.count_nonzero(a == 0)
    max_tile = a.max() if a.size else 0

    # Smoothness: penalize differences between neighbors
    diff = 0
    diff += np.abs(a[:, :-1] - a[:, 1:]).sum()
    diff += np.abs(a[:-1, :] - a[1:, :]).sum()

    # Monotonicity (rough): reward decreasing rows/cols
    mono = 0
    mono += (np.all(a[:, :-1] >= a[:, 1:], axis=1)).sum()
    mono += (np.all(a[:-1, :] >= a[1:, :], axis=0)).sum()

    # Weighted corner preference
    corner = max(a[0,0], a[0,-1], a[-1,0], a[-1,-1])

    return (empties * 1000) + (log2(max_tile) if max_tile else 0) * 200 - diff * 1 + mono * 50 + log2(corner if corner else 1) * 50

def expectimax(board, depth, boardsSimulated):
    if depth == 0 or is_terminal(board):
        return evaluate(board), None, boardsSimulated

    children: List[BoardSimulated] = board.board_children()
    boardsSimulated += len(children)

    if not children:
        return evaluate(board), None, boardsSimulated

    best_val, best_move = -float('inf'), None

    for d, group in groupby(children, lambda b: b.direction):
        # Expected value over this direction’s chance outcomes
        exp_val = 0.0
        for child in group:
            # Recurse to next level
            v, _, boardsSimulated = expectimax(child.board, depth - 1, boardsSimulated)

            exp_val += child.p * v

        if exp_val > best_val:
            best_val, best_move = exp_val, d

    if best_move is None:
        # No legal directions found (should be handled by is_terminal, but just in case)
        return evaluate(board), None, boardsSimulated

    return best_val, best_move, boardsSimulated


def find_best_move(board: Board, max_depth=4):
    val, move, boardsSimulated = expectimax(board, max_depth, 0)
    return move, boardsSimulated


if __name__ == '__main__':
    import time
    board = Board()
    t0 = time.time()
    print(find_best_move(board, max_depth=4))
    print(time.time() - t0)
