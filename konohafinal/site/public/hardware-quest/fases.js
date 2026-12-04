/* =====================================================================
 * HARDWARE QUEST · Operação Gabinete — Dados do jogo
 * Hotspots (pontos de interação), ferramentas, 5 fases e conquistas.
 * Coordenadas no espaço do canvas 1024x576 (mesmo do protótipo original).
 * ===================================================================== */
(function () {
  'use strict';

  /* ---------------- Pontos de interação ---------------- */
  // As posições de psu, fpanel, cooler(cpu), eps e gpu vêm do protótipo original.
  const HOTSPOTS = {
    psu: {
      x: 300, y: 458, r: 60, tag: 'PSU', nome: 'FONTE DE ALIMENTAÇÃO', peca: 'Chave I/O · Entrada AC',
      desc: 'Converte a tensão da tomada (127/220 V AC) em 12 V, 5 V e 3,3 V DC para todo o sistema.',
      box: [257, 417, 163, 93],
      info: (m) => (!m.ac ? 'Sem cabo de força conectado.' : !m.psu ? 'Cabo conectado · chave I/O em O (desligada).' : 'Chave em I · fonte energizada.'),
    },
    fpanel: {
      x: 500, y: 386, r: 54, tag: 'F_PANEL', nome: 'HEADER DO PAINEL FRONTAL', peca: 'Pinos PWR_SW · RESET · LEDs',
      desc: 'Recebe os fios do botão Power, do Reset e dos LEDs do gabinete.',
      box: [487, 378, 28, 16],
      info: (m) => (m.pwrSw ? 'Conector Power SW encaixado nos pinos corretos.' : 'Pinos PWR_SW vazios: o fio do botão está solto.'),
    },
    power: {
      x: 742, y: 398, r: 52, tag: 'PWR', nome: 'BOTÃO POWER FRONTAL', peca: 'Painel frontal do gabinete',
      desc: 'Fecha um contato momentâneo que pede à placa-mãe para acionar a fonte (sinal PS_ON).',
      box: [735, 382, 15, 32],
      info: (m) => (m.on ? 'Sistema ligado. Para manutenção, desligue pela chave da fonte.' : !m.psu ? 'Sem energia na fonte.' : 'Pronto para ligar.'),
    },
    cooler: {
      x: 425, y: 205, r: 60, tag: 'CPU', nome: 'AIR COOLER · SOCKET CPU', peca: 'Dissipador de torre + ventoinha 120 mm',
      desc: 'Leva o calor do processador pelos heatpipes até as aletas, onde a ventoinha o dissipa.',
      box: [374, 112, 104, 156],
      info: (m) => (m.cooler === 'removido' ? 'Cooler fora do soquete · IHS exposto.' : m.on ? `Temperatura da CPU: ${Math.round(m.temp)} °C.` : 'Cooler fixado ao soquete.'),
    },
    eps: {
      x: 342, y: 78, r: 52, tag: '8P EPS', nome: 'CONECTOR EPS 12V (CPU)', peca: 'Alimentação do processador · 4+4 pinos',
      desc: 'Leva 12 V da fonte até os VRMs que alimentam o processador.',
      box: [328, 70, 36, 16],
      info: (m) => (m.on ? 'Tensão estável no EPS: 12,1 V.' : m.psu ? 'Standby · conector firme.' : 'Conector firme · sem tensão.'),
    },
    ram: {
      x: 528, y: 190, r: 54, tag: 'DIMM', nome: 'SLOTS DE MEMÓRIA DDR5', peca: '4 slots: A1 · A2 · B1 · B2',
      desc: 'A RAM guarda os dados que a CPU está usando agora. Para 2 pentes, a maioria das placas recomenda A2 + B2.',
      box: [480, 115, 61, 156],
      info: (m) =>
        m.ram === 'ok' ? (m.on ? '2 × 16 GB DDR5 · Dual Channel ativo.' : '2 pentes instalados em A2 e B2.')
          : m.ram === 'removida' ? 'Slot B2 vazio · pente na bancada.'
          : m.ramDiag ? 'Pente do slot B2 inclinado · travas abertas.' : (m.on ? 'Apenas 16 GB detectados?' : 'Pentes em A2 e B2.'),
    },
    gpu: {
      x: 552, y: 296, r: 54, tag: '8P PCIe', nome: 'PLACA DE VÍDEO · PCIe 12V', peca: 'Conector de alimentação 6+2 pinos',
      desc: 'A GPU processa a imagem e precisa de energia extra além dos 75 W fornecidos pelo slot PCIe.',
      box: [286, 290, 332, 58],
      info: (m) =>
        m.gpu === 'ok' ? (m.on ? 'Alimentação 12 V estável · GPU operacional.' : 'Cabo PCIe 6+2 encaixado e travado.')
          : m.gpu === 'solto' ? (m.gpuDiag ? 'Conector PCIe meio solto · trava aberta.' : 'Alimentação oscilando sob carga.')
          : m.gpu === 'removido' ? 'Entrada 8 pinos vazia.' : 'Cabo encaixado · trava ainda não verificada.',
    },
    ssd: {
      x: 634, y: 398, r: 50, tag: 'SATA', nome: 'SSD SATA 2,5"', peca: '1 TB · cabos SATA de dados e de energia',
      desc: 'Guarda o sistema operacional e os seus arquivos mesmo sem energia.',
      box: [601, 401, 66, 14],
      info: (m) =>
        m.ssd === 'ok' ? (m.on ? 'Reconhecido pela BIOS · 1 TB.' : 'Cabos de dados e energia conectados.')
          : m.ssd === 'quebrado' ? (m.ssdDiag ? 'Energia OK · cabo de dados solto da placa-mãe.' : 'Não aparece na BIOS.')
          : m.ssd === 'removido' ? 'Sem cabo de dados.' : 'Cabo novo no SSD · falta a placa-mãe.',
    },
    sata: {
      x: 526, y: 370, r: 46, tag: 'SATA3', nome: 'PORTAS SATA DA PLACA-MÃE', peca: 'SATA3_0 / SATA3_1 · 6 Gb/s',
      desc: 'Liga SSDs e HDs SATA à placa-mãe pelo cabo de dados de 7 pinos.',
      box: [517, 361, 18, 18],
      info: (m) => (m.ssd === 'ok' ? 'SATA3_0 ocupada pelo SSD.' : 'Portas SATA livres.'),
    },
    m2: {
      x: 445, y: 372, r: 46, tag: 'M.2', nome: 'SSD M.2 NVMe', peca: 'Slot M.2 · PCIe 4.0 x4',
      desc: 'Encaixa direto na placa-mãe, sem cabos, e usa linhas PCIe: muito mais rápido que o SATA.',
      box: [425, 361, 42, 22],
      info: () => 'Disco secundário de dados (sem sistema operacional).',
    },
  };

  /* ---------------- Inventário ---------------- */
  const FERRAMENTAS = {
    cabo_forca: { nome: 'Cabo de força', desc: 'Cabo AC padrão IEC C13' },
    philips: { nome: 'Chave Philips', desc: 'Ponta PH2 magnética' },
    pasta: { nome: 'Pasta térmica', desc: 'Seringa de pasta de alta condutividade' },
    limpeza: { nome: 'Kit de limpeza', desc: 'Álcool isopropílico 99% + pano sem fiapos' },
    cabo_pcie: { nome: 'Cabo PCIe 6+2', desc: 'Alimentação da placa de vídeo' },
    cabo_sata: { nome: 'Cabo SATA de dados', desc: 'Cabo de 7 pinos com trava metálica' },
  };
  const ORDEM_FERRAMENTAS = ['cabo_forca', 'philips', 'pasta', 'limpeza', 'cabo_pcie', 'cabo_sata'];

  /* ---------------- Etapas reutilizáveis ---------------- */
  const passoDesligar = (obj) => ({
    id: 'desligar', hs: 'psu', obj: obj || 'Desenergize o computador antes de mexer nas peças',
    acao: 'Desligar chave I/O', anim: 'switch', para: 'O', dur: 1.0, sfx: 'chave',
    apply: (m) => { m.psu = false; m.on = false; m.booting = false; },
    aprendizado: 'Segurança primeiro: com a chave em O, a placa-mãe deixa de receber os 5 V de standby. Nunca encaixe ou remova peças com o PC energizado.',
  });
  const passoReligar = () => ({
    id: 'religar', hs: 'psu', obj: 'Religue a chave I/O da fonte',
    acao: 'Ligar chave I/O', anim: 'switch', para: 'I', dur: 1.0, sfx: 'chave',
    apply: (m) => { m.psu = true; },
    aprendizado: 'Fonte de volta ao standby (linha 5VSB). Agora o botão Power pode acionar o sistema.',
  });
  const passoTestar = (obj, aprendizado) => ({
    id: 'testar', hs: 'power', obj: obj || 'Ligue o computador e acompanhe o POST',
    acao: 'Ligar computador', anim: 'boot', dur: 3.0, apply: () => {}, aprendizado,
  });

  /* ---------------- As cinco fases ---------------- */
  const FASES = [
    {
      n: 1, id: 'energia', nome: 'ENERGIA PRIMÁRIA', titulo: 'O computador não dá sinal de vida',
      cliente: '“Montei o PC ontem, apertei o botão e nada. Nem uma luz, nem barulho de ventoinha.”',
      problema: 'Nenhum sinal de funcionamento: ventoinhas paradas e LEDs apagados.',
      objetivo: 'Identificar e corrigir a falha de alimentação.',
      componentes: ['Fonte (PSU)', 'Cabo de força', 'Header F_PANEL', 'Botão Power'],
      ferramentas: ['cabo_forca'],
      xp: 100, coins: 20, par: 100,
      init: (m) => { m.ac = false; m.psu = false; m.pwrSw = false; m.on = false; m.luz = 0; m.temp = 27; m.fanRpm = 0; },
      dicas: [
        'Sem nenhuma luz, a energia provavelmente nem chega à fonte. Comece o diagnóstico pela alimentação.',
        'Analise a fonte (PSU), no canto inferior esquerdo, e depois o caminho do sinal até o botão Power.',
        'Conecte o cabo de força (item 1) e mude a chave I/O para “I”. Se o botão não responder, confira o conector Power SW no header F_PANEL.',
      ],
      etapas: [
        {
          id: 'diag', hs: 'psu', obj: 'Investigue por que a energia não chega ao computador',
          acao: 'Inspecionar fonte', anim: 'inspect', dur: 1.4,
          apply: (m) => { m.diagPsu = true; },
          aprendizado: 'Diagnóstico: não há cabo de força na entrada AC e a chave I/O está em O. Sempre comece pela alimentação.',
        },
        {
          id: 'cabo', hs: 'psu', obj: 'Conecte o cabo de força na entrada AC da fonte', tool: 'cabo_forca',
          acao: 'Conectar cabo de força', anim: 'plug', dur: 1.5, sfx: 'encaixe',
          apply: (m) => { m.ac = true; },
          aprendizado: 'O cabo de força (padrão IEC C13) leva a energia da tomada até a fonte. Encaixe até o fim: cabo frouxo causa desligamentos.',
        },
        {
          id: 'chave', hs: 'psu', obj: 'Mude a chave I/O da fonte de O para I',
          acao: 'Ligar chave I/O', anim: 'switch', para: 'I', dur: 1.0, sfx: 'chave',
          apply: (m) => { m.psu = true; },
          aprendizado: 'I = ligado, O = desligado. A fonte entrou em standby (5VSB): o LED da placa-mãe acendeu e ela aguarda o sinal do botão Power.',
        },
        {
          id: 'teste1', hs: 'power', obj: 'Teste o botão Power do gabinete',
          acao: 'Pressionar Power', anim: 'press', dur: 0.9, falha: true,
          apply: (m) => { m.testouPower = true; },
          aprendizado: 'Nada aconteceu: a placa tem standby, mas o sinal do botão não chega até ela. Suspeite do conector do painel frontal.',
        },
        {
          id: 'fpanel', hs: 'fpanel', obj: 'Verifique o conector Power SW no header F_PANEL da placa-mãe',
          acao: 'Conectar Power SW', anim: 'pins', dur: 1.6, sfx: 'encaixe',
          apply: (m) => { m.pwrSw = true; },
          aprendizado: 'O botão do gabinete apenas fecha o contato dos pinos PWR_SW. Power SW e Reset não têm polaridade; os LEDs (+/−) têm.',
        },
        passoTestar('Ligue o computador e acompanhe a inicialização',
          'Energia OK: a placa-mãe acionou a fonte (sinal PS_ON), as ventoinhas giraram e o POST começou.'),
      ],
      licao: {
        corrigido: 'Cabo de força ausente, chave I/O em O e conector Power SW solto do header F_PANEL.',
        componente: 'Fonte de alimentação e painel frontal.',
        causa: 'Montagem incompleta: cabos esquecidos depois da instalação.',
        identificar: 'Nenhum LED na placa-mãe = energia não chega. LED aceso mas botão sem efeito = confira o F_PANEL.',
        extra: 'A fonte só entrega 12 V quando a placa-mãe aterra o sinal PS_ON (fio verde do conector 24 pinos). É o botão Power que pede isso à placa.',
      },
    },
    {
      n: 2, id: 'memoria', nome: 'MEMÓRIA E POST', titulo: 'O computador liga, mas não apresenta imagem',
      cliente: '“As ventoinhas giram e as luzes acendem, mas o monitor fica preto. Uma luz amarela fica acesa na placa.”',
      problema: 'O PC liga, mas não gera vídeo. O LED de diagnóstico aponta falha na memória RAM.',
      objetivo: 'Identificar, remover, inspecionar e reinstalar corretamente a memória.',
      componentes: ['Slots DIMM', 'Pentes DDR5', 'LEDs de diagnóstico (Q-LED)'],
      ferramentas: ['limpeza'],
      xp: 120, coins: 25, par: 160,
      init: (m) => { m.ram = 'solta'; m.ramLatch = 'aberta'; },
      dicas: [
        'Tela preta com um LED de diagnóstico aceso: leia qual LED está ativo na placa-mãe (DRAM = memória).',
        'Analise os slots DIMM, à direita do cooler. Compare a altura dos dois pentes instalados.',
        'Desligue a fonte, remova o pente do slot B2, limpe os contatos (item 4) e reinstale-o no canal B, segurando E até as travas fecharem.',
      ],
      etapas: [
        passoDesligar(),
        {
          id: 'diag', hs: 'ram', obj: 'O LED DRAM está aceso. Encontre o problema nos slots de memória',
          acao: 'Inspecionar memórias', anim: 'inspect', dur: 1.4,
          apply: (m) => { m.ramDiag = true; },
          aprendizado: 'O pente do slot B2 está inclinado: a trava não fechou e parte dos contatos não toca o slot.',
        },
        {
          id: 'trava', hs: 'ram', obj: 'Abra totalmente as travas do slot B2',
          acao: 'Abrir travas DIMM', anim: 'latch', dur: 1.0, sfx: 'trava',
          apply: (m) => { m.ramLatch = 'aberta_total'; },
          aprendizado: 'As travas laterais seguram o pente e indicam o encaixe. Abertas, liberam a memória sem esforço.',
        },
        {
          id: 'remover', hs: 'ram', obj: 'Remova o pente de memória do slot B2',
          acao: 'Remover pente', anim: 'ram_out', dur: 1.2, sfx: 'desencaixe',
          apply: (m) => { m.ram = 'removida'; },
          aprendizado: 'Segure o pente pelas bordas, sem tocar nos contatos dourados: a gordura dos dedos favorece oxidação.',
        },
        {
          id: 'limpar', hs: 'ram', obj: 'Inspecione os contatos do pente e limpe-os', tool: 'limpeza',
          acao: 'Limpar contatos', anim: 'clean', dur: 1.8, sfx: 'limpeza',
          apply: (m) => { m.ramLimpa = true; },
          aprendizado: 'Havia poeira e leve oxidação nos contatos — outra causa comum de falha de memória. Pano seco ou álcool isopropílico resolvem.',
        },
        {
          id: 'slot', hs: 'ram', tipo: 'escolha', obj: 'Escolha o slot correto para reinstalar o pente',
          acao: 'Escolher slot', flag: 'slotPrimeira',
          pergunta: 'Já existe um pente no slot A2. Em qual slot o segundo pente deve ir para ativar o Dual Channel?',
          opcoes: [
            { txt: 'A1', ok: false, msg: 'A1 e A2 pertencem ao mesmo canal (A): o sistema rodaria em Single Channel, com metade da largura de banda.' },
            { txt: 'A2', ok: false, msg: 'O slot A2 já está ocupado pelo outro pente.' },
            { txt: 'B1', ok: false, msg: 'B1 até funcionaria em Dual Channel, mas o manual desta placa (e a maioria das placas) recomenda A2 + B2 para 2 pentes: melhor estabilidade de sinal e de XMP/EXPO.' },
            { txt: 'B2', ok: true, msg: 'Correto! A2 + B2: um pente em cada canal. Dual Channel ativo.' },
          ],
          apply: (m) => { m.ramSlot = 'B2'; },
          aprendizado: 'Cada canal (A e B) tem seu próprio barramento. Com um pente em cada canal, a CPU acessa os dois em paralelo: o dobro da largura de banda.',
        },
        {
          id: 'instalar', hs: 'ram', tipo: 'pressionar', obj: 'Reinstale o pente no slot B2 até as travas fecharem',
          acao: 'Segure E para encaixar', anim: 'ram_in', vel: 55, sfx: 'trava',
          apply: (m) => { m.ram = 'ok'; m.ramLatch = 'fechada'; },
          aprendizado: 'Clique duplo: as duas travas fecharam sozinhas. É o sinal de encaixe completo.',
        },
        passoReligar(),
        passoTestar('Ligue o PC e confirme o POST da memória',
          'Memória reconhecida: 32 GB em Dual Channel. O LED DRAM apagou e o POST seguiu para o vídeo.'),
      ],
      licao: {
        corrigido: 'Pente de memória mal encaixado no slot B2, com contatos sujos.',
        componente: 'Memória RAM DDR5 e slots DIMM.',
        causa: 'Pente inclinado durante a montagem (as travas não fecharam) e poeira nos contatos.',
        identificar: 'PC liga sem imagem + LED DRAM aceso (ou bipes longos repetidos). Compare a altura dos pentes e veja se as travas estão fechadas.',
        extra: 'Canais de memória: com 2 pentes em canais diferentes (A2 + B2) a largura de banda dobra. Em jogos e em vídeo integrado isso faz grande diferença.',
      },
    },
    {
      n: 3, id: 'temperatura', nome: 'TEMPERATURA CRÍTICA', titulo: 'O computador desliga sozinho após dois minutos',
      cliente: '“Ligo o PC, abro um jogo e em uns dois minutos ele simplesmente desliga. O cooler faz barulho de turbina.”',
      problema: 'O processador atinge temperaturas extremamente elevadas e entra em proteção térmica.',
      objetivo: 'Identificar a falha na instalação do sistema de refrigeração.',
      componentes: ['Air cooler', 'Processador (IHS)', 'Pasta térmica', 'Parafusos de fixação'],
      ferramentas: ['philips', 'pasta', 'limpeza'],
      xp: 150, coins: 30, par: 260,
      init: (m) => { m.pelicula = true; m.temp = 94; m.tempPico = 97; m.ihs = 'pasta_velha'; },
      dicas: [
        'Desligar sozinho depois de alguns minutos de uso costuma ser proteção térmica. Meça a temperatura da CPU.',
        'O problema está no contato entre o processador e o cooler. Será preciso remover o cooler e olhar a base.',
        'Desligue a fonte, solte o cooler com a chave Philips (2), remova a película da base, limpe o IHS (4) e aplique pasta (3) na medida certa antes de reinstalar.',
      ],
      etapas: [
        {
          id: 'diag', hs: 'cooler', obj: 'Investigue o superaquecimento do processador',
          acao: 'Medir temperatura', anim: 'inspect', dur: 1.5,
          apply: (m) => { m.coolerDiag = true; m.tempPico = Math.max(97, Math.round(m.temp)); },
          aprendizado: 'CPU a 97 °C em uso: acima do limite seguro (~95 °C). Ela reduz o clock e, no limite, desliga para se proteger (thermal shutdown).',
        },
        passoDesligar('Desligue a fonte antes de remover o cooler'),
        {
          id: 'parafusos', hs: 'cooler', obj: 'Remova os parafusos de fixação do cooler', tool: 'philips',
          acao: 'Desparafusar em X', anim: 'screw_out', dur: 2.4, sfx: 'parafuso',
          apply: (m) => { m.cooler = 'solto'; },
          aprendizado: 'Solte em X (diagonal), meia volta por vez, para não forçar o processador nem o soquete.',
        },
        {
          id: 'retirar', hs: 'cooler', obj: 'Retire o cooler do processador',
          acao: 'Retirar cooler', anim: 'lift', dur: 1.4, sfx: 'desencaixe',
          apply: (m) => { m.cooler = 'removido'; },
          aprendizado: 'Gire levemente antes de puxar: a pasta pode “colar” o cooler na CPU.',
        },
        {
          id: 'base', hs: 'cooler', obj: 'Inspecione a base do cooler',
          acao: 'Inspecionar base', anim: 'inspect', dur: 1.3,
          apply: (m) => { m.peliculaVista = true; },
          aprendizado: 'Encontrado! A película plástica de proteção ainda estava na base do cooler. Plástico é isolante térmico.',
        },
        {
          id: 'pelicula', hs: 'cooler', obj: 'Remova a película protetora da base',
          acao: 'Puxar película', anim: 'peel', dur: 1.6, sfx: 'pelicula',
          apply: (m) => { m.pelicula = false; },
          aprendizado: 'Sem a película, o metal da base volta a tocar a pasta. Erro clássico de montagem: sempre confira a base antes de instalar.',
        },
        {
          id: 'limpar', hs: 'cooler', obj: 'Limpe a pasta antiga do processador', tool: 'limpeza',
          acao: 'Limpar IHS', anim: 'clean', dur: 1.8, sfx: 'limpeza',
          apply: (m) => { m.ihs = 'limpo'; m.pasta = 'nenhuma'; },
          aprendizado: 'Álcool isopropílico 99% remove a pasta antiga sem deixar resíduos nem umidade.',
        },
        {
          id: 'pasta', hs: 'cooler', tipo: 'segurar', obj: 'Aplique a quantidade certa de pasta térmica', tool: 'pasta',
          acao: 'Segure E para aplicar', anim: 'paste', vel: 34, zona: [42, 68], flag: 'pastaPrimeira',
          apply: (m) => { m.pasta = 'ok'; m.ihs = 'pasta'; },
          aprendizado: 'Uma gota do tamanho de uma ervilha no centro basta: a pressão do cooler espalha a pasta por todo o IHS.',
        },
        {
          id: 'encaixar', hs: 'cooler', obj: 'Reinstale o cooler sobre o processador',
          acao: 'Encaixar cooler', anim: 'mount', dur: 1.4, sfx: 'encaixe',
          apply: (m) => { m.cooler = 'solto'; },
          aprendizado: 'Desça o cooler reto, sem arrastar, para a pasta se espalhar por igual.',
        },
        {
          id: 'fixar', hs: 'cooler', obj: 'Fixe o cooler com os parafusos', tool: 'philips',
          acao: 'Parafusar em X', anim: 'screw_in', dur: 2.4, sfx: 'parafuso',
          apply: (m) => { m.cooler = 'ok'; },
          aprendizado: 'Aperte em X até o batente: pressão uniforme = camada de pasta fina e homogênea.',
        },
        passoReligar(),
        passoTestar('Ligue o PC e acompanhe a temperatura',
          'Temperatura sob controle: a CPU estabiliza na faixa dos 40 °C e a ventoinha volta à rotação normal.'),
      ],
      licao: {
        corrigido: 'Película plástica esquecida na base do cooler; pasta térmica refeita e cooler fixado corretamente.',
        componente: 'Air cooler, IHS do processador e pasta térmica.',
        causa: 'A película isolava o calor: a CPU aquecia até o desligamento de proteção.',
        identificar: 'Desligamentos após minutos de carga, temperatura acima de 90 °C e ventoinha em rotação máxima.',
        extra: 'Pasta térmica: CPU e cooler parecem lisos, mas têm microimperfeições cheias de ar — e o ar é isolante. A pasta preenche essas lacunas e conduz o calor do IHS para a base do cooler, que o leva pelos heatpipes até as aletas, onde a ventoinha o dissipa.',
      },
    },
    {
      n: 4, id: 'gpu', nome: 'ALIMENTAÇÃO DA GPU', titulo: 'Artefatos visuais e travamentos durante os jogos',
      cliente: '“Nos jogos aparecem quadradinhos coloridos na tela e depois trava tudo. No Windows parece normal.”',
      problema: 'A placa de vídeo fica instável: a alimentação PCIe está mal encaixada.',
      objetivo: 'Identificar e corrigir a conexão de alimentação da placa de vídeo.',
      componentes: ['Placa de vídeo', 'Cabo PCIe 6+2', 'Cabo EPS 4+4 (CPU)'],
      ferramentas: [],
      xp: 170, coins: 35, par: 170,
      init: (m) => { m.gpu = 'solto'; },
      dicas: [
        'Artefatos que aparecem só sob carga apontam para alimentação ou temperatura da placa de vídeo.',
        'Inspecione o conector de energia no topo da placa de vídeo, onde chega o cabo trançado.',
        'Desligue a fonte, remova o cabo frouxo, escolha o cabo PCIe 6+2 (não o EPS da CPU) e encaixe até a trava clicar.',
      ],
      etapas: [
        {
          id: 'diag', hs: 'gpu', obj: 'Investigue a instabilidade da placa de vídeo',
          acao: 'Inspecionar GPU', anim: 'inspect', dur: 1.4,
          apply: (m) => { m.gpuDiag = true; },
          aprendizado: 'O conector PCIe de 8 pinos está meio solto e a trava não encaixou. Sob carga, a GPU puxa mais corrente, a tensão cai e surgem artefatos.',
        },
        passoDesligar(),
        {
          id: 'remover', hs: 'gpu', obj: 'Remova o cabo PCIe mal encaixado',
          acao: 'Desconectar cabo', anim: 'unplug', dur: 1.3, sfx: 'desencaixe',
          apply: (m) => { m.gpu = 'removido'; },
          aprendizado: 'Aperte a trava antes de puxar. Pinos escurecidos indicam superaquecimento por mau contato.',
        },
        {
          id: 'cabo', hs: 'gpu', tipo: 'escolha', obj: 'Identifique o cabo de alimentação correto para a GPU',
          acao: 'Escolher cabo', flag: 'caboPrimeira',
          pergunta: 'Dois cabos de 8 pinos saem da fonte. Qual deles alimenta a placa de vídeo?',
          opcoes: [
            { txt: 'EPS 12V · 8 pinos (4+4) · etiqueta “CPU”', ok: false, msg: 'Conector incorreto. No EPS, os pinos de 12 V e de terra ficam em posições opostas às do PCIe. As chaves do plástico impedem o encaixe — forçar pode causar curto.' },
            { txt: 'PCIe · 8 pinos (6+2) · etiqueta “PCIe / VGA”', ok: true, msg: 'Correto! O cabo PCIe 6+2 é o da placa de vídeo.' },
            { txt: 'Adaptador Molex → PCIe', ok: false, msg: 'Adaptadores Molex não entregam corrente suficiente para GPUs modernas e podem derreter. Use sempre o cabo PCIe nativo da fonte.' },
          ],
          apply: (m) => {}, ganha: 'cabo_pcie',
          aprendizado: 'CPU usa EPS 4+4; GPU usa PCIe 6+2. Os dois têm 8 pinos, mas as chaves (quadradas e arredondadas) são diferentes justamente para evitar inversões.',
        },
        {
          id: 'conectar', hs: 'gpu', obj: 'Conecte o cabo PCIe na placa de vídeo', tool: 'cabo_pcie',
          acao: 'Encaixar cabo PCIe', anim: 'plug', dur: 1.5, sfx: 'encaixe',
          apply: (m) => { m.gpu = 'conectado'; },
          aprendizado: 'Encaixe reto, sem inclinar, até o fim do curso.',
        },
        {
          id: 'trava', hs: 'gpu', obj: 'Verifique a trava do conector',
          acao: 'Verificar trava', anim: 'latch_click', dur: 1.0, sfx: 'trava',
          apply: (m) => { m.gpu = 'ok'; },
          aprendizado: 'O clique da trava confirma o encaixe total: nenhuma folga entre o conector e a placa.',
        },
        passoReligar(),
        passoTestar('Ligue o PC e execute o teste gráfico',
          'Teste de estresse estável: 12 V firme na GPU, sem artefatos nem travamentos.'),
      ],
      licao: {
        corrigido: 'Conector PCIe 6+2 da placa de vídeo mal encaixado, sem a trava fechada.',
        componente: 'Placa de vídeo e cabo de alimentação PCIe.',
        causa: 'O conector ficou meio solto na montagem; sob carga, o mau contato derruba a tensão.',
        identificar: 'Artefatos e travamentos só em jogos, quedas de tela, cheiro de queimado perto do conector.',
        extra: 'CPU × GPU: o processador recebe 12 V pelo EPS 4+4 (no topo da placa-mãe); a placa de vídeo, pelos cabos PCIe 6+2 ou pelo 12VHPWR/12V-2x6 nas mais novas. Nunca troque um pelo outro.',
      },
    },
    {
      n: 5, id: 'armazenamento', nome: 'ARMAZENAMENTO E CONEXÃO', titulo: 'O computador liga, mas não reconhece o SSD',
      cliente: '“Liga normal, mas aparece uma tela preta escrito “No bootable device”. Eu tinha acabado de limpar o PC por dentro.”',
      problema: 'O computador inicia, mas não encontra o dispositivo de armazenamento.',
      objetivo: 'Identificar a falha de conexão e corrigir a instalação do armazenamento.',
      componentes: ['SSD SATA 2,5"', 'Cabo SATA de dados', 'Cabo SATA de energia', 'Portas SATA'],
      ferramentas: ['cabo_sata'],
      xp: 200, coins: 40, par: 180,
      init: (m) => { m.ssd = 'quebrado'; },
      dicas: [
        '“No bootable device” significa que a BIOS não encontrou nenhum disco com sistema operacional.',
        'Verifique o SSD sobre o shroud da fonte e os dois cabos que saem dele.',
        'O cabo de dados está danificado: troque-o pelo cabo SATA novo (item 6), uma ponta no SSD e a outra na porta SATA da placa-mãe.',
      ],
      etapas: [
        {
          id: 'diag', hs: 'ssd', obj: 'Localize o dispositivo de armazenamento e investigue',
          acao: 'Inspecionar SSD', anim: 'inspect', dur: 1.4,
          apply: (m) => { m.ssdDiag = true; },
          aprendizado: 'O SSD SATA está no suporte sobre o shroud. A BIOS não lista nenhum disco de boot.',
        },
        {
          id: 'falha', hs: 'ssd', tipo: 'escolha', obj: 'Identifique qual conexão está com falha',
          acao: 'Analisar conexões', flag: 'ssdPrimeira',
          pergunta: 'Analisando o SSD, onde está a falha?',
          opcoes: [
            { txt: 'Cabo SATA de energia (15 pinos, vem da fonte)', ok: false, msg: 'O cabo de energia está firme e o SSD recebe 5 V: o LED de atividade pisca no boot. A falha está em outro lugar.' },
            { txt: 'Cabo SATA de dados (7 pinos, em L)', ok: true, msg: 'Correto: o cabo de dados soltou da placa-mãe e a trava metálica quebrou na limpeza.' },
            { txt: 'Encaixe do SSD no suporte', ok: false, msg: 'O SSD está bem preso. O suporte só sustenta o disco; não interfere na conexão elétrica.' },
          ],
          apply: (m) => {},
          aprendizado: 'Energia e dados são cabos separados no SATA: um alimenta (15 pinos), o outro transmite (7 pinos).',
        },
        passoDesligar(),
        {
          id: 'remover', hs: 'ssd', obj: 'Remova o cabo de dados danificado',
          acao: 'Remover cabo danificado', anim: 'unplug', dur: 1.2, sfx: 'desencaixe',
          apply: (m) => { m.ssd = 'removido'; },
          aprendizado: 'Cabo com trava quebrada solta com a vibração. Substitua em vez de improvisar.',
        },
        {
          id: 'conectar_ssd', hs: 'ssd', obj: 'Conecte o cabo SATA novo no SSD', tool: 'cabo_sata',
          acao: 'Conectar no SSD', anim: 'plug', dur: 1.3, sfx: 'encaixe',
          apply: (m) => { m.ssd = 'ssd'; },
          aprendizado: 'O conector SATA tem formato em L: só encaixa em uma posição.',
        },
        {
          id: 'conectar_placa', hs: 'sata', obj: 'Conecte a outra ponta na porta SATA da placa-mãe',
          acao: 'Conectar na porta SATA3_0', anim: 'plug', dur: 1.3, sfx: 'encaixe',
          apply: (m) => { m.ssd = 'ok'; },
          aprendizado: 'Prefira as portas SATA do chipset (SATA3_0/1). Algumas placas desativam portas SATA quando certos slots M.2 são usados — confira o manual.',
        },
        passoReligar(),
        passoTestar('Ligue o PC e execute o diagnóstico final',
          'Dispositivo reconhecido: SSD SATA 1 TB. A BIOS encontrou o boot e o sistema iniciou.'),
      ],
      licao: {
        corrigido: 'Cabo SATA de dados solto da placa-mãe e com a trava quebrada; substituído.',
        componente: 'SSD SATA 2,5", cabo de dados e porta SATA.',
        causa: 'O cabo foi puxado durante a limpeza e a trava metálica quebrou.',
        identificar: 'Mensagem “No bootable device”/“Reboot and select proper boot device” e o disco ausente na lista da BIOS.',
        extra: 'HD SATA: disco magnético com partes móveis, ~150 MB/s, cabo de dados + energia. SSD SATA: memória flash, até ~550 MB/s, mesmos cabos do HD. SSD M.2 NVMe (como o abaixo da GPU): encaixa direto no slot M.2, sem cabos, usa linhas PCIe e chega a 3.500–7.000+ MB/s. Atenção: também existem SSDs M.2 SATA — formato M.2, protocolo SATA.',
      },
    },
  ];

  /* ---------------- Conquistas ---------------- */
  const CONQUISTAS = [
    { id: 'tecnico_iniciante', nome: 'Técnico Iniciante', desc: 'Conclua a Fase 1.', icone: '⚡', xp: 25, coins: 15 },
    { id: 'detetive', nome: 'Detetive do Hardware', desc: 'Conclua uma fase sem usar dicas.', icone: '🔍', xp: 25, coins: 15 },
    { id: 'mestre_memoria', nome: 'Mestre da Memória', desc: 'Conclua a Fase 2 escolhendo o slot Dual Channel correto de primeira.', icone: '🧠', xp: 25, coins: 15 },
    { id: 'refrigeracao', nome: 'Especialista em Refrigeração', desc: 'Conclua a Fase 3 aplicando a pasta térmica certa de primeira.', icone: '❄️', xp: 25, coins: 15 },
    { id: 'guardiao_gpu', nome: 'Guardião da GPU', desc: 'Conclua a Fase 4.', icone: '🛡️', xp: 25, coins: 15 },
    { id: 'armazenamento', nome: 'Especialista em Armazenamento', desc: 'Conclua a Fase 5.', icone: '💾', xp: 25, coins: 15 },
    { id: 'mestre_oficina', nome: 'Mestre da Oficina', desc: 'Conclua uma fase sem erros, sem dicas e dentro do tempo-alvo.', icone: '🏆', xp: 50, coins: 25 },
    { id: 'mestre_konoha', nome: 'MESTRE DA KONOHA HARDWARE', desc: 'Conclua as cinco fases de Konoha Hardware.', icone: '🍥', xp: 200, coins: 100, especial: true },
  ];

  window.HQ_DADOS = { HOTSPOTS, FERRAMENTAS, ORDEM_FERRAMENTAS, FASES, CONQUISTAS };
})();
