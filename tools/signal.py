"""Render with `py -3.14 -m tools.render_motion signal`."""
from math import copysign, cos, sin, tau

from manim import Dot, Scene, UpdateFromAlphaFunc, VGroup, VMobject, linear


def path(t, lane, phase):
    """A twisted ribbon with two intersecting routes, projected onto the page."""
    # Ease apart at 4 s, hold from 6–8 s, then rejoin by 12 s.
    progress = max(0, min(6 * phase - 2, 1, 3 * (1 - phase)))
    split = 0.5 - 0.5 * cos(tau * progress / 2)
    side = copysign(1, lane)
    # Roll each half around its own spine while the two routes diverge.
    twist = 3 * t + 0.48 * sin(tau * phase) + side * split * 0.55
    width = lane - 0.5 * side * split
    x = 4.55 * cos(t) + width * 0.82 * cos(twist)
    y = 2.05 * sin(2 * t) + width * 0.88 * sin(twist + 0.6)
    x += side * split * 0.83 * cos(2 * t)
    y += side * split * (0.68 * sin(t) + 0.62 * cos(2 * t))
    y += 0.18 * sin(tau * phase + t)
    return (x, y + 0.16 * x, 0)


class Signal(Scene):
    def construct(self):
        strands = VGroup()
        lanes = [i / 8 for i in range(-8, 9) if i]
        for lane in lanes:
            color = "#62e8f9" if lane <= -0.8 else "#a09aff" if lane < 0 else "#c38aff"
            strands.add(VMobject(stroke_color=color, stroke_width=1.8, stroke_opacity=0.62))

        # Each packet travels exactly once around the closed path per loop.
        packets = VGroup()
        routes = [(-1, 0.04, "#62e8f9"), (0.25, 0.38, "#eddcff"), (1, 0.74, "#c69bff")]
        for _, _, color in routes:
            tail = VGroup(*(VMobject(stroke_color=color, stroke_width=3, stroke_opacity=(12-i)/12)
                            for i in range(12)))
            packets.add(VGroup(tail, Dot(radius=0.19, color=color, fill_opacity=0.25),
                               Dot(radius=0.08, color="#ffffff")))

        def trace(group, phase):
            for lane, line in zip(lanes, group[0]):
                line.set_points_as_corners([path(tau * n / 200, lane, phase) for n in range(201)])
            for packet, (lane, start, _) in zip(group[1], routes):
                angle = tau * (phase + start)
                for i, segment in enumerate(packet[0]):
                    segment.set_points_as_corners([path(angle - (i+j) * 0.027, lane, phase) for j in (0, 1)])
                for dot in packet[1:]:
                    dot.move_to(path(angle, lane, phase))

        ribbon = VGroup(strands, packets)
        trace(ribbon, 0)
        self.add(ribbon)
        self.play(UpdateFromAlphaFunc(ribbon, trace), run_time=12, rate_func=linear)
