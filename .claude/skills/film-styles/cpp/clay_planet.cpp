// Our own clay scene: a big clay Jupiter and eleven clay Earths side by side across it (real scale: 11 Earths = 1 Jupiter).
// Renderer and clay material: petergpt/cpp-3d-styles style 370 (MIT, (c) 2026 petergpt and contributors), not copied here.
// Run it with scripts/cpp_shot.py. Any size works, 1080x1920 first. 30 frames a second, each pose held for two frames.
#include "camera.hpp"
#include "craft.hpp"
#include "lights.hpp"

const float R = 2.32f, DIST = 40.f;                 // Jupiter's radius, camera distance (long lens: sizes stay honest)
const V JUP{0, .35f, 0};

V ramp(float lat) {                                 // colour of a clay band at latitude -1 .. 1
  static const pair<float, uint32_t> band[] = {
    {-1.f, 0x7d5a58}, {-.74f, 0xb07a5c}, {-.56f, 0xe8bf85}, {-.40f, 0xb9683f}, {-.22f, 0xf3e0bd},
    {.06f, 0xf7ead0}, {.13f, 0xa9512f}, {.34f, 0xefd2a0}, {.50f, 0xc07440}, {.64f, 0xe3b888}, {.82f, 0x80605e}};
  V c = rgb(band[0].second);
  for (auto& b : band) c = mix(c, rgb(b.second), s(b.first - .012f, b.first + .012f, lat));
  return c;
}

void jupiter(Stage& d, float turn) {
  M A = rz(-.055f) * ry(turn);
  d.globe(WAX, 300, 200, [&](V q, float, float) {
    float wob = .022f * noise(q * 4.f) + .012f * noise(q * 11.f);
    float lat = q.y + wob;
    float roll = .006f * sinf(lat * 39.f) + .007f * noise(q * 6.5f) + .004f * noise(q * 19.f);   // rolled strips, thumb dents
    V p = q * (R * (1 + roll)); p.y *= .945f;                                                     // Jupiter is a little flat
    return Vertex{JUP + A * p, ramp(lat), p * .55f};
  });
  float a = .25f, b = -.33f;                                                                      // the Great Red Spot
  V n{cosf(b) * sinf(a), sinf(b), cosf(b) * cosf(a)};
  M S = A * orient(n);
  V c = JUP + A * (n * V{R, R * .945f, R});
  d.ell(WAX, c - S.z * .05f, {.62f, .36f, .11f}, rgb(0xf2d9b4), S, 40, .03f);
  d.ell(WAX, c, {.50f, .27f, .12f}, rgb(0xc2452b), S, 40, .04f);
  d.ell(WAX, c + S.z * .05f, {.27f, .13f, .10f}, rgb(0xd96a43), S, 28, .04f);
}

void earth(Stage& d, int i, float f) {
  float start = 62 + i * 5.f, t = f - start;
  if (t < 0) return;
  float z = R + .30f, k = (DIST - z) / DIST;                       // nearer the lens looks bigger: take that back out
  float r = R / 11 * k, x = (i - 5) * 2 * r;
  float fall = 1 - s(0, 7, t), squash = .30f * bell((t - 8) / 1.8f) - .12f * bell((t - 12) / 2.f);
  V c{x, JUP.y * k + fall * 3.6f, z};
  V size{r * (1 + .5f * squash), r * (1 - squash), r * (1 + .5f * squash)};
  M B = rz(.4f) * ry(i * 1.9f + f * .035f);
  d.globe(WAX, 44, 30, [&](V q, float, float) {
    float land = noise(q * 2.1f + gray(3.1f)) + .35f * noise(q * 5.f);
    V col = mix(rgb(0x2f7fd0), rgb(0x58a548), s(.10f, .16f, land));
    col = mix(col, rgb(0xf6f4ec), s(.84f, .90f, abs(q.y)));
    V p = B * q * (1 + .05f * s(.10f, .18f, land));
    return Vertex{c + p * size, col, q * .8f};
  });
}

void stars(Stage& d, float f) {
  for (int i = 0; i < 46; i++) {
    float x = bipolar(i * 7 + 1) * 4.6f, y = bipolar(i * 7 + 2) * 7.6f, r = .035f + .06f * rnd(i * 7 + 3);
    float tw = 1 + .25f * sinf(f * .13f + i);
    d.ell(WAX, {x, y, -4.f - 2 * rnd(i * 7 + 4)}, gray(r * tw), mix(rgb(0xffe9a8), rgb(0xffffff), rnd(i * 7 + 5)), {}, 10, .1f);
  }
}

void Stage::run(int fi) {
  int f = fi - fi % 2;                                             // stop motion: every pose stays for two frames
  if (bytes.empty() || frame != f) {
    frame = f; verts.clear(); faces.clear();
    float in = s(0, 50, f), breathe = .02f * sinf(f * .05f);
    V at{0, .1f * (1 - in), 0};
    view(at + V{.5f * sinf(f * .012f), .9f * (1 - in) + breathe, DIST}, at, mix(3.6f, 5.35f, in), {0, 0, R}, 16, .03f * (1 - in));
    sun({-.72f, .62f, .95f}, {0, .3f, 0}, 9.5f);
    key = {1.02f, .90f, .74f}; edge = {.30f, .36f, .72f}; sky = rgb(0x7f8fd8); ground = rgb(0x6a3550);
    ambient = .24f; fill = .12f; keep = 1.6f; fogAmount = .0f; aoStrength = 1.15f;
    zenith = rgb(0x120f2b); horizon = rgb(0x3a2350); grain = 1.8f; bloom = .05f; vignette = .55f;
    stars(*this, f); jupiter(*this, -.62f + .0075f * f);
    for (int i = 0; i < 11; i++) earth(*this, i, f);
    raster<true>(); raster<false>(); resolve(); print();
  }
  fwrite(bytes.data(), 1, bytes.size(), stdout);
}

int main(int argc, char** argv) {
  if (argc != 5) return 2;
  Stage d('a', atoi(argv[1]), atoi(argv[2]));
  for (int i = 0; i < atoi(argv[4]); i++) d.run(atoi(argv[3]) + i);
}
