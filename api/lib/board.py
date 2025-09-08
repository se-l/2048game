import numpy as np

from typing import List, Tuple
from random import randint

from api.lib.board_simulated import BoardSimulated
from api.lib.direction import Direction


class Board:
    def __init__(self, m: int = 4, n: int = 4, p_four: int = 10, init_tiles = 2, grid: np.ndarray = None):
        self.m = m
        self.n = n
        self.p_four = p_four
        self.grid: np.ndarray = np.zeros((m, n), dtype=int) if grid is None else grid
        self.moves = 0
        self.score = 0

        if grid is None:
            for i in range(init_tiles):
                self.spawn_tile(Direction(randint(0, 3)))

    def get_vector_spawn(self, direction: Direction) -> np.ndarray:
        return {
            Direction.UP: self.grid[-1, :],
            Direction.DOWN: self.grid[0, :],
            Direction.RIGHT: self.grid[:, 0],
            Direction.LEFT: self.grid[:, -1],
        }[direction]

    def get_spawn_position(self, direction: Direction, ix_spawn) -> Tuple[int, int]:
        return {
            Direction.UP: (-1, ix_spawn),
            Direction.DOWN: (0, ix_spawn),
            Direction.RIGHT: (ix_spawn, 0),
            Direction.LEFT: (ix_spawn, -1),
        }[direction]

    def spawn_value(self):
        return 2 if randint(0, 100) > self.p_four else 4

    def spawn_tile(self, direction: Direction, pos=None, value=None) -> bool:
        """Spawn a tile at direction of the board."""
        vec = self.get_vector_spawn(direction)
        pos_free = np.where(vec == 0)[0]
        if pos_free.size == 0:
            return False

        i = randint(0, pos_free.size - 1)
        ix_spawn = pos_free[i]
        pos = pos or self.get_spawn_position(direction, ix_spawn)

        self.grid[pos] = value or self.spawn_value()

        return True

    def board_children(self) -> List[BoardSimulated]:
        """All possible spawns with probability"""
        board_children = []
        possible_directions = [d for d in Direction if self.can_move(d)]

        for d in possible_directions:
            p_direction = 1 / len(possible_directions)
            v_spawns = self.get_vector_spawn(d)
            v_free = np.where(v_spawns == 0)[0]
            for ix_new_val in v_free:
                for p_value, new_value in [(self.p_four, 4), (1-self.p_four, 2)]:
                    new_board = self.__copy__()
                    pos = self.get_spawn_position(d, ix_new_val)
                    new_board.spawn_tile(d, pos, new_value)

                    board_children.append(BoardSimulated(
                        new_board,
                        p_value * p_direction / v_free.size,
                        d
                    ))

        return board_children


    def move(self, direction: Direction) -> bool:
        self.collapse(direction)
        gained = self.merge(direction)
        self.collapse(direction)

        spawned = self.spawn_tile(direction)
        if not spawned:
            return False  # Game over

        self.moves += 1
        self.score += int(gained)

        return True

    def can_move(self, d: Direction) -> bool:
        b0 = self.__copy__()
        b0.collapse(d)
        b0.merge(d)
        b0.collapse(d)
        return (~(self.grid == b0.grid)).sum() > 0


    def collapse(self, direction: Direction):
        """
        Collapse vector v by kicking out any zeroes
        """
        if direction == Direction.UP:
            for c in range(self.n):
                v = self.grid[:, c]
                v_non_zero = v[v!=0]
                if v_non_zero.size > 0:
                    self.grid[:v_non_zero.size, c] = list(v_non_zero)
                    self.grid[v_non_zero.size:, c] = 0

        elif direction == Direction.DOWN:
            for c in range(self.n):
                v = self.grid[:, c]
                v_non_zero = v[v!=0]
                if v_non_zero.size > 0:
                    self.grid[-v_non_zero.size:, c] = list(v_non_zero)
                    self.grid[:-v_non_zero.size, c] = 0

        elif direction == Direction.RIGHT:
            for c in range(self.m):
                v = self.grid[c, :]
                v_non_zero = v[v!=0]
                if v_non_zero.size > 0:
                    self.grid[c, -v_non_zero.size:] = list(v_non_zero)
                    self.grid[c, :-v_non_zero.size] = 0

        elif direction == Direction.LEFT:
            for c in range(self.m):
                v = self.grid[c, :]
                v_non_zero = v[v!=0]
                if v_non_zero.size > 0:
                    self.grid[c, :v_non_zero.size] = list(v_non_zero)
                    self.grid[c, v_non_zero.size:] = 0

    def merge(self, direction: Direction):
        total_gain = 0

        # merge to neighboring rows. start merging at opposite end first. Then go further up.
        if direction == Direction.UP:
            for i in range(0, self.m-1, 1):
                mask = (self.grid[i, :] == self.grid[i+1, :]) & (self.grid[i, :] != 0)
                if np.any(mask):
                    merged_vals = self.grid[i, mask]
                    total_gain += int((merged_vals << 1).sum())
                    self.grid[i, mask] <<= 1
                    self.grid[i+1, mask] = 0

        elif direction == Direction.DOWN:
            for i in range(self.m-1, 0, -1):
                mask = (self.grid[i, :] == self.grid[i-1, :]) & (self.grid[i, :] != 0)
                if np.any(mask):
                    merged_vals = self.grid[i, mask]
                    total_gain += int((merged_vals << 1).sum())
                    self.grid[i, mask] <<= 1
                    self.grid[i - 1, mask] = 0

        elif direction == Direction.RIGHT:
            for i in range(self.n-1, 0, -1):
                mask = (self.grid[:, i] == self.grid[:, i-1]) & (self.grid[:, i] != 0)
                if np.any(mask):
                    merged_vals = self.grid[mask, i]
                    total_gain += int((merged_vals << 1).sum())
                    self.grid[mask, i] <<= 1
                    self.grid[mask, i-1] = 0

        elif direction == Direction.LEFT:
            for i in range(0, self.n-1, 1):
                mask = (self.grid[:, i] == self.grid[:, i+1]) & (self.grid[:, i] != 0)
                if np.any(mask):
                    merged_vals = self.grid[mask, i]
                    total_gain += int((merged_vals << 1).sum())
                    self.grid[mask, i] <<= 1
                    self.grid[mask, i + 1] = 0

        return total_gain


    def __repr__(self):
        return str(self.grid)

    def __copy__(self):
        return self.__class__(self.m, self.n, self.p_four, grid=self.grid.__copy__())


if __name__ == "__main__":
    board = Board()
    print(board)
    board.move(Direction.UP)
    print(board)