# Aurora OS v0.9 — Projeto Aurora

A primeira missão narrativa completa do Aurora OS é **O Contato**. Mira envia a denúncia inicial, o jogador examina os documentos, resolve três desafios no Cipher, relaciona os sistemas no NetMap e acompanha tudo pelo aplicativo Evidências.

## Interface (v0.6)

Réplica do conceito "Investigação Digital": sidebar e barra superior flutuantes, Arquivos do Sistema, Terminal de Investigação, Quadro de Evidências, painel de conexão e barra inferior com pesquisa. Mensagens abre pelo sino; Cipher pelo comando `decrypt` ou pelo arquivo cifrado. A tela inteira é escalada para o tamanho da janela.

## Trilha sonora e risco (v0.7)

Cinco trilhas originais sintetizadas no próprio jogo (Cyberpunk, Punk, Metal, Rock e Lo-fi), no botão "Música" da barra inferior. Cada resposta errada no Cipher soma 11% de risco; em 100% a conexão cai.

## Trilhas

Cyberpunk, Punk, Metal (2 faixas) e Lo-fi (3 faixas) usam as músicas em `src/audio/trilhas/`; Rock é sintetizado no jogo (falta uma faixa de rock gravada).

## Missão 2 (v0.8)

"O Cofre": liberada ao concluir a Missão 1. Nova mensagem de Mira, cofre no Cipher (chave no servidor.log), ordem de apagamento e acusação final.

## Conteúdo implementado

- Aplicativo Mensagens com o contato de Mira;
- Documentos investigativos e logs no sistema de arquivos virtual;
- Cipher com interpretação da mensagem Aurora, código binário e sequência lógica;
- Evidências registradas automaticamente pelo Core;
- NetMap com descoberta e confirmação de relações;
- Objetivos narrativos obrigatórios;
- Notificações de progresso e condição de missão completa;
- Salvamento versionado e migração local;
- Terminal, Arquivos, NetMap, Cipher, Mensagens e Evidências integrados pelo Core.

## Jogar no navegador (GitHub Pages)

No repositório: Settings → Pages → "Deploy from a branch" → `main` e `/ (root)`. O jogo fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Executar com Electron

```bash
npm install
npm start
```

Todo o conteúdo é fictício, offline e seguro. O terminal não executa comandos do sistema operacional e o NetMap não acessa redes externas.

## Menu Principal e PWA (v0.9.1)

A inicialização agora apresenta o Menu Principal antes da área de investigação. A operação começa somente em “Jogar / iniciar partida”; o menu também oferece seleção de operador, dificuldade, qualidade gráfica, controles independentes de música/SFX, mute, créditos, links sociais e convite de instalação do PWA. Durante a investigação, `Pausa` abre a camada de pausa e permite continuar ou voltar ao menu sem apagar o save.

O navegador registra `src/sw.js` e usa `src/manifest.json` com ícones locais. Consulte `BUILD.md` para os comandos de empacotamento Electron/Windows e Android/TWA.
