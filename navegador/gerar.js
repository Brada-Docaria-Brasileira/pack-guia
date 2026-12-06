// Gera ~/.claude/navegador.json a partir da saída do list_sessions (arquivo JSON) e da ordem das seções.
// uso: node gerar.js <sessoes.json> "<seção 1>|<seção 2>|..."
const fs = require('fs'), os = require('os'), path = require('path')
const L = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const order = (process.argv[3] || '').split('|').filter(Boolean)
for (const s of L) if (s.group && !order.includes(s.group.name)) order.push(s.group.name)
const blocos = [], achar = n => blocos.find(b => b.nome === n) || (blocos.push({ nome: n, secoes: [] }), blocos.at(-1))
const row = s => ({ titulo: s.title, link: s.link, estado: s.state || 'idle', fixada: !!s.pinned, aninhada: !!s.nestedUnder })
for (const nome of order) {
  const ss = L.filter(s => s.group && s.group.name === nome)
  if (!ss.length) continue
  const [b, sec] = nome.includes('·') ? nome.split('·').map(x => x.trim()) : [nome, 'Sessões']
  achar(b).secoes.push({ nome: sec, sessoes: ss.map(row) })
}
const soltas = L.filter(s => !s.group)
if (soltas.length) achar('🗂️ Sem seção').secoes.push({ nome: 'Recentes', sessoes: soltas.slice(0, 15).map(row) })
const esperando = L.filter(s => s.state === 'needs_input' || s.state === 'failed').map(row)
fs.writeFileSync(path.join(os.homedir(), '.claude', 'navegador.json'), JSON.stringify({ geradoEm: new Date().toISOString(), esperando, blocos }, null, 1))
console.log(blocos.map(b => `${b.nome} (${b.secoes.reduce((n, x) => n + x.sessoes.length, 0)})`).join(' · '), '| esperando', esperando.length)
