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

    Invoke-Checked -Command "npm" -Arguments @("--prefix", $FunctionsPath, "install", "--no-audit", "--no-fund") -Purpose "Install AADI Owner authentication function dependencies"

    Write-Host ""
    Write-Host "Set the AADI Owner password now. Firebase CLI will prompt securely in this terminal." -ForegroundColor Yellow
    Write-Host "Do not paste the password into GitHub, a source file, or ChatGPT."
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_OWNER_PASSWORD") -Purpose "Store AADI Owner password in Firebase Secret Manager"

    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "deploy", "--only", "functions:ownerLogin") -Purpose "Deploy AADI Owner password authentication"

    Write-Host ""
    Write-Host "Owner password authentication function deployed." -ForegroundColor Green
    Write-Host "Next, merge storage.rules.snippet into the existing Firebase Storage rules (do not replace the other AADI rules)." -ForegroundColor Yellow
}
finally {
    Pop-Location
}
