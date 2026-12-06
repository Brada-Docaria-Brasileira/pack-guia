import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { MARCAS, ROTULO, SETA } from './marcas'

// Cores do design system GUIA (artefato "GUIA", tokens.json).
const { theme, problems } = makeColors({
  label: 'GUIA',
  roles: { accent: '#3fbf8a', danger: '#e5604d', success: '#3fbf8a', warning: '#f2c335', pro: '#8f7ad6' },
  light: { gray: { anchors: { 'surface-0': '#e8f1ec', 'surface-1': '#f7fbf9', 'surface-2': '#f7fbf9', 'text-primary': '#13201a', 'text-secondary': '#2f463b', 'text-muted': '#52665d' } } },
  dark: { gray: { anchors: { 'surface-0': '#0d1714', 'surface-1': '#13201b', 'surface-2': '#1a2b24', 'surface-3': '#1c2e26', 'text-primary': '#e8f1ec', 'text-secondary': '#bcccc4', 'text-muted': '#8fa39a' } } },
})
const LOOK: ThemeSetArgs = { colors: theme }
const STYLE = { Heading: { color: 'text-accent', fontWeight: 'bold' } } as const

const PANE = 'navegador'
const fechados = atom({ plugin: 'guia-app', key: 'fechados' } as const, [], { shape: 'fechados-1' })

type Sessao = { titulo: string; link: string; estado: string; fixada: boolean; aninhada: boolean }
type Dados = { geradoEm: string; esperando: Sessao[]; blocos: { nome: string; secoes: { nome: string; sessoes: Sessao[] }[] }[] }

const MARCA: Record<string, string> = { needs_input: '● ', failed: '● ', working: '◐ ', unread: '• ' }

async function caminho($: { env: { get(n: string): Promise<string | undefined> } }) {
  const home = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME')) ?? ''
  return `${home}/.claude/navegador.json`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)
    try {
      await $.theme.set({ colors: theme, style: STYLE } as ThemeSetArgs)
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }
    // Abre sozinho só no app; no terminal e no -p fica pelo /navegador.
    if (e.isInteractive && e.surface !== null && e.surface !== 'terminal') void $.ui.open({ id: PANE, title: 'Navegador' })
    await $.command.register({ name: 'navegador', description: 'Abre o Navegador: sessões por bloco (BRADA, GUIA, CLAUDE, PESSOAL)', argumentHint: '[atualizar]' })
    return next(e)
  })

  on('command.run', { command: 'navegador' }, async ($, e) => {
    await $.ui.open({ id: PANE, title: 'Navegador' })
    if (e.args.trim() === 'atualizar') {
      return {
        text: 'Pedi ao Claude para atualizar a lista do Navegador.',
        context: [`Atualize o Navegador: rode list_sessions (limit 200) e, com o arquivo da saída, rode node ~/.claude/navegador/gerar.js <arquivo> "<nomes das seções de list_sections, na ordem, separados por |>". Responda numa linha.`],
      }
    }
    return { text: 'Navegador aberto.', isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const Svg = 'Svg' in ui ? ui.Svg : undefined
    const desenha = e.surface === 'desktop' && Svg !== undefined
    let dados: Dados
    try {
      dados = JSON.parse(String(await $.fs.read(await caminho($)))) as Dados
    } catch {
      return <Text dimColor>Ainda sem lista. Digite /navegador atualizar.</Text>
    }
    const fechado = await read($, fechados)
    const alternar = (nome: string) => () =>
      void update($, fechados, l => (l.includes(nome) ? l.filter(x => x !== nome) : [...l, nome]))
    const abrir = (s: Sessao) => () => void $.process.run(['cmd', '/c', 'start', '', s.link])
    const icone = (src: string, alt: string, w = 18) => (desenha && Svg ? <Svg source={src} alt={alt} width={w} height={18} /> : null)

    // Uma sessão: estado em cor (menta = espera você, vermelho = falhou), nome clicável.
    const linha = (s: Sessao) => (
      <Box flexDirection="row" paddingLeft={s.aninhada ? 4 : 2}>
        <Text color={s.estado === 'failed' ? 'red' : s.estado === 'needs_input' ? 'green' : undefined} dimColor={!(s.estado in MARCA)}>
          {MARCA[s.estado] ?? '  '}
        </Text>
        <Button key={s.link} plain label={s.titulo} onPress={abrir(s)} />
      </Box>
    )
    const resto = (n: number) => (n > 0 ? <Text dimColor>{`    +${n} na barra lateral`}</Text> : null)

    return (
      <Box flexDirection="column">
        {dados.esperando.length > 0 && (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold>{`Esperando você · ${dados.esperando.length}`}</Text>
            {dados.esperando.slice(0, 7).map(linha)}
            {resto(dados.esperando.length - 7)}
          </Box>
        )}
        {dados.blocos.map(b => {
          const total = b.secoes.reduce((n, s) => n + s.sessoes.length, 0)
          const aberto = !fechado.includes(b.nome)
          const marca = MARCAS[b.nome]
          return (
            <Box flexDirection="column" marginTop={1}>
              {/* Button só aceita texto dentro: os desenhos ficam ao lado, na mesma linha */}
              <Box flexDirection="row" gap={1}>
                {icone(aberto ? SETA.aberta : SETA.fechada, aberto ? 'aberto' : 'fechado')}
                {marca !== undefined && desenha && icone(marca.svg, marca.alt, marca.w)}
                <Button key={b.nome} plain label={`${aberto ? "Fechar" : "Abrir"} ${ROTULO[b.nome] ?? b.nome}`} onPress={alternar(b.nome)}>
                  {(marca === undefined || !desenha || marca.w === 18) && <Text bold>{`${ROTULO[b.nome] ?? b.nome} `}</Text>}
                  <Text dimColor>{String(total)}</Text>
                </Button>
              </Box>
              {aberto &&
                b.secoes.map(sec => (
                  <Box flexDirection="column" marginTop={b.secoes.length > 1 ? 1 : 0}>
                    {b.secoes.length > 1 && <Text dimColor>{`  ${sec.nome}`}</Text>}
                    {sec.sessoes.slice(0, 7).map(linha)}
                    {resto(sec.sessoes.length - 7)}
                  </Box>
                ))}
            </Box>
          )
        })}
        <Box marginTop={1}>
          <Text dimColor>{`Lista de ${new Date(dados.geradoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} · /navegador atualizar`}</Text>
        </Box>
      </Box>
    )
  })
}
