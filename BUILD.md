# Empacotamento do Aurora OS

## PWA
Publique a pasta em HTTPS (GitHub Pages, Vercel ou Netlify). O navegador precisa servir `src/index.html`, `src/manifest.json` e `src/sw.js` pelo mesmo escopo. O botão `Instalar App` aparece quando o navegador dispara `beforeinstallprompt`; em iOS, use o menu Compartilhar → Adicionar à Tela de Início.

## Windows com Electron
A base já possui Electron: execute `npm install` e depois `npm start`. Para gerar instalador, adicione `electron-builder` como dependência de desenvolvimento, configure `build.appId`, `build.productName` e `build.win.target` como `nsis` em `package.json`, e execute `npx electron-builder --win`. O instalador NSIS gerado pode ser distribuído diretamente; o Inno Setup é uma alternativa separada que empacota a pasta de saída, mas não é necessário para o fluxo Electron Builder.

## Android com PWABuilder/Bubblewrap
Com o PWA publicado em HTTPS e o `manifest.json` validado, use PWABuilder para gerar um projeto Android ou Bubblewrap/TWA: `npm i -g @bubblewrap/cli`, `bubblewrap init --manifest https://SEU-DOMINIO/src/manifest.json` e `bubblewrap build`. O resultado inclui APK para teste e AAB para Play Store. Configure o Digital Asset Links em `/.well-known/assetlinks.json` com o certificado do aplicativo para abrir o PWA em tela cheia.

## Observações
Todos os arquivos carregados pelo browser usam caminhos relativos. O aceite final de instalação, assinatura, publicação e ícones adaptativos deve ser conferido em um dispositivo/navegador real.
