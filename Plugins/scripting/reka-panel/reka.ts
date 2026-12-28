// reka-panel / reka.ts
// 数据层: 以 loon-panel 为蓝本, 接口换成 Reka MCP (JSON-RPC tools/call).
// 默认连本机 http://127.0.0.1:9090/mcp (Reka 设置开 HTTP API + MCP, 密钥填设置页, 只存 Keychain);
// 也可填 Tailscale https 地址. UI 层沿用蓝本的数据形状, 这里做映射.

import { fetch } from 'scripting'

import { getMcp, getMcpToken, type Prefs } from './settings'
import { syncRekaAirports } from './subs'

const AppStorage = Storage as unknown as {
  get<T = unknown>(key: string): T | null
  set(key: string, value: unknown): void
  remove(key: string): void
}

export const DATA_URL = 'http://127.0.0.1:9090/mcp'
const PAGE_KEY = 'rekapanel.page'
const PICK_KEY = 'rekapanel.pick'
const CACHE_KEY = 'rekapanel.reka'
const IDMAP_KEY = 'rekapanel.idmap'
const OPTS_KEY = 'rekapanel.opts'

/** h: 最近 24 次延迟 (ms), 超时记 -1; fail: 连续超时次数 */
export type NodeResult = { ok: boolean; ms: number; t: number; ip?: string; cc?: string; asn?: string; org?: string; err?: string; h?: number[]; fail?: number }
/** gone: 当前节点已经不在订阅里 */
export type Group = { name: string; now: string; leaf: string; subs: string[]; gone?: boolean; kind?: string }
export type Media = { name: string; status: 'yes' | 'partial' | 'no' | 'unknown'; region?: string; note?: string }
export type Isp = 'ct' | 'cu' | 'cm'
/** 深度检测结果, 拿不到的字段没有 (Reka MCP 只给出口/解锁/测速, 其余留空) */
export type Deep = {
  t: number
  basic?: { ip?: string; cc?: string; country?: string; city?: string; asn?: string; org?: string; registered?: string; timezone?: string; route?: string }
  egress?: { ip: string; main?: boolean; sources?: string[]; asn?: string; cc?: string }[]
  types?: { source: string; type: string }[]
  scores?: { source: string; score?: number; text?: string }[]
  factors?: { source: string; proxy?: boolean; vpn?: boolean; tor?: boolean; hosting?: boolean }[]
  media?: Media[]
  regions?: { exit?: string; mismatch?: string[] }
  stability?: { target: string; ok: number; total: number; median?: number; max?: number }[]
  ping?: { isp: Isp; avg?: number; loss?: number; jitter?: number }[]
  inbound?: { isp: Isp; hops?: number; asPath?: string[]; summary?: string }[]
  backhaul?: { isp: Isp; probe?: string; hops?: number; asPath?: string[]; summary?: string }[]
  dnsbl?: { checked: number; listed: { list: string; hit?: string }[] }
  dnsleak?: { servers: { ip: string; cc?: string; org?: string }[]; ecs?: { ip: string; geo?: string } }
  dns?: { checked: number; polluted: string[]; hits?: { domain: string; ip: string; owner: string }[] }
  speed?: { down?: number; up?: number; bytes?: number; conns?: number }
  bgp?: { prefix?: string; rpki?: string; holder?: string }
  mtr?: { isp: Isp; hops?: number; reached?: boolean; avg?: number; loss?: number; jitter?: number }[]
  bgppath?: { count: number; collectors?: number; seen?: number; peers?: number; samples?: { collector?: string; path: string[] }[]; clues?: { asn: string; count: number }[]; origin?: string }
  status?: { ok: number; total: number; failed?: string[]; skipped?: string[]; split?: string; reasons?: Record<string, string>; requests: number; sent: number; ms: number }
  errors?: Record<string, string>
}
export type RekaEvent = { t: number; k: string; msg: string }
/** 本地检测偏好 (Reka 无对应插件设置, 存本机): push 只表示配好了没有 */
export type Opts = { notify: boolean; auto: boolean; net: boolean; lookup_direct?: boolean; timeout: number; test_url: string; ip_url: string; push: boolean; full: string[] }
export type OptsPatch = Partial<Omit<Opts, 'push' | 'full' | 'test_url' | 'ip_url'>> & { test_url?: string; ip_url?: string; groups?: string[]; push_key?: string; targets?: string[] }

