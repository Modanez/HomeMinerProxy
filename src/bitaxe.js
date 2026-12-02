// Bitaxe pela API local do AxeOS (ESP-Miner): leitura da telemetria de cada aparelho.
// A API é HTTP sem senha na porta 80 e só responde a IPs privados, então só o servidor da fazenda fala
// com ela; quem está fora de casa usa o painel (Tailscale). Esta fase só LÊ: GET /api/system/info.
// Unidades do AxeOS: hashrate em GH/s, tensões em mV, corrente em mA, temperaturas em °C, potência em W.
// O firmware 2.15 trocou os campos de pool (stratumURL…) por uma lista "pools": aceitamos os dois.

const http = require('http');
const net = require('net');

const NAME_RE = /^[\w.\-]{1,32}$/;
const HOST_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.local$/i;

// Só endereços da rede de casa: 10/8, 172.16/12, 192.168/16 ou um nome .local
// (nos testes, BITAXE_ALLOW_LOOPBACK=1 libera 127.0.0.1:PORTA para o Bitaxe falso)
function splitHost(h) {
  const m = String(h || '').trim().match(/^(127\.0\.0\.1):(\d{2,5})$/);
  return m && process.env.BITAXE_ALLOW_LOOPBACK === '1' ? { host: m[1], port: Number(m[2]), test: true } : { host: String(h || '').trim(), port: 80 };
}
function isPrivateHost(h) {
  if (splitHost(h).test) return true;
  const s = String(h || '').trim();
  if (HOST_RE.test(s)) return true;
  if (!net.isIPv4(s)) return false;
  const [a, b] = s.split('.').map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

// "bitaxe1=192.168.0.140, bitaxe2=192.168.0.141" → [{ name, host }]; null se algo não vale
function parseList(v) {
  const s = String(v || '').trim();
  if (!s) return [];
  const out = [];
  for (const part of s.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^([^=\s]+)\s*=\s*(\S+)$/);
    if (!m || !NAME_RE.test(m[1]) || !isPrivateHost(m[2])) return null;
    if (out.some((x) => x.name === m[1] || x.host === m[2])) return null;
    out.push({ name: m[1], host: m[2] });
  }
  return out.length <= 16 ? out : null;
}

