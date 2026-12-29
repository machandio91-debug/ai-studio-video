import sys,os; sys.path.insert(0,'studio_agent')
import retention as r
for n,c in r.channels_to_check():
    t=os.environ.get(c['token_secret'])
    if not t: continue
    yt=r.YouTube(os.environ['YT_CLIENT_ID'],os.environ['YT_CLIENT_SECRET'],t)
    ids={'explainerwithmr':'a67Qs9h5-PE,0jpH6kbt6sM,2KjW5MeE_iQ,wcJh_4aNbS4,TssYRBFT7Sk','scalescope':'1uV7pFZ2zRU,AC-S5UklmBM','neonpulse2d':'a4n-NrayDO8,LaZZBLy28W0'}.get(n)
    if not ids: continue
    for m in ('views,engagedViews','videoThumbnailImpressions,videoThumbnailImpressionsClickRate','stayedToWatch','viewedVsSwipedAway'):
        try: print('PROBE',n,m,r.report(yt,dimensions='video',metrics=m,filters='video=='+ids))
        except Exception as e: print('PROBE',n,m,'ERR',str(e)[:230])
    try: print('PROBE',n,'src',r.report(yt,dimensions='insightTrafficSourceType',metrics='views,engagedViews'))
    except Exception as e: print('PROBE',n,'src ERR',str(e)[:230])