export type Airport = { name: string; up: number; down: number; total: number; expire: number; nodes: number }

export type RekaData = {
  v: number
  version?: string
  t: number
  mode: number                 // 0 全局直连 / 1 分流 / 2 全局代理 / -1 未知
  final: string
  global: string
  groups: Group[]
  nodes: Record<string, NodeResult>
  check: { t: number; took: number; tested: number; total: number } | null
  direct?: { ip?: string; cc?: string; asn?: string; org?: string } | null
  media?: Record<string, { t: number; list: Media[] }>
  deep?: Record<string, Deep>
  locks?: Record<string, string>
  events?: RekaEvent[]
  opts?: Opts
  cfg?: { keys: string[]; group: string[] }
  result?: { ok: boolean; error?: string }
  stale?: boolean
  mock?: boolean
  // Reka 特有: 实时速率/总量/内存/运行时长/机场用量 (MCP 直读, 不用填订阅链接)
  traffic?: { upBps: number; downBps: number; upBytes: number; downBytes: number; conns: number }
  memoryMiB?: number
  uptime?: number
  airports?: Airport[]
}

export const MODES = [
  { id: 0, name: '全局直连', short: '直连', icon: 'arrow.right' },
  { id: 1, name: '分流', short: '分流', icon: 'arrow.triangle.branch' },
  { id: 2, name: '全局代理', short: '全局', icon: 'globe' },
]
export const modeName = (m: number) => MODES.find(x => x.id === m)?.short ?? '未知'
const MODE_ID: Record<string, number> = { direct: 0, rule: 1, global: 2 }
const MODE_NAME = ['direct', 'rule', 'global']

// ────────────────────────────────────────────────────────────
// MCP 客户端 (Streamable HTTP, tools/call)
// ────────────────────────────────────────────────────────────
type Json = Record<string, any>

function parseMcpBody(text: string): Json {
  const trimmed = text.trim()
  if (trimmed.startsWith('{')) return JSON.parse(trimmed) as Json
  // SSE: 取最后一条 data:
  let last = ''
  for (const line of trimmed.split('\n')) if (line.startsWith('data:')) last = line.slice(5).trim()
  if (!last) throw new Error('MCP 返回为空')
  return JSON.parse(last) as Json
}

export async function mcpCall(tool: string, args: Json = {}, timeout = 15): Promise<Json> {
  const endpoint = getMcp().endpoint || DATA_URL
  const token = getMcpToken()
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }),
    allowInsecureRequest: endpoint.startsWith('http://'),
    timeout,
  })
  if (res.status === 401 || res.status === 403) throw new Error('MCP 密钥不对, 在设置页填 Reka 的 MCP 密钥')
  if (!res.ok) throw new Error(`Reka MCP 返回 ${res.status}, 检查 Reka 是否开启 HTTP API + MCP`)
  const j = parseMcpBody(await res.text())
  if (j.error) throw new Error(`MCP 错误: ${j.error.message ?? JSON.stringify(j.error)}`)
  const result = j.result as Json | undefined
  if (!result) throw new Error('MCP 返回不对')
  if (result.isError) throw new Error(String(result.content?.[0]?.text ?? '工具执行失败').slice(0, 120))
  if (result.structuredContent) return result.structuredContent as Json
  const text = result.content?.[0]?.text
  if (typeof text === 'string') {
    try { return JSON.parse(text) as Json } catch { return { text } }
  }
  return result
}

