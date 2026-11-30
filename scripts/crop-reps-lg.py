# 30.11: крупные фото представителей для плиток на страницах городов (ДВ): кадр шире аватарки
# (голова с запасом сверху + плечи), до 720×720 без растягивания маленьких исходников.
# Аватарки 320 (crop-reps.py) не трогаем. Запуск: python scripts/crop-reps-lg.py [зум]
import os, sys, importlib.util
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'crop-reps.py'), encoding='utf-8').read()
spec_src = src[src.index('spec = {'):src.index('names = os.listdir')]
ns = {}
exec(spec_src, ns)
spec = ns['spec']
SRC = r'D:\обучение\алина\представители'
OUT = os.path.join(here, '..', 'public', 'img', 'rep', 'lg')
os.makedirs(OUT, exist_ok=True)
ZOOM = float(sys.argv[1]) if len(sys.argv) > 1 else 1.65
# свои кадры: файл → (slug, x0, y0, сторона) в долях ширины/высоты исходника
# свои кадры (магазины — с вывеской целиком): файл → (slug, x0, y0, сторона) в пикселях исходника
extra = {
    'IMG_7949.JPG': ('izuminka-kzn', 560, 140, 720),
    'алина москва.webp': ('alina-msk', 100, 150, 1000),
    'брусника магазин.webp': ('brusnika-nch', 40, 150, 1000),  # аватарка 320 — тот же кадр (30.11)
}
names = os.listdir(SRC)
done = []
for f, (slug, base, cx, cy, s) in spec.items():
    real = next(n for n in names if n.lstrip('+ ').lower() == f.lower())
    im = Image.open(os.path.join(SRC, real)).convert('RGB')
    w, h = im.size
    k = w / base
    side = min(s * k * ZOOM, w, h)
    fx, fy = cx * k, cy * k
    # лицо — в верхней трети кадра: центр кадра ниже лица
    x0 = min(max(fx - side / 2, 0), w - side)
    y0 = min(max(fy - side * 0.38, 0), h - side)
    a = im.crop((int(x0), int(y0), int(x0 + side), int(y0 + side)))
    out = min(720, int(side))
    a = a.resize((out, out), Image.LANCZOS)
    a.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=84)
    done.append((slug, out, a))
for f, (slug, x0, y0, side) in extra.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    a = im.crop((x0, y0, x0 + side, y0 + side)).resize((min(720, side),) * 2, Image.LANCZOS)
    a.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=84)
    done.append((slug, min(720, side), a))
print('\n'.join(f'{s} {o}' for s, o, _ in done))
cols = 6
sheet = Image.new('RGB', (cols * 210, ((len(done) + cols - 1) // cols) * 210), 'white')
for i, (_, _, a) in enumerate(done):
    sheet.paste(a.resize((200, 200)), ((i % cols) * 210, (i // cols) * 210))
sheet.save(os.path.join(os.environ.get('TEMP', '.'), 'reps-lg-sheet.png'))
