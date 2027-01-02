"""Shown to every chat of this repo when it starts (.claude/settings.json, SessionStart). Owner, 2 Jan 2027: binding for every chat.
Prints a short list and says when this branch has older rules than main. It never stops a chat from starting."""
import os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULES = ['studio_agent', '.claude', 'CLAUDE.md', 'docs', '.github/workflows/upload-ready.yml']


def git(*a):
    return subprocess.run(['git', '-C', ROOT, *a], capture_output=True, text=True, timeout=20).stdout.strip()


def main():
    print('''BINDING FOR EVERY CHAT (owner, 2 Jan 2027). No video may have to be made private after it is public.
1. Read docs/STUDIO_INDEX.md before the first video: every tool, repo and rule, in one place. Your channel's own plan, category, voice and schedule stay.
2. Plan: python studio_agent/variety.py <channel> + newest research/risk file. New story, look, tune and length. No good idea = no video today.
3. Facts: open the source of every number for THIS video and write it in info.json "facts". Never from memory, never an invented link.
4. Tools from the index: use one when a scene needs it, not all of them.
5. preflight.py must say READY, then only "Upload Ready Video". It checks again and refuses. Never another upload way, never a false value to pass.
6. A refused video is repaired or dropped. Do not weaken a rule, a limit or a test to get it through: ask the owner.''')
    try:
        git('fetch', '-q', 'origin', 'main')
        n = git('rev-list', '--count', 'HEAD..origin/main', '--', *RULES)
        if n and n != '0':
            print(f'NOTE: this branch misses {n} newer rule change(s) from main. Merge origin/main before the next video.')
    except Exception:
        pass


if __name__ == '__main__':
    main()
