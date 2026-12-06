# Pack de mods GUIA: tema GUIA no app, painel Navegador, gaveta de ícones, skin Noir + GUIA
# e os mods das barras acima do prompt. Roda uma vez por pessoa, com o Claude fechado.
# Uso (PowerShell):
#   irm https://raw.githubusercontent.com/Brada-Docaria-Brasileira/pack-guia/main/instalar.ps1 | iex
# Para testar sem mexer no seu Claude: $env:PACK_GUIA_DESTINO = 'C:\pasta\de\teste' antes de rodar.
# Sem param() nem BOM: o 'irm | iex' não aceita nenhum dos dois.
$Destino = if ($env:PACK_GUIA_DESTINO) { $env:PACK_GUIA_DESTINO } else { Join-Path $env:USERPROFILE '.claude' }

$ErrorActionPreference = 'Stop'
$Aqui = $PSScriptRoot
# Rodando pelo comando único (irm | iex) não há pasta: baixa o pack do GitHub.
if (-not $Aqui -or -not (Test-Path (Join-Path $Aqui 'mods'))) {
  $tmp = Join-Path $env:TEMP "pack-guia-$(Get-Random)"
  New-Item -ItemType Directory -Force $tmp | Out-Null
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest 'https://github.com/Brada-Docaria-Brasileira/pack-guia/archive/refs/heads/main.zip' -OutFile (Join-Path $tmp 'pack.zip') -UseBasicParsing
  Expand-Archive (Join-Path $tmp 'pack.zip') $tmp
  $Aqui = Join-Path $tmp 'pack-guia-main'
}
$C = $Destino
$utf8 = New-Object System.Text.UTF8Encoding $false
function Gravar($caminho, $texto) { [System.IO.File]::WriteAllText($caminho, $texto, $utf8) }
function Ler($caminho) { [System.IO.File]::ReadAllText($caminho, $utf8) | ConvertFrom-Json }
function Por($obj, $nome, $valor) { $obj | Add-Member -NotePropertyName $nome -NotePropertyValue $valor -Force }
function Garantir($obj, $nome) { if (-not $obj.PSObject.Properties[$nome]) { Por $obj $nome ([pscustomobject]@{}) }; $obj.$nome }

New-Item -ItemType Directory -Force $C | Out-Null

# 1. Cópia de segurança das configurações
$settings = Join-Path $C 'settings.json'
$s = [pscustomobject]@{}
if (Test-Path $settings) {
  Copy-Item $settings "$settings.antes-pack-$(Get-Date -Format 'yyyyMMdd-HHmm')"
  $s = Ler $settings
}

# 2. Mods da Anthropic (token-weather, replay-theater, blast-radius): vêm do repositório público
$play = Join-Path $C 'mods-anthropic'
if (-not (Test-Path $play)) {
  if (Get-Command git -ErrorAction SilentlyContinue) {
    git clone --depth 1 https://github.com/anthropics/claude-code-playground.git $play
  } else { Write-Warning 'Git não encontrado: token-weather, replay-theater e blast-radius ficam de fora.' }
}

# 3. Ponte para o cache-tax (o catálogo dele tem o mesmo nome de outro já usado)
$ponte = Join-Path $C 'marketplaces-locais\karanb192\.claude-plugin'
New-Item -ItemType Directory -Force $ponte | Out-Null
Gravar (Join-Path $ponte 'marketplace.json') (@{
  name = 'karanb192-mods'; owner = @{ name = 'karanb192' }
  plugins = @(@{ name = 'cache-tax'; source = @{ source = 'github'; repo = 'karanb192/cache-tax' }; description = 'Guarda do cache frio' })
} | ConvertTo-Json -Depth 10)

