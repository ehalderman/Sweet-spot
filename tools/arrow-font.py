# Arrow font: the characters ‹ › and ↑ in the shape of the arrow in the Cupgrade cup
# (90 degree angle, line 16 thick on a span of 60, straight ends). Run from the repo root: python3 tools/arrow-font.py
# Needs: pip install fonttools brotli
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
SPAN=790; W=SPAN*16/60; MID=616; SIDE=70      # font units, 2048 per em, same line height as Inter
a=SPAN/2; e=W/2/2**.5; t=W/2*2**.5              # arm, end overhang, tip overhang
# pointing right, around the middle of the glyph height
R=[(0,a-e),(2*e,a+e),(a+e+t,0),(2*e,-a-e),(0,-a+e),(a+e-t,0)]
wide=max(x for x,_ in R); adv=round(wide+2*SIDE)
def glyph(pts):
    area=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1]))
    if area>0: pts=pts[::-1]                    # TrueType outlines run clockwise
    pen=TTGlyphPen(None); pts=[(round(x),round(y)) for x,y in pts]
    pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath(); return pen.glyph()
right=[(SIDE+x,MID+y) for x,y in R]; left=[(adv-x,y) for x,y in right]
tall=2*(a+e); up=[(SIDE+tall/2+y,MID-wide/2+x) for x,y in R]; uadv=round(tall+2*SIDE)
g={'.notdef':TTGlyphPen(None).glyph(),'left':glyph(left),'right':glyph(right),'up':glyph(up)}
fb=FontBuilder(2048,isTTF=True); fb.setupGlyphOrder(list(g)); fb.setupCharacterMap({0x2039:'left',0x203A:'right',0x2191:'up'})
fb.setupGlyf(g); fb.setupHorizontalMetrics({'.notdef':(adv,0),'left':(adv,SIDE),'right':(adv,SIDE),'up':(uadv,SIDE)})
fb.setupHorizontalHeader(ascent=1984,descent=-494); fb.setupNameTable({'familyName':'Cupgrade Arrows','styleName':'Regular'})
fb.setupOS2(sTypoAscender=1984,sTypoDescender=-494,sTypoLineGap=0,usWinAscent=2269,usWinDescent=660,fsSelection=192,version=4); fb.setupPost()
fb.font.flavor='woff2'; fb.save('fonts/Arrows.woff2')
