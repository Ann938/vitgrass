# Аватары представителей, кадр шире (лицо + плечи), 320x320 webp
import os, sys
from PIL import Image
SRC = r'D:\обучение\алина\представители'
OUT = os.path.expanduser(r'~/projects/vitgrass/public/img/rep')
ZOOM = float(sys.argv[1]) if len(sys.argv) > 1 else 1.45
# файл: (slug, ширина системы координат, cx, cy, side) — центр лица и прежняя сторона
spec = {
 'Айгуль Казань.webp': ('aigul-kzn', 1280, 640, 560, 640),
 'Алина Бавлы.webp': ('alina-bavly', 1280, 615, 820, 620),
 'Алсу Заинск.webp': ('alsu-zainsk', 1280, 760, 700, 620),
 'Евгения Ульяновск.webp': ('evgenia-uln', 1280, 670, 860, 640),
 'елабуга резеда.webp': ('rezeda-elb', 1280, 520, 950, 600),
 'Кукмор.webp': ('gelusya-kukmor', 1280, 830, 760, 560),
 'Люция Бугульма.webp': ('lyucia-bug', 1280, 580, 880, 800),
 'нижнекамск.webp': ('liliya-nk', 1280, 830, 860, 580),
 'Эльмира Казань.webp': ('elmira-kzn', 1080, 580, 760, 560),
 'уфа гульназ.webp': ('gulnaz-ufa', 720, 325, 610, 420),
 'юля октябрьский.webp': ('yulia-okt', 1280, 725, 690, 600),
 'туймазы регина.webp': ('regina-tmz', 1280, 465, 600, 660),
 'кристина оренбург.webp': ('kristina-oren', 1440, 655, 560, 460),
 'Чебоксары Наталья.webp': ('natalia-cheb', 960, 470, 540, 620),
 'Нурлат оля.webp': ('olga-nurlat', 1066, 290, 340, 500),
 'настя москва +7 987 221 87 77.webp': ('anastasia-msk', 1280, 745, 680, 520),
 'лариса казань.webp': ('larisa-kzn', 1080, 485, 720, 600),
 'алсу алексеевск.webp': ('alsu-alekseevsk', 1080, 530, 815, 170),
 'оля оренбург.webp': ('olga-oren', 1440, 840, 640, 560),
 'Алеся.webp': ('alesya-nch', 1280, 794, 520, 500),
 'дмировград.webp': ('elvira-dmg', 1080, 605, 700, 460),
 'елабуга лейсан.webp': ('leysan-elb', 1080, 470, 640, 440),
 'эльвира самара.webp': ('elvira-smr', 1080, 420, 540, 360),
 'Гузель казань.webp': ('guzel-kzn', 714, 375, 450, 330),
 'Еще в казани Ильмира.webp': ('ilmira-kzn', 1080, 565, 470, 460),
 'александра Самара.webp': ('aleksandra-smr', 1080, 590, 640, 580),
 'танайка.webp': ('yulia-tanayka', 1080, 580, 440, 340),
 'сарманово.webp': ('daniya-sarm', 1920, 1010, 700, 900),
 'фарида Альметьевск.webp': ('farida-alm', 1280, 673, 770, 400),
 'румия Самара.webp': ('rumiya-smr', 1440, 1010, 1130, 640),
 'настя она новосибирск, питер и москва.webp': ('anastasia-nsk', 908, 340, 470, 380),
 'уфа снежанна.webp': ('snezhanna-ufa', 853, 425, 520, 470),
}
names = os.listdir(SRC)
tiles = []
for f, (slug, base, cx, cy, s) in spec.items():
    real = next(n for n in names if n.lstrip('+ ').lower() == f.lower())
    im = Image.open(os.path.join(SRC, real)).convert('RGB')
    w, h = im.size
    k = w / base
    s = min(s * k * ZOOM, w, h)
    cx, cy = cx * k, cy * k + s * 0.0  # чуть ниже, чтобы вошли плечи
    x0 = min(max(cx - s / 2, 0), w - s); y0 = min(max(cy - s / 2, 0), h - s)
    a = im.crop((int(x0), int(y0), int(x0 + s), int(y0 + s))).resize((320, 320), Image.LANCZOS)
    a.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=82)
    tiles.append(a)
cols = 5
sheet = Image.new('RGB', (cols * 170, ((len(tiles) + cols - 1) // cols) * 170), 'white')
for i, a in enumerate(tiles):
    m = Image.new('L', (160, 160), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(m).ellipse((0, 0, 159, 159), fill=255)
    sheet.paste(a.resize((160, 160)), ((i % cols) * 170, (i // cols) * 170), m)
sheet.save(os.path.join(os.environ.get('TEMP', '.'), 'reps-sheet.png'))
print('ok', len(tiles))
