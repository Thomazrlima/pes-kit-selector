import time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import importlib.util, argparse, csv, struct, zlib, re, unicodedata, hashlib, io, json, os, secrets, shutil, subprocess, sys, tempfile, threading, uuid, webbrowser

ROOT = Path(__file__).resolve().parent
KITS_ROOT = ROOT.parent/'kits'
_original_spec=importlib.util.spec_from_file_location('pes_originais',ROOT/'originais.py')
_originals=importlib.util.module_from_spec(_original_spec)
_original_spec.loader.exec_module(_originals)

''''''
CLUBS = json.loads((ROOT/'clubes.json').read_text(encoding='utf-8'))
_config_path = ROOT.parent/'local'/'config.json'
if _config_path.is_file():
    _config=json.loads(_config_path.read_text(encoding='utf-8'))
    for _club,_opt in _config.get('club_overrides',{}).items():
        if _club not in CLUBS or not isinstance(_opt,dict): continue
        _name=_opt.get('original')
        if isinstance(_name,str) and Path(_name).name==_name and _name not in ('.','..'):
            CLUBS[_club]['original']=_name
        _sha=_opt.get('rejected_original_sha256')
        if isinstance(_sha,str) and re.fullmatch(r'[a-f0-9]{64}',_sha):
            CLUBS[_club]['rejected_original_sha256']=_sha

SEASON = re.compile(r'^(19|20)\d{2}(?:-\d{2})?$')
SLOTS = ('pa','pb','pc','ga','gb')
NEEDED = ('kit.png','config.txt','numbers.png','font.png')
REL = Path('kitserver/GDB/uni/Club/Premier League')


def slots(folder):
    if not folder.is_dir() or folder.is_symlink():
        return []
    return [s for s in SLOTS if (folder/s).is_dir() and not (folder/s).is_symlink()
            and all((folder/s/f).is_file() and not (folder/s/f).is_symlink() for f in NEEDED)]

def digest(folder):
    h = hashlib.sha256()
    for s in slots(folder):
        for f in NEEDED:
            h.update((s+'/'+f).encode())
            h.update(hashlib.sha256((folder/s/f).read_bytes()).digest())
    return h.hexdigest()

def assert_safe(folder):
    if any(p.is_symlink() or (getattr(p,'is_junction',lambda:False)()) or
           (p.lstat().st_file_attributes & 1024 if hasattr(p.lstat(),'st_file_attributes') else False)
           for p in [folder,*folder.rglob('*')]):
        raise ValueError('A pasta contém atalhos de arquivos; nenhuma troca foi feita.')

class SwapRestoreError(OSError):
    pass

def swap(origin, target, first_backup=None, keep_goalkeepers=True):
    expected = slots(origin)
    if not {'pa','pb'}.issubset(expected):
        raise ValueError('Conjunto incompleto: titular e reserva são obrigatórios.')
    if origin.resolve()==target.resolve() or not target.is_dir():
        raise ValueError('Pasta ativa do clube não encontrada ou coincide com a origem.')
    assert_safe(origin)
    ancestors = list(target.parents)
    for p in [target,*ancestors[:len(REL.parts)+1]]:
        if p.is_symlink() or getattr(p,'is_junction',lambda:False)() or getattr(p.lstat(),'st_file_attributes',0) & 1024:
            raise ValueError('A pasta ativa usa um atalho de arquivos; a troca foi bloqueada.')
    assert_safe(target)
    ident = uuid.uuid4().hex[:12]
    staging = target.with_name(target.name+'_preparo_'+ident)
    backup = first_backup or target.with_name(target.name+'_backup_seletor_'+ident)
    if backup.exists(): raise ValueError('O backup original já existe e não será sobrescrito.')
    try:
        shutil.copytree(origin, staging)
        before = {p.relative_to(origin):hashlib.sha256(p.read_bytes()).digest() for p in origin.rglob('*') if p.is_file()}
        after = {p.relative_to(staging):hashlib.sha256(p.read_bytes()).digest() for p in staging.rglob('*') if p.is_file()}
        if before != after:
            raise ValueError('A cópia não bate com os arquivos de origem.')
        # Missing goalkeeper variants retain the active club's own keeper kits.
        for keep in ('ga','gb'):
            if keep_goalkeepers and keep not in expected and keep in slots(target):
                shutil.copytree(target/keep, staging/keep, dirs_exist_ok=True)
        target.rename(backup)
        try:
            staging.rename(target)
        except OSError as err:
            try:backup.rename(target)
            except OSError as restore:
                raise SwapRestoreError('Falha ao repor '+target.name+'. Backup preservado: '+backup.name+'. '+str(restore)) from err
            raise
    finally:
        if staging.is_dir():
            shutil.rmtree(staging)
    return backup

