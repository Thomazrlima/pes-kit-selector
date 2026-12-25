"""Extract data from a locally owned V9.4 HTML; never copy game archives."""
from pathlib import Path
import argparse,json,re,base64,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
NAMES=('crestData','kitExtras','numberSprites','embedded','model','rigIdle','collars','previewFaces')
URI=re.compile(r'data:[a-zA-Z0-9.+/-]+(?:;[a-zA-Z0-9=._+-]+)*;base64,[A-Za-z0-9+/=]+')
def extract(path):
    text=path.read_text('utf-8')
    values={}
    for name in NAMES:
        m=re.search(r'const '+name+r'=(.*?);(?=\n|$)',text,re.S)
        if not m:raise ValueError("Expected V9.4 declaration: "+name)
        values[name]=json.loads(m.group(1))
        text=text[:m.start()]+text[m.end():]
    uris=URI.findall(text)
    if len(uris)!=EXPECTED_URI_COUNT:raise ValueError("Incompatible V9.4 source")
    svg=re.search(r'<svg\b.*?</svg>',text,re.S)
    if not svg:raise ValueError('Missing local edit icon')
    element=ET.fromstring(svg.group())
    if not all(x.tag.rsplit('}',1)[-1] in ('svg','path') and all(k in ('viewBox','aria-hidden','fill','d','class') for k in x.attrib) for x in element.iter()):
        raise ValueError('Unsafe local SVG')
    return {'schema':1,'data':values,'uris':uris,'edit_svg':base64.b64encode(svg.group().encode()).decode()}
EXPECTED_URI_COUNT=12
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('html',type=Path)
    p.add_argument('--replace',action='store_true');a=p.parse_args()
    dest=ROOT/'local'/'assets.json'
    if dest.exists() and not a.replace:p.error('local/assets.json already exists; use --replace deliberately')
    vals=extract(a.html)
    dest.parent.mkdir(exist_ok=True)
    temp=dest.with_suffix('.tmp')
    temp.write_text(json.dumps(vals,ensure_ascii=False,separators=(',',':')),'utf-8')
    temp.replace(dest)
    print('Imported locally; no original files modified. Run tools/build.py.')
