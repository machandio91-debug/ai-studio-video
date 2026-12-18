# Numbers for Long #16 "What If All 8 Planets Merged Into One?" (rough model, our own calculation).
# Masses (Earth = 1) from NASA planetary fact sheets: Mercury 0.0553, Venus 0.815, Earth 1, Mars 0.107,
# Jupiter 317.8, Saturn 95.2, Uranus 14.5, Neptune 17.1. Radii: Earth 6371 km, Jupiter 69,911 km (mean).
# Rocky merger radius: R ~ M^0.27 (rocky mass-radius relation, Zeng et al. 2016 style). Ice giants: R ~ 4.0 Re at
# 16.5 Me, growing ~M^0.2. Gas giants: radius ~0.9 Rj at 0.4 Mj, ~1.0 Rj at 1-2 Mj (cold H/He mass-radius curve).
G=6.674e-11; ME=5.972e24; RE=6.371e6; MJ=1.898e27; RJ=6.9911e6*10
m={'mercury':0.0553,'venus':0.815,'earth':1,'mars':0.107,'jupiter':317.8,'saturn':95.2,'uranus':14.5,'neptune':17.1}
def g(M,R): return M/R**2   # in Earth g, M in Me, R in Re
M=1+m['mars']; print('Earth+Mars', round(M,3), 'g=%.2f'%g(M,M**0.27))
M+=m['venus']; R=M**0.27; print('+Venus', round(M,3), 'R=%.2f'%R, 'g=%.2f'%g(M,R))
atm=4.8e20+5.15e18; A=4*3.1416*(R*RE)**2; P=atm*g(M,R)*9.81/A; print('  air bar=%.0f (x%.0f)'%(P/1e5,P/101325))
M+=m['mercury']; R=M**0.27; print('+Mercury', round(M,3), 'R=%.2f'%R, 'g=%.2f'%g(M,R))
M+=m['uranus']; R=4.0; print('+Uranus', round(M,2), 'g=%.2f'%g(M,R))
M+=m['neptune']; R=4.0*(M/16.5)**0.2; print('+Neptune', round(M,2), 'R=%.1f'%R, 'g=%.2f'%g(M,R))
M+=m['saturn']; R=0.9*RJ/RE; print('+Saturn', round(M,1), 'R=%.1f'%R, 'g=%.2f'%g(M,R))
M+=m['jupiter']; R=1.0*RJ/RE; print('+Jupiter', round(M,1), 'Mj=%.3f'%(M*ME/MJ), 'R=%.1f'%R, 'g=%.2f'%g(M,R))
print('  70 kg feels', round(70*g(M,R)))
U=lambda Mk,Rm: 0.6*G*Mk**2/Rm
Mf=M*ME; dE=U(Mf,RJ)-U(MJ,RJ)-U(m['saturn']*ME,5.8232e7)-U(m['uranus']*ME,2.5362e7)-U(m['neptune']*ME,2.4622e7)
print('energy J %.2e'%dE, 'sun years %.0f'%(dE/3.828e26/3.156e7))
L=4*3.1416*RJ**2*5.67e-8*2000**4; print('glow 2000K L=%.1e W, years %.1e'%(L,dE/L/3.156e7))
print('need Mj for H fusion ~80 ->', round(80/(Mf/MJ)), 'x; deuterium 13 ->', round(13/(Mf/MJ),1))
