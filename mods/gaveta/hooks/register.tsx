import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Mods com a faixa aberta; vários ao mesmo tempo, empilhados na ordem em que foram abertos.
const abertas = atom({ plugin: 'gaveta', key: 'abertas' } as const, [], { shape: 'abertas-1' })

// Ícone e cor de cada mod (tema Noir + GUIA: menta, sol, âmbar, coral, violeta, cinza claro).
const ICONE: Record<string, { glifo: string; cor: string; texto?: string }> = {
  'token-weather': { glifo: '☁', cor: '#f2c335' },
  'replay-theater': { glifo: '⟲', cor: '#8f7ad6' },
  'next-steps': { glifo: '➜', cor: '#3fbf8a', texto: 'Próximos passos' },
  'agent-radar': { glifo: '◎', cor: '#f0b25a', texto: 'Radar' },
  ponytail: { glifo: '✂', cor: '#e5604d' },
  'savvy-progress': { glifo: '▤', cor: '#bcccc4' },
  'where-am-i': { glifo: '⌖', cor: '#bcccc4' },
  'cache-tax': { glifo: '◔', cor: '#bcccc4' },
}
const icone = (plugin: string) => ICONE[plugin] ?? { glifo: plugin.slice(0, 1).toUpperCase(), cor: '#bcccc4' }
// Faixas que a gaveta substitui por um desenho próprio e compacto (modelo B):
// a Central vira o botão "Central" no começo da linha; o skins vira a pílula de consumo à direita.
const CENTRAL = 'central-agentes'
const BANDEJA = 'skins'
// Cor do número pelo quanto já foi usado.
const corUso = (p: number) => (p >= 85 ? '#e5604d' : p >= 60 ? '#f2c335' : '#bcccc4')

export const register: Register = on => {
  // O consumo mudou: redesenha a pílula.
  on('session.measure', async ($, e, next) => {
    $.ui.invalidate('ui.render')
    return next(e)
  })

  on('ui.render', { component: 'AbovePromptList' }, async ($, e, next) => {
    const rows = e.props.rows
    if (rows.length === 0) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const lista = await read($, abertas)
    const alternar = (p: string) => () => update($, abertas, l => (l.includes(p) ? l.filter(x => x !== p) : [...l, p]))
    const desenhar = (r: typeof rows) => next({ ...e, props: { ...e.props, rows: r } })
    const icones = rows.filter(r => r.plugin !== CENTRAL && r.plugin !== BANDEJA)
    const temCentral = rows.some(r => r.plugin === CENTRAL)
    const uso = await $.session.usage()
    const limite = (kind: string) => uso.rateLimits.find(l => l.kind === kind)?.percentUsed
    const medidas = [
      { rotulo: 'ctx', valor: uso.context.percent },
      { rotulo: '5h', valor: limite('five_hour') },
      { rotulo: '7d', valor: limite('seven_day') },
    ].filter((m): m is { rotulo: string; valor: number } => m.valor !== undefined)
    // Faixas abertas, na ordem em que foram ligadas.
    const acima = lista.flatMap(p => icones.filter(r => r.plugin === p))

    return (
      <Box flexDirection="column">
        {/* Modelo B: cada faixa aberta é um cartão com × para fechar, acima da linha */}
        {await Promise.all(acima.map(async r => (
          <Box key={r.plugin} flexDirection="row" justifyContent="space-between" backgroundColor="#13201b" paddingX={1} marginBottom={1}>
            <Box flexDirection="row" gap={1} flexShrink={1}>
              <Text color={icone(r.plugin).cor}>{icone(r.plugin).glifo}</Text>
              {await desenhar([r])}
            </Box>
            <Button key={`fechar-${r.plugin}`} plain dimColor label="×" onPress={alternar(r.plugin)} />
          </Box>
        )))}
        <Box flexDirection="row" flexWrap="wrap" justifyContent="space-between" alignItems="center" columnGap={2}>
          <Box flexDirection="row" alignItems="center" flexShrink={0}>
            {temCentral && (
              <Box backgroundColor="#1a2b24" marginRight={1}>
                <Button key="central" plain label="Central" onPress={() => void $.command.run({ command: 'agentes' })}>
                  <Text color="#3fbf8a">◆</Text>
                  <Text>{' Central'}</Text>
                </Button>
              </Box>
            )}
            {temCentral && <Text color="#22332b">{'│ '}</Text>}
            {/* A Central abre a linha, como botão fixo */}
                        {icones.map(r => {
              const i = icone(r.plugin)
              const ligado = lista.includes(r.plugin)
              return (
                <Box key={r.plugin} backgroundColor={ligado ? '#1a2b24' : undefined}>
                  {/* A cor do glifo diz qual mod é; desligado, fica apagado */}
                  <Button key={r.plugin} plain label={i.texto ?? r.plugin} onPress={alternar(r.plugin)}>
                    <Text color={i.cor} dimColor={!ligado}>{i.glifo}</Text>
                    {i.texto !== undefined && <Text dimColor={!ligado}>{` ${i.texto}`}</Text>}
                  </Button>
                </Box>
              )
            })}
          </Box>
          {/* Consumo numa pílula no canto direito: contexto, 5 h, 7 dias e compactar */}
          {medidas.length > 0 && (
            <Box flexDirection="row" alignItems="center" flexShrink={0} borderStyle="round" borderColor="#22332b" paddingX={1}>
              {medidas.map((m, n) => (
                <Text key={m.rotulo}>
                  {n > 0 && <Text color="#22332b">{' │ '}</Text>}
                  <Text color={corUso(m.valor)} bold>{`${Math.round(m.valor)}%`}</Text>
                  <Text dimColor>{` ${m.rotulo}`}</Text>
                </Text>
              ))}
              <Text color="#22332b">{' │ '}</Text>
              <Button key="compactar" plain dimColor label="⤡ Compactar" onPress={() => void $.session.compact()} />
            </Box>
          )}
        </Box>
      </Box>
    )
  })
}
