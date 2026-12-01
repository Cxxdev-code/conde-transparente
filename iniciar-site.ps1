# Sobe a API (Spring Boot) e o site (Vite) em duas janelas e abre o navegador.
# Uso: clique com o botão direito > "Executar com o PowerShell", ou rode:  .\iniciar-site.ps1
# Para parar: feche as duas janelas (ou Ctrl+C em cada uma).
# Requisito: o PostgreSQL precisa estar ligado.

$raiz = $PSScriptRoot

Write-Host "Subindo a API (porta 8080)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.UI.RawUI.WindowTitle = 'Conde - API'; cd '$raiz\api'; mvn spring-boot:run"

Write-Host "Subindo o site (porta 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.UI.RawUI.WindowTitle = 'Conde - Site'; cd '$raiz\site'; if (-not (Test-Path node_modules)) { npm install }; npm run dev"

# Espera a API responder antes de abrir o navegador.
Write-Host "Esperando a API ficar pronta..." -ForegroundColor Yellow
for ($i = 0; $i -lt 60; $i++) {
    try {
        Invoke-WebRequest -Uri "http://localhost:8080/api/anos" -UseBasicParsing -TimeoutSec 2 | Out-Null
        break
    } catch {
        Start-Sleep -Seconds 2
    }
}

Start-Process "http://localhost:5173"
Write-Host "Pronto! Site aberto em http://localhost:5173" -ForegroundColor Green
