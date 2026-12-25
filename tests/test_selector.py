import importlib.util,sys,tempfile,unittest,threading,json,http.client,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'Sistema'))
import seletor as s
def fixture(root,slots=('pa','pb'),suffix=b'x'):
    for role in slots:
        d=root/role;d.mkdir(parents=True)
        for file in s.NEEDED:(d/file).write_bytes(file.encode()+suffix)
    return root
class SyntheticTests(unittest.TestCase):
    def test_atomic_swap_keeps_keeper_and_backup(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp);source=fixture(p/'source',suffix=b'new')
            target=fixture(p/'game'/'kitserver'/'GDB'/'uni'/'Club'/'Premier League'/'Stoke',('pa','pb','ga'),b'old')
            backup=s.swap(source,target)
            self.assertEqual((target/'pa'/'kit.png').read_bytes(),b'kit.pngnew')
            self.assertEqual((target/'ga'/'kit.png').read_bytes(),b'kit.pngold')
            self.assertEqual((backup/'pa'/'kit.png').read_bytes(),b'kit.pngold')
    def test_incomplete_source_never_replaces(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp);source=fixture(p/'source',('pa',)); target=fixture(p/'game'/'kitserver'/'GDB'/'uni'/'Club'/'Premier League'/'Stoke')
            before=s.digest(target)
            with self.assertRaises(ValueError):s.swap(source,target)
            self.assertEqual(before,s.digest(target))
    def test_preview_http_rejects_post(self):
        self.assertTrue((ROOT/'Sistema'/'Seletor.html').is_file(),'run tools/build.py')
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp);server=s.app(p,p/'dummy.exe',allow_apply=False)
            th=threading.Thread(target=server.serve_forever,daemon=True);th.start()
            try:
                c=http.client.HTTPConnection('127.0.0.1',server.server_port,timeout=10)
                c.request('GET','/');response=c.getresponse();html=response.read();self.assertEqual(response.status,200)
                token=re.search(b"const key='([^']+)'",html)[1].decode()
                c.request('POST','/apply',json.dumps({'club':'stoke','year':'2014-15'}),{'Origin':server.origin,'X-Local-Key':token,'Content-Type':'application/json'})
                response=c.getresponse();self.assertEqual(response.status,403);response.read();c.close()
            finally:server.shutdown();server.server_close();th.join()
if __name__=='__main__':unittest.main()
