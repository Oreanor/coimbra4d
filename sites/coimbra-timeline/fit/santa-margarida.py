"""The gate of Santa Margarida on Costa's plan of 1893 (coimbra-27): from the end of the wall of the Terceiros on the east to the corner of the lane to the Arnado on the west
(Aires de Campos 1867, p. 116 note; Figueiredo 1886, p. 345). Pixels are those of a cut (230, 520)-(640, 800) of the 3000 px file drawn five times larger; the fit is that of costa-arnado.py."""
import importlib.util, io, contextlib, pathlib
s = importlib.util.spec_from_file_location('arnado', pathlib.Path(__file__).with_name('costa-arnado.py')); A = importlib.util.module_from_spec(s)
with contextlib.redirect_stdout(io.StringIO()): s.loader.exec_module(A)
f, m = A.fit(['Sofia, Machado', 'Sofia, Carmo', 'Direita, Carmo', 'Machado, Arnado'])
for k, (x, y) in {'wall of the Terceiros, end': (488, 512), 'corner of the convent': (513, 632), 'lane, north side': (460, 622), 'college, north end': (722, 520), 'college, south end': (2010, 550), 'S. Tomás, north': (770, 630), 'S. Tomás, south': (1185, 640), 'house north of the gate, south end': (488, 510), 'its north end': (100, 580)}.items():
    print(k, f(((230 + x / 5 - 300) * 3, (520 + y / 5 - 540) * 3)))
print('m in a pixel of the cut %.2f' % (m * 3 / 5))
