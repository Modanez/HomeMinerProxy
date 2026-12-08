// Idiomas do painel: o código-fonte da página está em português (pt-BR); a versão em inglês é gerada
// trocando cada trecho da tabela EN abaixo. O teste tests/i18n.test.js garante que todo trecho da
// tabela existe na página, então uma alteração no texto em português que quebre a tradução é detectada.

const LOCALES = { pt: 'pt-BR', en: 'en-US' };

// Escolhe o idioma: ?lang= na URL > botão PT|EN (cookie) > LANGUAGE do servidor > idioma do navegador > inglês
function pickLang(req, serverLang) {
  const q = new URL(req.url, 'http://x').searchParams.get('lang');
  const norm = (v) => { v = String(v || '').toLowerCase(); return v.startsWith('pt') ? 'pt' : v.startsWith('en') ? 'en' : ''; };
  if (norm(q)) return norm(q);
  const headers = (req && req.headers) || {};
  const cookie = (String(headers.cookie || '').match(/(?:^|;\s*)lang=([^;]*)/) || [])[1];
  if (norm(cookie)) return norm(cookie);
  if (serverLang) return serverLang;
  const accept = String(headers['accept-language'] || '').split(',').map((s) => norm(s.trim())).find(Boolean);
  return accept || 'en';
}

