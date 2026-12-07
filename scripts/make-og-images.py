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

def text_block(d, title_text, sub_lines, max_w):
    """Draws a wrapped title and the grey lines under it, centred on the card's height, in the column left of the picture."""
    def wrap(font):
        lines, cur = [], ''
        for word in title_text.split():
            trial = (cur + ' ' + word).strip()
            if cur and d.textlength(trial, font=font) > max_w:
                lines.append(cur); cur = word
            else:
                cur = trial
        return lines + [cur]
    for size, most in ((64, 2), (56, 3), (50, 3), (46, 4), (42, 4), (38, 5)):
        font = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', size)
        lines = wrap(font)
        if len(lines) <= most and all(d.textlength(l, font=font) <= max_w for l in lines):
            break
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    lh = round(size * 1.2)
    y = (630 - (len(lines) * lh + 30 + len(sub_lines) * 36)) // 2
    for l in lines:
        d.text((70, y), l, font=font, fill='#F2F2F2'); y += lh
    y += 30
    for l in sub_lines:
        d.text((70, y), l, font=sub, fill='#9A9A9A'); y += 36

def card_engine():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 60)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing options after a failed ID photo for new bank customers', ["A concept for Engine by Starling's", 'onboarding'], 490)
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
    text_block(d, 'Designing a spot check for recruiters before they reject AI-rated applicants', ['An unsolicited concept for', "Metaview's Application Review"], 480)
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
    text_block(d, 'Designing feature removal in Gearset Pipelines for teams abandoning a promoted change', ['An unsolicited concept for', 'Gearset Pipelines'], 530)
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
    text_block(d, "Designing Corgi's policy check for startups matching their cover to a client's contract", ['An unsolicited concept for', "Corgi's policyholder platform"], 590)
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
    text_block(d, "Designing Granola's recording status for people whose notes wait on a connection", ['An unsolicited concept for', 'Granola on iPhone'], 530)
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
    text_block(d, 'Designing approval rules for the Duffel Assistant, for support teams answering to travellers', ['An unsolicited concept for', "Duffel's dashboard"], 530)
    im = Image.open('public/images/duffel-assistant-record/screens/s05.webp').convert('RGB')
    crop = im.crop((160, 530, 2100, 1440)).resize((520, 244), Image.LANCZOS)  # the rules list only
    x, y = 640, 193
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/duffel-assistant-record.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('duffel-assistant-record')
card_duffel()


# Viber page (/for/viber): a title card with one crop of the three-figure bar (no logo or wordmark in the crop).
def card_viber():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing verification from a chat message for recipients with a payment waiting', ['An unsolicited concept for', 'Viber Pay'], 530)
    im = Image.open('public/images/viber-money-that-waits/screens/s02.webp').convert('RGB')
    crop = im.crop((30, 1190, 1050, 1730)).resize((520, 275), Image.LANCZOS)  # the bar and the three figures only
    x, y = 640, 178
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/viber-money-that-waits.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('viber-money-that-waits')


card_viber()


# Arva page (/for/arva): a title card with one crop of the status row and the first checks (no logo or wordmark in the crop).
def card_arva():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a way for analysts to overrule an AI check they disagree with', ['An unsolicited concept for', "Arva's customer profile"], 530)
    im = Image.open('public/images/arva-check-states/screens/s01.webp').convert('RGB')
    crop = im.crop((464, 430, 2800, 1190)).resize((520, 169), Image.LANCZOS)  # the status row and the first checks only
    x, y = 640, 230
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/arva-check-states.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('arva-check-states')


card_arva()


# Monument page (/for/monument): a title card with one crop of the loan headline and the bar (no logo or wordmark in the crop).
def card_monument():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a market-fall test for clients borrowing against their investments', ['An unsolicited concept for', "Monument's lending against", 'investments'], 550)
    im = Image.open('public/images/monument-how-far-it-can-fall/screens/s04.webp').convert('RGB')
    crop = im.crop((60, 950, 1020, 1710)).resize((460, 364), Image.LANCZOS)  # the status pill, the headline and the bar only
    x, y = 660, 133
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/monument-how-far-it-can-fall.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('monument-how-far-it-can-fall')


card_monument()


# Letly page (/for/letly): a title card with one crop of December's line of steps (no logo or wordmark in the crop).
def card_letly():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, "Designing Letly's late rent step for landlords waiting on a withdrawal", ['An unsolicited concept for', 'the landlord account'], 550)
    im = Image.open('public/images/letly-where-the-rent-is/screens/s02.webp').convert('RGB')
    crop = im.crop((40, 450, 1040, 1360)).resize((460, 419), Image.LANCZOS)  # the four steps only
    x, y = 660, 105
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/letly-where-the-rent-is.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('letly-where-the-rent-is')


