from enum import IntEnum


class Direction(IntEnum):  # also better in bits... 00,01,10,11 => 2 bits enough to describe this
    UP = 0
    DOWN = 1
    LEFT = 2
    RIGHT = 3