function getJson(host, path, timeoutMs = 5000) {
  return new Promise((resolve) => {
    if (!isPrivateHost(host)) return resolve({ ok: false, error: 'host' });
    const t = splitHost(host);
    const req = http.get({ host: t.host, port: t.port, path, timeout: timeoutMs, headers: { Accept: 'application/json' } }, (res) => {
      let b = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { b += c; if (b.length > 256e3) req.destroy(); });
      res.on('end', () => {
        if (res.statusCode !== 200) return resolve({ ok: false, error: 'http' + res.statusCode });
        try { resolve({ ok: true, json: JSON.parse(b) }); } catch (_) { resolve({ ok: false, error: 'json' }); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (e) => resolve({ ok: false, error: /timeout/.test(e.message) ? 'timeout' : 'offline' }));
  });
}

const num = (v) => { if (v == null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
// bestDiff vem como número ou como texto com sufixo ("4.29G") conforme a versão
function parseDiff(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const m = String(v || '').trim().match(/^([\d.]+)\s*([kMGTPE]?)$/i);
  if (!m) return null;
  const mult = { '': 1, k: 1e3, m: 1e6, g: 1e9, t: 1e12, p: 1e15, e: 1e18 }[m[2].toLowerCase()];
  return Number(m[1]) * mult;
}
const ghs = (v) => { const n = num(v); return n != null ? n * 1e9 : null; };
function parseDomains(j) {
  const asics = j && j.hashrateMonitor && j.hashrateMonitor.asics;
  if (!Array.isArray(asics) || !asics.length) return null;
  const out = [];
  for (const a of asics) {
    if (!a || !Array.isArray(a.domains)) continue;
    for (const v of a.domains) {
      const h = ghs(v);
      if (h != null) out.push(h);
    }
  }
  return out.length ? out : null;
}

// Separa "[proto://]host[:porta]" de pools do NMMiner ("192.168.0.10:3335", "stratum+tcp://...", ou "N/A:0" no boot)
function splitPoolUrl(u) {
  const s = String(u || '').trim();
  if (!s || /^n\/a(?::0)?$/i.test(s)) return { url: null, port: null };
  const m = /^(?:[a-z+]+:\/\/)?\[?([^\]\s/:]+)\]?(?::(\d+))?/i.exec(s);
  if (!m || /^n\/a$/i.test(m[1])) return { url: null, port: null };
  const port = m[2] ? Number(m[2]) : null;
  return { url: m[1], port: port > 0 ? port : null };
}
// o nome do worker é o que vem depois do ponto no usuário (endereço.bitaxe1)
// "endereço.worker#grupo" (SOLO Group): o grupo não faz parte do nome do worker
function workerOf(user) {
  const u = String(user || '').split('#')[0];
  return u.includes('.') ? u.slice(u.lastIndexOf('.') + 1) || null : null;
}

const isNMMiner = (j) => !!(j && typeof j === 'object' && j.identity && typeof j.identity === 'object' && j.miner && typeof j.miner === 'object');

// Pool em uso: campos da 2.14 (stratumURL/stratumUser/isUsingFallbackStratum) ou lista "pools" da 2.15
function poolOf(j) {
  const fallback = !!Number(j.isUsingFallbackStratum);
  if (Array.isArray(j.pools) && j.pools.length) {
    const idx = fallback ? num(j.secondaryPoolIndex) : num(j.primaryPoolIndex);
    const p = j.pools[idx != null && j.pools[idx] ? idx : 0] || {};
    return { url: p.url || p.stratumURL || null, port: num(p.port ?? p.stratumPort), user: p.user || p.stratumUser || null, fallback };
  }
  return fallback
    ? { url: j.fallbackStratumURL || null, port: num(j.fallbackStratumPort), user: j.fallbackStratumUser || null, fallback }
    : { url: j.stratumURL || null, port: num(j.stratumPort), user: j.stratumUser || null, fallback };
}

function normalizeNMMiner(j) {
  const id = j.identity || {};
  const m = j.miner || {};
  const st = j.stratum || {};
  const temps = j.temps || {};
  const sp = splitPoolUrl(st.url);
  return {
    kind: 'nmminer',
    model: id.hwModel || 'NMMiner',
    board: id.boardVersion || null,
    version: id.fwVersion || null,
    hostname: id.hostName || null,
    ip: [id.ipv4, id.ip].find((v) => typeof v === 'string' && /^\d{1,3}(\.\d{1,3}){3}$/.test(v)) || null,
    hashRate: ghs(m.hashRate),
    hashRate1m: null,
    hashRate10m: null,
    hashRate1h: null,
    expected: null,
    tempC: num(temps.asic),
    vrTempC: num(temps.vcore) || null,
    watts: null,
    volts: null,
    nominalVolts: null,
    amps: null,
    jth: null,
    freqMhz: null,
    coreMv: null,
    domains: null,
    errorPct: null,
    fanPct: null,
    fanRpm: null,
    autoFan: null,
    tempTarget: null,
    sharesAccepted: num(m.sAccepted),
    sharesRejected: num(m.sRejected),
    bestDiff: parseDiff(m.bestDiffEver),
    bestSessionDiff: parseDiff(m.bestDiffSession),
    uptimeS: num(m.uptimeSeconds),
    resetReason: null,
    rssi: num(id.rssi),
    pool: { url: sp.url, port: sp.port, fallback: false },
    worker: workerOf(st.user),
    responseMs: null,
    paused: false,
    overheat: false,
    powerFault: false,
    hardwareFault: false,
    blockFound: false,
  };
}

// /api/system/info → unidades fixas (H/s, °C, W, V, A, MHz, %) e nomes nossos
function normalize(j) {
  if (!j || typeof j !== 'object') return null;
  if (isNMMiner(j)) return normalizeNMMiner(j);
  const pool = poolOf(j);
  const hashRate = ghs(j.hashRate);
  const power = num(j.power);
  return {
    kind: 'axeos',
    model: j.ASICModel || null,
    board: j.boardVersion || null,
    version: j.version || null,
    hostname: j.hostname || null,
    // IP que o próprio AxeOS informa (2.x): o link abre por ele, porque nome .local não resolve em todo celular
    ip: [j.ipv4, j.ip].find((v) => typeof v === 'string' && /^\d{1,3}(\.\d{1,3}){3}$/.test(v)) || null,
    hashRate,
    hashRate1m: ghs(j.hashRate_1m),
    hashRate10m: ghs(j.hashRate_10m),
    hashRate1h: ghs(j.hashRate_1h),
    expected: ghs(j.expectedHashrate),
    tempC: num(j.temp),
    vrTempC: num(j.vrTemp) || null,   // 0 = placa sem sensor no regulador
    watts: power,
    volts: num(j.voltage) != null ? num(j.voltage) / 1000 : null,
    nominalVolts: num(j.nominalVoltage),
    amps: num(j.current) != null ? num(j.current) / 1000 : null,
    jth: power && hashRate ? power / (hashRate / 1e12) : null,
    freqMhz: num(j.frequency),
    coreMv: num(j.coreVoltageActual) ?? num(j.coreVoltage),
    domains: parseDomains(j),
    errorPct: num(j.errorPercentage),
    fanPct: num(j.fanspeed),
    fanRpm: num(j.fanrpm),
    autoFan: j.autofanspeed != null ? !!Number(j.autofanspeed) : null,
    tempTarget: num(j.temptarget),
    sharesAccepted: num(j.sharesAccepted),
    sharesRejected: num(j.sharesRejected),
    bestDiff: parseDiff(j.bestDiff),
    bestSessionDiff: parseDiff(j.bestSessionDiff),
    uptimeS: num(j.uptimeSeconds),
    resetReason: j.resetReason || null,
    rssi: num(j.wifiRSSI),
    pool: { url: pool.url, port: pool.port, fallback: pool.fallback },
    // o nome do worker é o que vem depois do ponto no usuário (endereço.bitaxe1)
    // "endereço.worker#grupo" (SOLO Group): o grupo não faz parte do nome do worker
    worker: workerOf(pool.user),
    responseMs: num(j.responseTime),
    paused: !!j.miningPaused,
    overheat: !!Number(j.overheat_mode),
    powerFault: !!j.power_fault,
    hardwareFault: !!j.hardware_fault,
    blockFound: !!Number(j.blockFound),
  };
}

async function info(host, timeoutMs) {
  const r = await getJson(host, '/api/system/info', timeoutMs);
  if (!r.ok) return r;
  const d = normalize(r.json);
  return d && (d.model || d.hashRate != null) ? { ok: true, data: d, raw: r.json } : { ok: false, error: 'notbitaxe' };
}

// Scoreboard do AxeOS (2.14+): os 20 melhores shares que o próprio Bitaxe achou, guardados nele (sobrevivem ao
// reinício). GET /api/system/scoreboard → [{ rank, since (segundos atrás), difficulty, … }]. Firmware antigo: 404.
function normalizeScoreboard(list, now = Date.now()) {
  if (!Array.isArray(list)) return null;
  return list.map((e, i) => {
    const diff = parseDiff(e && e.difficulty);
    const since = Number(e && e.since);
    return diff > 0 ? { rank: Number(e.rank) || i + 1, diff, at: Number.isFinite(since) && since >= 0 ? now - since * 1000 : null } : null;
  }).filter(Boolean).sort((a, b) => b.diff - a.diff).slice(0, 20).map((e, i) => ({ ...e, rank: i + 1 }));
}
async function scoreboard(host, timeoutMs) {
  const r = await getJson(host, '/api/system/scoreboard', timeoutMs);
  if (!r.ok) return r;
  const list = normalizeScoreboard(Array.isArray(r.json) ? r.json : r.json && (r.json.scoreboard || r.json.entries));
  return list ? { ok: true, list } : { ok: false, error: 'noscoreboard' };
}

// Configuração de pools do NMMiner (/api/setting/mining) para detectar fallback e apontar para o proxy
async function miningSettings(host, timeoutMs) {
  const r = await getJson(host, '/api/setting/mining', timeoutMs);
  if (!r.ok) return r;
  const j = r.json;
  if (!j || typeof j !== 'object' || (!('PrimaryPool' in j) && !('SecondaryPool' in j))) return { ok: false, error: 'nomining' };
  const primary = { ...splitPoolUrl(j.PrimaryPool), user: j.PrimaryAddress || null };
  const secondary = { ...splitPoolUrl(j.SecondaryPool), user: j.SecondaryAddress || null };
  return { ok: true, primary, secondary, raw: j };
}

// NMMiner fica preso na pool secundária até reiniciar: detecta comparando a pool ativa com /api/setting/mining
function nmminerFallback(pool, mining) {
  if (!pool || !pool.url || !mining || !mining.secondary || !mining.secondary.url) return false;
  const sameEndpoint = (a, b) => a && b && a.url === b.url && (!a.port || !b.port || Number(a.port) === Number(b.port));
  return sameEndpoint(pool, mining.secondary) && !sameEndpoint(pool, mining.primary);
}

// ---------------------------------------------------------------- ações (fase 3)
// Só uma lista fechada de ações e de campos: overclock (frequência, tensão), firmware e Wi-Fi do Bitaxe ficam de fora.
function request(host, method, path, body, timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (!isPrivateHost(host)) return resolve({ ok: false, error: 'host' });
    const t = splitHost(host);
    const data = body != null ? JSON.stringify(body) : '';
    const req = http.request({ host: t.host, port: t.port, path, method, timeout: timeoutMs,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode >= 200 && res.statusCode < 300 ? { ok: true }
        : { ok: false, error: res.statusCode === 404 || res.statusCode === 405 ? 'unsupported' : 'http' + res.statusCode }));
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    // reiniciar derruba a conexão antes da resposta: para "restart" isso também é sucesso
    req.on('error', (e) => resolve(path.endsWith('/restart') && /socket hang up|ECONNRESET/.test(e.message) ? { ok: true } : { ok: false, error: /timeout/.test(e.message) ? 'timeout' : 'offline' }));
    req.end(data);
  });
}
const SIMPLE = { restart: '/api/system/restart', identify: '/api/system/identify', pause: '/api/system/pause', resume: '/api/system/resume' };
const simpleAction = (host, action) => (SIMPLE[action] ? request(host, 'POST', SIMPLE[action]) : Promise.resolve({ ok: false, error: 'action' }));

// Fan: automático com temperatura-alvo (50–70 °C) ou velocidade fixa (20–100%)
function fanPatch(p) {
  if (p && p.auto) {
    const t = Number(p.temptarget);
    return Number.isInteger(t) && t >= 50 && t <= 70 ? { autofanspeed: 1, temptarget: t } : null;
  }
  const f = Number(p && p.fanspeed);
  return Number.isInteger(f) && f >= 20 && f <= 100 ? { autofanspeed: 0, fanspeed: f } : null;
}

// Pool principal e reserva, no formato do aparelho: NMMiner (PrimaryPool/SecondaryPool), 2.15 ("pools") ou 2.14 (stratum*)
const stratumUrl = (v) => `stratum+tcp://${v.url}${v.port ? ':' + v.port : ''}`;
function poolPatch(raw, main, backup) {
  if (raw && ('PrimaryPool' in raw || 'SecondaryPool' in raw || isNMMiner(raw))) {
    const out = { PrimaryPool: stratumUrl(main), PrimaryAddress: main.user, PrimaryPassword: 'x' };
    if (backup) Object.assign(out, { SecondaryPool: stratumUrl(backup), SecondaryAddress: backup.user, SecondaryPassword: 'x' });
    return out;
  }
  if (Array.isArray(raw && raw.pools) && raw.pools.length) {
    const pools = raw.pools.map((p) => ({ ...p }));
    const pi = num(raw.primaryPoolIndex) ?? 0, si = num(raw.secondaryPoolIndex) ?? (pi === 0 ? 1 : 0);
    const set = (i, v) => { while (pools.length <= i) pools.push({}); pools[i] = { ...pools[i], url: v.url, port: v.port, user: v.user, password: 'x' }; };
    set(pi, main); if (backup) set(si, backup);
    return { pools };
  }
  const out = { stratumURL: main.url, stratumPort: main.port, stratumUser: main.user, stratumPassword: 'x' };
  if (backup) Object.assign(out, { fallbackStratumURL: backup.url, fallbackStratumPort: backup.port, fallbackStratumUser: backup.user, fallbackStratumPassword: 'x' });
  return out;
}
// Confere na releitura se a pool principal ficou como pedimos (o AxeOS ignora chave errada em silêncio)
function poolMatches(raw, main) {
  if (!raw) return false;
  if ('PrimaryPool' in raw || 'SecondaryPool' in raw) {
    const sp = splitPoolUrl(raw.PrimaryPool);
    return sp.url === main.url && Number(sp.port) === Number(main.port) && raw.PrimaryAddress === main.user;
  }
  if (Array.isArray(raw.pools) && raw.pools.length) {
    const p = raw.pools[num(raw.primaryPoolIndex) ?? 0] || {};
    return (p.url || p.stratumURL) === main.url && Number(p.port ?? p.stratumPort) === main.port && (p.user || p.stratumUser) === main.user;
  }
  return raw.stratumURL === main.url && Number(raw.stratumPort) === main.port && raw.stratumUser === main.user;
}
const patch = (host, body) => request(host, 'PATCH', '/api/system', body);

// Procura Bitaxe na sub-rede /24 de cada endereço do servidor (até 32 conexões de cada vez)
async function discover(addresses, { timeoutMs = 1200, concurrency = 32, probe = info } = {}) {
  const hosts = [];
  for (const a of addresses || []) {
    if (!net.isIPv4(a) || !isPrivateHost(a)) continue;
    const base = a.split('.').slice(0, 3).join('.');
    for (let i = 1; i < 255; i++) { const h = `${base}.${i}`; if (h !== a && !hosts.includes(h)) hosts.push(h); }
  }
  const found = [];
  let next = 0;
  const worker = async () => {
    while (next < hosts.length) {
      const host = hosts[next++];
      const r = await probe(host, timeoutMs);
      if (r.ok) found.push({ host, kind: r.data.kind || 'axeos', model: r.data.model, hostname: r.data.hostname, worker: r.data.worker, hashRate: r.data.hashRate });
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, hosts.length) }, worker));
  return found.sort((x, y) => net.isIPv4(x.host) && net.isIPv4(y.host) ? Number(x.host.split('.')[3]) - Number(y.host.split('.')[3]) : 0);
}

