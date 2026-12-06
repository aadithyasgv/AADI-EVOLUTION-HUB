$ErrorActionPreference = "Stop"

$ProjectId = "aadi-assistant"
$FunctionsPath = Join-Path $PSScriptRoot "functions"

function Invoke-Checked {
    param(
        [Parameter(Mandatory=$true)][string]$Command,
        [Parameter(Mandatory=$true)][string[]]$Arguments,
        [Parameter(Mandatory=$true)][string]$Purpose
    )
    Write-Host ""
    Write-Host "== $Purpose ==" -ForegroundColor Cyan
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Purpose failed with exit code $LASTEXITCODE."
    }
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js is required. Install Node.js 22 LTS, then run this script again."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "npm was not found. Reinstall Node.js 22 LTS with npm."
}
if (-not (Test-Path (Join-Path $FunctionsPath "package.json"))) {
    throw "The Firebase Functions package was not found beside this script."
}

Push-Location $PSScriptRoot
try {
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "--version") -Purpose "Check Firebase CLI"

    Write-Host ""
    Write-Host "A browser window will open. Sign in with the Google account that owns the aadi-assistant Firebase project." -ForegroundColor Yellow
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "login") -Purpose "Sign in to Firebase"
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "use", $ProjectId) -Purpose "Select existing AADI Firebase project"
    Invoke-Checked -Command "npm" -Arguments @("--prefix", $FunctionsPath, "install", "--no-audit", "--no-fund") -Purpose "Install AADI Owner function dependencies"

    Write-Host ""
    Write-Host "Enter the AADI Owner password at the secure Firebase CLI prompt." -ForegroundColor Yellow
    Write-Host "Do not paste the password into GitHub, source files, or ChatGPT."
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_OWNER_PASSWORD") -Purpose "Store AADI Owner password in Firebase Secret Manager"

    Write-Host ""
    Write-Host "A GitHub fine-grained token is needed only by the server to update public/release.json." -ForegroundColor Yellow
    Write-Host "Give it Contents: Read and write access to aadithyasgv/AADI-EVOLUTION-HUB only."
    Write-Host "Enter it at the secure Firebase CLI prompt. It is not placed in the website."
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_GITHUB_TOKEN") -Purpose "Store GitHub publishing credential securely"

    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "deploy", "--only", "functions") -Purpose "Deploy Owner authentication and GitHub release-link publishing"
    Write-Host ""
    Write-Host "AADI Owner authentication and GitHub release-link publishing functions deployed." -ForegroundColor Green
    Write-Host "No Firebase Storage setup is needed. GitHub Releases hosts the downloads." -ForegroundColor Green
}
finally {
    Pop-Location
}
