# PES Kit Selector

<p align="center">
  <strong>O seu uniforme. A sua temporada. A sua maneira de jogar.</strong><br>
  Seletor desktop de uniformes históricos para Pro Evolution Soccer 2013.
</p>

<p align="center">
  <a href="https://github.com/Thomazrlima/pes-kit-selector/actions/workflows/tests.yml"><img alt="Estado do workflow de testes" src="https://github.com/Thomazrlima/pes-kit-selector/actions/workflows/tests.yml/badge.svg"></a>
  <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white">
  <img alt="WebGL" src="https://img.shields.io/badge/WebGL-3D-26364A">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-desktop-0078D4">
</p>

<p align="center">
  <a href="#o-que-o-seletor-faz">Funcionalidades</a> ·
  <a href="#comece-aqui">Instalação</a> ·
  <a href="#como-o-seletor-protege-o-jogo">Segurança</a> ·
  <a href="#por-dentro-do-projeto">Arquitetura</a>
</p>

---

## O que o seletor faz

Escolha um clube, uma temporada e um uniforme. Veja-o no jogador antes de decidir se quer aplicá-lo ao PES. A ideia é fazer a troca de uniformes históricos com a familiaridade de um menu de edição, sem substituir manualmente arquivos da instalação a cada partida.

- **Catálogo por clube e temporada.** Uniformes titular, reserva, terceiro e de goleiro, conforme os conjuntos GDB que você possui.
- **Prévia no jogador.** Com seus dados visuais locais importados, o renderizador WebGL usa geometria, UV, materiais, golas, rosto, cabelo, botas e movimento idle. Gire o jogador e compare lado a lado a seleção com a referência ou o uniforme atual.
- **Numeração e tipografia.** Veja o número de exemplo sobre a camisa; o jogo continua recebendo os arquivos GDB de fonte e números separadamente.
- **Aplicação individual ou em lote.** Escolha uma temporada por clube, confira as variantes e aplique somente quando quiser, com o PES fechado.
- **Preservação da instalação.** Backups, validação da cópia e tentativa de restauração em caso de falha. Abrir a prévia não altera o jogo.

> O acervo local de desenvolvimento foi conferido com 91 conjuntos distribuídos entre clubes e a seleção brasileira. Esse catálogo depende dos seus arquivos locais e **não é conteúdo distribuído por este repositório**.

### Fluxo

```text
Escolher clube e temporada
          ↓
Visualizar o uniforme no jogador
          ↓
Comparar e conferir a seleção
          ↓
Aplicar somente se desejar
          ↓
Backup do conjunto anterior + troca validada
```

### Prévia desktop

<p align="center">
  <img src="docs/desktop-preview.webp" alt="Captura real do seletor desktop, com um jogador utilizando o uniforme escolhido" width="1000">
  <br><em>Captura real em modo de prévia com arquivos locais do jogo, não distribuídos no projeto.</em>
</p>

A captura acima documenta a interface executada localmente. Ela não é um arquivo de kit, textura, modelo, fonte ou componente utilizado pelo aplicativo.

## Comece aqui

Requisitos: **Python 3.10 ou superior**, navegador com WebGL e uma instalação Windows do PES 2013/Kitserver para aplicar uniformes. Você pode usar a prévia sem apontar para o jogo.

### 1. Obtenha o código

```powershell
git clone https://github.com/Thomazrlima/pes-kit-selector.git
cd pes-kit-selector
```

### 2. Importe seus dados visuais locais

Se você já possui uma cópia autorizada do seletor anterior, use o arquivo HTML original dessa cópia:

```powershell
python tools/import_local.py "CAMINHO/Seletor.html"
python tools/build.py
```

O importador separa os dados do jogador e da interface em `local/assets.json`. O build monta a página local `Sistema/Seletor.html` a partir do código e desse arquivo. Seus dados não entram no Git.

Sem os dados visuais, o build ainda é utilizável em modo de prévia, mas não apresenta um jogador fictício em lugar do modelo ausente. Para compilar somente o código:

```powershell
python tools/build.py --without-assets
```

### 3. Aponte para os seus kits

Cada conjunto segue a organização do Kitserver:

```text
kits/
└── clube/
    └── temporada/
        ├── pa/   # titular
        ├── pb/   # reserva
        ├── pc/   # terceiro, opcional
        ├── ga/   # goleiro, opcional
        └── gb/   # goleiro, opcional
```

Cada variante instalável exige `kit.png`, `config.txt`, `font.png` e `numbers.png`. Para aplicar um conjunto, as variantes titular e reserva precisam estar completas. Não misture layouts incompatíveis de outras versões do jogo.