card_letly()


# Fresha page (/for/fresha): a title card with one crop of the new client fee card (no logo or wordmark in the crop).
def card_fresha():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a way to question a new client fee for business owners', ['An unsolicited concept for', 'the Fresha business app'], 550)
    im = Image.open('public/images/fresha-check-this-fee/screens/s02.webp').convert('RGB')
    crop = im.crop((40, 1385, 1040, 2050)).resize((460, 306), Image.LANCZOS)  # the fee card only
    x, y = 660, 162
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/fresha-check-this-fee.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('fresha-check-this-fee')


card_fresha()


# ASOS page (/for/asos): a title card with one crop of the outfit card, four pieces and the total (no logo or wordmark in the crop).
def card_asos():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing size-checked outfits for shoppers buying a whole look', ['An unsolicited concept for', 'the ASOS Stylist'], 570)
    im = Image.open('public/images/asos-outfit-in-your-size/screens/s01.webp').convert('RGB')
    crop = im.crop((10, 812, 1070, 1740)).resize((400, 350), Image.LANCZOS)  # the outfit heading and its first two pieces
    x, y = 680, 140
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/asos-outfit-in-your-size.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('asos-outfit-in-your-size')


card_asos()


# Beam page (/for/beam): a title card with one crop of the check bar and the first flagged statements (no logo or wordmark in the crop).
def card_beam():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a review of AI-drafted visit notes for time-pressed social workers', ['An unsolicited concept for', 'Beam Notes'], 530)
    im = Image.open('public/images/beam-check-before-you-copy/screens/s01.webp').convert('RGB')
    crop = im.crop((548, 420, 2708, 1724)).resize((520, 314), Image.LANCZOS)  # the check bar and the first flagged statements only
    x, y = 640, 158
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/beam-check-before-you-copy.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('beam-check-before-you-copy')


card_beam()


# Spruce page (/for/spruce): a title card with one crop of the heat loss range and the three inputs (no logo or wordmark in the crop).
def card_spruce():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, "Designing Spruce's heat loss range for installers working from unchecked inputs", ['An unsolicited concept for', "Spruce's heat loss design"], 590)
    im = Image.open('public/images/spruce-inputs-nobody-checked/screens/s01.webp').convert('RGB')
    crop = im.crop((140, 230, 1020, 1300)).resize((330, 401), Image.LANCZOS)  # the heat loss range and the three inputs only
    x, y = 700, 115
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/spruce-inputs-nobody-checked.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('spruce-inputs-nobody-checked')


card_spruce()


# AlphaSense page (/for/alphasense): a title card with one crop of the Assumed so far panel (no logo or wordmark in the crop).
def card_alphasense():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing partial reruns for analysts changing wrong assumptions in an AI report', ['An unsolicited concept for', 'Deep Research'], 570)
    im = Image.open('public/images/alphasense-what-the-research-assumed/screens/s01.webp').convert('RGB')
    crop = im.crop((1960, 120, 2870, 1330)).resize((400, 532), Image.LANCZOS)  # the Assumed so far panel only
    x, y = 680, 49
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/alphasense-what-the-research-assumed.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('alphasense-what-the-research-assumed')


card_alphasense()


# Yonder page (/for/yonder): a title card with one crop of the steps of the account check (no logo or wordmark in the crop).
def card_yonder():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a progress trail for customers waiting on an account review', ['An unsolicited concept for', 'the Yonder app'], 550)
    im = Image.open('public/images/yonder-blocked-payment/screens/s07.webp').convert('RGB')
    crop = im.crop((20, 235, 700, 688)).resize((460, 306), Image.LANCZOS)  # the steps of the account check only
    x, y = 660, 162
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/yonder-blocked-payment.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('yonder-blocked-payment')


card_yonder()


# Blacklane page (/for/blacklane): a title card with one crop of the not confirmed status and its time (no logo or wordmark in the crop).
def card_blacklane():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing choices for guests whose chauffeur drops out before pickup', ['An unsolicited concept for', 'the Blacklane app'], 550)
    im = Image.open('public/images/blacklane-chauffeur-confirmed/screens/s02.webp').convert('RGB')
    crop = im.crop((20, 230, 700, 683)).resize((460, 306), Image.LANCZOS)  # the status and the time only
    x, y = 660, 162
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/blacklane-chauffeur-confirmed.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('blacklane-chauffeur-confirmed')


card_blacklane()