# 4. Mods próprios (tema GUIA + Navegador, gaveta) e o gerador da lista do Navegador
foreach ($m in 'guia-app', 'gaveta') {
  $alvo = Join-Path $C "mods\$m"
  New-Item -ItemType Directory -Force $alvo | Out-Null
  Copy-Item (Join-Path $Aqui "mods\$m\*") $alvo -Recurse -Force
  Copy-Item (Join-Path $Aqui "mods\$m\.claude-plugin") $alvo -Recurse -Force
}
New-Item -ItemType Directory -Force (Join-Path $C 'navegador') | Out-Null
Copy-Item (Join-Path $Aqui 'navegador\gerar.js') (Join-Path $C 'navegador') -Force

# 5. Configurações: catálogos, mods ligados, pasta dos mods próprios
$mk = Garantir $s 'extraKnownMarketplaces'
$catalogos = @{
  'claude-code-mods'     = @{ source = @{ source = 'github'; repo = 'hamzafer/claude-code-mods' } }
  'claude-code-filetree' = @{ source = @{ source = 'github'; repo = 'data-goblin/claude-code-filetree' } }
  'claude-kit'           = @{ source = @{ source = 'github'; repo = 'JohnnyVizz/claude-kit' } }
  'brada-mods'           = @{ source = @{ source = 'github'; repo = 'Brada-Docaria-Brasileira/desenvolvimento' } }
  'ponytail'             = @{ source = @{ source = 'github'; repo = 'DietrichGebert/ponytail' } }
  'hellosverre-mods'     = @{ source = @{ source = 'github'; repo = 'hellosverre/claude-skins' } }
  'karanb192-mods'       = @{ source = @{ source = 'directory'; path = (Join-Path $C 'marketplaces-locais\karanb192') } }
}
if (Test-Path $play) { $catalogos['claude-code-playground-mods'] = @{ source = @{ source = 'directory'; path = (Join-Path $play 'claude-code\mods') } } }
foreach ($k in $catalogos.Keys) { Por $mk $k ([pscustomobject]$catalogos[$k]) }

$on = Garantir $s 'enabledPlugins'
$mods = @('next-steps@claude-code-mods', 'agent-radar@claude-code-mods', 'cache-clock@claude-code-mods', 'where-am-i@claude-code-mods',
  'filetree@claude-code-filetree', 'savvy-progress@claude-kit', 'central-agentes@brada-mods', 'ponytail@ponytail',
  'skins@hellosverre-mods', 'cache-tax@karanb192-mods')
if (Test-Path $play) { $mods += 'token-weather@claude-code-playground-mods', 'replay-theater@claude-code-playground-mods', 'blast-radius@claude-code-playground-mods' }
foreach ($p in $mods) { Por $on $p $true }

$cfg = Garantir $s 'pluginConfigs'
Por $cfg 'savvy-progress@claude-kit' ([pscustomobject]@{ options = @{ autoOpen = 'any' } })
Por $cfg 'cache-tax@karanb192-mods' ([pscustomobject]@{ options = @{ display = 'status'; autoWarm = 'off' } })

$env_ = Garantir $s 'env'
Por $env_ 'CLAUDE_CODE_PLUGIN_DIRS' ((Join-Path $C 'mods\guia-app') + ';' + (Join-Path $C 'mods\gaveta'))
Por $s 'theme' 'dark'

Gravar $settings ($s | ConvertTo-Json -Depth 20)

# 6. Skin Noir + GUIA (o skins guarda o que é dele nesta pasta)
$store = Join-Path $C 'plugins\store'
New-Item -ItemType Directory -Force $store | Out-Null
$arqSkin = Join-Path $store 'skins_hellosverre-mods-8037c34839ba.json'
$sk = if (Test-Path $arqSkin) { Ler $arqSkin } else { [pscustomobject]@{} }
$novo = Ler (Join-Path $Aqui 'skins\noir-guia.json')
Por (Garantir $sk 'custom') 'noir-guia' $novo.custom.'noir-guia'
Por (Garantir $sk 'prefs') 'skin' 'noir-guia'
Gravar $arqSkin ($sk | ConvertTo-Json -Depth 20)

Write-Host ''
Write-Host 'Pronto. Abra o Claude e comece uma sessão nova: o tema, as barras e o Navegador aparecem nela.'
Write-Host "Cópia das configurações antigas: $settings.antes-pack-*"
