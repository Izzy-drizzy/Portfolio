"""Writes one 1200x630 JPEG per case study to public/og/, cropped from an image that case study already uses.
Run from the repo root: python scripts/make-og-images.py"""
from PIL import Image, ImageOps
SRC = {
  'hobpay': 'public/images/hobpay/case-study/new-dashboard.png',  # transparent phone render, set on the site's dark background
  'moolapay': 'public/images/moolapay/slide-1.webp',
  'healf': 'public/images/healf/slide-1.webp',
  'healf-zone-2': 'public/images/healf-zone2/slides/slide-1.webp',
  'leadtrader': 'public/images/leadtrader/slide-1.webp',
  'edusmart': 'public/images/edusmart/slide-1.webp',
  'urbannest': 'public/images/urbannest/slides/slide-1.webp',
  'freshroute': 'public/images/freshroute/slides/slide-1.webp',
  'nexora': 'public/images/nexora/slides/slide-1.webp',
  'spotify-sound-match': 'public/images/spotify-sound-match/slides/slide-1.webp',
  'monzo-left-to-spend': 'public/images/monzo-left-to-spend/hero.webp',
  'artbox-hq': 'public/images/artbox-hq/leads.webp',  # sample data; cropped from the top so the nav and first rows show
}
# Where to anchor the crop. Default is the middle of the image.
CENTERING = {'artbox-hq': (0.5, 0.0)}
Image.MAX_IMAGE_PIXELS = None
for name, p in SRC.items():
    im = Image.open(p)
    if name == 'hobpay':
        im = im.convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
        im.thumbnail((1200, 560), Image.LANCZOS)
        bg = Image.new('RGB', (1200, 630), '#141414'); bg.paste(im, ((1200 - im.width) // 2, (630 - im.height) // 2), im)
        bg.save('public/og/hobpay.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print(name, im.size); continue
    im = im.convert('RGB')
    out = ImageOps.fit(im, (1200, 630), Image.LANCZOS, centering=CENTERING.get(name, (0.5, 0.5)))
    out.save(f'public/og/{name}.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
    print(name, im.size)


# Engine ID photo page (/for/engine): a title card with three phone screens on the site's dark background.
# Fonts come from the Windows font folder; run this on Windows.
from PIL import ImageDraw, ImageFont
def card_engine():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 60)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 215), 'When the ID', font=title, fill='#F2F2F2')
    d.text((70, 285), 'photo fails', font=title, fill='#F2F2F2')
    d.text((70, 380), "A concept for Engine by Starling's", font=sub, fill='#9A9A9A')
    d.text((70, 416), 'onboarding', font=sub, fill='#9A9A9A')
    shots = [('s03', 600, 70), ('s07', 800, 130), ('s09', 1000, 70)]
    for sid, x, y in shots:
        ph = Image.open(f'public/images/engine-id-photo/screens/{sid}.webp').convert('RGB')
        w = 175; ph = ph.resize((w, round(ph.height * w / ph.width)), Image.LANCZOS)
        mask = Image.new('L', ph.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 22, fill=255)
        bg.paste(ph, (x, y), mask)
        ImageDraw.Draw(bg).rounded_rectangle((x, y, x + ph.width - 1, y + ph.height - 1), 22, outline='#3A3A3A', width=2)
    bg.save('public/og/engine-id-photo.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('engine-id-photo')
card_engine()


# Metaview page (/for/metaview): a title card with one crop of the spot check panel (no logo in the crop).
def card_metaview():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 220), 'Spot check', font=title, fill='#F2F2F2')
    d.text((70, 330), 'An unsolicited concept for', font=sub, fill='#9A9A9A')
    d.text((70, 366), "Metaview's Application Review", font=sub, fill='#9A9A9A')
    im = Image.open('public/images/metaview-spot-check/screens/s02.webp').convert('RGB')
    crop = im.crop((1464, 0, 2880, 1487)).resize((560, 588), Image.LANCZOS)  # the right-hand panel only
    x, y = 590, 42
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/metaview-spot-check.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('metaview-spot-check')
card_metaview()


# Gearset page (/for/gearset): a title card with one crop of the Needs a person panel (no logo in the crop).
def card_gearset():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 170), 'Abandoning', font=title, fill='#F2F2F2')
    d.text((70, 248), 'a feature', font=title, fill='#F2F2F2')
    d.text((70, 360), 'An unsolicited concept for', font=sub, fill='#9A9A9A')
    d.text((70, 396), 'Gearset Pipelines', font=sub, fill='#9A9A9A')
    im = Image.open('public/images/gearset-abandon-feature/screens/s03.webp').convert('RGB')
    crop = im.crop((1795, 500, 2800, 1330)).resize((520, 430), Image.LANCZOS)  # the Needs a person panel only
    x, y = 640, 100
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/gearset-abandon-feature.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('gearset-abandon-feature')
card_gearset()


# Corgi page (/for/corgi): a title card with one crop of the fix panel (no logo, wordmark or mascot in the crop).
def card_corgi():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 58)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 150), 'Checking a policy', font=title, fill='#F2F2F2')
    d.text((70, 222), 'against a contract', font=title, fill='#F2F2F2')
    d.text((70, 340), 'An unsolicited concept for', font=sub, fill='#9A9A9A')
    d.text((70, 376), "Corgi's policyholder platform", font=sub, fill='#9A9A9A')
    im = Image.open('public/images/corgi-contract-check/screens/s04.webp').convert('RGB')
    crop = im.crop((1760, 43, 2822, 1152)).resize((440, 459), Image.LANCZOS)  # the cyber limit panel only
    x, y = 700, 85
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/corgi-contract-check.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('corgi-contract-check')
card_corgi()


# Granola page (/for/granola): a title card with one crop of the uploading status line (no logo or wordmark in the crop).
def card_granola():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 200), 'Where is my', font=title, fill='#F2F2F2')
    d.text((70, 278), 'recording?', font=title, fill='#F2F2F2')
    d.text((70, 390), 'An unsolicited concept for', font=sub, fill='#9A9A9A')
    d.text((70, 426), 'Granola on iPhone', font=sub, fill='#9A9A9A')
    im = Image.open('public/images/granola-recording-status/screens/s04.webp').convert('RGB')
    crop = im.crop((30, 570, 1050, 1430)).resize((510, 430), Image.LANCZOS)  # the uploading card only
    x, y = 640, 100
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/granola-recording-status.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('granola-recording-status')
card_granola()


# Duffel page (/for/duffel): a title card with one crop of the Rules list (no logo or wordmark in the crop).
def card_duffel():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    d.text((70, 190), 'What the', font=title, fill='#F2F2F2')
    d.text((70, 268), 'Assistant did', font=title, fill='#F2F2F2')
    d.text((70, 380), 'An unsolicited concept for', font=sub, fill='#9A9A9A')
    d.text((70, 416), "Duffel's dashboard", font=sub, fill='#9A9A9A')
    im = Image.open('public/images/duffel-assistant-record/screens/s05.webp').convert('RGB')
    crop = im.crop((160, 530, 2100, 1440)).resize((520, 244), Image.LANCZOS)  # the rules list only
    x, y = 640, 193
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/duffel-assistant-record.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('duffel-assistant-record')
card_duffel()
