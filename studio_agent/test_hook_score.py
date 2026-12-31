"""python studio_agent/test_hook_score.py : rules of the hook score."""
import json, os, subprocess, tempfile
import hook_score as H

good = {'channel': 'neonpulse2d', 'title': 'Where Does Body Fat Go?', 'hook': {
    'line': 'When you lose fat, where does it go?', 'next': 'Not into the toilet, and not into your sweat.', 'subject': 'fat',
    'first_picture': 'a belly fills the screen and shrinks at once', 'others': ['Fat leaves through your mouth.', 'Guess where your fat goes.'],
    'second_picture': {'at': 3.5, 'what': 'a toilet and a towel crossed out'}, 'answer_at': 9}}


def but(**k):
    return {**good, 'hook': {**good['hook'], **k}}


pts = lambda i, s=20, b=(): H.score(i, s, b)[0]
assert pts(good) == 10, H.score(good, 20)
for bad in (but(line='Every night when you go to sleep your fat burns a little and nobody ever notices it.'), but(next='Rewind.'), but(next='Day one, you feel fine.'),
            but(line='Imagine your fat.'), but(subject='sugar'), but(others=['Fat leaves through your mouth.']), but(first_picture='a man'),
            but(second_picture={'at': 9, 'what': 'a toilet and a towel crossed out'}), but(second_picture=None), but(answer_at=18), but(answer_at=None)):
    assert pts(bad) < 10, bad
assert pts(good, b=['When you sleep, does your brain rest?']) == 9                         # same first two words as a recent video
assert H.score(but(line="Doctors won't tell you where fat goes."), 20)[2]                   # fear / lie = hard stop
assert H.problems('/nowhere', good, 20) == [] and H.problems('/nowhere', {'channel': 'x'}, 20)
assert H.problems('/nowhere', {'facebook_page': '4'}, 20) == [] and H.problems('/nowhere', {'channel': 'x', 'video_id': 'y'}) == []
reel = {'facebook_page': '2', 'description': 'Why are flamingos pink? They are born gray.', 'hook': {**good['hook'], 'line': 'Why are flamingos pink?', 'subject': 'flamingo'}}
assert pts(reel) == 10, H.score(reel, 20)
assert pts({**good, 'hook': {}}) <= 2 and H.problems('/nowhere', {**good, 'hook': {}}, 20)   # empty fields never crash or pass
# the picture is measured, not believed
with tempfile.TemporaryDirectory() as d:
    for src, stop, note in (('color=c=navy:s=270x480', 1, 0), ('testsrc2=s=270x480', 0, 0)):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', src, '-t', '3', os.path.join(d, 'video.mp4')], check=True)
        a, b = H.picture(d)
        assert (len(a), len(b)) == (stop, note), (src, a, b, H.motion(os.path.join(d, 'video.mp4')))
    assert H.picture(d, True) == ([], [])
print('hook score OK')
