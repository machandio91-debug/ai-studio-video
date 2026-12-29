import sys,os; sys.path.insert(0,'studio_agent')
import retention as r
for n,c in r.channels_to_check('neonpulse2d'):
    yt=r.YouTube(os.environ['YT_CLIENT_ID'],os.environ['YT_CLIENT_SECRET'],os.environ[c['token_secret']])
    print('CAPTIONS', r.words(yt,'a4n-NrayDO8')[:4])