### 4. Abra a prévia

```powershell
python Sistema/seletor.py --kits "CAMINHO/kits"
```

O seletor inicia um servidor **somente no seu computador**, em `127.0.0.1`, e abre a interface no navegador. Nesse modo, sem `--pes`, as operações de aplicação ficam desativadas no servidor.

### 5. Aplique somente quando estiver pronto

Feche o PES. Execute:

```powershell
python Sistema/seletor.py --pes "CAMINHO/PES2013" --kits "CAMINHO/kits"
```

Escolha o clube e a temporada. Use **Só aplicar**, ou **Aplicar e jogar** se quiser iniciar o executável após a troca. Em modo lote, confirme os clubes selecionados antes de aplicar.

O código-fonte do launcher C# também está disponível em `Sistema/Seletor.cs` para uma integração local; nenhum executável ou runtime é distribuído pelo repositório.

## Como o seletor protege o jogo

A troca usa a pasta de preparação, confere os arquivos copiados e preserva o conjunto ativo em uma pasta de backup antes de substituir a pasta do clube. Também:

- consulta o mapeamento do Kitserver e rejeita clube sem identificação única;
- verifica que o PES está fechado antes de trocar ou iniciar o jogo;
- bloqueia links simbólicos, junções e destinos inconsistentes durante a aplicação;
- preserva as variantes de goleiro existentes do mesmo clube quando o conjunto novo não as inclui;
- exige origem e token local válidos para as requisições de aplicação;
- em troca de lote, tenta restaurar os clubes já alterados se uma etapa falhar.

**Restauração:** feche o jogo e selecione o original do patch quando disponível e completo. Se precisar de recuperação manual, preserve a pasta ativa atual, identifique o backup correto do mesmo clube e só então restaure o conjunto. Nunca sobrescreva ou apague a única cópia de um backup.

Configurações específicas da sua instalação, como nomes personalizados de backups, podem ficar em `local/config.json`. Use `config.example.json` como base. Não há um caminho de instalação pessoal predefinido.

## Por dentro do projeto

```text
Sistema/
  seletor.py       servidor local, catálogo, validação e aplicação GDB
  originais.py     leitura local de texturas originais suportadas
  clubes.json      catálogo e aliases
  Seletor.cs        launcher desktop opcional
web/
  index.html       estrutura da interface
  style-*.css      apresentação desktop
  script-*.js      estado, comparação, controles e renderizador WebGL
tools/
  import_local.py  importação de dados visuais de uma cópia local
  build.py         montagem reproduzível da interface
tests/
  test_selector.py testes isolados com pastas e dados sintéticos
```

Os assets e o produto gerado ficam separados:

- `local/`: dados importados, ajustes da sua instalação e conteúdo local.
- `kits/`: conjunto pessoal de uniformes.
- `Sistema/Seletor.html`: resultado do build.
- `Sistema/Python/`: runtime local, caso você utilize uma distribuição portátil em sua própria máquina.

Esses diretórios e arquivos não são versionados. A interface gerada com dados locais não deve ser publicada como se fosse conteúdo original deste projeto.

## Testes e desenvolvimento

```powershell
python tools/build.py --without-assets
python -m unittest discover -s tests -v
```

Testes sintéticos executados num ambiente temporário:

- troca com backup e preservação do goleiro;
- conjunto incompleto rejeitado sem alterar o alvo;
- servidor de prévia que bloqueia a requisição de aplicação.

O workflow de [testes automáticos](https://github.com/Thomazrlima/pes-kit-selector/actions/workflows/tests.yml) utiliza Windows. Os testes não precisam de uma instalação do PES. A prévia desktop com os dados visuais locais também foi conferida em navegador, sem abrir o jogo; mudanças futuras no renderizador devem repetir essa conferência.

## Limites e direitos

Este é um projeto independente, sem afiliação com a Konami. O repositório distribui o código do seletor, não o PES, seus jogadores e animações, texturas, uniformes, escudos, fontes, ícones, executáveis ou arquivos de patches.

Use somente arquivos locais que você tenha autorização para usar. A importação atual recupera os dados de uma cópia compatível do seletor anterior; ela não é um extrator genérico de todos os modelos e animações dos arquivos IMG. `originais.py` lê apenas as texturas originais especificamente suportadas em `dt0c.img`. O suporte a novos modelos, tipos de kit e arquivos precisa ser validado antes de ser anunciado.

---

<p align="center"><strong>PES Kit Selector</strong><br>Projeto independente de Thomaz Lima.</p>