# Zable page (/for/zable): a title card with one crop of the repayment warning on Home (no logo or wordmark in the crop).
def card_zable():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing an early warning for card customers before a repayment fails', ['An unsolicited concept for', 'the Zable app'], 550)
    im = Image.open('public/images/zable-repayment-warning/screens/s01.webp').convert('RGB')
    crop = im.crop((20, 725, 700, 1178)).resize((460, 306), Image.LANCZOS)  # the warning card only
    x, y = 660, 162
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/zable-repayment-warning.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('zable-repayment-warning')


card_zable()


# Sotheby's page (/for/sothebys): a title card with one crop of the specialist, the answer date and the record (no logo or wordmark in the crop).
def card_sothebys():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, "Designing Sotheby's answer date for sellers waiting to hear back", ['An unsolicited concept for', "selling with Sotheby's online"], 560)
    im = Image.open('public/images/sothebys-where-your-item-is/screens/s02.webp').convert('RGB')
    crop = im.crop((1814, 640, 2794, 1728)).resize((400, 444), Image.LANCZOS)  # the status, the specialist, the answer date and the record only
    x, y = 710, 93
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/sothebys-where-your-item-is.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('sothebys-where-your-item-is')


card_sothebys()


# Faculty page (/for/faculty): a title card with one crop of the four assumptions list (no logo or wordmark in the crop).
def card_faculty():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, "Designing a way for operations leads to challenge a recommendation's assumptions", ['An unsolicited concept for', 'Faculty Frontier'], 530)
    im = Image.open('public/images/faculty-challenge-an-assumption/screens/s01.webp').convert('RGB')
    crop = im.crop((1200, 820, 2860, 1740)).resize((520, 288), Image.LANCZOS)  # the four assumptions only
    x, y = 640, 171
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/faculty-challenge-an-assumption.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('faculty-challenge-an-assumption')


card_faculty()


# Spendesk page (/for/spendesk): a title card with one crop of the invoice's fields and the needs attention card (no logo or wordmark in the crop).
def card_spendesk():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, "Designing Spendesk's bookkeeping agent for finance teams answerable for every entry", ['An unsolicited concept for', 'Spendesk accounts payable'], 570)
    im = Image.open('public/images/spendesk-where-a-field-came-from/screens/s02.webp').convert('RGB')
    crop = im.crop((1580, 195, 2830, 1990)).resize((336, 482), Image.LANCZOS)  # the needs attention card and the fields only
    x, y = 710, 74
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/spendesk-where-a-field-came-from.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('spendesk-where-a-field-came-from')


card_spendesk()


# Humaans page (/for/humaans): a title card with one crop of the side panel listing the people behind a figure (no logo or wordmark in the crop).
def card_humaans():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a list of leavers behind each turnover figure for HR teams', ['An unsolicited concept for', 'Humaans'], 540)
    im = Image.open('public/images/humaans-people-behind-the-number/screens/s03.webp').convert('RGB')
    crop = im.crop((1490, 0, 2880, 1160)).resize((480, 401), Image.LANCZOS)  # the side panel with the three people only
    x, y = 660, 115
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/humaans-people-behind-the-number.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('humaans-people-behind-the-number')


card_humaans()


# Palantir page (/for/palantir): a title card with one crop of the stopped at step 3 callout and the first checks (no logo or wordmark in the crop).
def card_palantir():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Designing a step-by-step access check for developers debugging a blocked user', ['An unsolicited concept for', "Foundry Developer Console"], 560)
    im = Image.open('public/images/palantir-why-they-cannot-open-it/screens/s02.webp').convert('RGB')
    crop = im.crop((1340, 285, 2830, 1560)).resize((450, 385), Image.LANCZOS)  # the callout and the first three checks only
    x, y = 690, 123
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/palantir-why-they-cannot-open-it.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('palantir-why-they-cannot-open-it')


card_palantir()


# Pets at Home page (/for/petsathome): a title card with one crop of the purchase cards and the price panel (no logo or wordmark in the crop).
def card_petsathome():
    bg = Image.new('RGB', (1200, 630), '#141414'); d = ImageDraw.Draw(bg)
    title = ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf', 64)
    sub = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
    text_block(d, 'Redesigning Subscribe and save for pet owners whose second delivery costs more than the first', ['An unsolicited concept for', 'Pets at Home'], 560)
    im = Image.open('public/images/petsathome/screens/s01.webp').convert('RGB')
    crop = im.crop((1690, 900, 2730, 1700)).resize((450, 346), Image.LANCZOS)  # the purchase cards and the price panel only
    x, y = 690, 142
    mask = Image.new('L', crop.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), 20, fill=255)
    bg.paste(crop, (x, y), mask)
    d.rounded_rectangle((x, y, x + crop.width - 1, y + crop.height - 1), 20, outline='#3A3A3A', width=2)
    bg.save('public/og/petsathome.jpg', 'JPEG', quality=86, optimize=True, progressive=True); print('petsathome')


card_petsathome()
