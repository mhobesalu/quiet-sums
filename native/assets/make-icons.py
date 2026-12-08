# Draws the Quiet Sums icon and writes every iOS / Android icon and splash image.
# Run from native/:  python3 assets/make-icons.py
import os
from PIL import Image, ImageDraw, ImageFont
BG=(244,245,242); INK=(42,46,51); BLUE=(47,111,143); LINE=(123,130,138)
TINTS=[(226,234,223),(221,230,238),(239,231,218),(232,226,239)]
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def mark(size, bg=BG, scale=1.0, transparent=False):
    S=size*4; im=Image.new('RGBA',(S,S),(0,0,0,0) if transparent else bg+(255,)); d=ImageDraw.Draw(im)
    w=S*0.70*scale; x0=(S-w)/2; y0=(S-w)/2; c=w/2
    for k,(i,j) in enumerate([(0,0),(1,0),(0,1),(1,1)]):
        d.rectangle([x0+i*c,y0+j*c,x0+(i+1)*c,y0+(j+1)*c],fill=TINTS[k])
    lw=max(2,int(w*0.028)); d.rectangle([x0,y0,x0+w,y0+w],outline=LINE,width=lw)
    d.line([(x0+c,y0),(x0+c,y0+w)],fill=LINE,width=max(1,lw*2//3)); d.line([(x0,y0+c),(x0+w,y0+c)],fill=LINE,width=max(1,lw*2//3))
    f=ImageFont.truetype(FONT,int(c*0.58))
    for (i,j,t,col) in [(0,0,'3',INK),(1,0,'5',BLUE),(0,1,'6',BLUE),(1,1,'2',INK)]:
        d.text((x0+i*c+c/2,y0+j*c+c/2),t,font=f,fill=col,anchor='mm')
    return im.resize((size,size),Image.LANCZOS)
D=os.path.dirname(os.path.abspath(__file__)); N=os.path.dirname(D)
mark(1024).convert('RGB').save(os.path.join(D,'icon-1024.png'))
mark(1024).convert('RGB').save(os.path.join(N,'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'))
res=os.path.join(N,'android/app/src/main/res')
for dpi,s in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    mark(s).convert('RGB').save(f'{res}/mipmap-{dpi}/ic_launcher.png')
    r=mark(s); m=Image.new('L',(s*4,s*4),0); ImageDraw.Draw(m).ellipse([0,0,s*4,s*4],fill=255); r.putalpha(m.resize((s,s),Image.LANCZOS)); r.save(f'{res}/mipmap-{dpi}/ic_launcher_round.png')
    fs=int(s*2.25); mark(fs,scale=0.62,transparent=True).save(f'{res}/mipmap-{dpi}/ic_launcher_foreground.png')
def splash(path,w,h):
    im=Image.new('RGB',(w,h),BG); s=int(min(w,h)*0.32); m=mark(s,transparent=True); im.paste(m,((w-s)//2,(h-s)//2),m); im.save(path)
for f in os.listdir(os.path.join(N,'ios/App/App/Assets.xcassets/Splash.imageset')):
    if f.endswith('.png'): splash(os.path.join(N,'ios/App/App/Assets.xcassets/Splash.imageset',f),2732,2732)
for dname in os.listdir(res):
    p=os.path.join(res,dname,'splash.png')
    if os.path.exists(p): w,h=Image.open(p).size; splash(p,w,h)
R=os.path.dirname(N)
mark(180).convert('RGB').save(os.path.join(R,'icon-180.png'))
mark(192).convert('RGB').save(os.path.join(R,'icon-192.png'))
mark(512).convert('RGB').save(os.path.join(R,'icon-512.png'))
print('icons done')