// ────────────────────────────────────────────────────────────
// 映射: reka_status + reka_list_subscriptions → 面板数据
// 显示名 → Reka id 的对照存 Storage, 切换时反查 (节点名可能重名, 以最近一次为准)
// ────────────────────────────────────────────────────────────
const DEFAULT_OPTS: Opts = { notify: true, auto: false, net: true, timeout: 5000, test_url: 'http://www.gstatic.com/generate_204', ip_url: 'https://api.ipify.org', push: false, full: [] }
export const getOpts = (): Opts => {
  const raw = AppStorage.get<string>(OPTS_KEY)
  return raw ? { ...DEFAULT_OPTS, ...JSON.parse(raw) } : { ...DEFAULT_OPTS }
}

export function mapStatus(status: Json, subs?: Json): { data: RekaData; idMap: Record<string, string> } {
  const names: Record<string, string> = status.names ?? {}
  const nameOf = (id: string) => names[id] ?? id
  const rawGroups: Json[] = status.groups ?? []
  const byId = new Map(rawGroups.map(g => [g.id as string, g]))
  const idMap: Record<string, string> = {}
  const leafOf = (id: string, seen = new Set<string>()): string => {
    const g = byId.get(id)
    if (!g || seen.has(id)) return id
    seen.add(id)
    return g.selected ? leafOf(g.selected, seen) : id
  }
  const nodes: Record<string, NodeResult> = {}
  let checked = 0
  const groups: Group[] = rawGroups.map(g => {
    const leafId = leafOf(g.id)
    const leaf = nameOf(leafId)
    idMap[nameOf(g.id)] = g.id
    for (const m of (g.members ?? []) as string[]) idMap[nameOf(m)] = m
    checked += Number(g.checked ?? 0)
    const delay = g.selected_delay_ms ?? g.selectedHealth?.delayMs
    if (delay !== undefined && delay !== null && !nodes[leaf]) {
      nodes[leaf] = { ok: Number(delay) > 0, ms: Number(delay), t: Number(g.selectedHealth?.checkedMs ?? Date.now()) }
    }
    return {
      name: nameOf(g.id),
      now: g.selected ? nameOf(g.selected) : '',
      leaf,
      subs: ((g.members ?? []) as string[]).map(nameOf),
      kind: g.kind,
      gone: !!g.unavailable,
    }
  })
  const airports: Airport[] = ((subs?.subscriptions ?? []) as Json[])
    .filter(s => s.usage && Number(s.usage.total) > 0)
    .map(s => ({
      name: String(s.name ?? ''),
      up: Number(s.usage.uploaded ?? 0),
      down: Number(s.usage.downloaded ?? 0),
      total: Number(s.usage.total ?? 0),
      expire: s.usage.expires_at ? Math.floor(Date.parse(s.usage.expires_at) / 1000) : 0,
      nodes: Number(s.counts?.nodes ?? 0),
    }))
  const prev = cachedReka()
  const data: RekaData = {
    v: 1,
    t: Date.now(),
    mode: MODE_ID[String(status.mode ?? '')] ?? -1,
    final: nameOf('final'),
    global: nameOf(String(status.global ?? 'global')),
    groups,
    nodes: { ...(prev?.nodes ?? {}), ...nodes },
    check: checked ? { t: Date.now(), took: 0, tested: checked, total: checked } : prev?.check ?? null,
    direct: prev?.direct ?? null,
    media: prev?.media,
    deep: prev?.deep,
    locks: prev?.locks ?? {},
    events: prev?.events ?? [],
    opts: getOpts(),
    traffic: {
      upBps: Number(status.upload_bps ?? 0), downBps: Number(status.download_bps ?? 0),
      upBytes: Number(status.upload_bytes ?? 0), downBytes: Number(status.download_bytes ?? 0),
      conns: Number(status.active_connections ?? 0),
    },
    memoryMiB: status.memory?.footprint_mib !== undefined ? Number(status.memory.footprint_mib) : undefined,
    uptime: status.uptime_seconds !== undefined ? Number(status.uptime_seconds) : undefined,
    airports,
  }
  return { data, idMap }
}

