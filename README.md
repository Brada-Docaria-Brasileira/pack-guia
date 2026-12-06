# Pack de mods GUIA para o Claude

Deixa o Claude (app desktop, Windows) com o visual da GUIA: tema GUIA escuro, skin Noir + GUIA no texto,
painel Navegador e a gaveta de ícones acima do prompt, com os mods que geram essas barras.

## Instalar: um comando

Cole no PowerShell:

```powershell
irm https://raw.githubusercontent.com/Brada-Docaria-Brasileira/pack-guia/main/instalar.ps1 | iex
```

Ou peça ao próprio Claude: *"Instale o pack GUIA rodando no PowerShell:
`irm https://raw.githubusercontent.com/Brada-Docaria-Brasileira/pack-guia/main/instalar.ps1 | iex`"*.

Depois, abra uma **sessão nova** no Claude. Sessões que já estavam abertas não pegam os mods.

## Precisa ter

- **Git**, para baixar token-weather, replay-theater e blast-radius. Sem ele, esses três ficam de fora e o resto funciona.
- **Node**, só para quem for usar `/navegador atualizar`.
- **Acesso ao repositório `desenvolvimento` da Brada**, para o botão Central (central-agentes). Quem não tem fica sem esse botão.

## O que entra

| Parte | O que faz |
|---|---|
| guia-app | Tema GUIA no app inteiro e o painel Navegador (`/navegador`) |
| gaveta | Barra acima do prompt: botão Central, ícones que abrem e fecham cada faixa, consumo (contexto, 5 h, 7 dias) e Compactar |
| skin noir-guia | Cores e palavras do texto da conversa (mod skins) |
| 13 mods das faixas | next-steps, agent-radar, cache-clock, where-am-i, filetree, savvy-progress, central-agentes, ponytail, skins, cache-tax, token-weather, replay-theater, blast-radius |

O instalador só acrescenta: não apaga configuração de ninguém, e não lê nem grava senha ou chave.

## Desfazer

O instalador guarda a configuração antiga em `%USERPROFILE%\.claude\settings.json.antes-pack-<data>`.
Para voltar, feche o Claude e renomeie essa cópia para `settings.json`.
