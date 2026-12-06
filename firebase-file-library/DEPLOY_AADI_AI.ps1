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

Write-Host "AADI AI provider setup" -ForegroundColor Cyan
Write-Host "Use an HTTPS OpenAI-compatible Chat Completions endpoint."
Write-Host "Example endpoint: https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
Write-Host "Choose a model available to your provider account. Provider pricing and free-tier eligibility vary."
Write-Host "The API key will be entered only at Firebase's secure prompt; never place it in source code."

Push-Location $PSScriptRoot
try {
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "--version") -Purpose "Check Firebase CLI"
    Write-Host ""
    Write-Host "A browser window may open. Sign in with the Google account that owns Firebase project $ProjectId." -ForegroundColor Yellow
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "login") -Purpose "Sign in to Firebase"
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "use", $ProjectId) -Purpose "Select the existing AADI Firebase project"
    Invoke-Checked -Command "npm" -Arguments @("--prefix", $FunctionsPath, "install", "--no-audit", "--no-fund") -Purpose "Install AADI Functions dependencies"

    Write-Host ""
    Write-Host "Firebase will securely prompt for each secret value." -ForegroundColor Yellow
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_AI_BASE_URL") -Purpose "Store AI endpoint in Secret Manager"
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_AI_MODEL") -Purpose "Store AI model name in Secret Manager"
    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "functions:secrets:set", "AADI_AI_API_KEY") -Purpose "Store AI provider key in Secret Manager"

    Invoke-Checked -Command "npx" -Arguments @("--yes", "firebase-tools", "deploy", "--only", "functions:aadiCreate", "--project", $ProjectId) -Purpose "Deploy AADI autonomous creation service"

    Write-Host ""
    Write-Host "AADI autonomous AI creation function deployed." -ForegroundColor Green
    Write-Host "Before using it, enable Anonymous sign-in in Firebase Authentication." -ForegroundColor Yellow
    Write-Host "For profile-based style memory, create a Cloud Firestore database in asia-south1 (Native mode)." -ForegroundColor Yellow
}
finally {
    Pop-Location
}