// ---------------------------------------------------------------- alertas (fase 2)
// Avaliados a cada leitura, com folga para não alarmar por um pico: temperatura acima do limite em 2 leituras
// seguidas, hashrate baixo por 10 min (e não nos primeiros 15 min depois de ligar), sem resposta em 3 leituras.
// Também conta reinícios (o uptime voltou) e blocos achados pelo próprio Bitaxe.
const LIMITS = { tempMax: 68, vrMax: 95, hashMin: 0.7, lowMs: 10 * 60e3, offlineFails: 3, warmupS: 900, voltMinRatio: 0.95, domainWarmupS: 120 };
const ALERT_KINDS = ['offline', 'hot', 'vrhot', 'lowhash', 'lowvolt', 'domain', 'fallback', 'fault'];

function evaluate(prev, reading, limits = {}, now = Date.now()) {
  const L = { ...LIMITS, ...Object.fromEntries(Object.entries(limits).filter(([, v]) => v != null && Number.isFinite(v))) };
  const s = { hotN: 0, vrN: 0, voltN: 0, domN: 0, lowSince: null, fails: 0, uptime: null, reboots: 0, lastReset: null, blocks: 0, blockSeen: false, ...(prev || {}) };
  const active = {};
  if (!reading || !reading.ok) {
    s.fails++;
    if (s.fails >= L.offlineFails) active.offline = { error: (reading && reading.error) || null };
    return { ...s, active };   // sem leitura, os outros alertas ficam sem como saber
  }
  const d = reading.data;
  s.fails = 0;
  s.hotN = d.tempC != null && d.tempC > L.tempMax ? s.hotN + 1 : 0;
  if (s.hotN >= 2) active.hot = { tempC: d.tempC, max: L.tempMax };
  s.vrN = d.vrTempC != null && d.vrTempC > L.vrMax ? s.vrN + 1 : 0;
  if (s.vrN >= 2) active.vrhot = { tempC: d.vrTempC, max: L.vrMax };
  const hr = d.hashRate10m ?? d.hashRate;
  const warming = d.uptimeS != null && d.uptimeS < L.warmupS;
  const low = !d.paused && !warming && d.expected > 0 && hr != null && hr < L.hashMin * d.expected;
  s.lowSince = low ? (s.lowSince != null ? s.lowSince : now) : null;
  if (low && now - s.lowSince >= L.lowMs) active.lowhash = { hashRate: hr, expected: d.expected, pct: Math.round(hr / d.expected * 100) };
  const nomV = d.nominalVolts > 0 ? d.nominalVolts : (d.volts != null && d.volts >= 9 ? 12 : 5);
  const voltMin = Number((nomV * L.voltMinRatio).toFixed(2));
  s.voltN = d.volts != null && d.volts > 0 && d.volts < voltMin ? s.voltN + 1 : 0;
  if (s.voltN >= 2) active.lowvolt = { volts: Number(d.volts.toFixed(2)), min: voltMin, nominal: nomV };
  const domWarm = d.uptimeS != null && d.uptimeS < L.domainWarmupS;
  const deadDom = !d.paused && !domWarm && Array.isArray(d.domains) && d.domains.length ? d.domains.filter((v) => v <= 0).length : 0;
  s.domN = deadDom > 0 ? s.domN + 1 : 0;
  if (s.domN >= 2) active.domain = { dead: deadDom, total: d.domains.length };
  if (d.pool && d.pool.fallback) active.fallback = { url: d.pool.url, port: d.pool.port };
  if (d.powerFault || d.hardwareFault || d.overheat) active.fault = { power: !!d.powerFault, hardware: !!d.hardwareFault, overheat: !!d.overheat };
  if (s.uptime != null && d.uptimeS != null && d.uptimeS < s.uptime) {
    // reinício pedido pelo painel (expectRebootUntil) não conta como "reiniciou sozinho"
    if (s.expectRebootUntil && now <= s.expectRebootUntil) s.expectRebootUntil = null;
    else { s.reboots++; s.lastReset = d.resetReason || null; }
  }
  if (d.uptimeS != null) s.uptime = d.uptimeS;
  if (d.blockFound && !s.blockSeen) s.blocks++;
  s.blockSeen = !!d.blockFound;
  return { ...s, active };
}

module.exports = { simpleAction, fanPatch, poolPatch, poolMatches, patch, request, LIMITS, ALERT_KINDS, evaluate, isPrivateHost, parseList, parseDiff, splitPoolUrl, isNMMiner, miningSettings, nmminerFallback, normalize, info, discover, getJson, scoreboard, normalizeScoreboard };
