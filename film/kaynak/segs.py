import json,math
T=json.load(open('timeline.json')); N=math.ceil(T['total']*24); e=[0]+[round(s['t1']*24) for s in T['shots']]; e[-1]=N
for s,a,b in zip(T['shots'],e[:-1],e[1:]): print(s['id'],a,b)
