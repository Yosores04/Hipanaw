"""Export the existing header logo as font-independent, Canva-ready SVGs."""
from io import BytesIO
from pathlib import Path
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'public' / 'branding'
OUTPUT.mkdir(parents=True, exist_ok=True)

font = TTFont(ROOT / 'node_modules/@fontsource/manrope/files/manrope-latin-800-normal.woff')
font.flavor = None
font_bytes = BytesIO()
font.save(font_bytes)
font_bytes.seek(0)
measure_font = ImageFont.truetype(font_bytes, 290)

glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
text = 'hipanaw.'
font_size = 29
spacing = -1.6
padding = 12
scale = font_size / font['head'].unitsPerEm
text_x = padding + 36 + 8
baseline = padding + 17 + (font['hhea'].ascent + font['hhea'].descent) * scale / 2
width = text_x + measure_font.getlength(text) / 10 + spacing * len(text) + padding
height = 34 + padding * 2

for variant, foreground, accent in [
    ('green', '#0D3D2B', '#34A56F'),
    ('white', '#FFFFFF', '#FFFFFF'),
]:
    paths = []
    for index, char in enumerate(text):
        pen = SVGPathPen(glyphs)
        glyphs[cmap[ord(char)]].draw(pen)
        preceding_advance = (
            measure_font.getlength(text[:index + 1]) - measure_font.getlength(char)
        ) / 10
        x = text_x + preceding_advance + index * spacing
        fill = accent if char == '.' else foreground
        paths.append(
            f'<path fill="{fill}" transform="translate({x:.5f} {baseline:.5f}) '
            f'scale({scale:.6f} {-scale:.6f})" d="{pen.getCommands()}"/>'
        )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width:.4f}" height="{height}" viewBox="0 0 {width:.4f} {height}">
  <title>HIPANAW logo</title>
  <desc>Existing HIPANAW mountain mark and Manrope ExtraBold wordmark. All lettering is outlined; no installed font is required.</desc>
  <g transform="translate({padding} {padding + .8}) scale(.9)" fill="none" stroke="{foreground}" stroke-linejoin="round">
    <path d="M3 29 16 7l8 13 5-8 9 17H3Z" stroke-width="2.6"/>
    <path d="m11 29 8-11 7 11M13 12l4 5 3-3" stroke-width="2"/>
  </g>
  {''.join(paths)}
</svg>
'''
    destination = OUTPUT / f'hipanaw-logo-{variant}.svg'
    destination.write_text(svg, encoding='utf-8')
    print(destination)
