# PES Kit Selector

<p align="center">
  <strong>Escolha o clube. Reviva a temporada. Vista o jogador.</strong><br>
  Seletor desktop de uniformes para Pro Evolution Soccer 2013.
</p>

<p align="center">
  <a href="https://github.com/Thomazrlima/pes-kit-selector/actions/workflows/tests.yml"><img alt="Workflow de testes" src="https://github.com/Thomazrlima/pes-kit-selector/actions/workflows/tests.yml/badge.svg"></a>
  <img alt="Python" src="https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white">
  <img alt="WebGL" src="https://img.shields.io/badge/WebGL-3D-26364A">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-desktop-0078D4">
</p>

<p align="center">
  <img src="docs/desktop-preview.webp" alt="PES Kit Selector — Stoke City 2014/15" width="100%">
  <br><em>Stoke City · 2014/15 · prévia desktop atual.</em>
</p>

## Uniformes, temporadas e comparação

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/santos-home.webp" alt="Santos 2018/19, vista frontal" width="100%"><br><strong>Santos 2018/19</strong> · titular</td>
    <td width="50%" align="center"><img src="docs/sport-away-back.webp" alt="Sport Recife 2010/11, uniforme reserva visto de costas" width="100%"><br><strong>Sport 2010/11</strong> · costas e numeração</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/stoke-comparison.webp" alt="Comparação entre uniformes do Stoke em duas temporadas" width="100%"><br><strong>Comparação</strong> · duas temporadas lado a lado</td>
    <td align="center"><img src="docs/batch-selection.webp" alt="Modo em lote com Schalke e Udinese selecionados" width="100%"><br><strong>Modo em lote</strong> · escolha mais de um clube</td>
  </tr>
</table>

<sub>Capturas reais desktop do seletor. A primeira é da interface atual; as quatro da galeria são registros anteriores do desenvolvimento e mostram funcionalidades preservadas. Os dados visuais do jogo e dos kits são locais e não acompanham o projeto.</sub>

---

**91 conjuntos conferidos localmente.** Escolha entre titular, reserva, terceiro e goleiro; veja o uniforme no jogador em 3D, gire, compare e aplique ao seu Kitserver somente quando quiser.

## Comece a usar

```powershell
git clone https://github.com/Thomazrlima/pes-kit-selector.git
cd pes-kit-selector
python tools/import_local.py "CAMINHO/Seletor.html"
python tools/build.py
python Sistema/seletor.py --kits "CAMINHO/kits"
```

Importe seus próprios dados visuais de uma cópia compatível do seletor. A prévia não altera o jogo. Para aplicar uniformes, informe `--pes "CAMINHO/PES2013"` com o PES fechado. A aplicação valida o GDB, cria backup e tenta restaurar os anteriores se houver falha.

[Guia completo de instalação, configuração, backups e desenvolvimento →](docs/guia.md)

<sub>Projeto independente de Thomaz Lima, sem afiliação à Konami. O repositório contém código e documentação, não arquivos do jogo ou kits de terceiros.</sub>
