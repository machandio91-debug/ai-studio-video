"""Manim: a vertical 1080x1920 number animation, no LaTeX needed (Text, not Tex/MathTex/DecimalNumber).
Run: ~/studio-tools/venv-manim/bin/manim -r 1080,1920 --fps 30 --media_dir <out> manim_demo.py Bars"""
from manim import DOWN, UP, FadeIn, GrowFromEdge, LaggedStart, Rectangle, Scene, Text, VGroup, config

config.frame_width, config.frame_height = 9, 16
config.background_color = '#0b1020'


class Bars(Scene):
    def construct(self):
        self.play(FadeIn(Text('Example bars', font_size=60).move_to(UP * 5.5)), run_time=0.4)
        bars, labels = VGroup(), VGroup()
        for i, (name, v, color) in enumerate([('A', 2, '#38bdf8'), ('B', 4, '#fbbf24'), ('C', 7, '#f472b6')]):
            bar = Rectangle(width=1.6, height=v, fill_opacity=1, fill_color=color, stroke_width=0)
            bar.move_to([-2.6 + i * 2.6, -4 + v / 2, 0])
            bars.add(bar)
            labels.add(VGroup(Text(name, font_size=48).next_to(bar, DOWN), Text(str(v), font_size=48).next_to(bar, UP)))
        self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in bars], lag_ratio=0.3), run_time=1.2)
        self.play(FadeIn(labels), run_time=0.4)
        self.wait(0.5)
