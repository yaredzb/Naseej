from math import ceil


def estimate(p, waste=30, take_up=1.1, spare=0.1):
    result = {}
    for i, key in enumerate(p.palette):
        warp = p.warp_sequence.count(i) * (p.length_cm + waste) / 100
        weft = p.weft_sequence.count(i) * p.width_cm * take_up / 100
        if warp + weft:
            result[key] = {
                "warp_m": warp,
                "weft_m": weft,
                "total_m": ceil((warp + weft) * (1 + spare)),
            }
    return result
