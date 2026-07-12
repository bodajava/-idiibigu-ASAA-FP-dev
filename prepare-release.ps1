# Prepares a clean production backend for the Electron installer
# Run from repo root: .\prepare-release.ps1

param([switch]$SkipBuild)

$ErrorActionPreference = "Stop"
$root    = $PSScriptRoot
$backend = Join-Path $root "backend"
$staging = Join-Path $root "launcher\backend-release"

Write-Host "`n[1/5] Building frontend and backend..." -ForegroundColor Cyan
if (-not $SkipBuild) {
    Write-Host "Building frontend..." -ForegroundColor DarkCyan
    Push-Location (Join-Path $root "frontend")
    npm run build
    Pop-Location

    Write-Host "Building backend..." -ForegroundColor DarkCyan
    Push-Location $backend
    npm run build
    Pop-Location
}

Write-Host "`n[2/5] Creating staging directory..." -ForegroundColor Cyan
if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item $staging -ItemType Directory | Out-Null

Write-Host "`n[3/5] Copying production files..." -ForegroundColor Cyan
Copy-Item "$backend\dist"                "$staging\dist"     -Recurse
Copy-Item "$root\frontend\out"           "$staging\frontend" -Recurse
Copy-Item "$backend\prisma"              "$staging\prisma"   -Recurse
Copy-Item "$backend\prisma.config.ts"    "$staging\prisma.config.ts"
# Note: no schema.sql/seed.js bootstrapping here anymore — the launcher runs
# `prisma db push` (via the bundled prisma CLI + prisma/ folder above) against
# the embedded database on every start, which both creates a fresh schema and
# upgrades an existing one in a single, idempotent step. See launcher/src/main.ts.

# package.json without postinstall (avoid prisma generate on install)
$pkg = Get-Content "$backend\package.json" -Raw | ConvertFrom-Json
$pkg.scripts.PSObject.Properties.Remove('postinstall')
$pkg | ConvertTo-Json -Depth 20 | Set-Content "$staging\package.json" -Encoding UTF8
Copy-Item "$backend\package-lock.json"   "$staging\package-lock.json"

Write-Host "`n[4/5] Installing production dependencies (omit dev)..." -ForegroundColor Cyan
Push-Location $staging
$oldEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
npm ci --omit=dev --ignore-scripts --prefer-offline 2>&1 | Select-String -NotMatch "^npm warn"
$ErrorActionPreference = $oldEap
Pop-Location

Write-Host "`n[5/5] Copying pre-generated Prisma client..." -ForegroundColor Cyan
$prismaGen = Join-Path $backend "node_modules\.prisma"
if (Test-Path $prismaGen) {
    $dest = Join-Path $staging "node_modules\.prisma"
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    Copy-Item $prismaGen $dest -Recurse
}

# Remove unneeded Prisma platform binaries (keep only wasm)
$prismaClient = Join-Path $staging "node_modules\@prisma\client"
if (Test-Path $prismaClient) {
    Get-ChildItem "$prismaClient\runtime" -Recurse -Filter "*.node" -ErrorAction SilentlyContinue |
        Remove-Item -Force -ErrorAction SilentlyContinue
}

$size = [math]::Round((Get-ChildItem $staging -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB, 0)
Write-Host "`nDone! backend-release size: $size MB" -ForegroundColor Green
Write-Host "Location: $staging" -ForegroundColor Green
