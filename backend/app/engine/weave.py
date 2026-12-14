import numpy as np


def weave(p):
    up = (np.arange(p.picks)[:, None] + np.arange(p.ends)) % 2 == 0
    return up, np.where(up, p.warp_sequence, np.asarray(p.weft_sequence)[:, None])