function saveCache(data: RekaData, idMap?: Record<string, string>) {
  AppStorage.set(CACHE_KEY, JSON.stringify(data))
  if (idMap) AppStorage.set(IDMAP_KEY, JSON.stringify(idMap))
}
const idOf = (name: string) => (JSON.parse(AppStorage.get<string>(IDMAP_KEY) ?? '{}') as Record<string, string>)[name] ?? name

/** 读 Reka 状态; 连不上就用上次的数据 (stale) */
export async function loadReka(): Promise<{ data: RekaData | null; error: string }> {
  try {
    const [status, subs] = await Promise.all([
      mcpCall('reka_status', {}, 10),
      mcpCall('reka_list_subscriptions', {}, 10).catch(() => undefined),
    ])
    if (!Array.isArray(status.groups)) throw new Error('返回的不是 Reka 状态')
    const { data, idMap } = mapStatus(status, subs)
    if (data.airports?.length) syncRekaAirports(data.airports)
    saveCache(data, idMap)
    return { data, error: '' }
  } catch (e) {
    const raw = AppStorage.get<string>(CACHE_KEY)
    const error = `读不到 Reka 数据: ${(e as Error).message}`
    return { data: raw ? { ...JSON.parse(raw) as RekaData, stale: true } : null, error }
  }
}

export const cachedReka = (): RekaData | null => {
  const raw = AppStorage.get<string>(CACHE_KEY)
  return raw ? { ...JSON.parse(raw) as RekaData, stale: true } : null
}

/** 清掉检测结果: 给节点名只清这个节点的深度检测; 不给清全部 (本地缓存) */
export async function clearChecks(node?: string): Promise<RekaData> {
  const { data, error } = await loadReka()
  if (!data) throw new Error(error)
  if (node) {
    if (data.deep) delete data.deep[node]
    if (data.media) delete data.media[node]
  } else {
    data.deep = {}; data.media = {}; data.nodes = {}; data.check = null; data.events = []
  }
  saveCache(data)
  return data
}

/** 操作: 切模式 / 切节点 (smart/url-test 组用 pin 固定) / 不带参数 = 复测当前节点; 返回最新状态 */
export async function setReka(q: { mode?: number; group?: string; node?: string; lock?: number; quiet?: number }, timeout = 25): Promise<RekaData> {
  if (q.mode !== undefined) {
    await mcpCall('reka_set_mode', { mode: MODE_NAME[q.mode] ?? 'rule' }, timeout)
  } else if (q.group && q.node) {
    const cur = cachedReka()
    const g = cur?.groups.find(x => x.name === q.group)
    const auto = g?.kind === 'smart' || g?.kind === 'url-test' || isAuto(q.group)
    await mcpCall('reka_select_policy', { group: idOf(q.group), member: idOf(q.node), ...(auto ? { pin: q.lock !== 0 } : {}) }, timeout)
    if (q.lock !== undefined && cur) {
      cur.locks = { ...(cur.locks ?? {}) }
      if (q.lock) cur.locks[q.group] = q.node; else delete cur.locks[q.group]
      saveCache(cur)
    }
  } else if (q.group && q.lock === 0) {
    await mcpCall('reka_select_policy', { group: idOf(q.group), member: '', pin: false }, timeout)
  } else {
    // 复测: 当前主组叶子节点延迟
    const cur = cachedReka()
    const leaf = cur?.groups.find(g => g.name === cur.final)?.leaf ?? cur?.groups[0]?.leaf
    if (leaf) {
      const r = await mcpCall('reka_probe_latency', { member: idOf(leaf) }, timeout)
      const { data } = await loadReka()
      if (data) {
        data.nodes[leaf] = { ok: Number(r.delayMs) > 0, ms: Number(r.delayMs ?? 0), t: Date.now(), err: r.delayMs ? undefined : '超时' }
        data.check = { t: Date.now(), took: 0, tested: 1, total: 1 }
        saveCache(data)
        return data
      }
    }
  }
  const { data, error } = await loadReka()
  if (!data) throw new Error(error)
  return data
}

