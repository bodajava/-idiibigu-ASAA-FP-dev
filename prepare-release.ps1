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

Write-Host "`n[3/5] Copying production files and generating DB init..." -ForegroundColor Cyan
Copy-Item "$backend\dist"                "$staging\dist"     -Recurse
Copy-Item "$root\frontend\out"           "$staging\frontend" -Recurse
Copy-Item "$backend\prisma"              "$staging\prisma"   -Recurse

# Generate DB bootstrapping files
$dbInit = Join-Path $staging "db-init"
New-Item $dbInit -ItemType Directory | Out-Null

Push-Location $backend
Write-Host "Generating database schema.sql..." -ForegroundColor DarkCyan
# IMPORTANT: use prisma's own -o flag, NOT PowerShell '>' redirection.
# In Windows PowerShell 5.1 '>' writes UTF-16 LE, which mariadb.exe rejects
# ("ASCII '\0' appeared...") leaving new installations with an EMPTY database
# and a login that can never succeed. -o writes clean UTF-8.
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script -o (Join-Path $dbInit "schema.sql")

Write-Host "Compiling database seed.ts..." -ForegroundColor DarkCyan
npx tsc prisma/seed.ts --outDir dist/prisma --module commonjs --target es2021 --esModuleInterop --skipLibCheck
Copy-Item "dist\prisma\seed.js" (Join-Path $dbInit "seed.js")
Pop-Location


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
