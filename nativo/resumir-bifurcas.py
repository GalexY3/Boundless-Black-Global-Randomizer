"""Summarize paired histories and one-order samples; run at checkout root."""
import argparse
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
import random


def moments(groups):
    n = len(groups)
    if n < 2: return None
    r = random.Random(1751)
    out = sorted(sum(groups[r.randrange(n)] for _ in range(n))/n for _ in range(4000))
    return [round(out[99]*100, 2), round(out[3899]*100, 2)]


def family(x):
    op = x.get('observation', {})
    if not x['original']: return 'Sin divergencia'
    kind = ('Relevo obligatorio' if op.get('forced') else 'Apertura' if x['step'] == 0 else 'Partida en curso')
    action = {'switch':'cambio','move':'movimiento','default':'resolución automática'}
    def cat(cmd): return action.get(str(cmd).split()[0], 'sin acción')
    return f'{kind} · {cat(x["original"])} → {cat(x["historic"])}'


def route(x):
    cards = {r['cmd']:r for r in x.get('observation', {}).get('options', [])}
    return [cards.get(x[k], {}).get('name', x[k]) for k in ('original','historic')]


def describe(xs):
    summary = Counter()
    groups = defaultdict(list)
    families = defaultdict(Counter)
    cases = []
    for x in xs:
        a, o = x['base'], x['old']
        summary.update({'combates': 1, 'ganadasBase': int(a['result']==1), 'ganadasReferencia': int(o['result']==1),
                        'capBase': int(a['capped']), 'capReferencia': int(o['capped']), 'cambiosBase': a['tally']['switches'],
                        'cambiosReferencia': o['tally']['switches'], 'bajasAlCambiarBase': a['tally']['lossesOnEntry'],
                        'bajasAlCambiarReferencia': o['tally']['lossesOnEntry']})
        groups[x['seed']].append(int(a['result']==1)-int(o['result']==1))
        key = family(x)
        f = families[key]; f['n'] += 1
        if not x['original']: continue
        summary['divergencias'] += 1
        b=x['changed']
        f['referenciaGanaBaseNo'] += int(o['result']==1 and a['result']!=1)
        f['baseGanaReferenciaNo'] += int(a['result']==1 and o['result']!=1)
        if a['capped'] or b['capped'] or b['immediate']['rejected'] or x['control']['immediate']['rejected']:
            summary['sinComparacionUnaOrden'] += 1
            continue
        f['comparables'] += 1
        labels = ('pierde', 'empata', 'gana')
        d = b['result']-a['result']
        f['mejora'] += d>0;f['empeora'] += d<0;f['igual']+=d==0
        summary['mejoraUnaOrden'] += d>0;summary['empeoraUnaOrden'] += d<0;summary['igualUnaOrden'] += d==0
        f['volteoDerrotaVictoria'] += a['result']==-1 and b['result']==1
        f['volteoVictoriaDerrota'] += a['result']==1 and b['result']==-1
        if x.get('additional'):
            f['otraMejorACiegasNo'] += any(y['result']>a['result'] and not y['immediate']['rejected'] and not y['capped'] for y in x['additional'])
        if d:
            left,right=route(x)
            cases.append({'seed':x['seed'],'mirror':x['mirror'],'scenario':x['scenario'],'family':key,'turn':x['control']['immediate']['turn'],
                          'actor':x['observation'].get('actor'),'target':x['observation'].get('foe'),'base':left,'alternative':right,
                          'status':labels[a['result']+1]+' → '+labels[b['result']+1], 'resolvedBase':x['control']['immediate'],
                          'resolvedOther':b['immediate'],'public':{k:x['observation'][k] for k in ('hp','speed','visible') if k in x['observation']},
                          'effect':d,'switches': [a['tally']['switches'], b['tally']['switches']]})
    assert all(len(metrics)==2 for metrics in groups.values()),'Cada semilla debe contener ambos lados'
    return dict(summary=summary, paired95pp=moments([sum(g)/2 for g in groups.values()]), families=families, cases=cases)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('paths',nargs='+',type=Path)
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--study',type=Path,help='Publish 1.7.53 vs 1.7.50 cases for the simulator')
    a=ap.parse_args()
    output={}
    for path in a.paths:
        cfg,*xs=map(json.loads,path.read_text().splitlines())
        assert cfg.get('kind')=='config' and len(xs)==2*cfg['pairs']
        assert len({(x['seed'],x['mirror']) for x in xs})==len(xs)
        assert all(x['scenario']==cfg['scenario'] and x['rival']==cfg['rival'] for x in xs)
        val=describe(xs);val['config']=cfg;output[cfg['scenario']+'-'+cfg['rival']]=val
        print(path.name,json.dumps(val['summary'],ensure_ascii=False), 'IC de diferencia de victorias base−referencia (pp)', val['paired95pp'])
        for k,r in sorted(val['families'].items()):print(' ',k,dict(r))
    a.out.with_suffix('.json').write_text(json.dumps(output,ensure_ascii=False,indent=2))
    rows=[dict(bank=k,category=f,**v) for k,d in output.items() for f,v in d['families'].items()];heads=list(dict.fromkeys(k for row in rows for k in row))
    with a.out.with_suffix('.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=heads);w.writeheader();w.writerows(rows)
    if a.study:
        pack={'comparison':'Reto 1.7.53 frente a 1.7.50; tras la primera diferencia, 1.7.53 sigue en las dos ramas',
              'summaries':{}, 'cases':[]}
        for mode in ('normal','remix'):
            group=output[mode+'-reference']
            config=group['config']
            assert (config['base'],config['old'])==('challenge.wasm','eval53-1.7.50.wasm')
            stats=group['summary']
            pack['summaries'][mode]=dict(n=stats['combates'],base=stats['ganadasBase'],
                other=stats['ganadasReferencia'],better=stats['mejoraUnaOrden'],worse=stats['empeoraUnaOrden'],
                same=stats['igualUnaOrden'],diverged=stats['divergencias'],excluded=stats['sinComparacionUnaOrden'],
                ci=group['paired95pp'],hash=config['hash'])
            # Include every valid outcome reversal, not just favorable examples.
            for x in group['cases']:
                command=(f"node nativo/bifurcar-reto.cjs {x['seed']} 1 {mode} "
                         "reference 0 challenge.wasm eval53-1.7.50.wasm")
                pack['cases'].append(dict(x, command=command))
        a.study.write_text(json.dumps(pack,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':main()