/** DNS 服务器按归属合并: 同一家常有好几个 IP */
export function dnsServers(d: Deep): string[] {
  const count = new Map<string, number>()
  for (const s of d.dnsleak?.servers ?? []) {
    const name = `${s.cc ?? ''} ${s.org ?? s.ip}`.trim()
    count.set(name, (count.get(name) ?? 0) + 1)
  }
  return [...count].map(([name, n]) => (n > 1 ? `${name} ${n} 个` : name))
}

const UNLOCK_SERVICES: [string, string][] = [
  ['Netflix', 'netflix'], ['YouTube', 'youtube'], ['Disney+', 'disney'],
  ['ChatGPT', 'openai'], ['Claude', 'claude'], ['Gemini', 'gemini'],
]

/** 深度检测: 出口 IP + 六服务解锁 (Reka MCP); speed/full 再加测速 */
export async function deepCheck(node: string, mode: 'basic' | 'speed' | 'full'): Promise<RekaData> {
  const member = idOf(node)
  const [ip, ...unlocks] = await Promise.all([
    mcpCall('reka_ip_check', { member }, 30).catch(e => ({ error: (e as Error).message }) as Json),
    ...UNLOCK_SERVICES.map(([, svc]) => mcpCall('reka_unlock_check', { service: svc, member }, 30).catch(() => null)),
  ])
  const media: Media[] = UNLOCK_SERVICES.map(([name], i) => {
    const r = unlocks[i]
    if (!r) return { name, status: 'unknown' as const }
    const st = String(r.status ?? '')
    return {
      name,
      status: st === 'available' ? 'yes' as const : st === 'partial' ? 'partial' as const : st ? 'no' as const : 'unknown' as const,
      region: r.region ? String(r.region) : undefined,
    }
  })
  const exit = ip.node?.exit?.ipv4
  const deep: Deep = {
    t: Date.now(),
    basic: exit ? { ip: exit.addresses?.[0], cc: exit.country, country: exit.country } : undefined,
    egress: exit?.addresses?.[0] ? [{ ip: exit.addresses[0], main: true, cc: exit.country }] : undefined,
    media,
    regions: { exit: exit?.country, mismatch: [] },
    errors: ip.error ? { ip: String(ip.error) } : undefined,
  }
  if (mode !== 'basic') {
    const sp = await mcpCall('reka_speed_test', { member }, 90).catch(() => null)
    if (sp) deep.speed = { down: Number(sp.download_mbps ?? sp.down_mbps ?? sp.download ?? 0) || undefined, up: Number(sp.upload_mbps ?? sp.up_mbps ?? sp.upload ?? 0) || undefined }
  }
  const { data, error } = await loadReka()
  if (!data) throw new Error(error)
  data.deep = { ...(data.deep ?? {}), [node]: deep }
  data.media = { ...(data.media ?? {}), [node]: { t: deep.t, list: media } }
  if (deep.basic?.ip) data.nodes[node] = { ...(data.nodes[node] ?? { ok: true, ms: 0, t: deep.t }), ip: deep.basic.ip, cc: deep.basic.cc }
  saveCache(data)
  return data
}

/** 保存本地检测偏好; 只传要改的项 */
export async function setOpts(patch: OptsPatch): Promise<RekaData> {
  const cur = getOpts()
  const next: Opts = { ...cur, ...patch, full: patch.groups ?? cur.full, push: patch.push_key !== undefined ? !!patch.push_key : cur.push }
  delete (next as Json).groups; delete (next as Json).push_key; delete (next as Json).targets
  AppStorage.set(OPTS_KEY, JSON.stringify(next))
  const { data, error } = await loadReka()
  if (!data) throw new Error(error)
  data.opts = next
  saveCache(data)
  return data
}

