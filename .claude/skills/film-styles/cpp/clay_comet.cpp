// Our own clay scene: a dark comet nucleus (ice and dust) that wakes up when sunlight reaches it; gas and dust burst out of it.
// Renderer and clay material: petergpt/cpp-3d-styles style 370 (MIT, (c) 2026 petergpt and contributors), not copied here.
// Run it with scripts/cpp_shot.py. WAKE = frame where the sunlight arrives. Each pose is held for two frames.
#include "camera.hpp"
#include "craft.hpp"
#include "lights.hpp"

#ifndef WAKE
#define WAKE 106
#endif
const V C{0, .25f, 0};

V surf(V q) {                                                     // a lumpy potato with a waist, like many comets
  float waist = 1 - .26f * exp(-powf((q.x + .12f) / .30f, 2));
  float l = 1 + .16f * noise(q * 1.7f + gray(2.f)) + .07f * noise(q * 4.5f) + .025f * noise(q * 12.f);
  V p = q * l; p.x *= 1.95f; p.y *= 1.35f * waist; p.z *= 1.25f * waist;
  return p;
}

void rock(Stage& d, const M& A, float warm) {
  d.globe(WAX, 300, 200, [&](V q, float, float) {
    V p = surf(q);
    float ice = s(.34f, .46f, noise(q * 3.2f + gray(9.f)) + .25f * noise(q * 10.f));
    V dark = mix(rgb(0x4a4655), rgb(0x6b6070), .5f + .5f * noise(q * 6.f));
    dark = mix(dark, rgb(0x8a6a5c), .35f * warm);
    return Vertex{C + A * p, mix(dark, rgb(0xcfe6f2), ice), p * .6f};
  });
}

void jets(Stage& d, const M& A, float f) {                        // puffs leave the sunlit side (left, up, front)
  float t = f - WAKE;
  if (t < 0) return;
  for (int i = 0; i < 260; i++) {                                  // every puff has its own place, direction and size
    float born = rnd(i * 11 + 1) * 46.f;
    if (t < born * .35f) continue;
    float u = fmodf(t + rnd(i * 11 + 2) * 46.f, 46.f) / 46.f;
    if (t < 46 * u) u *= t / 46.f + .25f;
    int j = i % 7;                                                 // seven openings in the ground
    float a = 1.75f + j * .30f, tilt = .30f * sinf(j * 2.4f) + .30f;
    float sa = a + .26f * u * bipolar(i * 11 + 3), st = tilt + .26f * u * bipolar(i * 11 + 4);
    V q{cosf(a) * cosf(tilt), sinf(a) * cosf(tilt), sinf(tilt)}, dir{cosf(sa) * cosf(st), sinf(sa) * cosf(st), sinf(st)};
    float r = (.045f + .17f * u) * (.6f + .7f * rnd(i * 11 + 5)) * (1 - s(.78f, 1.f, u));
    if (r < .012f) continue;
    float pick = rnd(i * 11 + 6);
    V col = pick < .55f ? rgb(0xf7ead0) : pick < .85f ? rgb(0xbfe2f2) : rgb(0xf0bd7c);
    d.ell(WAX, C + A * surf(q) + A * dir * (2.9f * u) - A * dir * .05f, {r, r * .9f, r}, col, {}, 12, .09f);
  }
}

void stars(Stage& d, float f) {
  for (int i = 0; i < 50; i++) {
    float x = bipolar(i * 7 + 1) * 4.8f, y = bipolar(i * 7 + 2) * 7.8f, r = .03f + .05f * rnd(i * 7 + 3);
    d.ell(WAX, {x, y, -5.f - 2 * rnd(i * 7 + 4)}, gray(r * (1 + .25f * sinf(f * .13f + i))), mix(rgb(0xffe9a8), rgb(0xffffff), rnd(i * 7 + 5)), {}, 10, .1f);
  }
}

void Stage::run(int fi) {
  int f = fi - fi % 2;
  if (bytes.empty() || frame != f) {
    frame = f; verts.clear(); faces.clear();
    float in = s(0, 40, f), w = s(WAKE - 14, WAKE + 10, f);
    V at{-.45f * w, .15f, 0};
    view(at + V{.4f * sinf(f * .012f), .6f * (1 - in), 40.f}, at, mix(4.3f, 4.7f, in) + .5f * w, {0, 0, 1}, 16, 0);
    sun({-.82f, .58f, .70f}, {0, .3f, 0}, 9.5f);
    key = V{1.10f, .88f, .62f} * (.34f + .86f * w); edge = {.34f, .44f, .86f}; sky = rgb(0x7f9fd8); ground = rgb(0x2a3560);
    ambient = .25f; fill = .14f; keep = 1.6f; fogAmount = .0f; aoStrength = 1.15f;
    zenith = rgb(0x0b1a33); horizon = rgb(0x17345a); grain = 1.8f; bloom = .05f; vignette = .5f;
    float shake = .02f * w * sinf(f * 1.3f);
    M A = rz(.28f + shake) * ry(.5f + .010f * f);
    stars(*this, f); rock(*this, A, w); jets(*this, rz(.28f), f);
    raster<true>(); raster<false>(); resolve(); print();
  }
  fwrite(bytes.data(), 1, bytes.size(), stdout);
}

int main(int argc, char** argv) {
  if (argc != 5) return 2;
  Stage d('a', atoi(argv[1]), atoi(argv[2]));
  for (int i = 0; i < atoi(argv[4]); i++) d.run(atoi(argv[3]) + i);
}
