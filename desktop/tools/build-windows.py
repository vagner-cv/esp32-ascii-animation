#!/usr/bin/env python3
"""Assemble a portable Windows x64 app from a verified official Electron build."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,json,shutil,urllib.request
ROOT=Path(__file__).resolve().parents[1]
VERSION='45.8.2'
SHA256='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
cache=ROOT/'build-cache';cache.mkdir(exist_ok=True)
archive=cache/'electron-win.zip'
if not archive.exists():
    urllib.request.urlretrieve(f'https://github.com/electron/electron/releases/download/v{VERSION}/electron-v{VERSION}-win32-x64.zip',archive)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==SHA256,'Electron archive checksum mismatch'
dest=ROOT/'dist/NatalEmASCII-Windows-x64'
if dest.exists():shutil.rmtree(dest)
dest.mkdir(parents=True)
with ZipFile(archive) as z:
    for name in z.namelist():
        assert '..' not in Path(name).parts and not Path(name).is_absolute()
    z.extractall(dest)
(dest/'electron.exe').rename(dest/'NatalEmASCII.exe')
app=dest/'resources/app';app.mkdir(parents=True)
shutil.copy2(ROOT/'package.json',app/'package.json')
shutil.copy2(ROOT/'main.cjs',app/'main.cjs')
shutil.copytree(ROOT/'app',app/'app')
(dest/'LEIA-ME.txt').write_text('''NATAL EM ASCII — WINDOWS 10/11, 64 BITS

Extraia toda esta pasta e abra NatalEmASCII.exe por duplo clique.
Mantenha os arquivos extraídos juntos. Não precisa instalar Python, Node ou Arduino.

A árvore é a cena inicial. Use o seletor ou as setas para trocar a animação.
Espaço: pausar/continuar. F ou F11: tela cheia. C: painel de código.
O controle Detalhe ajusta o tamanho dos caracteres; Luz muda a luminosidade.

O globo contém uma vila natalina genérica, com neve, casas e pinheiros.

CRIAR CARTÃO E ENVIAR PELO WHATSAPP
O botão Criar cartão permite escrever mensagem e assinatura.
Para compartilhar um link, publique a versão web na Vercel e use Copiar link no site.
A animação abre no navegador do destinatário, inclusive no celular.
Este aplicativo Windows funciona offline e não precisa de login.

Repositório e versão web:
https://github.com/vagner-cv/esp32-ascii-animation

Runtime Electron oficial; licenças redistribuídas nesta pasta.
A renderização foi validada em Chromium/Linux. Este pacote PE x64 foi montado
no Linux; execução nativa em Windows ainda precisa de confirmação.
''',encoding='utf-8-sig')
exe=dest/'NatalEmASCII.exe';raw=exe.read_bytes();pe=int.from_bytes(raw[60:64],'little')
assert raw[:2]==b'MZ' and raw[pe:pe+4]==b'PE\0\0' and int.from_bytes(raw[pe+4:pe+6],'little')==0x8664
out=ROOT/'dist/NatalEmASCII-Windows-x64.zip'
with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=6) as z:
    for file in sorted(dest.rglob('*')):
        if file.is_file():z.write(file,file.relative_to(dest.parent))
with ZipFile(out) as z:assert z.testzip() is None
manifest={'runtime':'Electron '+VERSION,'runtime_sha256':SHA256,'package_sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size,'architecture':'Windows x64','native_windows_tested':False}
(ROOT/'dist/windows-build.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