export const clearRekaCache = () => AppStorage.remove(CACHE_KEY)

// ────────────────────────────────────────────────────────────
// 取值 (与蓝本一致)
// ────────────────────────────────────────────────────────────
export function mainGroup(d: RekaData, prefs: Prefs): Group | undefined {
  return d.groups.find(g => g.name === prefs.main) ?? d.groups.find(g => g.name === d.final) ?? d.groups[0]
}

export function activeGroup(d: RekaData, prefs: Prefs): Group | undefined {
  return (d.mode === 2 ? d.groups.find(g => g.name === d.global) : undefined) ?? mainGroup(d, prefs)
}

export function shownGroups(d: RekaData, prefs: Prefs): Group[] {
  const picked = prefs.groups.map(n => d.groups.find(g => g.name === n)).filter((g): g is Group => !!g)
  return picked.length ? picked : d.groups.slice(0, 4)
}

const wrap = (n: number, size: number) => ((n % size) + size) % size

export function groupPage(d: RekaData, prefs: Prefs, size: number): { list: Group[]; page: number; pages: number } {
  const first = shownGroups(d, prefs)
  const all = prefs.groups.length ? first : d.groups
  const pages = Math.max(1, Math.ceil(all.length / size))
  const page = wrap(AppStorage.get<number>(PAGE_KEY) ?? 0, pages)
  return { list: all.slice(page * size, (page + 1) * size), page, pages }
}

export const turnGroupPage = (step: number) => AppStorage.set(PAGE_KEY, (AppStorage.get<number>(PAGE_KEY) ?? 0) + step)

type Pick = { p: number; path?: string[]; open?: string; owner?: string; t?: number }
const readPick = (): Pick => AppStorage.get<Pick>(PICK_KEY) ?? { p: 0 }
export type Hop = { group: string; node: string }

export const focusOf = (owner: string) => {
  const x = readPick()
  return x.open && x.owner === owner && Date.now() - (x.t ?? 0) < 300_000 ? x.open : ''
}
export const openPick = (open: string, owner: string) => AppStorage.set(PICK_KEY, { ...readPick(), p: 0, path: [], open, owner, t: Date.now() })
export const closePick = () => {
  const x = readPick()
  if (x.open) AppStorage.set(PICK_KEY, { p: 0 })
}

export function pathTo(d: RekaData, root: string, node: string, seen = new Set<string>()): Hop[] | null {
  const g = d.groups.find(x => x.name === root)
  if (!g || seen.has(root)) return null
  seen.add(root)
  if (g.subs.includes(node)) return [{ group: root, node }]
  for (const n of g.subs) {
    const rest = pathTo(d, n, node, seen)
    if (rest) return [{ group: root, node: n }, ...rest]
  }
  return null
}

/** 自动选节点的组 (smart/url-test): 选节点走 pin 固定 */
export const isAuto = (name: string) => /自动|auto|url-?test|fallback|load-?balance|smart/i.test(name)

export function leafNodes(d: RekaData, name: string, seen = new Set<string>()): string[] {
  const g = d.groups.find(x => x.name === name)
  if (!g || seen.has(name)) return []
  seen.add(name)
  const out = g.subs.flatMap(n => (d.groups.some(x => x.name === n) ? leafNodes(d, n, seen) : /^(DIRECT|REJECT)/i.test(n) ? [] : [n]))
  return [...new Set(out)]
}

