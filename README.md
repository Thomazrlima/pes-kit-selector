# PES Kit Selector — V9.4, código separado
Seletor local de uniformes GDB para PES 2013. O repositório contém código do seletor, não arquivos do jogo, uniformes, escudos, logos, fontes, ícones, modelos ou rostos de terceiros. Não afiliado à Konami. Os dados do V9.4 foram preservados **somente localmente**; o importador não inclui nem baixa material do jogo.

## Uso (Python 3.10+, Windows para instalar)
1. Clone o repositório. Tenha sua própria cópia autorizada do seletor V9.4 e seus próprios kits GDB.
2. Opcional: importe os dados visuais da V9.4: `python tools/import_local.py "CAMINHO/Seletor.html"`. Isso extrai somente os dados para `local/assets.json`, ignorado. Não redistribua esse arquivo.
3. `python tools/build.py` recompõe `Sistema/Seletor.html`, ignorado. Sem importação, a interface funciona sem prévia de jogador; não simula que existe um modelo. Com importação, mantém mesh/UV, materiais, face/rig, golas, idle, rotação e numeração originais.
4. Prévia local sem qualquer escrita no jogo: `python Sistema/seletor.py --kits "CAMINHO/kits"`. Para modo offline, abra `Sistema/Seletor.html` após a importação.
5. Somente para aplicar, com PES **fechado**, execute `python Sistema/seletor.py --pes "CAMINHO/PES2013" --kits "CAMINHO/kits"`. Aplique após revisar o clube/temporada. O servidor usa apenas 127.0.0.1 e token de requisição, backups por clube e troca com staging/rollback. Não execute no save.
6. Cada temporada GDB: `kits/<clube>/<temporada>/pa|pb|pc|ga|gb/` com `kit.png`, `config.txt`, `numbers.png`, `font.png`. Somente `pa` e `pb` completas permitem aplicação. Outros slots são opcionais.
7. `local/config.json` (opcional, a partir de `config.example.json`) permite preservar nomes de backups de uma instalação específica. Não há caminhos pessoais padrão.

### Desenvolvimento
`python -m unittest discover -s tests -v`. Os testes usam pastas temporárias e arquivos sintéticos; nunca acessam a instalação. Ligue a visualização final no navegador local quando houver importação. O launcher C# é fonte opcional; o repo não inclui Python redistribuído nem executáveis. A versão original V9.4 tinha 91 conjuntos, conferidos localmente; não os inclua no Git.

### Licenças
O repositório não declara licença de redistribuição de material do PES, patch ou terceiros. Use somente dados que você pode usar localmente. A extração da V9.4 não é um extrator completo de jogadores/animações de arquivos IMG; o módulo originais.py lê apenas texturas originais suportadas em dt0c.img. Uma futura ferramenta de extração local deverá documentar versões AFS/WESYS, malha, rig, UV e autorização para uso. 
