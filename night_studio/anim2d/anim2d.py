"""
2D flat-vector animation engine for Night Studio (no GPU needed).
Each shot -> one 5-second clip drawn from original scene templates in anim.html.
Needs: pip install playwright && playwright install --with-deps chromium   (+ ffmpeg)
Optional env PW_CHROMIUM_PATH to use an existing Chromium binary.
"""
import os, re, subprocess, base64, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf'
SCENES = ['space', 'sun', 'cell', 'body', 'city', 'nature', 'ocean', 'chart_up', 'chart_down', 'money',
          'globe', 'atom', 'clock', 'character', 'warning', 'brain', 'abstract', 'icons']
ROUTES = [  # keyword -> scene, checked in order
    (r'\b(planet|space|galax|star|orbit|moon|astronaut|universe|cosmos|asteroid|comet)', 'space'),
    (r'\b(sun|sunlight|solar|sunrise|sunset|heat wave)', 'sun'),
    (r'\b(cell|virus|bacteri|germ|immune|dna|microb|infection)', 'cell'),
    (r'\b(heart|blood|body|organ|lung|health|doctor|hospital|patient)', 'body'),
    (r'\b(brain|mind|think|memory|neuron|dream|sleep|psycholog)', 'brain'),
    (r'\b(city|street|building|traffic|urban|house|home|mortgage|real estate)', 'city'),
    (r'\b(ocean|sea|fish|water|wave|underwater|river|whale)', 'ocean'),
    (r'\b(farm|tree|forest|field|crop|plant|garden|desert|mountain|nature|harvest|sand|dune|soil|irrigat|drip|fruit|berr|orchard|seed|leaf|leaves|rain|weather|climate|animal|bird)', 'nature'),
    (r'\b(fall|falls|crash|drop|decline|lose|loss|recession|shrink)', 'chart_down'),
    (r'\b(grow|growth|rise|rising|increase|chart|graph|stock|market|inflation|price)', 'chart_up'),
    (r'\b(money|cash|coin|dollar|bank|saving|debt|loan|invest|salary|tax|crate|sell|buy|profit|cost|price tag|shop)', 'money'),
    (r'\b(world|global|country|countries|earth|map|internet|network|trade)', 'globe'),
    (r'\b(atom|energy|nuclear|electron|physics|particle|light speed)', 'atom'),
    (r'\b(time|clock|hour|minute|year|history|ago|future)', 'clock'),
    (r'\b(danger|warning|risk|threat|disaster|alarm|crisis|deadly)', 'warning'),
    (r'\b(you|person|people|man|woman|someone|viewer|human)', 'character'),
]

def route(text, context=''):
    for t in ((text or '').lower(), (context or '').lower()):
        for pat, scene in ROUTES:
            if re.search(pat, t): return scene
    return 'abstract'

class Anim2D:
    def __init__(self, width=1920, height=1080, fps=30, seconds=5, palette=0, log=print):
        self.w, self.h, self.fps, self.sec, self.pal, self.log = width, height, fps, seconds, palette, log
        self.page = None

    def _start(self):
        if self.page: return
        font = os.path.join(HERE, 'Montserrat.ttf')
        if not os.path.exists(font):
            try: urllib.request.urlretrieve(FONT_URL, font)
            except Exception as e: self.log(f'   font download failed ({e}); using fallback font')
        from playwright.sync_api import sync_playwright
        self._pw = sync_playwright().start()
        exe = os.environ.get('PW_CHROMIUM_PATH')
        self._browser = self._pw.chromium.launch(executable_path=exe) if exe else self._pw.chromium.launch()
        self.page = self._browser.new_page(viewport={'width': 1280, 'height': 720})
        self.page.goto('file://' + os.path.join(HERE, 'anim.html'))
        try: self.page.evaluate("document.fonts.load('900 60px Bold')")
        except Exception: pass
        self.page.evaluate(f'setup({self.w},{self.h},{self.pal})')

    def render(self, out_path, scene=None, label='', text_for_route='', seed=1, context=''):
        self._start()
        scene = scene if scene in SCENES else route(text_for_route, context)
        found = []
        if os.environ.get('ANIM2D_ICONS', '1') != '0':
            try:
                import icons as icon_lib
                found = icon_lib.find(text_for_route, n=3, log=self.log) or icon_lib.find(f'{label} {context[:200]}', n=2, log=self.log)
            except Exception as e:
                self.log(f'   icons skipped: {e}')
        # icons make abstract/generic shots concrete, and give variety to every 3rd shot
        if found and (scene in ('abstract', 'character', 'icons') or seed % 3 == 0):
            scene = 'icons'
        elif scene == 'icons':
            scene = route(text_for_route, context)
        if scene == 'icons':
            urls = ['data:image/svg+xml;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in found]
            self.page.evaluate('u => setIcons(u)', urls)
        tmp = out_path + '.tmp.mp4'
        ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(self.fps), '-c:v', 'mjpeg',
                               '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for f in range(int(self.fps * self.sec)):
            d = self.page.evaluate("([t,s,l,sd])=>{frame(t,s,l,sd);return document.getElementById('c').toDataURL('image/jpeg',0.9)}",
                                   [f / self.fps, scene, label or '', seed])
            ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
        ff.stdin.close(); ff.wait()
        os.replace(tmp, out_path)
        return scene

    def close(self):
        if self.page:
            self._browser.close(); self._pw.stop(); self.page = None