export function pickerView(d: RekaData, size: number, open: string): { group: Group; via: Hop[]; nodes: string[]; total: number; page: number; pages: number } | null {
  const top = d.groups.find(g => g.name === open)
  if (!top) return null
  const pick = readPick()
  const inner = d.groups.find(x => x.name === pick.path?.[0] && top.subs.includes(x.name))
  const group = inner ?? top
  const via: Hop[] = inner ? [{ group: top.name, node: inner.name }] : []
  const all = inner ? leafNodes(d, inner.name) : [...new Set(top.subs.filter(n => !/^REJECT/i.test(n)))]
  const pages = Math.max(1, Math.ceil(all.length / size))
  const page = wrap(pick.p, pages)
  return { group, via, nodes: all.slice(page * size, (page + 1) * size), total: all.length, page, pages }
}

export const enterPick = (name: string) => { const x = readPick(); AppStorage.set(PICK_KEY, { ...x, p: 0, path: [name] }) }
export const leavePick = () => { const x = readPick(); AppStorage.set(PICK_KEY, { ...x, p: 0, path: [] }) }
export const turnPickPage = (step: number) => { const x = readPick(); AppStorage.set(PICK_KEY, { ...x, p: x.p + step }) }

export function switchTarget(d: RekaData, g: Group): string | undefined {
  const list = g.subs.filter(n => !/^(DIRECT|REJECT)/i.test(n))
  const leaf = (n: string) => d.groups.find(x => x.name === n)?.leaf ?? n
  const ms = (n: string) => d.nodes[leaf(n)].ms
  const alive = list.filter(n => n !== g.now && leaf(n) !== g.leaf && d.nodes[leaf(n)]?.ok).sort((a, b) => ms(a) - ms(b))
  if (alive.length) return alive[0]
  const others = list.filter(n => n !== g.now)
  return others.length ? list[(list.indexOf(g.now) + 1) % list.length] : undefined
}

export const ownerGroup = (d: RekaData, g: Group) => d.groups.find(x => x.now === g.leaf) ?? g

export function rankedNodes(d: RekaData): { name: string; r: NodeResult; current: boolean }[] {
  const current = new Set(d.groups.map(g => g.leaf))
  return Object.entries(d.nodes)
    .map(([name, r]) => ({ name, r, current: current.has(name) }))
    .sort((a, b) => Number(b.current) - Number(a.current) || Number(b.r.ok) - Number(a.r.ok) || a.r.ms - b.r.ms)
}

export function availability(r?: NodeResult): number | null {
  const h = r?.h
  return h && h.length ? h.filter(x => x >= 0).length / h.length : null
}

const UNLOCK_NAMES = ['Netflix', 'YouTube', 'Disney+', 'ChatGPT', 'Claude', 'Gemini']

export function unlockNode(d: RekaData, prefs: Prefs): { group: string; node: string; list: Media[]; t: number } | undefined {
  const g = d.groups.find(x => x.name === prefs.unlock) ?? activeGroup(d, prefs)
  if (!g) return undefined
  const m = d.media?.[g.leaf]
  const list = UNLOCK_NAMES.map(n => m?.list.find(x => x.name === n)).filter((x): x is Media => !!x)
  return { group: g.name, node: g.leaf, list, t: m?.t ?? 0 }
}

export function latestDeep(d: RekaData, prefs: Prefs): { node: string; data: Deep } | undefined {
  const leaf = activeGroup(d, prefs)?.leaf
  const all = Object.entries(d.deep ?? {})
  const hit = all.find(([n]) => n === leaf) ?? all.sort((a, b) => b[1].t - a[1].t)[0]
  return hit ? { node: hit[0], data: hit[1] } : undefined
}

/** 有 IPv4 地址的 utun 接口 = 有 VPN 在跑; 分不出是不是 Reka */
export function vpnRunning(): boolean {
  const all = Device.networkInterfaces()
  return Object.keys(all).some(k => /^utun/.test(k) && all[k].some((a: { family: string }) => a.family === 'IPv4'))
}

export function rekaStatus(d: RekaData | null): { text: string; level: 'ok' | 'warn' | 'bad' } {
  if (d && !d.stale) return { text: 'Reka 运行中', level: 'ok' }
  return vpnRunning() ? { text: 'VPN 已开, MCP 没响应', level: 'warn' } : { text: 'Reka 未开启', level: 'bad' }
}

