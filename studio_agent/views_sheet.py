"""The owner's Google Sheet of views. Reads research/stats/*.md (YouTube, from origin/main) and a fb.jsonl from facebook_views.py.
  python studio_agent/views_sheet.py row fb.jsonl            -> today's row for the tab "Roz ke views" (JSON)
  python studio_agent/views_sheet.py videos fb.jsonl         -> all rows for the tab "Videos", from A2 (JSON)
  python studio_agent/views_sheet.py xlsx fb.jsonl out.xlsx  -> the whole workbook (first build)"""
import datetime as dt, json, re, subprocess, sys

YT = [('explainerwithmr', '@explainerwithmr'), ('scalescope', 'ScaleScope'), ('neonpulse2d', 'NeonPulse2D'), ('desertcropsworld', 'Desert (YouTube)')]
FB = [('1', 'Science Wonders'), ('2', 'Nature & Wildlife'), ('3', 'Desert (Facebook)')]
NEW = [('4', 'Neon Pulse (Facebook)')]  # Pages added after 25 Dec 2026: views + followers go in the last columns (P, Q), so older columns never move


def load(fb_file):
    totals, subs, videos = [], [], []
    for f, name in YT:
        t = subprocess.run(['git', 'show', f'origin/main:research/stats/{f}.md'], capture_output=True, text=True, check=True).stdout
        m = re.search(r'Subscribers: ([\d,]+) \| Total views: ([\d,]+)', t)
        subs.append(int(m[1].replace(',', ''))); totals.append(int(m[2].replace(',', '')))
        for r in re.findall(r'^\| (20[\d-]+) [\d:]+ \| \[(.*?)\]\((\S+)\) \| (\S+) \| (.*?) \| \d+ \| (\d+) \|', t, re.M):
            if r[4] == 'public':
                videos.append((name, r[0], r[1], int(r[5]), r[2]))
    rows = [json.loads(l) for l in open(fb_file, encoding='utf-8') if l.strip()]
    extra = []
    for key, name in FB + NEW:
        mine = [r for r in rows if r['page'] == key]
        fol = next((r['followers'] or 0 for r in mine if 'followers' in r), 0)
        reels = [r for r in mine if 'id' in r and r['public']]
        seen = sum(r['views'] or 0 for r in reels)
        if (key, name) in NEW:
            extra += [seen, fol]
        else:
            totals.append(seen); subs.append(fol)
        videos += [(name, r['date'], r['text'], r['views'] or 0, f"https://www.facebook.com/reel/{r['id']}/") for r in reels]
    return totals, subs, extra, sorted(videos, key=lambda v: -v[3])


def main():
    totals, subs, extra, videos = load(sys.argv[2])
    today = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5)).date()
    if sys.argv[1] == 'row':
        print(json.dumps([today.isoformat()] + totals + subs + extra)); return
    if sys.argv[1] == 'videos':
        print(json.dumps([[v[0], v[1], "'" + v[2], v[3], v[4]] for v in videos], ensure_ascii=False)); return
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter as L
    names, n = [x[1] for x in YT + FB], len(YT + FB)
    wb = Workbook(); a = wb.active; a.title = 'Khulasa'; b = wb.create_sheet('Roz ke views'); c = wb.create_sheet('Videos')
    base, head, fill = Font(name='Arial', size=11), Font(name='Arial', size=11, bold=True, color='FFFFFF'), PatternFill('solid', fgColor='1F3A5F')

    a.append(['Views ka khulasa']); a.append([None]); a.append([None])
    a.append(['Channel / Page', 'Total views', 'Pichhle din', 'Naye views', 'Followers'])
    last = "COUNTA('Roz ke views'!$A:$A)"
    a['A2'] = 'Aakhri update'; a['B2'] = f"=INDEX('Roz ke views'!$A:$A,{last})"; a['B2'].number_format = 'd mmm yyyy'
    for i, name in enumerate(names):
        r, col, fol = 5 + i, L(2 + i), L(2 + n + i)
        a.append([name, f"=INDEX('Roz ke views'!{col}:{col},{last})", f"=IF({last}<3,\"\",INDEX('Roz ke views'!{col}:{col},{last}-1))",
                  f'=IF(C{r}="","",B{r}-C{r})', f"=INDEX('Roz ke views'!{fol}:{fol},{last})"])
    e = 4 + n
    a.append(['Sab mila kar', f'=SUM(B5:B{e})', f'=IF(C{e}="","",SUM(C5:C{e}))', f'=IF(C{e+1}="","",B{e+1}-C{e+1})', f'=SUM(E5:E{e})'])
    a.append([None])
    a.append(['YouTube: channel ke total views, roz subah ke stats se. Facebook: Page ki public Reels ke views ka jor.'])
    b.append(['Tareekh'] + names + [x + ' followers' for x in names]); b.append([today] + totals + subs)
    c.append(['Channel / Page', 'Tareekh', 'Video', 'Views', 'Link'])
    for v in videos:
        c.append([v[0], dt.date.fromisoformat(v[1]), v[2], v[3], v[4]])

    for ws, hr in ((a, 4), (b, 1), (c, 1)):
        for row in ws.iter_rows():
            for x in row:
                x.font = base
                if isinstance(x.value, dt.date): x.number_format = 'd mmm yyyy'
                elif isinstance(x.value, (int, float)) or str(x.value or '').startswith('=') and x.coordinate != 'B2': x.number_format = '#,##0'
        for x in ws[hr]:
            x.font, x.fill, x.alignment = head, fill, Alignment(wrap_text=True, vertical='center', horizontal='left' if x.column == 1 else 'center')
        ws.freeze_panes = ws.cell(hr + 1, 2 if ws is not c else 1)
    a['A1'].font = Font(name='Arial', size=16, bold=True)
    for x in a[e + 1]: x.font = Font(name='Arial', size=11, bold=True)
    a[f'A{e+3}'].font = Font(name='Arial', size=9, italic=True, color='666666')
    for col, w in zip('ABCDE', (24, 14, 14, 14, 12)): a.column_dimensions[col].width = w
    for i in range(1, 2 + 2 * n): b.column_dimensions[L(i)].width = 17
    for col, w in zip('ABCDE', (22, 14, 70, 10, 46)): c.column_dimensions[col].width = w
    c.auto_filter.ref = f'A1:E{len(videos)+1}'
    wb.save(sys.argv[3]); print(len(videos), 'videos', totals, subs)


if __name__ == "__main__":
    main()
