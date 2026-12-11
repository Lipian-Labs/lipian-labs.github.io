"""Draws the LIPIAN LABS pixel lettering. `python make.py sheet` makes the colour sheet;
`python make.py final <name> <bg> <fg>` writes a banner and an icon in one colour pair."""
import sys
from PIL import Image, ImageDraw, ImageFont

G = {
 'L': ["#....","#....","#....","#....","#....","#....","#####"],
 'I': ["#####","..#..","..#..","..#..","..#..","..#..","#####"],
 'P': ["####.","#...#","#...#","####.","#....","#....","#...."],
 'A': [".###.","#...#","#...#","#####","#...#","#...#","#...#"],
 'N': ["#...#","##..#","#.#.#","#.#.#","#..##","#...#","#...#"],
 'B': ["####.","#...#","#...#","####.","#...#","#...#","####."],
 'S': [".####","#....","#....",".###.","....#","....#","####."],
 ' ': ["..","..","..","..","..","..",".."],
}
def cells(text):
    out=[]; x=0
    for ch in text:
        g=G[ch]
        out += [(x+c,r) for r,row in enumerate(g) for c,v in enumerate(row) if v=='#']
        x+=len(g[0])+1
    return out, x-1
def draw(d, text, origin, cell, fg):
    cs,w=cells(text)
    for x,y in cs:
        x0=origin[0]+x*cell; y0=origin[1]+y*cell
        d.rectangle([x0,y0,x0+cell-1,y0+cell-1],fill=fg)
    return w*cell
def panel(text, cell, pad, bg, fg, square=False):
    _,w=cells(text); W=(w+2*pad)*cell; H=(7+2*pad)*cell
    if square: W=H=max(W,H)
    im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
    draw(d,text,((W-w*cell)//2,(H-7*cell)//2),cell,fg); return im
def svg(text, cell, pad, bg, fg, square=False):
    cs,w=cells(text); W=(w+2*pad); H=(7+2*pad)
    if square: W=H=max(W,H)
    ox=(W-w)/2; oy=(H-7)/2
    r=''.join(f'<rect x="{(x+ox)*cell:g}" y="{(y+oy)*cell:g}" width="{cell}" height="{cell}"/>' for x,y in cs)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*cell:g} {H*cell:g}" shape-rendering="crispEdges">'
            f'<rect width="100%" height="100%" fill="{bg}"/><g fill="{fg}">{r}</g></svg>')
OPTIONS = [
 ("1 Ember",    "#FF5A1F", "#1A1A1A"),
 ("2 Lime",     "#B8F135", "#16210A"),
 ("3 Mint",     "#3DDC97", "#0B2A1E"),
 ("4 Violet",   "#6C3BF5", "#FFFFFF"),
 ("5 Magenta",  "#E5179F", "#FFFFFF"),
 ("6 Teal",     "#0E7C7B", "#F4F1DE"),
 ("7 Amber",    "#FFB000", "#1A1A1A"),
 ("8 Ink+lime", "#141414", "#B8F135"),
 ("9 Paper",    "#F4F1DE", "#141414"),
 ("10 Crimson", "#C1121F", "#FDF0D5"),
]
if sys.argv[1]=='sheet':
    cell=10; rows=[]
    font=ImageFont.load_default(18)
    for name,bg,fg in OPTIONS:
        b=panel("LIPIAN LABS",cell,3,bg,fg); i=panel("LL",cell,3,bg,fg,True)
        row=Image.new('RGB',(170+b.width+20+i.width,max(b.height,i.height)+20),"#FFFFFF")
        ImageDraw.Draw(row).text((10,row.height//2-22),f"{name}\n{bg}",fill="#111111",font=font)
        row.paste(b,(170,10)); row.paste(i,(170+b.width+20,10)); rows.append(row)
    half=(len(rows)+1)//2
    W=rows[0].width*2+20; H=sum(r.height for r in rows[:half])
    sheet=Image.new('RGB',(W,H),"#FFFFFF")
    for k,r in enumerate(rows):
        sheet.paste(r,((k//half)*(rows[0].width+20),(k%half)*r.height))
    sheet.save('colour-options.png'); print(sheet.size)
else:
    _,name,bg,fg=sys.argv[1:5] if len(sys.argv)==5 else (None,)+tuple(sys.argv[2:5])
    panel("LIPIAN LABS",20,4,bg,fg).save(f'lipian-labs-banner-{name}.png')
    panel("LL",40,2,bg,fg,True).save(f'lipian-labs-icon-{name}.png')
    open(f'lipian-labs-banner-{name}.svg','w').write(svg("LIPIAN LABS",20,4,bg,fg))
    open(f'lipian-labs-icon-{name}.svg','w').write(svg("LL",40,2,bg,fg,True))