def process_closed(exe):
    if os.name != 'nt':
        raise ValueError('A troca na instalação só é habilitada no Windows.')
    rows = subprocess.check_output(['tasklist','/FO','CSV','/NH'],text=True,errors='replace',timeout=8,
                                   creationflags=subprocess.CREATE_NO_WINDOW)
    processes = list(csv.reader(io.StringIO(rows)))
    if not any(len(row) >= 5 for row in processes):
        raise ValueError('Não consegui confirmar se o PES está fechado.')
    names = {row[0].casefold() for row in processes if row}
    if names & {exe.name.casefold(),'pes2013.exe'}:
        raise ValueError('Fecha o PES antes de trocar. Nenhum arquivo foi alterado.')

def norm(name):
    plain = unicodedata.normalize('NFKD', name).casefold()
    return ''.join(c for c in plain if c.isascii() and c.isalnum())

def target_for(root, club):
    cfg=CLUBS[club]
    aliases={norm(s) for s in cfg['aliases']}
    targets=set()
    for rel in ('kitserver/GDB/uni','kitserver13/GDB/uni'):
        uni=root/rel;mp=uni/'map.txt'
        if not mp.is_file() or mp.is_symlink(): continue
        raw=mp.read_bytes()
        try: content=raw.decode('utf-8-sig')
        except UnicodeDecodeError: content=raw.decode('cp1252',errors='replace')
        for line in content.splitlines():
            match=re.match(r'^\s*([0-9]+)\s*,\s*["\']([^"\']+)["\']',line)
            if not match:continue
            relpath=Path(match.group(2).replace(chr(92),'/'))
            if relpath.is_absolute() or '..' in relpath.parts or not relpath.parts or norm(relpath.name) not in aliases:continue
            # The exact previously confirmed Stoke ID must not be confused with another map entry.
            if club=='stoke' and match[1]!='395':continue
            if cfg.get('team_id') is not None and int(match[1])!=cfg['team_id']:continue
            if club=='sport' and norm(relpath.name)=='sportnocriciuma' and match[1]!='1936':continue
            candidate=uni/relpath
            if candidate.is_dir() and candidate.resolve().is_relative_to(uni.resolve()): targets.add(candidate)
    if not targets and club=='stoke':
        known=root/REL/'Stoke'
        if known.is_dir():targets.add(known)
    return next(iter(targets)) if len(targets)==1 else None

def preview_slots(folder):
    if not folder.is_dir() or folder.is_symlink():return []
    return [slot for slot in SLOTS if (folder/slot).is_dir() and not (folder/slot).is_symlink()
            and (folder/slot/'kit.png').is_file() and not (folder/slot/'kit.png').is_symlink()]


def season_dirs(club):
    base=KITS_ROOT/club
    if not base.is_dir():return {}
    fantasy = re.compile(r'^fantasia-[a-z0-9]+(?:-[a-z0-9]+)*$')
    return {p.name:p for p in base.iterdir() if p.is_dir() and (SEASON.fullmatch(p.name) or (club=='brasil' and fantasy.fullmatch(p.name))) and preview_slots(p)}

