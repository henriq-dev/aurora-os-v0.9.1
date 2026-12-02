# Aurora OS — Pacote 01: Menu Principal e PWA

## Objetivo
Refatorar a inicialização para apresentar uma tela inicial completa antes da área de investigação, preservando a gameplay existente e preparando a execução offline em navegador.

## Abordagem
- Manter o desktop investigativo existente como a gameplay real.
- Adicionar uma máquina de estados de sessão em JavaScript puro: `menu`, `playing` e `paused`.
- Persistir preferências de jogador, dificuldade, gráficos e áudio em `localStorage` sem alterar o save narrativo.
- Reutilizar a trilha sintetizada existente e iniciar/reanudar áudio somente após gesto do usuário.
- Adicionar manifest, service worker, ícones locais e convite customizado de instalação.
- Preservar todos os caminhos relativos e a compatibilidade Electron/GitHub Pages.

## Estrutura
- `src/index.html`: menu, overlays, controles e gameplay existente.
- `src/desktop/desktop.js`: boot da sessão e integração com Menu/Pausa.
- `src/ui/start-menu.js`: estado de sessão, preferências, modais, PWA e transições.
- `src/styles/menu.css`: identidade visual e responsividade do menu.
- `src/manifest.json`, `src/sw.js`: PWA e cache offline.

## Direção visual
- Alternativas consideradas: terminal noir (0,06), painel editorial de investigação (0,04), estação orbital glassmorphism (0,08).
- Escolhida: **terminal noir com painel editorial de investigação**.
- Princípios: atmosfera azul-noturna, tipografia técnica, hierarquia editorial e feedback luminoso contido.
- Cor: azul Aurora como sinal de conexão e âmbar para risco/alerta.
- Layout: navegação lateral compacta e painel de conteúdo em camadas, evitando um formulário central genérico.
- Interação: cada ação parece uma operação de sistema, com estados claros e feedback curto.
- Movimento: brilho e deslocamento lentos; reduzido quando `prefers-reduced-motion` estiver ativo.

## Critérios de aceite
- O boot leva ao Menu Principal; a área de gameplay e HUD permanecem ocultos até “Iniciar partida”.
- Seleção de personagem, dificuldade, gráficos e controles de áudio funcionam e persistem localmente.
- A partida inicia somente pelo botão correspondente; pausa permite voltar ao menu.
- Manifest, service worker, botão de instalação e ícones locais estão presentes.
- Caminhos de assets permanecem relativos.
- Validação sintática, execução Electron sem erro de carregamento e teste de cache são registrados.
