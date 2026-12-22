"""Every time-dependent number of the film. Frame f shows t = (f - 1) / FPS. `python timeline.py` runs the checks."""
from math import cos, exp, radians

FPS, N = 30, 150
LAND = [.30 + .38 * i for i in range(6)]            # moment each ring touches its seat


def out(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3


def ring(i, t):
    """-> height above the seat, squash, turn in radians"""
    u = t - LAND[i]
    fall, hit = max(0.0, -u), max(0.0, u)
    squash = .30 * exp(-9 * hit) * cos(26 * hit) if u > 0 else -.08
    return 14 * fall * fall + 1.5 * fall, squash, i * .5 + 2.2 * fall + .5 * out((t - 3.4 - i * .06) / .9)


def camera(t):
    """-> azimuth, distance, height"""
    return radians(-38 + 46 * out(t / 5)), 9.4 - 1.4 * out(t / 4), 3.0 + .9 * out(t / 4)


if __name__ == "__main__":
    assert LAND == sorted(LAND) and LAND[-1] < 3.4, "all rings are down before the last turn starts"
    assert all(ring(i, 5.0)[0] == 0 for i in range(6)), "everything has landed at the end"
    assert all(abs(ring(i, 5.0)[1]) < .001 for i in range(6)), "the squash has settled"
    print("ok")
