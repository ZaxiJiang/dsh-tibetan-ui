<#
.SYNOPSIS
Prepare the repository for publishing: replace the OWNER placeholder, generate the
market index, commit, and optionally create the GitHub repository and push.

.EXAMPLE
.\scripts\setup-repo.ps1 -Owner zxjc6408
.\scripts\setup-repo.ps1 -Owner zxjc6408 -Token $env:GITHUB_TOKEN
#>
param(
  [Parameter(Mandatory = $true)][string]$Owner,
  [string]$Token = $env:GITHUB_TOKEN,
  [string]$RepoName = 'dsh-tibetan-ui',
  [switch]$NoPush
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

if ($Owner -notmatch '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$') {
  throw "Owner must be a GitHub username (letters, digits, hyphens): $Owner"
}
if (-not (Test-Path (Join-Path $root 'package.json'))) {
  throw "Run this from the repository checkout; package.json not found in $root"
}

function Write-Utf8NoBom([string]$path, [string]$text) {
  [System.IO.File]::WriteAllText($path, $text, [System.Text.UTF8Encoding]::new($false))
}

Write-Host "Replacing OWNER with $Owner ..."
foreach ($file in @('package.json', 'README.md')) {
  $path = Join-Path $root $file
  $text = [System.IO.File]::ReadAllText($path)
  Write-Utf8NoBom $path ($text -replace 'OWNER', $Owner)
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  $runtime = Join-Path $env:USERPROFILE '.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
  if (Test-Path $runtime) { $nodePath = $runtime } else { throw 'node not found; install Node.js 20+ or add the DSH runtime node to PATH' }
} else {
  $nodePath = $node.Source
}

Write-Host 'Generating docs/index.json ...'
Push-Location $root
try {
  & $nodePath 'scripts/make-index.mjs'
  if ($LASTEXITCODE -ne 0) { throw 'make-index failed' }

  if (-not (Test-Path '.git')) {
    git init -b main | Out-Host
  }
  git add -A | Out-Host
  if (-not (git status --porcelain)) {
    Write-Host 'Nothing to commit.'
  } else {
    git -c user.name="$Owner" -c user.email="$Owner@users.noreply.github.com" commit -m "Tibetan UI bundle $((Get-Content package.json -Raw | ConvertFrom-Json).version)" | Out-Host
  }

  if (-not $NoPush) {
    if (-not $Token) {
      Write-Host ''
      Write-Host 'No token supplied. Create the GitHub repository and push manually:' -ForegroundColor Yellow
      Write-Host "  git remote add origin https://github.com/$Owner/$RepoName.git"
      Write-Host '  git push -u origin main'
    } else {
      Write-Host "Creating GitHub repository $Owner/$RepoName ..."
      $body = @{ name = $RepoName; description = 'Tibetan UI for DeepSeek Harness'; private = $false } | ConvertTo-Json
      try {
        Invoke-RestMethod -Method Post -Uri 'https://api.github.com/user/repos' -Headers @{ Authorization = "token $Token"; 'User-Agent' = 'dsh-tibetan-ui' } -Body $body -ContentType 'application/json' | Out-Null
        Write-Host 'Repository created.'
      } catch {
        $code = $_.Exception.Response.StatusCode.value__
        if ($code -eq 422) { Write-Host 'Repository already exists; reusing it.' }
        else { throw }
      }
      git remote remove origin 2>$null | Out-Null
      git remote add origin "https://x-access-token:$Token@github.com/$Owner/$RepoName.git"
      git push -u origin main | Out-Host
      git remote set-url origin "https://github.com/$Owner/$RepoName.git"
      Write-Host 'Pushed to GitHub.' -ForegroundColor Green
    }
  }
} finally {
  Pop-Location
}

Write-Host ''
Write-Host 'Next steps:' -ForegroundColor Cyan
Write-Host '  1. GitHub → Settings → Pages → Source: Deploy from a branch → main /docs'
Write-Host "  2. Confirm https://$Owner.github.io/$RepoName/index.json returns 200"
Write-Host "  3. Optional npm publish: npm publish (then rerun: node scripts/make-index.mjs)"
Write-Host ''
Write-Host "Discover index URL: https://$Owner.github.io/$RepoName/index.json"