# Adapted seasons may reuse typography only from this same club's preserved local GDB.
def png_palette(data, size, shade=None):
    if len(data)>8_000_000 or data[:8]!=b'\x89PNG\r\n\x1a\n':
        raise ValueError('Arquivo PNG inválido na pasta local.')
    p=8; chunks=[];palette=False;pixel=False;end=False
    while p+12<=len(data):
        n=struct.unpack_from('>I',data,p)[0]
        k=data[p+4:p+8];q=p+8+n
        if q+4>len(data):raise ValueError('PNG truncado.')
        body=data[p+8:q]
        if (zlib.crc32(k+body)&0xffffffff)!=struct.unpack_from('>I',data,q)[0]:
            raise ValueError('Verificação do PNG local falhou.')
        if p==8:
            if k!=b'IHDR' or len(body)!=13 or struct.unpack_from('>II',body)!=size or body[9]!=3 or body[8] not in ((8,) if size==(1024,512) else (4,8)):
                raise ValueError('O PNG não tem o tamanho ou a paleta esperados do GDB.')
        if k==b'PLTE':
            if len(body)%3 or not 3<=len(body)<=768:raise ValueError('Paleta inválida.')
            palette=True
            if shade is not None:
                rgb=bytes([shade])*3 if isinstance(shade,int) else shade
                if len(rgb)!=3:raise ValueError('Cor de número inválida.')
                body=rgb*(len(body)//3)
        if k==b'IDAT':pixel=True
        if k==b'IEND':end=True
        chunks.append(struct.pack('>I',len(body))+k+body+struct.pack('>I',zlib.crc32(k+body)&0xffffffff))
        p=q+4
        if end:break
    if not (palette and pixel and end and p==len(data)):raise ValueError('A textura não é um PNG de paleta completo.')
    return data[:8]+b''.join(chunks)

def local_manifest(club):
    p=KITS_ROOT/club/'KIT-GDB.json'
    if club not in ('vitoria','sport') or not p.is_file() or p.is_symlink():return {}
    return json.loads(p.read_text(encoding='utf-8'))

def glyph_color(rule):
    shade=rule.get('glyphColor')
    if isinstance(shade,str) and re.fullmatch(r'[0-9A-Fa-f]{6}',shade):return bytes.fromhex(shade)
    return 240 if rule['glyphContrast']=='light' else 24

def local_base(target, original):
    return original if original and original.is_dir() else target

def stock_slots(folder):
    if not folder:return set()
    try:assert_safe(folder)
    except (OSError,ValueError):return set()
    return set(slots(folder))

def plan_source(club,year,source,target,original,work,manifest):
    if {'pa','pb'}.issubset(slots(source)):return source
    rules=manifest.get(year,{})
    donor=local_base(target,original)
    usable=stock_slots(donor)
    if not {'pa','pb'}.issubset(usable & rules.keys() & set(preview_slots(source))):
        raise ValueError(CLUBS[club]['name']+': faltam os PNGs de nome e número do GDB desse clube no patch.')
    out=work/club
    out.mkdir()
    for slot in SLOTS:
        if slot not in usable or slot not in rules or slot not in preview_slots(source):continue
        opt=rules[slot]
        if opt.get('mode')!='reuse-local-typography' or opt.get('glyphContrast') not in ('light','dark'):
            raise ValueError('Regra de numeração não reconhecida.')
        col=opt.get('colors',{})
        if any(k not in ('main.color','second.color','shorts.color','socks.color') or not isinstance(v,str) or not re.fullmatch(r'[0-9a-fA-F]{6}',v) for k,v in col.items()):
            raise ValueError('Cores do conjunto inválidas.')
        folder=out/slot
        folder.mkdir()
        (folder/'kit.png').write_bytes(png_palette((source/slot/'kit.png').read_bytes(),(1024,512)))
        shade=glyph_color(opt)
        for f,dims in (('font.png',(256,64)),('numbers.png',(512,256))):
            (folder/f).write_bytes(png_palette((donor/slot/f).read_bytes(),dims,shade))
        cfg=(donor/slot/'config.txt').read_bytes().decode('latin-1')
        for k,v in col.items():
            cfg,count=re.subn(r'^\s*'+re.escape(k)+r'\s*=.*$',lambda _:k+' = '+v,cfg,flags=re.M)
            if not count:cfg+='\n'+k+' = '+v
        (folder/'config.txt').write_bytes(cfg.encode('latin-1'))
    return out


def original_path(target,club):
    if not target:return None
    stoke=target.with_name(CLUBS[club].get('original') or (target.name+'_backup_seletor_original'))
    fallback=target.with_name(target.name+'_backup_seletor_original')
    return stoke if stoke.is_dir() else fallback

def is_match(source,target):
    ss=set(slots(source))
    return {'pa','pb'}.issubset(ss) and ss.issubset(slots(target)) and all(
        (source/s/f).read_bytes()==(target/s/f).read_bytes() for s in ss for f in NEEDED)

def execute_batch(plan, exchange=None):
    exchange=exchange or swap
    completed=[]
    try:
        for club,source,target,backup,keep in plan:
            if is_match(source,target):continue
            saved=exchange(source,target,backup,keep_goalkeepers=keep)
            completed.append((club,target,saved))
    except (OSError,ValueError) as err:
        failed=[]
        for club,target,backup in reversed(completed):
            temp=target.with_name(target.name+'_lote_revertido_'+uuid.uuid4().hex[:12])
            moved=False
            try:
                target.rename(temp);moved=True
                backup.rename(target)
            except OSError:
                if moved and not target.exists():
                    try:temp.rename(target)
                    except OSError:pass
                failed.append(f'{CLUBS[club]["name"]} (backup: {backup.name})')
            else:
                try:shutil.rmtree(temp)
                except OSError:pass
        if failed or isinstance(err,SwapRestoreError):
            names=(' Não consegui restaurar: '+', '.join(failed)+'.') if failed else ''
            raise ValueError('Lote interrompido.'+names+' '+str(err)) from err
        raise ValueError('Lote cancelado. Nenhum clube do lote ficou alterado. '+str(err)) from err
    return [CLUBS[code]['name'] for code,*_ in plan]


def app(root, exe, allow_apply=True):
    token=secrets.token_urlsafe(24)
    lock=threading.Lock()
    manifests={k:local_manifest(k) for k in CLUBS}
    def context(club):
        target=target_for(root,club)
        folders=season_dirs(club)
        original=original_path(target,club)
        candidate=(original if original and preview_slots(original) else
                   target if target and (original is None or not original.exists()) else None)
        if candidate and preview_slots(candidate):
            # This exact Lyon texture was identified by the owner as non-original.
            home=candidate/'pa'/'kit.png'
            rejected=CLUBS[club].get('rejected_original_sha256')
            if club!='lyon' or not home.is_file() or hashlib.sha256(home.read_bytes()).hexdigest()!=rejected:
                folders['original']=candidate
        if target:folders['atual']=target
        return target,folders,original
    def state(club):
        target,folders,_=context(club)
        items={y:preview_slots(p) for y,p in folders.items()}
        installable=[y for y,p in folders.items() if y!='atual' and {'pa','pb'}.issubset(slots(p))]
        donor_slots=stock_slots(local_base(target,original_path(target,club))) if manifests[club] else set()
        local=[y for y in folders.keys() & manifests[club].keys() if {'pa','pb'}.issubset(donor_slots & manifests[club][y].keys() & set(items[y]))]
        for y in sorted(local):
            if y not in installable:installable.append(y)

        items.setdefault('original',[]);items.setdefault('atual',[])
        if not items['original']:
            items['original']=[role for role in _originals.SLOTS.get(club,{})
                               if _originals.read_original(root,club,role)]

        matched=next((y for y,p in folders.items() if y not in ('atual','original') and target and is_match(p,target)),None)
        ready=allow_apply and os.name=='nt' and bool(target)
        return dict(slots=items,matched=matched,installable=installable,ready=ready,play=ready and exe.is_file(),
                    has_original=bool(items['original']), local_typography=local)

    class Handler(BaseHTTPRequestHandler):
        def reply(self, status, body, mime):
            self.send_response(status); self.send_header('Content-Type',mime)
            self.send_header('Content-Length',str(len(body)))
            self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Cross-Origin-Resource-Policy','same-origin')
            self.end_headers(); self.wfile.write(body)
        def js(self, status, obj):
            self.reply(status,json.dumps(obj,ensure_ascii=False).encode(),'application/json; charset=utf-8')
        def do_GET(self):
            if self.headers.get('Host') != self.server.origin.removeprefix('http://'):
                return self.js(403,{'error':'Endereço inválido.'})
            path = urlsplit(self.path).path
            self.server.last=time.monotonic()
            if path=='/ping':return self.js(200,{})
            if path == '/':
                return self.reply(200,(ROOT/'Seletor.html').read_bytes().replace(b'OFFLINE_TOKEN',token.encode()),'text/html; charset=utf-8')
            if path=='/state':
                with lock:return self.js(200,{'clubs':{k:state(k) for k in CLUBS}})
            parts=path.strip('/').split('/')
            if len(parts)==4 and parts[0]=='number-kit' and parts[1] in CLUBS:
                _,club,y,slot=parts
                with lock:
                    target,folders,original=context(club)
                    if y in folders and slot in SLOTS:
                        p=folders[y]/slot/'numbers.png'
                        try:
                            if p.is_file() and not p.is_symlink():return self.reply(200,p.read_bytes(),'image/png')
                            rules=manifests[club].get(y,{});donor=local_base(target,original)
                            if donor and slot in rules and slot in stock_slots(donor):
                                shade=glyph_color(rules[slot])
                                data=png_palette((donor/slot/'numbers.png').read_bytes(),(512,256),shade)
                                return self.reply(200,data,'image/png')
                        except (OSError,ValueError):pass
                return self.js(404,{'error':'Numeração não disponível.'})
            if len(parts)==4 and parts[0]=='kit' and parts[1] in CLUBS:
                _,club,y,slot=parts
                with lock:
                    _, folders, _=context(club)
                    if y in folders and slot in preview_slots(folders[y]):
                        return self.reply(200,(folders[y]/slot/'kit.png').read_bytes(),'image/png')
                    if y=='original':
                        stock=_originals.read_original(root,club,slot)
                        if stock:return self.reply(200,stock,'image/png')
            self.js(404,{'error':'Arquivo não encontrado.'})
        def do_POST(self):
            if self.headers.get('Host') != self.server.origin.removeprefix('http://') or self.headers.get('Origin') != self.server.origin or not secrets.compare_digest(self.headers.get('X-Local-Key',''),token):
                return self.js(403,{'error':'Ação não autorizada.'})
            if not allow_apply: return self.js(403,{'error':'Prévia apenas; aplicação desativada.'})
            if self.path not in ('/apply','/apply-batch'):
                return self.js(404,{'error':'Ação inválida.'})
            with lock, tempfile.TemporaryDirectory(prefix="pes-kits-") as stage:
                backup = None
                try:
                    length = int(self.headers.get('Content-Length','0'))
                    if not 0 < length <= 1024: raise ValueError('Pedido inválido.')
                    data=json.loads(self.rfile.read(length))
                    if not isinstance(data,dict):raise ValueError('Pedido inválido.')
                    if self.path=='/apply-batch':
                        entries=data.get('entries')
                        if not isinstance(entries,list) or not 1<=len(entries)<=len(CLUBS):raise ValueError('Seleciona de um a '+str(len(CLUBS))+' clubes.')
                        plan=[];seen=set();targets=set()
                        for entry in entries:
                            if not isinstance(entry,dict):raise ValueError('Seleção inválida.')
                            club=entry.get('club');y=entry.get('year')
                            if not isinstance(club,str) or club not in CLUBS or club in seen:raise ValueError('Clube inválido ou repetido.')
                            seen.add(club)
                            target,folders,original=context(club)
                            if not target:raise ValueError(CLUBS[club]['name']+': não tem mapeamento único confirmado no Kitserver.')
                            if target.resolve() in targets:raise ValueError('Dois clubes apontam para a mesma pasta. Nenhuma troca foi feita.')
                            targets.add(target.resolve())
                            if not isinstance(y,str) or y=='atual' or y not in folders:
                                raise ValueError(CLUBS[club]['name']+': esse conjunto não pode ser aplicado.')
                            assert_safe(folders[y]);assert_safe(target)
                            source=plan_source(club,y,folders[y],target,original,Path(stage),manifests[club])
                            plan.append((club,source,target,original if y!='original' and original and not original.exists() else None,y!='original'))
                        process_closed(exe)
                        names=execute_batch(plan)
                        states={club:state(club) for club in seen}
                        return self.js(200,dict(clubs=states,count=len(names),message='Uniformes confirmados para '+str(len(names))+' clubes.'))
                    club=data.get('club');year=data.get('year');play=data.get('play') is True
                    if not isinstance(club,str) or club not in CLUBS:raise ValueError('Clube inválido.')
                    target,folders,original=context(club)
                    if not isinstance(year,str) or year=='atual' or year not in folders:raise ValueError('Escolhe uma temporada disponível.')
                    if not target:raise ValueError('O clube não tem um único mapeamento confirmado no Kitserver.')
                    if play and not exe.is_file():raise ValueError('Executável do PES não encontrado.')
                    assert_safe(folders[year]);assert_safe(target)
                    source=plan_source(club,year,folders[year],target,original,Path(stage),manifests[club])
                    needs_swap=not is_match(source,target)
                    if needs_swap or play:process_closed(exe)
                    if needs_swap:
                        backup=swap(source,target,original if year!='original' and original and not original.exists() else None,keep_goalkeepers=year!='original')
                    if play:subprocess.Popen([str(exe)],cwd=exe.parent)
                    self.js(200,dict(state=state(club),message='Kits ativos. '+('PES aberto.' if play else 'Tu já pode abrir o PES.')))
                except (OSError,ValueError,subprocess.SubprocessError) as err:
                    msg=str(err)
                    if backup: msg='Os kits foram trocados, mas não consegui abrir o PES. Backup: '+backup.name+'. '+msg
                    self.js(400,{'error':msg})
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    server.origin=f'http://127.0.0.1:{server.server_port}'
    return server

def main():
    parser=argparse.ArgumentParser(description='Seletor de clubes para PES 2013')
    parser.add_argument('--pes',type=Path,help='Pasta da sua instalação local; omitido: apenas prévia')
    parser.add_argument('--kits',type=Path,help='Pasta local de conjuntos GDB; padrão: kits/')
    global KITS_ROOT
    parser.add_argument('--exe',default='pes2013.exe',help='Nome do executável dentro da pasta do jogo')
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    if Path(args.exe).name!=args.exe or not args.exe.lower().endswith('.exe'):
        parser.error('--exe deve ser apenas o nome de um executável da pasta do PES')
    if args.kits: KITS_ROOT=args.kits.resolve()
    pes=args.pes.resolve() if args.pes else ROOT.parent/'local'/'no-game'
    if not (ROOT/'Seletor.html').is_file(): parser.error('Execute python tools/build.py antes de abrir')
    if args.pes and not pes.is_dir(): parser.error('Pasta PES inexistente')
    server=app(pes,pes/args.exe,allow_apply=bool(args.pes))
    print('Seletor de clubes:',server.origin,flush=True)
    print('Mantenha esta janela aberta. Ctrl+C encerra o seletor.',flush=True)
    server.last=time.monotonic()
    if not args.no_browser:
        for folder in ('ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA'):
            edge=Path(os.environ.get(folder,''))/'Microsoft/Edge/Application/msedge.exe'
            if edge.is_file():
                try:
                    subprocess.Popen([str(edge),'--app='+server.origin],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                    break
                except OSError:pass
        else:webbrowser.open(server.origin)
        def idle():
            while time.monotonic()-server.last<300:time.sleep(10)
            server.shutdown()
        threading.Thread(target=idle,daemon=True).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()

if __name__=='__main__': main()

