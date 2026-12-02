# TODO — Aurora OS

## Pacote 01 — Menu Principal, estados de sessão e PWA

- [x] O boot termina no Menu Principal, antes de carregar a partida.
- [x] Iniciar partida abre a gameplay apenas após clique e mantém o HUD invisível no menu.
- [x] Seleção de jogador/personagem é apresentada antes da partida.
- [x] Configurações permitem Fácil/Médio/Difícil, Baixo/Médio/Alto, volume independente de música/SFX e mute.
- [x] Créditos e links sociais estão acessíveis em modais; links usam nova aba e marcadores substituíveis.
- [x] Pausa permite continuar ou voltar ao menu sem apagar o progresso.
- [x] Manifesto, ícones, service worker e convite customizado de instalação estão presentes.
- [x] Os assets do runtime usam caminhos relativos e o cache offline cobre os arquivos essenciais, incluindo as sete trilhas locais.
- [x] Documentação de build para Electron/Inno Setup e Android/TWA está disponível em `BUILD.md`.
- [x] Testes sintáticos, smoke de boot estático e validação do cache foram executados.

## Pendências

- [ ] Substituir `SEU_USUARIO` pelos URLs reais do GitHub e Instagram.
- [ ] Validar instalação, tela cheia, áudio e responsividade em navegador/dispositivo físico HTTPS.
- [ ] Instalar dependências Electron e executar o shell desktop em uma máquina com suporte gráfico antes de gerar o instalador final.