export function healthCount(d: RekaData): { ok: number; total: number } {
  const list = Object.values(d.nodes)
  return { ok: list.filter(r => r.ok).length, total: list.length }
}

// ────────────────────────────────────────────────────────────
// 示例数据
// ────────────────────────────────────────────────────────────
export function sampleReka(): RekaData {
  const t = Date.now() - 6 * 60_000
  const wave = (base: number, seed: number, drops = 0) => Array.from({ length: 24 }, (_, i) => (i >= 24 - drops ? -1 : Math.round(base * (0.85 + 0.3 * Math.abs(Math.sin(i * 0.7 + seed))))))
  const n = (ms: number, ip: string, cc: string, asn: string, org: string, h: number[]): NodeResult => ({ ok: ms > 0, ms, t, ip, cc, asn, org, h, fail: ms > 0 ? 0 : 3, err: ms > 0 ? undefined : '超时' })
  const media = (bad: string[]): Media[] => ['Netflix', 'YouTube', 'Disney+', 'ChatGPT', 'Claude', 'Gemini'].map(name => ({ name, status: bad.includes(name) ? 'no' : 'yes', region: bad.includes(name) ? undefined : 'HK' }))
  const hk = '🇭🇰 香港 IEPL 01'
  return {
    v: 1, version: '1.0.0', t: Date.now(), mode: 1, final: 'Final', global: 'Global', mock: true,
    groups: [
      { name: 'Global', now: '香港节点', leaf: hk, subs: ['香港节点', '🇯🇵 日本 东京', '🇺🇸 美国 洛杉矶', 'DIRECT'], kind: 'select' },
      { name: '香港节点', now: hk, leaf: hk, subs: [hk, '🇭🇰 香港 IEPL 02', '🇭🇰 香港 HKT'], kind: 'smart' },
      { name: 'GlobalMedia', now: '🇸🇬 新加坡 01', leaf: '🇸🇬 新加坡 01', subs: ['🇸🇬 新加坡 01', '🇺🇸 美国 洛杉矶', '🇯🇵 日本 东京'], kind: 'select' },
      { name: 'AI', now: '🇺🇸 美国 洛杉矶', leaf: '🇺🇸 美国 洛杉矶', subs: ['🇺🇸 美国 洛杉矶', '🇯🇵 日本 东京'], kind: 'select' },
      { name: 'Final', now: 'DIRECT', leaf: 'DIRECT', subs: ['Global', 'DIRECT'], kind: 'select' },
    ],
    nodes: {
      [hk]: n(68, '103.151.172.18', 'HK', '4760', 'HKT Limited', wave(68, 1)),
      '🇭🇰 香港 IEPL 02': n(74, '103.151.172.44', 'HK', '4760', 'HKT Limited', wave(74, 2)),
      '🇸🇬 新加坡 01': n(132, '154.26.133.9', 'SG', '141995', 'Contabo Asia', wave(132, 4)),
      '🇺🇸 美国 洛杉矶': n(196, '23.95.40.122', 'US', '36352', 'HostPapa', wave(196, 5, 1)),
    },
    check: { t, took: 14_200, tested: 4, total: 4 },
    media: { [hk]: { t, list: media(['Disney+', 'Claude']) } },
    events: [{ t: t - 20 * 60_000, k: 'switch', msg: '香港节点 已切到 香港 IEPL 01（68ms）' }],
    opts: { ...DEFAULT_OPTS },
    traffic: { upBps: 3748, downBps: 13986, upBytes: 12_000_000, downBytes: 64_000_000, conns: 16 },
    memoryMiB: 21.6,
    uptime: 7425,
    airports: [{ name: '示例机场', up: 3_000_000_000, down: 87_000_000_000, total: 500_000_000_000, expire: 0, nodes: 28 }],
  }
}
