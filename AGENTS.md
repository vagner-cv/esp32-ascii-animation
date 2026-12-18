# esp32-ascii-animation

## Projeto e destino

Este repositório contém oito animações ASCII para a **Waveshare ESP32-S3-LCD-1.3**: árvore de Natal, água-viva globo de neve e fogos de artifício, cada uma em tela cheia e com painel de código rolando.

- Repositório deste projeto: **vagner-cv/esp32-ascii-animation**.
- Tratar este projeto separadamente dos outros projetos ESP32 do usuário. Compartilhar o modelo de placa não torna os projetos parte do mesmo repositório.
- Antes de publicar alterações, conferir o `origin` deste repositório.

## Hardware e desenvolvimento

- ESP32-S3, ST7789 240 × 240 por SPI, flash 16 MB, PSRAM OPI 8 MB.
- GPIOs LCD: DC=38, CS=39, SCK=40, MOSI=41, RST=42, BL=20. Canvas com rotação 1; SPI 40 MHz.
- Arduino/C++ e **GFX Library for Arduino / Arduino_GFX** de Moon On Our Nation; execução offline.
- Fonte canônica em `engine/`. Após editar, executar `python3 tools/generate.py` para atualizar os oito sketches independentes.
- O globo de neve está em `engine/SnowGlobe.h`; preservar transparência do vidro, limites da neve e oclusão ao alterar a renderização.
- Manter o caminho com detalhe completo na PSRAM e o modo leve com cache limitado na RAM interna. Uma falha de alocação deve gerar diagnóstico no serial, sem ultrapassar a capacidade do cache.
- Preservar a pasta de cada sketch com o mesmo nome do `.ino`, incluindo `src/`.
- Não editar apenas um header gerado, deixando os demais divergentes.
- Atualizar instruções, ZIPs (`python3 tools/package.py`) e prévias quando as alterações afetarem a distribuição ou o visual.
- `VALIDACAO.md` documenta as verificações existentes e os comandos para reproduzi-las. Não afirmar upload, FPS ou funcionamento físico sem o teste correspondente na placa.
- Nunca adicionar credenciais ou segredos.

## Firmware único

`Todas_ASCII` reúne as oito cenas. Botão padrão GPIO12, correspondente ao botão externo próximo documentado na montagem; confirmar a ligação física. Clique curto avança; segurar 1s muda ganho das cores. Backlight GPIO20 permanece em HIGH. Não confundir ganho de renderização com PWM do backlight.

Os fogos estão em `engine/Fireworks.h`: manter lançamento, explosões, queda/fade e reflexos na água. As duas opções são os modos 7 e 8 do firmware único.

## Windows e web

A implementação de computador está em `desktop/app/` (WebGL2, JavaScript sem dependências). `desktop/main.cjs` é a janela Electron; `desktop/tools/build-windows.py` empacota o runtime oficial verificando hash. Não versionar `desktop/dist/` nem caches: publicar pacotes grandes como assets de release. `vercel.json` publica apenas a versão web estática. Não afirmar teste nativo Windows com base apenas no teste Chromium/Linux. Manter a vila do globo genérica nas duas plataformas.
