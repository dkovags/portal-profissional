#!/usr/bin/env python3
"""Confere a regra das camadas do navegador: um arquivo só chama funções da própria camada ou de camadas abaixo.

Uso: python3 pdtic/testes/camadas.py   (sai com código 1 se houver chamada para camada de cima)
Camadas: 1 núcleo, 2 domínio, 3 documentos (modelos PPTX e PDF incluídos), 4 telas, 5 controle.
A camada de cima fala com a de baixo diretamente; a de baixo avisa a de cima só pela porta UI.
"""
import re, sys, pathlib
JS = pathlib.Path(__file__).resolve().parent.parent / 'js'
NIVEL = {'1-nucleo.js': 1, '2-dominio.js': 2, '3-modelo-pptx.js': 3, '3-modelo-pdf.js': 3, '3-documentos.js': 3, '4-telas.js': 4, '5-controle.js': 5}
src = {f: (JS / f).read_text(encoding='utf-8') for f in NIVEL}
defs = {}
for f, s in src.items():
    for m in re.finditer(r'^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=', s, re.M):
        n = m.group(1) or m.group(2)
        if n in defs and defs[n] != f: print(f'nome repetido entre arquivos: {n} ({defs[n]} e {f})'); sys.exit(1)
        defs.setdefault(n, f)
def limpa(s):
    s = re.sub(r'//[^\n]*', '', s)
    return re.sub(r"'(?:[^'\\\n]|\\.)*'", '""', s)
erros = []
for f, s in src.items():
    s = limpa(s)
    for n, df in defs.items():
        if NIVEL[df] > NIVEL[f] and len(n) > 2 and re.search(r'(?<![\w$.-])' + re.escape(n) + r'\s*\(', s): erros.append(f'{f} chama {n}, da camada de cima ({df})')
print('\n'.join(erros) if erros else f'camadas em ordem: {len(defs)} nomes em {len(src)} arquivos, nenhuma chamada para cima')
sys.exit(1 if erros else 0)
