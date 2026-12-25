"""Read supported PES 2013 stock textures in memory; never modify IMG or GDB."""
import struct
import zlib
from functools import lru_cache

SLOTS={'lyon':{'pa':(6395,0),'pb':(6395,1),'ga':(6394,0),'gb':(6394,1)},
       'roma':{'pa':(6459,0),'pb':(6459,1),'ga':(6458,0),'gb':(6458,1)}}

def chunk(tag,d):
    return struct.pack('>I',len(d))+tag+d+struct.pack('>I',zlib.crc32(tag+d)&0xffffffff)

@lru_cache(maxsize=24)
def _asset(path,mtime,idx):
    with path.open('rb') as f:
        hdr=f.read(8)
        if len(hdr)!=8 or hdr[:4]!=b'AFS\0' or idx>=struct.unpack_from('<I',hdr,4)[0]: raise ValueError('AFS')
        f.seek(8+idx*8)
        off,size=struct.unpack('<II',f.read(8))
        if not 16<=size<=2097152 or off+size>path.stat().st_size: raise ValueError('slot')
        f.seek(off); raw=f.read(size)
    if raw[3:8]!=b'WESYS':raise ValueError('WESYS')
    used,length=struct.unpack_from('<II',raw,8)
    if used>size-16 or not 32<=length<=2097152:raise ValueError('length')
    unzip=zlib.decompressobj()
    data=unzip.decompress(raw[16:16+used],length+1)
    if len(data)!=length or not unzip.eof:raise ValueError('compressed data')
    count=struct.unpack_from('<I',data)[0]
    if count!=2:raise ValueError('texture count')
    pics=[]
    for i in range(count):
        start,n=struct.unpack_from('<II',data,8+12*i)
        tex=data[start:start+n]
        if len(tex)!=525328 or tex[:4]!=b'WE00' or struct.unpack_from('<HH',tex,8)!=(1024,512):
            raise ValueError('texture')
        palette=tex[16:1040];bitmap=tex[1040:]
        rows=b''.join(b'\0'+bitmap[y:y+1024] for y in range(0,len(bitmap),1024))
        pics.append(b'\x89PNG\r\n\x1a\n'+
                    chunk(b'IHDR',struct.pack('>IIBBBBB',1024,512,8,3,0,0,0))+
                    chunk(b'PLTE',b''.join(palette[j:j+3] for j in range(0,1024,4)))+
                    chunk(b'tRNS',palette[3::4])+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
    return tuple(pics)

def read_original(root,club,role):
    info=SLOTS.get(club,{}).get(role)
    if not info:return None
    p=root/'img'/'dt0c.img'
    try:return _asset(p,p.stat().st_mtime_ns,info[0])[info[1]]
    except (OSError,ValueError,struct.error,zlib.error):return None
