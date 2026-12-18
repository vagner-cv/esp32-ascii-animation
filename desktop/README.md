# Natal em ASCII — Windows e cartão web

Quatro animações: árvore de Natal, água-viva, globo com vila natalina genérica e fogos sobre pontes. Renderização ASCII com iluminação, profundidade, luzes e reflexos; geometrias próprias para computador. Não é a imagem 240 × 240 ampliada. A árvore inclui 1.300 flocos em movimento independente da rotação, com velocidades, tons e profundidades diferentes, além de neve branca sobre os galhos. A árvore tem 244.024 pontos de geometria, contra 14.628 no ESP32. A quantidade de caracteres se adapta à janela e ao nível de detalhe, até 720 × 400 células. O desempenho depende da GPU e do tamanho da janela.

## Windows 10/11 x64

Use o pacote portátil `NatalEmASCII-Windows-x64.zip`, entregue na conversa ou gerado pelo script ao final deste guia. O upload do binário como asset de release foi recusado por autenticação; não há link de download público no GitHub nesta revisão. Extraia **toda a pasta** e abra `NatalEmASCII.exe`. Mantenha os arquivos juntos. Não precisa instalar Python, Node ou Arduino; funciona offline.

Use o seletor ou as setas para mudar de cena; Espaço pausa, F/F11 alterna tela cheia e C mostra o código. O controle Detalhe ajusta a densidade dos caracteres; Luz ajusta o brilho da renderização. Em telas grandes experimente Ultra; em computadores mais lentos mantenha Automático.

A renderização e os controles foram testados em Chromium/Linux, em janela, 4K e celular simulado. O pacote Windows foi montado com runtime Electron oficial e verificado como executável PE x64, mas ainda não foi executado nativamente no Windows. O pacote não possui assinatura de editor própria.

## Hospedar na Vercel e enviar pelo WhatsApp

1. Na Vercel, crie um projeto e importe `vagner-cv/esp32-ascii-animation` do GitHub (ou um fork).
2. Use a raiz do repositório como Root Directory e Framework Preset **Other**. O `vercel.json` já define o build e a pasta de saída; não é preciso banco de dados nem variáveis secretas.
3. Faça o deploy e abra o endereço HTTPS atribuído pela Vercel.
4. Clique em **Criar cartão**, escolha a cena, escreva sua mensagem e assinatura e use **Copiar link**. Cole o link numa conversa do WhatsApp.

A animação abre no navegador do celular ou computador do destinatário, sem instalar aplicativo. Ela não executa dentro da bolha da mensagem no WhatsApp. A prévia do link usa uma capa natalina genérica; a mensagem personalizada aparece ao abrir. Texto e assinatura ficam nos parâmetros do link, visíveis a quem receber esse link; não há armazenamento no servidor. O botão de copiar link só fica disponível na versão HTTP/HTTPS, pois o app offline não é um endereço público. A hospedagem ainda não foi realizada por este projeto.

A renderização acontece no dispositivo de cada visitante. Não há backend de animação nem limite próprio de sessões simultâneas. Os limites de tráfego, requisições e uso da CDN continuam dependendo do plano. Consulte os valores atuais em [Vercel Hobby](https://vercel.com/docs/plans/hobby). Um pico de acessos aumenta o consumo desses limites; o plano gratuito não equivale a tráfego ilimitado.

Para servir localmente:

```sh
node desktop/tools/prepare-web.cjs
python3 -m http.server 8000 --directory desktop/dist/web
```

Abra `http://localhost:8000`. O navegador precisa de WebGL2. O modo de movimento reduzido do sistema inicia a cena pausada. Tela cheia no navegador depende do suporte do dispositivo.

## Reproduzir o pacote e os testes

```sh
python3 desktop/tools/build-windows.py
```

Requer Python 3 e internet no primeiro build. Baixa Electron 45.8.2 do GitHub oficial, confere SHA-256 fixado no script e gera `desktop/dist/NatalEmASCII-Windows-x64.zip` com manifesto `windows-build.json`. Os arquivos de licença do runtime acompanham o pacote.

O teste automatizado usa Node, Playwright e Chromium:

```sh
npm install --no-save playwright
node desktop/tests/browser.cjs
```

Defina `CHROMIUM_PATH` se o executável não estiver em `/usr/bin/chromium`; sem essa variável e sem Chromium do sistema, o teste usa o navegador do Playwright (instale-o com `npx playwright install chromium`). O servidor do teste é local e temporário. Os resultados ficam em `desktop/tests/output/`. O teste atualiza a capa `app/cover.png` a partir da renderização real.

O código da aplicação não depende de serviços externos, fontes remotas ou pacotes npm. O renderizador das cenas está em `app/models.js` e `app/renderer.js`, os controles em `app/app.js`. As prévias são renderizações de computador, não fotografias de uma placa ESP32.
