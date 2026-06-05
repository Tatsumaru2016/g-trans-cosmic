param(
    [string]$RepoName = "g-trans-cosmic",
    [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"
$gh = "${env:ProgramFiles}\GitHub CLI\gh.exe"
if (-not (Test-Path $gh)) {
    Write-Error "GitHub CLI (gh) がありません。winget install GitHub.cli を実行してください。"
}

Push-Location $ProjectRoot

$loggedIn = $true
try {
    $null = & $gh auth status 2>&1
    if ($LASTEXITCODE -ne 0) { $loggedIn = $false }
} catch {
    $loggedIn = $false
}
if (-not $loggedIn) {
    Write-Host "GitHub にログインしてください:" -ForegroundColor Yellow
    & $gh auth login -h github.com -p https -w
}

$owner = (& $gh api user -q .login).Trim()
Write-Host "Account: $owner" -ForegroundColor Cyan

$hasOrigin = $false
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "SilentlyContinue"
$null = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0) { $hasOrigin = $true }
$ErrorActionPreference = $prevEap

if (-not $hasOrigin) {
    & $gh repo create $RepoName --public --source=. --remote=origin --push
    if ($LASTEXITCODE -ne 0) {
        git remote add origin "https://github.com/$owner/$RepoName.git"
        git push -u origin main
    }
} else {
    git push -u origin main
}

try {
    & $gh api -X POST "repos/$owner/$RepoName/pages" -f build_type=workflow 2>$null
} catch {
    try { & $gh api -X PUT "repos/$owner/$RepoName/pages" -f build_type=workflow } catch {}
}

$pagesUrl = "https://$owner.github.io/$RepoName/"
Write-Host ""
Write-Host "=== GitHub Pages 公開完了 ===" -ForegroundColor Green
Write-Host "  リポジトリ: https://github.com/$owner/$RepoName"
Write-Host "  Pages URL:  $pagesUrl"
Write-Host "  Actions:    https://github.com/$owner/$RepoName/actions"
Write-Host ""

Pop-Location
