"""Non-destructive frames. All content scaling is <=1; no generative editing."""
import argparse, hashlib, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def frame(source, output, size, style):
    source, output=Path(source),Path(output)
    if source.resolve()==output.resolve() or output.exists(): raise ValueError('Refusing overwrite')
    before=sha(source)
    with Image.open(source) as im: screen=im.convert('RGB')
    w,h=size; pad=round(min(w,h)*.045); chrome=round(min(w,h)*.025)
    laptop=style=='laptop'; dark=style in ('dark','laptop')
    scale=min(1,(w-pad*2)/screen.width,(h-pad*2-chrome-(40 if laptop else 0))/screen.height)
    original_size=screen.size
    if scale<1: screen=screen.resize((int(screen.width*scale),int(screen.height*scale)),Image.Resampling.LANCZOS)
    sw,sh=screen.size; x=(w-sw)//2; y=(h-sh-chrome)//2
    canvas=Image.new('RGB',size,('#192b35' if dark else '#e5e5dc'))
    if style=='gradient':
        draw=ImageDraw.Draw(canvas)
        for line in range(h):
            t=line/max(1,h-1); draw.line((0,line,w,line),fill=tuple(int(a+(b-a)*t) for a,b in zip((205,222,217),(231,217,206))))
    # Blur the shadow layer only; image content is never blurred or sharpened.
    shadow=Image.new('RGBA',size); d=ImageDraw.Draw(shadow)
    d.rounded_rectangle((x,y+16,x+sw,y+sh+chrome+16),radius=22,fill=(0,0,0,55))
    canvas=Image.alpha_composite(canvas.convert('RGBA'),shadow.filter(ImageFilter.GaussianBlur(22)))
    panel=Image.new('RGB',(sw,sh+chrome),'#28333e' if dark else '#ffffff'); panel.paste(screen,(0,chrome))
    d=ImageDraw.Draw(panel)
    for i,c in enumerate(('#d68478','#cdb777','#7cae97')):
        cx=chrome*(.6+i*.55); r=max(3,chrome*.09); d.ellipse((cx-r,chrome/2-r,cx+r,chrome/2+r),fill=c)
    mask=Image.new('L',panel.size); ImageDraw.Draw(mask).rounded_rectangle((0,0,sw-1,sh+chrome-1),radius=18,fill=255)
    canvas.paste(panel,(x,y),mask)
    if laptop:
        d=ImageDraw.Draw(canvas); d.polygon([(x-30,y+sh+chrome),(x+sw+30,y+sh+chrome),(x+sw+5,y+sh+chrome+28),(x-5,y+sh+chrome+28)],fill='#a8b2b8')
    # Check the exact interior pixels after compositing. Rounded corners excluded.
    box=(30,30,sw-30,sh-30)
    expected=screen.crop(box).tobytes()
    actual=canvas.convert('RGB').crop((x+30,y+chrome+30,x+sw-30,y+chrome+sh-30)).tobytes()
    assert actual==expected,'Content changed during framing'
    output.parent.mkdir(parents=True,exist_ok=True)
    with output.open('xb') as f: canvas.convert('RGB').save(f,format='PNG')
    assert sha(source)==before,'Source changed'
    meta=dict(source=source.name,source_sha256=before,output=output.name,output_size=size,source_size=original_size,scale=scale,style=style,interior_pixels_preserved=True)
    with output.with_suffix('.json').open('x') as f: json.dump(meta,f,indent=2)
    return meta

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('output');p.add_argument('--size',nargs=2,type=int,default=[4480,2520]);p.add_argument('--style',choices=['light','dark','gradient','laptop'],default='light');a=p.parse_args()
    print(json.dumps(frame(a.source,a.output,tuple(a.size),a.style)))
