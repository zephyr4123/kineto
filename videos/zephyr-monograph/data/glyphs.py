# 把片中用到的字转成轮廓（去重叠、合并成多边形洞），输出给三维字形用。单位：字身高 = 1。
# 字体取自 google/fonts（OFL-1.1）：ofl/bodonimoda 的可变斜体存为 bodoni-i.ttf，ofl/zcoolxiaowei 存为 xiaowei.ttf，放到下面读取的目录；
# 依赖 fonttools 与 skia-pathops，装在 .kineto/tmp 下的 venv 里，从仓库根目录运行。
import json,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from pathops import Path,op,PathOp,simplify
import pathops
L=['Zephyr','Kineto','Snug','Speakmore','Vidoc','monograph.zephyrxiang.com']
C=['作品集','Agent 影片制作','远程 Mac 的显示与操作增强','语音输入','语音翻译','划词翻译','Agent 视频精读','可触碰的油画','十六支影片','·']
bo=instantiateVariableFont(TTFont('.kineto/tmp/zephyr-monograph/fonts/bodoni-i.ttf'),{'opsz':20,'wght':700}); xw=TTFont('.kineto/tmp/zephyr-monograph/fonts/xiaowei.ttf')
def outline(font,ch):
    gs=font.getGlyphSet(); n=font.getBestCmap().get(ord(ch))
    if n is None: raise SystemExit('缺字 '+ch)
    p=Path(); gs[n].draw(p.getPen(glyphSet=gs)); p.simplify(fix_winding=True,keep_starting_points=False); u=font['head'].unitsPerEm; out=[]
    for v,pts in p:
        r=[round(c/u,4) for q in pts for c in q]; k=v.name
        if k=='CONIC': raise SystemExit('遇到圆锥曲线')
        if k in('MOVE','LINE','QUAD','CUBIC'): out.append([{'MOVE':'M','LINE':'L','QUAD':'Q','CUBIC':'C'}[k],*r])
        elif k=='CLOSE': out.append(['Z'])
    return round(gs[n].width/u,4),out
def kern(font,a,b):
    try:
        import itertools
        cm=font.getBestCmap(); t=font['GPOS'].table
        for lk in t.LookupList.Lookup:
            for st in lk.SubTable:
                if st.LookupType==9: st=st.ExtSubTable
                if st.LookupType!=2 or cm[ord(a)] not in st.Coverage.glyphs: continue
                if st.Format==1:
                    for r in st.PairSet[st.Coverage.glyphs.index(cm[ord(a)])].PairValueRecord:
                        if r.SecondGlyph==cm[ord(b)]: return (r.Value1.XAdvance or 0)/font['head'].unitsPerEm
                else:
                    c1=st.ClassDef1.classDefs.get(cm[ord(a)],0); c2=st.ClassDef2.classDefs.get(cm[ord(b)],0); v=st.Class1Record[c1].Class2Record[c2].Value1
                    if v and getattr(v,'XAdvance',0): return v.XAdvance/font['head'].unitsPerEm
    except KeyError: pass
    return 0
out={'latin':{},'han':{},'kern':{}}
for w in L:
    for ch in w: out['latin'].setdefault(ch,outline(bo,ch))
    for a,b in zip(w,w[1:]):
        k=kern(bo,a,b)
        if k: out['kern'][a+b]=round(k,4)
for w in C:
    for ch in w:
        if ch!=' ': out['han'].setdefault(ch,outline(bo if ch=='·' else xw,ch))
out['han'][' ']=(0.28,[])
print({k:len(v) for k,v in out.items()},out['kern'],[ (c,out['latin'][c][0]) for c in 'Zephyr'],[(c,out['han'][c][0]) for c in '作品A·'])
body=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open('videos/zephyr-monograph/data/glyphs.ts','w').write('// 由字体轮廓生成：Bodoni Moda Italic（opsz 20，wght 700）与 ZCOOL XiaoWei，字身高 = 1。勿手改，重跑 data/glyphs.py。\n/* prettier-ignore */\nexport const GLYPHS = '+body+' as unknown as {\n  latin: Record<string, [number, (string | number)[][]]>;\n  han: Record<string, [number, (string | number)[][]]>;\n  kern: Record<string, number>;\n};\n')
print(len(body))
