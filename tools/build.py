"""Assemble the offline selector from tracked source and optional locally imported assets."""
import json,re,argparse,base64,xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
NAMES=('crestData','kitExtras','numberSprites','embedded','model','rigIdle','collars','previewFaces')
def build(use_local=True):
    web=ROOT/'web'
    template=(web/'index.html').read_text('utf-8')
    for token,tag,ext in [('STYLE','style','css'),('SCRIPT','script','js')]:
        template=re.sub(r'@@'+token+r'_(\d+)@@',lambda m:'<'+tag+'>'+ (web/(tag+'-'+m[1]+'.'+ext)).read_text('utf-8')+'</'+tag+'>',template)
    asset=ROOT/'local'/'assets.json'
    data=json.loads(asset.read_text('utf-8')) if use_local and asset.is_file() else {}
    if data and data.get('schema')!=1:raise ValueError("Unsupported local schema")
    for name in NAMES:
        default=[[],[]] if name=='model' else [] if name=='rigIdle' else {}
        value=data.get('data',{}).get(name,default)
        template=template.replace('@@LOCAL_'+name+'@@',json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
    raw=data.get('edit_svg','')
    if raw:
        e=ET.fromstring(base64.b64decode(raw,validate=True))
        if not all(x.tag.rsplit('}',1)[-1] in ('svg','path') and all(k in ('viewBox','aria-hidden','fill','d','class') for k in x.attrib) for x in e.iter()):raise ValueError('Unsafe SVG')
    template=template.replace('@@LOCAL_EDIT_SVG@@','data:image/svg+xml;base64,'+raw if raw else 'about:blank')
    uris=data.get('uris',[])
    def uri(m):
        i=int(m[1])
        if not uris:return 'about:blank'
        v=uris[i]
        if not re.fullmatch(r'data:[a-zA-Z0-9.+/-]+(?:;[a-zA-Z0-9=._+-]+)*;base64,[A-Za-z0-9+/=]+',v):raise ValueError('Invalid URI')
        return v
    template=re.sub(r'@@LOCAL_URI_(\d+)@@',uri,template)
    if '@@LOCAL_' in template or '@@STYLE_' in template or '@@SCRIPT_' in template:raise ValueError("Unresolved tokens")
    dest=ROOT/'Sistema'/'Seletor.html'
    dest.write_text(template,'utf-8')
    print('Built',dest.name,'with local assets' if data else 'without visual data (import your files)')
    return dest
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--without-assets',action='store_true');a=p.parse_args();build(not a.without_assets)
