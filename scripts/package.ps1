# Builds the shareable zip in .\release. Run via: npm run package
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = (Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version
$name = "packet-journey-v$version"
$release = Join-Path $root 'release'
$stage = Join-Path $release $name

if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
New-Item -ItemType Directory -Force $stage | Out-Null

$items = @(
  'packet-journey-standalone.html', 'start.bat', 'SETUP.md', 'README.md',
  'dist', 'scripts', 'src', 'index.html', 'package.json', 'package-lock.json',
  'tsconfig.json', 'vite.config.ts'
)
foreach ($i in $items) {
  Copy-Item -Recurse -Force (Join-Path $root $i) (Join-Path $stage $i)
}

$zip = Join-Path $release "$name.zip"
if (Test-Path $zip) { Remove-Item -Force $zip }
# tar.exe (built into Windows 10+) writes forward-slash paths, so the zip
# also extracts correctly on macOS and Linux. Compress-Archive in PS 5.1 does not.
# Use the Windows tar explicitly; a Git Bash tar earlier on PATH cannot write zips.
$tar = Join-Path $env:SystemRoot 'System32\tar.exe'
Push-Location $release
try { & $tar -a -c -f "$name.zip" $name } finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw "tar failed with exit code $LASTEXITCODE" }
Write-Host "Created $zip"