// [trecho em português, trecho em inglês] — aplicados em ordem (os mais longos e específicos primeiro)
const EN = [
  ["const CX = { overview: 'Visão geral', overviewD: 'Recorde, hashrate, workers e carteira da fazenda', bitaxe: 'Bitaxe', bitaxeD: 'Temperatura, consumo, pool e ações de cada Bitaxe', network: 'Rede Bitcoin', networkD: 'Dificuldade, próximo ajuste, mempool e taxas', price: 'Preço', priceD: 'Variação do preço do bitcoin em 1 dia, 7 dias, 30 dias e 1 ano', news: 'Notícias', newsD: 'Manchetes de bitcoin de sites que publicam RSS', near: 'Quase bloco', nearD: 'O quanto cada share chegou perto de um bloco', luck: 'Sorte', luckD: 'Chance de achar um bloco e o campeonato dos workers', race: 'Corrida', raceD: 'Mineradores escolhidos competindo share a share', history: 'Histórico', historyD: 'Gráficos, hall da fama, saúde do servidor e energia', gFarm: 'Fazenda', gMining: 'Mineração', gOps: 'Operação', pools: 'Pools e portas', discover: 'Descobrir na rede', donate: 'Apoiar o projeto', settings: 'Configurações', kiosk: 'Modo quiosque', workers: 'workers ativos', proxyDown: 'proxy fora do ar', ping: 'ping' };",
    "const CX = { overview: 'Overview', overviewD: 'Farm record, hashrate, workers and wallet', bitaxe: 'Bitaxe', bitaxeD: 'Temperature, power, pool and actions for each Bitaxe', network: 'Bitcoin network', networkD: 'Difficulty, next adjustment, mempool and fees', price: 'Price', priceD: 'Bitcoin price change over 1 day, 7 days, 30 days and 1 year', news: 'News', newsD: 'Bitcoin headlines from sites that publish RSS', near: 'Almost a block', nearD: 'How close each share came to a block', luck: 'Luck', luckD: 'Odds of finding a block and the worker championship', race: 'Race', raceD: 'Chosen miners competing share by share', history: 'History', historyD: 'Charts, hall of fame, server health and energy', gFarm: 'Farm', gMining: 'Mining', gOps: 'Operations', pools: 'Pools and ports', discover: 'Find miners', donate: 'Support the project', settings: 'Settings', kiosk: 'Kiosk mode', workers: 'active workers', proxyDown: 'proxy down', ping: 'ping' };"],
  ["const BXT = { noAnswer: 'sem resposta', hash: 'Hashrate (10 min)', of: 'de', expected: 'esperado', chip: 'Chip', vr: 'Regulador', power: 'Consumo', fan: 'Fan', freq: 'Frequência', pool: 'Pool', backup: 'reserva', best: 'Melhor da sessão', up: 'Ligado há', wifi: 'Wi-Fi', paused: 'pausado', overheat: 'superaquecido: o AxeOS baixou a frequência', powerFault: 'falha de energia (confira a fonte)', hwFault: 'falha de hardware', open: '🌐 AxeOS', last: 'última leitura', hot: 'chip quente', vrhot: 'regulador quente', lowhash: 'hashrate baixo', lowvolt: 'tensão baixa', domain: 'domínio ASIC parado', domains: 'Domínios ASIC', asicErr: 'Erros ASIC', highErr: 'erros ASIC altos', onBackup: 'na pool reserva', reboots: 'reinícios', lastAct: 'Última ação', acts: { restart: 'reiniciar', identify: 'identificar', pause: 'pausar', resume: 'retomar', fan: 'fan', point: 'apontar para o proxy' }, actFail: 'falhou', actions: 'ações ⚙️', restartBtn: '↻ Reiniciar', chHash: 'Hashrate · 24 h', chTemp: 'Chip · 24 h', chWait: 'o gráfico aparece depois de 10 min de leituras', sb: '🏆 Top 20 do Bitaxe', sbBest: 'melhor', sbHint: 'os melhores shares guardados no próprio Bitaxe (scoreboard do AxeOS)' };",
    "const BXT = { noAnswer: 'no answer', hash: 'Hashrate (10 min)', of: 'of', expected: 'expected', chip: 'Chip', vr: 'Regulator', power: 'Power', fan: 'Fan', freq: 'Frequency', pool: 'Pool', backup: 'backup', best: 'Session best', up: 'Up for', wifi: 'Wi-Fi', paused: 'paused', overheat: 'overheated: AxeOS lowered the frequency', powerFault: 'power fault (check the power supply)', hwFault: 'hardware fault', open: '🌐 AxeOS', last: 'last read', hot: 'chip hot', vrhot: 'regulator hot', lowhash: 'low hashrate', lowvolt: 'low voltage', domain: 'ASIC domain stopped', domains: 'ASIC domains', asicErr: 'ASIC errors', highErr: 'high ASIC errors', onBackup: 'on the backup pool', reboots: 'restarts', lastAct: 'Last action', acts: { restart: 'restart', identify: 'identify', pause: 'pause', resume: 'resume', fan: 'fan', point: 'point at the proxy' }, actFail: 'failed', actions: 'actions ⚙️', restartBtn: '↻ Restart', chHash: 'Hashrate · 24 h', chTemp: 'Chip · 24 h', chWait: 'the chart shows after 10 min of readings', sb: '🏆 Bitaxe top 20', sbBest: 'best', sbHint: 'the best shares stored on the Bitaxe itself (AxeOS scoreboard)' };"],
  ["const RCT = { modes: { speed: 'Velocidade', avg: 'Média de sorte', avgDiff: 'Média de dificuldade', best: 'Maior share' }, modesD: { speed: 'Vence quem chegar primeiro aos N shares aceitos. Justo entre máquinas iguais (ex.: dois Bitaxe).', avg: 'Cada um minera N shares; vence a maior sorte média por share (dificuldade ÷ pedida, média geométrica). Justo entre máquinas diferentes.', avgDiff: 'Cada um minera N shares; vence a maior média simples da dificuldade dos shares. Um share gigante pesa muito. Justo entre máquinas iguais.', best: 'Cada um minera N shares; vence o maior share em relação à dificuldade pedida.' }, pick: 'Quem corre (2 ou mais)', goal: 'Meta de shares aceitos', mode: 'Como decide', limit: 'tempo limite', hours: 'h', start: '🏁 Largar', cancel: 'Cancelar corrida', again: 'Nova corrida', shares: 'shares', luck: 'sorte média', avgDiff: 'média', best: 'maior', diff: 'diff', running: 'Corrida em andamento', elapsed: 'largou às', endsIn: 'termina em', winner: 'venceu!', noWinner: 'Corrida encerrada sem vencedor', cancelled: 'cancelada', time: 'acabou o tempo', none: 'Nenhum minerador conectado ao proxy agora.', needTwo: 'Escolha pelo menos 2 mineradores.', lanOnly: 'Só dá para largar ou cancelar da rede de casa.', fail: 'Não consegui falar com o proxy.', eta: 'estimativa: ~', etaSlow: 'para o mais lento, pelos shares da última hora', history: 'Últimas corridas', when: 'Quando', who: 'Vencedor', finished: 'chegou', last: 'últimos shares', confirm: 'Cancelar a corrida em andamento?', place: ['🥇', '🥈', '🥉'] };",
    "const RCT = { modes: { speed: 'Speed', avg: 'Average luck', avgDiff: 'Average difficulty', best: 'Biggest share' }, modesD: { speed: 'First to reach N accepted shares wins. Fair between identical machines (e.g. two Bitaxe).', avg: 'Each one mines N shares; the best average luck per share wins (difficulty reached ÷ requested, geometric mean). Fair between different machines.', avgDiff: 'Each one mines N shares; the highest plain average of share difficulty wins. One huge share weighs a lot. Fair between identical machines.', best: 'Each one mines N shares; the biggest share relative to the requested difficulty wins.' }, pick: 'Who races (2 or more)', goal: 'Accepted shares goal', mode: 'How it is decided', limit: 'time limit', hours: 'h', start: '🏁 Start', cancel: 'Cancel race', again: 'New race', shares: 'shares', luck: 'average luck', avgDiff: 'average', best: 'biggest', diff: 'diff', running: 'Race in progress', elapsed: 'started at', endsIn: 'ends in', winner: 'wins!', noWinner: 'Race ended with no winner', cancelled: 'cancelled', time: 'time ran out', none: 'No miner connected to the proxy right now.', needTwo: 'Pick at least 2 miners.', lanOnly: 'Races can only be started or cancelled from the home network.', fail: 'Couldn\\'t reach the proxy.', eta: 'estimate: ~', etaSlow: 'for the slowest, from the last hour of shares', history: 'Recent races', when: 'When', who: 'Winner', finished: 'finished', last: 'latest shares', confirm: 'Cancel the race in progress?', place: ['🥇', '🥈', '🥉'] };"],
  // ---------- cabeçalho e telas fixas
  ['<h2 class="sect">Corrida</h2>', '<h2 class="sect">Race</h2>'],
  ['<html lang="pt-br">', '<html lang="en">'],
  ['<title>Fazenda de Mineração</title>', '<title>Mining Farm</title>'],
  ['<h1>⛏️ Fazenda de <span>Mineração</span></h1>', '<h1>⛏️ Mining <span>Farm</span></h1>'],
  ['<div class="upd" id="upd">carregando…</div>', '<div class="upd" id="upd">loading…</div>'],
  ['<a href="/config#backup" id="verFootLnk">Ver novidades (changelog) →</a>', '<a href="/config#backup" id="verFootLnk">What\'s new (changelog) →</a>'],
  ['title="Configurações"', 'title="Settings"'],
  ["const PLUG_ERR = { selfplug: 'Essa tomada alimenta o próprio servidor: desligue pelo app da tomada', sonoffoffline: 'O Sonoff não respondeu (confira o IP e o modo LAN/DIY)', sonofflan: 'O modo LAN/DIY do Sonoff está desligado', tuyamissing: 'Faltam as credenciais da Tuya em /config', tuyaoffline: 'A tomada está offline na nuvem Tuya (sem Wi-Fi ou sem energia). Confira o app SmartLife', tuyaauth: 'A Tuya recusou o comando' };",
    "const PLUG_ERR = { selfplug: 'This plug powers the server itself: turn it off in the plug app', sonoffoffline: 'The Sonoff did not answer (check the IP and LAN/DIY mode)', sonofflan: 'The Sonoff LAN/DIY mode is off', tuyamissing: 'Tuya credentials are missing in /config', tuyaoffline: 'The plug is offline in the Tuya cloud (no Wi-Fi or no power). Check the SmartLife app', tuyaauth: 'Tuya rejected the command' };"],
  ["const BX_ERR = { nobitaxe: 'Aparelho não cadastrado', unsupported: 'Este firmware não tem essa ação', offline: 'O aparelho não respondeu', timeout: 'O aparelho não respondeu a tempo' };",
    "const BX_ERR = { nobitaxe: 'Miner not registered', unsupported: 'This firmware does not support that action', offline: 'The miner did not answer', timeout: 'The miner did not answer in time' };"],
  ["const PIN_ERR = { wrong: 'PIN errado', nopin: 'SETTINGS_PIN não definido', locked: 'Muitas tentativas erradas. Espere 15 minutos.' };",
    "const PIN_ERR = { wrong: 'Wrong PIN', nopin: 'SETTINGS_PIN is not set', locked: 'Too many wrong tries. Wait 15 minutes.' };"],
  ['<a class="langsw" id="langsw" href="#" title="Switch to English"><b>PT</b> | EN</a>', '<a class="langsw" id="langsw" href="#" title="Mudar para português">PT | <b>EN</b></a>'],
  ['<h2 class="sect">Fazenda</h2>', '<h2 class="sect">Farm</h2>'],
  ['<div class="label">Recorde (Best Difficulty)</div>', '<div class="label">Record (best difficulty)</div>'],
  ['<div class="label">Hashrate da fazenda</div>', '<div class="label">Farm hashrate</div>'],
  ['<div class="label">Chance de bloco por ano</div>', '<div class="label">Block odds per year</div>'],
  ['<div class="label">Shares hoje</div>', '<div class="label">Shares today</div>'],
  ['<span class="dot"></span>ativo <span class="dot quiet"></span>sem share recente <span class="dot unknown"></span>não listado <span class="dot stale"></span>parado',
    '<span class="dot"></span>active <span class="dot quiet"></span>no recent share <span class="dot unknown"></span>not listed <span class="dot stale"></span>stopped'],
  ['<th>Nome</th><th>Hashrate</th><th>Recorde</th><th>Visto há</th>', '<th>Name</th><th>Hashrate</th><th>Record</th><th>Last seen</th>'],
  ['<td colspan="4" class="sub">aguardando dados…</td>', '<td colspan="4" class="sub">waiting for data…</td>'],
  ['Distância até um bloco, em escala logarítmica.', 'Distance to a block, on a log scale.'],
  ['<div class="label">Carteira</div>', '<div class="label">Wallet</div>'],
  ['<div class="label">Valor</div><div class="big" id="wfiat">', '<div class="label">Value</div><div class="big" id="wfiat">'],
  ['<div class="label">Movimentação</div>', '<div class="label">Activity</div>'],
  ['<h2 class="sect">Rede Bitcoin</h2>', '<h2 class="sect">Bitcoin network</h2>'],
  ['<div class="label">Último bloco</div>', '<div class="label">Latest block</div>'],
  ['<div class="label">Ajuste de dificuldade</div>', '<div class="label">Difficulty adjustment</div>'],
  ['<div class="label">Próximo halving</div>', '<div class="label">Next halving</div>'],
  ['<div class="label">Taxa rápida</div>', '<div class="label">Fast fee</div>'],
  ['<div class="label">Prêmio em jogo</div>', '<div class="label">Prize at stake</div>'],
  ['<div class="lead">Se a fazenda achar o próximo bloco, leva</div>', '<div class="lead">If the farm finds the next block, it takes home</div>'],
  ['<div class="label">Máquina do tempo</div>', '<div class="label">Time machine</div>'],
  ['<h2 class="sect">Histórico</h2>', '<h2 class="sect">History</h2>'],
  ['<div class="label">Hashrate da fazenda · últimas 24 h</div>', '<div class="label">Farm hashrate · last 24 h</div>'],
  ['<div class="label">Hall da fama</div>', '<div class="label">Hall of fame</div>'],
  ['<span class="sub">aguardando dados…</span>', '<span class="sub">waiting for data…</span>'],
  ['<div class="label">Evolução do recorde (escala logarítmica)</div>', '<div class="label">Record over time (log scale)</div>'],
  ['<div class="label" id="hLabel">Servidor</div>', '<div class="label" id="hLabel">Server</div>'],
  ['<div class="k">Temperatura</div>', '<div class="k">Temperature</div>'],
  ['<div class="k">Memória</div>', '<div class="k">Memory</div>'],
  ['<div class="k">Ligado há</div>', '<div class="k">Uptime</div>'],
  ['<div class="label">Energia (estimativa)</div>', '<div class="label">Energy (estimate)</div>'],
  ['<div class="label" id="qbL1">Hash do último bloco</div>', '<div class="label" id="qbL1">Latest block hash</div>'],
  ['<div class="label" id="qbL2">Nosso melhor hash</div>', '<div class="label" id="qbL2">Our best hash</div>'],
  ['<div class="label" id="qbL3">Melhor de hoje</div>', '<div class="label" id="qbL3">Best today</div>'],
  ['Cada <b class="z">0</b> a mais na frente deixa o hash 16 vezes mais difícil de achar.', 'Each extra leading <b class="z">0</b> makes the hash 16 times harder to find.'],
  ['<div class="label">Zeros na frente</div>', '<div class="label">Leading zeros</div>'],
  ['<div class="label">O abismo</div>', '<div class="label">The gap</div>'],
  ['<div class="label">Sorte do vencedor</div>', '<div class="label">Winner\'s luck</div>'],
  ['<div class="label">Mais sortudo (15 blocos)</div>', '<div class="label">Luckiest (15 blocks)</div>'],
  ['<div class="label">Régua da dificuldade (escala logarítmica)</div>', '<div class="label">Difficulty ruler (log scale)</div>'],

  // ---------- formatos
  ["const MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];", "const MESES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];"],
  ["const s = [[1e12,'trilhões'],[1e9,'bilhões'],[1e6,'milhões'],[1e3,'mil']];", "const s = [[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']];"],
  ["if (m < 1) return 'agora';", "if (m < 1) return 'now';"],
  ["return nf(d, d < 10 ? 1 : 0) + ' dias';", "return nf(d, d < 10 ? 1 : 0) + ' days';"],
  ["[[1e12, ' tri'], [1e9, ' bi'], [1e6, ' mi'], [1e3, ' mil']]", "[[1e12, ' T'], [1e9, ' B'], [1e6, ' M'], [1e3, ' k']]"],
  ["[[1, '1'], [1e3, 'mil'], [1e6, 'milhão'], [1e9, 'bilhão'], [1e12, 'trilhão'], [1e15, 'quatrilhão']]", "[[1, '1'], [1e3, 'thousand'], [1e6, 'million'], [1e9, 'billion'], [1e12, 'trillion'], [1e15, 'quadrillion']]"],
  ["const medals = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º', '10º'];", "const medals = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];"],

  // ---------- tela da fazenda
  ["'faltam ' + fmtBig(D / f.best) + ' de vezes'", "fmtBig(D / f.best) + ' times to go'"],
  ["' confirmados'", "' confirmed'"],
  ["' não listados'", "' not listed'"],
  ["' parado(s)'", "' stopped'"],
  ["' inativo(s) oculto(s)'", "' inactive hidden'"],
  ["'esconder inativos' : 'mostrar inativos ('", "'hide inactive' : 'show inactive ('"],
  ["' mediu ~' + fmtHash(f.poolHashrate) + ' na última hora (só quem minera lá)'", "' measured ~' + fmtHash(f.poolHashrate) + ' in the last hour (only miners pointed there)'"],
  ["set('odds', '1 em ' + fmtBig(od.perYear)); set('eta', 'tempo esperado: ~' + fmtBig(od.years) + ' de anos');", "set('odds', '1 in ' + fmtBig(od.perYear)); set('eta', 'expected time: ~' + fmtBig(od.years) + ' years');"],
  ["nf(sh.lastHour) + ' na última hora' + (ls ? ' · último: '", "nf(sh.lastHour) + ' in the last hour' + (ls ? ' · latest: '"],
  ["(ago(ls.at) === 'agora' ? 'agora' : 'há ' + ago(ls.at))", "(ago(ls.at) === 'now' ? 'now' : ago(ls.at) + ' ago')"],
  ["'\">último '", "'\">latest '"],
  ["w.state === 'unknown' ? 'não listado' : ago(w.lastSeen)", "w.state === 'unknown' ? 'not listed' : ago(w.lastSeen)"],
  ["'<tr><td colspan=\"4\" class=\"sub\">nenhum worker enviou shares ainda</td></tr>'", "'<tr><td colspan=\"4\" class=\"sub\">no worker has sent shares yet</td></tr>'"],
  ["set('netd', 'Dificuldade da rede: '", "set('netd', 'Network difficulty: '"],
  ["'Saldo indisponível: '", "'Balance unavailable: '"],
  ["' a receber na OCEAN'", "' unpaid at OCEAN'"],
  ["(w.txCount === 1 ? ' transação' : ' transações')", "(w.txCount === 1 ? ' transaction' : ' transactions')"],
  ["' sats pendentes' : 'nada pendente'", "' sats pending' : 'nothing pending'"],

  // ---------- rede
  ["const agoTxt = (t) => { const a = ago(t); return a === 'agora' ? a : 'há ' + a; };", "const agoTxt = (t) => { const a = ago(t); return a === 'now' ? a : a + ' ago'; };"],
  ["'em ~' + dur(n.adj.retargetAt - Date.now()) + ' · faltam ' + nf(n.adj.remainingBlocks) + ' blocos'", "'in ~' + dur(n.adj.retargetAt - Date.now()) + ' · ' + nf(n.adj.remainingBlocks) + ' blocks to go'"],
  ["set('halvB', nf(n.halving.remaining) + ' blocos');", "set('halvB', nf(n.halving.remaining) + ' blocks');"],
  ["' · 3,125 → 1,5625 BTC'", "' · 3.125 → 1.5625 BTC'"],
  ["' BTC: 3,125 de recompensa + ' + nf(n.prize.feesSats / 1e8, 3) + ' em taxas (média dos últimos blocos)'", "' BTC: 3.125 subsidy + ' + nf(n.prize.feesSats / 1e8, 3) + ' in fees (average of recent blocks)'"],
  ["+ '% em 24 h'", "+ '% in 24 h'"],
  ["'Seu recorde de ' + nf(best, 2) + ' já vale um bloco hoje!'", "'Your record of ' + nf(best, 2) + ' is worth a block today!'"],
  ["set('tmBig', '🎉 BLOCO!'); set('tmS', 'confira a carteira');", "set('tmBig', '🎉 BLOCK!'); set('tmS', 'check your wallet');"],
  ["'dificuldade da rede na época: '", "'network difficulty back then: '"],
  ["' · bloco ~'", "' · block ~'"],
  ["' · valeu até '", "' · valid until '"],
  ["'Com o recorde de ' + nf(best, 2) + ', a fazenda teria minerado um bloco em'", "'With the record of ' + nf(best, 2) + ', the farm would have mined a block in'"],
  ["'histórico de dificuldade ainda não carregou'", "'difficulty history has not loaded yet'"],
  ["'Rede indisponível: '", "'Network unavailable: '"],

  // ---------- quase bloco
  ["'Hash do bloco #'", "'Block #'"],
  ["(t.pool ? ' · ' + t.pool : '') + ' · dificuldade ' + diffTxt(t.hashDiff)", "(t.pool ? ' · ' + t.pool : '') + ' · difficulty ' + diffTxt(t.hashDiff)"],
  ["set('qbL2', 'Nosso melhor hash · ' + b.worker + ' · dificuldade '", "set('qbL2', 'Our best hash · ' + b.worker + ' · difficulty '"],
  ["set('qbL2', 'Nosso melhor hash'); set('qbH2', 'o proxy ainda não registrou nenhum hash');", "set('qbL2', 'Our best hash'); set('qbH2', 'the proxy has not recorded any hash yet');"],
  ["set('qbL3', 'Melhor de hoje · ' + d.worker + ' · dificuldade '", "set('qbL3', 'Best today · ' + d.worker + ' · difficulty '"],
  ["set('qbL3', 'Melhor de hoje');", "set('qbL3', 'Best today');"],
  ["'o bloco tem ' + (zb - zo) + ' zeros a mais que o nosso melhor: 16 elevado a ' + (zb - zo) : 'zeros do bloco × zeros do nosso melhor'", "'the block has ' + (zb - zo) + ' more zeros than our best: 16 to the power of ' + (zb - zo) : 'block zeros × our best zeros'"],
  ["'o hash do bloco é isso mais difícil que o nosso recorde ('", "'the block hash is this much harder than our record ('"],
  ["'. No ritmo da fazenda, um hash assim sai a cada ~' + fmtBig(secs / 31557600) + ' de anos.'", "'. At the farm\\'s pace, a hash like that comes up every ~' + fmtBig(secs / 31557600) + ' years.'"],
  ["'além do mínimo da rede (' + fmtBig(t.target) + '). ' + (l < 1.5 ? 'Passou raspando.' : l < 5 ? 'Bloco normal.' : 'Sorte grande.')", "'beyond the network minimum (' + fmtBig(t.target) + '). ' + (l < 1.5 ? 'Just made it.' : l < 5 ? 'A normal block.' : 'Big luck.')"],
  ["set('qbTopS', 'bloco #'", "set('qbTopS', 'block #'"],
  ["[t.target, 'alvo da rede', 'var(--dim)'], [t.hashDiff, 'bloco #'", "[t.target, 'network target', 'var(--dim)'], [t.hashDiff, 'block #'"],

  // ---------- histórico
  ["<b>❤️ Apoiar o projeto</b>", "<b>❤️ Support the project</b>"],
  ["<p class=\"pm-hint\">O HomeMinerProxy é aberto e gratuito. Se ele deixou a sua loteria do bloco mais divertida, uma doação em bitcoin ajuda a manter o projeto.</p>", "<p class=\"pm-hint\">HomeMinerProxy is open and free. If it made your block lottery more fun, a bitcoin donation helps keep the project going.</p>"],
  ["id=\"dnClose\">Fechar</button>", "id=\"dnClose\">Close</button>"],
  ["href=\"#\">Abrir na carteira</a>", "href=\"#\">Open in wallet</a>"],
  ["id=\"dnCopy\">Copiar endereço</button>", "id=\"dnCopy\">Copy address</button>"],
  ["<p class=\"pm-hint dn-foot\">Dá para esconder este item em Configurações → Fazenda.</p>", "<p class=\"pm-hint dn-foot\">You can hide this item in Settings → Farm.</p>"],
  ["const WKT = { click: 'ver as últimas 24 h', loading: 'carregando…', none: 'Sem dados do proxy para este worker (ele minera direto numa pool ou ainda não mandou shares pelo proxy).', acc: 'Shares aceitos', rej: 'Recusados', best: 'Melhor (24 h)', hr: 'Hashrate (24 h)', perHour: 'Shares por hora', bestHour: 'Melhor dificuldade por hora', top: 'Melhores hashes (24 h)', last: 'Últimos shares', ever: 'recorde', online: 'conectado', offline: 'desconectado', noShares: 'nenhum share nas últimas 24 h' };", "const WKT = { click: 'see the last 24 h', loading: 'loading…', none: 'No proxy data for this worker (it mines straight to a pool or has not sent shares through the proxy yet).', acc: 'Accepted shares', rej: 'Rejected', best: 'Best (24 h)', hr: 'Hashrate (24 h)', perHour: 'Shares per hour', bestHour: 'Best difficulty per hour', top: 'Best hashes (24 h)', last: 'Latest shares', ever: 'record', online: 'connected', offline: 'disconnected', noShares: 'no shares in the last 24 h' };"],
  ["<div class=\"pm-btns\"><button type=\"button\" class=\"pm-btn\" id=\"wkClose\">Fechar</button>", "<div class=\"pm-btns\"><button type=\"button\" class=\"pm-btn\" id=\"wkClose\">Close</button>"],
  ["<h2 class=\"sect\">Preço do bitcoin</h2>", "<h2 class=\"sect\">Bitcoin price</h2>"],
  ["<div class=\"pr-chart\" id=\"prChart\"><p class=\"sub\">carregando…</p></div>", "<div class=\"pr-chart\" id=\"prChart\"><p class=\"sub\">loading…</p></div>"],
  ["const PRT = { up: 'subiu', down: 'caiu', since: 'desde', src: 'fonte', updated: 'atualizado', nodata: 'Ainda sem dados de preço (o servidor busca a cada 15 min; precisa de internet).', r: { d1: '24 h', d7: '7 dias', d30: '30 dias', y1: '1 ano' } };", "const PRT = { up: 'up', down: 'down', since: 'since', src: 'source', updated: 'updated', nodata: 'No price data yet (the server fetches it every 15 min; it needs internet).', r: { d1: '24 h', d7: '7 days', d30: '30 days', y1: '1 year' } };"],
  ["<button type=\"button\" data-r=\"y1\">1A</button>", "<button type=\"button\" data-r=\"y1\">1Y</button>"],
  ["<h2 class=\"sect\">Notícias</h2>", "<h2 class=\"sect\">News</h2>"],
  ["<div class=\"nw-list\" id=\"nwList\"><p class=\"sub\">carregando…</p></div>", "<div class=\"nw-list\" id=\"nwList\"><p class=\"sub\">loading…</p></div>"],
  ["const NWT = { all: 'todas', updated: 'atualizado', off: 'fora do ar', none: 'Ainda sem notícias (o servidor busca a cada 30 min; precisa de internet).' };", "const NWT = { all: 'all', updated: 'updated', off: 'down', none: 'No news yet (the server fetches every 30 min; it needs internet).' };"],
  ["const DN = { copied: 'Endereço copiado. Obrigado! 🧡', select: 'Selecionado: use Ctrl+C / Copiar.' };", "const DN = { copied: 'Address copied. Thank you! 🧡', select: 'Selected: use Ctrl+C / Copy.' };"],
  ["id=\"cxSound\" title=\"Som dos recordes\">", "id=\"cxSound\" title=\"Record sound\">"],
  ["const SND = { on: 'Som dos recordes: ligado', off: 'Som dos recordes: desligado' };", "const SND = { on: 'Record sound: on', off: 'Record sound: off' };"],
  ['<button type="button" class="pm-btn pm-ok" id="enPinOk">Confirmar</button>', '<button type="button" class="pm-btn pm-ok" id="enPinOk">Confirm</button>'],
  ['<button type="button" class="pm-btn" id="enPinCancel">Cancelar</button>', '<button type="button" class="pm-btn" id="enPinCancel">Cancel</button>'],
  ['<b>Digite o PIN para continuar</b><p class="pm-hint">O mesmo PIN das Configurações.</p>', '<b>Type the PIN to continue</b><p class="pm-hint">The same PIN as in Settings.</p>'],
  ["'coletando dados… o gráfico aparece em alguns minutos'", "'collecting data… the chart shows up in a few minutes'"],
  ["'o gráfico aparece depois do primeiro recorde registrado'", "'the chart shows up after the first recorded record'"],
  ["'<li><span></span><span class=\"sub\">nenhum recorde ainda</span></li>'", "'<li><span></span><span class=\"sub\">no records yet</span></li>'"],
  ["(h.worker || 'Máquina') + ' · saúde'", "(h.worker || 'Machine') + ' · health'"],
  ["set('enC', money(e.costMonth) + '/mês');", "set('enC', money(e.costMonth) + '/month');"],
  ["' kWh/mês · '", "' kWh/month · '"],
  ["const label = p.name || (p.worker && p.worker !== '*' ? p.worker : 'Tomada');", "const label = p.name || (p.worker && p.worker !== '*' ? p.worker : 'Plug');"],
  ["const pState = p.on === false ? 'desligada' : 'ligada';", "const pState = p.on === false ? 'off' : 'on';"],
  ["b1.textContent = p.on === false ? 'Ligar' : 'Desligar';", "b1.textContent = p.on === false ? 'Turn on' : 'Turn off';"],
  ["b2.textContent = 'Reiniciar';", "b2.textContent = 'Reboot';"],
  ["set('enPinMsg', errs[r.error] || PIN_ERR[r.error] || r.error || 'erro');", "set('enPinMsg', errs[r.error] || PIN_ERR[r.error] || r.error || 'error');"],
  ["} catch (_) { set('enPinMsg', 'erro'); }", "} catch (_) { set('enPinMsg', 'error'); }"],
  ["'por uma chance de 1 em ' + fmtBig(od.perYear) + ' por ano 😄'", "'for a 1 in ' + fmtBig(od.perYear) + ' chance per year 😄'"],

  // ---------- narrador
  ["'Ser atingido por um raio este ano é ' + fmtBig(raio) + ' vezes mais provável.'", "'Getting struck by lightning this year is ' + fmtBig(raio) + ' times more likely.'"],
  ["if (mega > 1) out.push('Uma aposta na Mega-Sena é ' + nf(mega) + ' vezes mais provável que o nosso bloco.');", "if (mega > 1) out.push('Winning the Powerball jackpot is ' + nf(mega) + ' times more likely than our block.');"],
  ["const MEGA = 50063860;    // Mega-Sena, aposta simples de 6 números", "const MEGA = 292201338;   // Powerball jackpot, single ticket"],
  ["'Tempo esperado pro bloco: ' + fmtBig(od.years) + ' de anos. Paciência.'", "'Expected time to a block: ' + fmtBig(od.years) + ' years. Patience.'"],
  ["'Faltam só ' + fmtBig(f.difficulty / f.best) + ' de vezes. Já já sai.'", "'Only ' + fmtBig(f.difficulty / f.best) + ' times to go. Any minute now.'"],
  ["'Luz: ' + money(e.costMonth) + '/mês. Lucro: ' + money(0) + '. Negócio impecável.'", "'Power: ' + money(e.costMonth) + '/month. Profit: ' + money(0) + '. Flawless business.'"],
  ["'Se o bloco sair, a conta de luz fica paga por ' + fmtBig(anos) + ' anos.'", "'If the block comes, the power bill is paid for ' + fmtBig(anos) + ' years.'"],
  ["out.push('O ' + wk.name + ' está parado há ' + ago(wk.lastSeen) + '. Pediu demissão?');", "out.push(wk.name + ' has been stopped for ' + ago(wk.lastSeen) + '. Did it quit?');"],
  ["out.push('O ' + wk.name + ' está quieto ' + (ago(wk.lastSeen) === 'agora' ? 'agora' : 'há ' + ago(wk.lastSeen)) + '. Deve estar pensando.');", "out.push(wk.name + ' is quiet ' + (ago(wk.lastSeen) === 'now' ? 'right now' : 'for ' + ago(wk.lastSeen)) + '. Must be thinking.');"],
  ["out.push('O ' + wk.name + ' trabalha em silêncio. A pool nem sabe que ele existe.');", "out.push(wk.name + ' works in silence. The pool doesn\\'t even know it exists.');"],
  ["'O Odroid é de 2016 e segue minerando. Respeita o vovô.'", "'The Odroid is from 2016 and still mining. Respect your elders.'"],
  ["' lidera o hall da fama com ' + nf(hall[0].value, 2) + '. Os outros que lutem.'", "' leads the hall of fame with ' + nf(hall[0].value, 2) + '. The others can try harder.'"],
  ["if (j.championship && j.championship.leader) out.push('🏆 ' + j.championship.leader.name + ' lidera o campeonato da semana. Quem vai buscar?');", "if (j.championship && j.championship.leader) out.push('🏆 ' + j.championship.leader.name + ' leads the weekly championship. Who will catch up?');"],
  ["out.push('Em ' + mesAno(tm.from * 1000) + ' a gente seria milionário. Erramos de década.');", "out.push('In ' + mesAno(tm.from * 1000) + ' we would be millionaires. Wrong decade.');"],
  ["(h.worker || 'O servidor') + ' a ' + tmp(h.tempC) + '. O cooler merece um aumento.'", "(h.worker || 'The server') + ' at ' + tmp(h.tempC) + '. The cooler deserves a raise.'"],
  ["(h.worker || 'O servidor') + ' a ' + tmp(h.tempC) + '. Alguém traz um ventilador?'", "(h.worker || 'The server') + ' at ' + tmp(h.tempC) + '. Someone bring a fan?'"],
  ["'Já foram ' + nf(sh) + ' shares hoje. Nenhum virou bloco. Ainda.'", "nf(sh) + ' shares today. None became a block. Yet.'"],
  ["'Saldo: ' + money(v) + (v < 6 ? '. Dá pra um cafezinho? Não.' : '. Dá pra um pão de queijo, no máximo.')", "'Balance: ' + money(v) + (v < 6 ? '. Enough for a coffee? No.' : '. A donut, at most.')"],
  ["'Faltam ' + nf(n.halving.remaining) + ' blocos pro halving. Aí o prêmio cai pela metade.'", "nf(n.halving.remaining) + ' blocks until the halving. Then the prize drops by half.'"],
  ["'Nenhum bloco encontrado hoje. Igual a ontem. E anteontem.'", "'No block found today. Same as yesterday. And the day before.'"],
  ["'Mineração: o único esporte em que perder é o resultado esperado.'", "'Mining: the only sport where losing is the expected outcome.'"],

  // ---------- comemoração
  ["const JOKES = ['Pode chamar a imprensa.', 'O bloco está logo ali. (Não está.)', 'Isso merece um print pro grupo.',\n  'Os bancos estão preocupados.', 'Satoshi ficaria orgulhoso. Talvez.'];",
    "const JOKES = ['Call the press.', 'The block is right there. (It is not.)', 'Screenshot this for the group chat.',\n  'The banks are worried.', 'Satoshi would be proud. Maybe.'];"],
  ["r.worker && r.worker !== '—' ? r.worker : 'A fazenda'", "r.worker && r.worker !== '—' ? r.worker : 'The farm'"],
  ["r.test ? 'Teste da comemoração' : (r.farm ? 'Fazenda de mineração' : 'Recorde pessoal')", "r.test ? 'Celebration test' : (r.farm ? 'Mining farm' : 'Personal record')"],
  ["r.farm ? 'NOVO RECORDE!' : 'Recorde do ' + who + '!'", "r.farm ? 'NEW RECORD!' : who + '\\'s record!'"],
  ["who + ' fez o melhor hash da fazenda' + (prev ? ' (antes: '", "who + ' made the farm\\'s best hash' + (prev ? ' (before: '"],
  ["'Faltam só ' + fmtBig(D / r.value) + ' de vezes.'", "'Only ' + fmtBig(D / r.value) + ' times to go.'"],

  // ---------- estado da conexão
  ["'API da public-pool fora do ar — shares e recordes seguem ao vivo pelo proxy.'", "'public-pool API is down — shares and records keep coming live through the proxy.'"],
  ["'Pool instável (' + j.error + ') — mostrando dados de ' + (j.okAt ? hora(j.okAt) : '–') + ', tentando de novo…'", "'Pool unstable (' + j.error + ') — showing data from ' + (j.okAt ? hora(j.okAt) : '–') + ', retrying…'"],
  ["set('upd', 'atualizado '", "set('upd', 'updated '"],
  ["'Sem conexão com o servidor local.'", "'No connection to the local server.'"],
  ["'🕒 Acertando o relógio pela internet antes de começar (placas sem bateria ligam com a hora errada)…'", "'🕒 Setting the clock from the internet before starting (boards without a battery boot with the wrong time)…'"],
  ["'🕒 O relógio não acertou pela internet: datas do histórico podem sair erradas. Confira a conexão.'", "'🕒 The clock did not sync from the internet: history dates may be wrong. Check the connection.'"],
  ["' fora do ar desde ' + hora(f.since) +\n      (f.active ? ' — mineradores da porta ' + f.listen + ' na reserva ' + f.active : ' — sem reserva no ar na porta ' + f.listen)",
    "' down since ' + hora(f.since) +\n      (f.active ? ' — miners on port ' + f.listen + ' moved to backup ' + f.active : ' — no backup available on port ' + f.listen)"],
  ["' voltou às ' + hora(f.since) + ' — os mineradores da porta ' + f.listen + ' voltam para ela quando ficar estável'", "' came back at ' + hora(f.since) + ' — miners on port ' + f.listen + ' return to it once it is stable'"],
  ["(m.why === 'restart' ? ' não reconectou depois do reinício do proxy' : ' não reconectou depois da troca de pool') +\n      ' (desde ' + hora(m.since) + '). Tire da tomada e ligue de novo.'", "(m.why === 'restart' ? ' did not reconnect after the proxy restart' : ' did not reconnect after the pool switch') +\n      ' (since ' + hora(m.since) + '). Unplug it and plug it back in.'"],
  ["celebrate({ worker: 'teste',", "celebrate({ worker: 'test',"],

  // ---------- sorte
  ['<h2 class="sect">Sorte</h2>', '<h2 class="sect">Luck</h2>'],
  ['<div class="label">Medidor de sorte</div>', '<div class="label">Luck meter</div>'],
  ['<div class="lead">Melhor share de cada worker comparado com o esperado para o trabalho que ele fez.</div>', '<div class="lead">Each worker\'s best share compared with what its work should have produced.</div>'],
  ['<th>Worker</th><th>Melhor</th><th>Esperado</th><th>Sorte</th>', '<th>Worker</th><th>Best</th><th>Expected</th><th>Luck</th>'],
  ['aguardando shares pelo proxy…', 'waiting for shares through the proxy…'],
  ['<div class="label">Distribuição dos shares</div>', '<div class="label">Share distribution</div>'],
  ['Cada faixa tem metade dos shares da anterior, como a matemática prevê. É a prova de que a loteria é justa.', 'Each band holds half the shares of the one before, just as the math predicts. Proof that the lottery is fair.'],
  ['<span class="sub lk-p">melhor que \' + pct + \'% das fazendas iguais</span>', '<span class="sub lk-p">luckier than \' + pct + \'% of identical farms</span>'],
  ['os shares aparecem aqui conforme chegam pelo proxy', 'shares show up here as they arrive through the proxy'],
  ['dificuldade do share ÷ alvo da pool · barras: shares reais · tracejado: teoria', 'share difficulty ÷ pool target · bars: real shares · dashed: theory'],
  ['<div class="label">🏆 Campeonato da semana</div>', '<div class="label">🏆 Weekly championship</div>'],
  ['<div class="lead" id="chLead">Ranking da semana por sorte relativa (melhor share ÷ esperado), do vovô ao ASIC.</div>', '<div class="lead" id="chLead">Weekly ranking by relative luck (best share ÷ expected), from grandpa to ASIC.</div>'],
  ['<div class="label">🎖️ Conquistas <span id="achCnt" class="sub"></span></div>', '<div class="label">🎖️ Achievements <span id="achCnt" class="sub"></span></div>'],
  ["sp2.textContent = 'nenhum share na semana ainda';", "sp2.textContent = 'no shares this week yet';"],
  ["const cMedals = ['🏆', '🥈', '🥉', '4º', '5º'];", "const cMedals = ['🏆', '🥈', '🥉', '4th', '5th'];"],
  ["set('chLast', lw ? 'Campeão da semana passada: 🏆 ' + lw.name + ' (' + (lw.factor != null ? nf(lw.factor, 2) + '× · ' : '') + diffTxt(lw.best) + ')' : '');", "set('chLast', lw ? 'Last week\\'s champion: 🏆 ' + lw.name + ' (' + (lw.factor != null ? nf(lw.factor, 2) + '× · ' : '') + diffTxt(lw.best) + ')' : '');"],

  // ---------- bilhete do dia
  ['<a class="ticket-btn" id="ticketBtn" href="#">🎟️ Bilhete do dia</a>', '<a class="ticket-btn" id="ticketBtn" href="#">🎟️ Today\'s ticket</a>'],
  ['<h2 class="sect">Quase bloco <a', '<h2 class="sect">Almost a block <a'],
  ['<button class="main" id="ticketShare">Compartilhar</button><button id="ticketSave">Baixar imagem</button><button id="ticketClose">Fechar</button>',
    '<button class="main" id="ticketShare">Share</button><button id="ticketSave">Download image</button><button id="ticketClose">Close</button>'],
  ["'⛏️ BILHETE DE LOTERIA DO BITCOIN'", "'⛏️ BITCOIN LOTTERY TICKET'"],
  ["'Melhor hash do dia · '", "'Best hash of the day · '"],
  ["text('dificuldade ' + diffTxt(b.diff)", "text('difficulty ' + diffTxt(b.diff)"],
  ["hz + ' zeros na frente'", "hz + ' leading zeros'"],
  ["'o bloco #' + nf(t.height) + ' tinha ' + zb + ' zeros'", "'block #' + nf(t.height) + ' had ' + zb + ' zeros'"],
  ["'faltaram ' + (zb - hz) + ' zeros: ' + fmtBig(t.hashDiff / b.diff) + ' de vezes mais difícil'", "(zb - hz) + ' zeros short: ' + fmtBig(t.hashDiff / b.diff) + ' times harder'"],
  ["won ? 'PREMIADO! 🎉' : 'NÃO PREMIADO'", "won ? 'WINNER! 🎉' : 'NOT A WINNER'"],
  ["'Mineração solo em casa: a loteria mais lenta do mundo.'", "'Home solo mining: the slowest lottery in the world.'"],
  ["'Dá para jogar também, é de graça e de código aberto:'", "'You can play too. It is free and open source:'"],
  ["'Meu bilhete de loteria do Bitcoin de hoje ⛏️ github.com/Modanez/HomeMinerProxy'", "'My Bitcoin lottery ticket for today ⛏️ github.com/Modanez/HomeMinerProxy'"],
  ["'bilhete-' + new Date()", "'ticket-' + new Date()"],
  ["const pScoreMap = { great: 'ótimo', good: 'bom', poor: 'ruim' };", "const pScoreMap = { great: 'great', good: 'good', poor: 'poor' };"],
  ["' · Ping da pool: '", "' · Pool ping: '"],
  ["'Eficiência: '", "'Efficiency: '"],
  ["' sessão(ões)'", "' session(s)'"],
  ['<li>nenhum evento ainda</li>', '<li>no events yet</li>'],
  ["': offline na nuvem Tuya'", "': offline in the Tuya cloud'"],
  ['recusados pela pool: stale = job vencido, duplicado = share repetido', 'rejected by the pool: stale = expired job, duplicate = repeated share'],
  ["' · duplicado '", "' · duplicate '"],
  ['Eventos recentes</summary>', 'Recent events</summary>'],
  ["' no ar · '", "' up · '"],
  ["' · fila '", "' · queue '"],
];

// Gera a página no idioma, moeda e tema pedidos (o resultado é guardado em cache por quem chama)
function localizePage(page, lang, currency, theme = 'obsidian') {
  const th = ['obsidian', 'ocean', 'neon', 'gold', 'latte'].includes(theme) ? theme : 'obsidian';
  let out = page
    .replace('<body data-theme="obsidian">', `<body data-theme="${th}">`)
    .replace("const LOC = '__LOC__', CUR = '__CUR__';", `const LOC = '${LOCALES[lang] || LOCALES.en}', CUR = '${currency}';`);
  if (lang === 'en') for (const [pt, en] of EN) out = out.split(pt).join(en);
  return out;
}

// Textos do widget (/api/widget)
const WIDGET = {
  pt: { big: [[1e12, 'tri'], [1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']], times: ' de vezes', oneIn: '1 em ', ping: { great: 'ótimo', good: 'bom', poor: 'ruim' } },
  en: { big: [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']], times: ' times to go', oneIn: '1 in ', ping: { great: 'great', good: 'good', poor: 'poor' } },
};

module.exports = { pickLang, localizePage, EN, LOCALES, WIDGET };
