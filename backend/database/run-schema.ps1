param(
    [string]$Host = 'localhost',
    [int]$Port = 5432,
    [string]$User = 'postgres',
    [string]$Database = 'smart_links',
    [string]$SchemaFile = "$PSScriptRoot\schema.sql"
)

Write-Host "Running schema file: $SchemaFile" -ForegroundColor Cyan

# Common Postgres install locations on Windows
$candidates = @(
    "$Env:ProgramFiles\PostgreSQL\*\bin\psql.exe",
    "$Env:ProgramFiles(x86)\PostgreSQL\*\bin\psql.exe",
    "C:\Program Files\PostgreSQL\*\bin\psql.exe",
    "$Env:ProgramW6432\PostgreSQL\*\bin\psql.exe"
)

$psqlPath = $null
foreach ($pattern in $candidates) {
    $found = Get-ChildItem -Path $pattern -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) { $psqlPath = $found.FullName; break }
}

if (-not $psqlPath) {
    Write-Warning "psql.exe was not found in standard locations. If you have psql on PATH, the script will use it; otherwise please install PostgreSQL client tools or provide the path via -PSQLPath parameter."
    # Try to use psql from PATH
    $psqlPath = 'psql'
}

if (-not (Test-Path $SchemaFile)) {
    Write-Error "Schema file not found: $SchemaFile"
    exit 2
}

$args = @(
    '-h', $Host,
    '-p', [string]$Port,
    '-U', $User,
    '-d', $Database,
    '-f', $SchemaFile
)

Write-Host "Executing: $psqlPath $($args -join ' ')" -ForegroundColor Green

# Start process and forward stdout/stderr
$proc = Start-Process -FilePath $psqlPath -ArgumentList $args -NoNewWindow -Wait -PassThru -RedirectStandardOutput "$PSScriptRoot\psql_out.txt" -RedirectStandardError "$PSScriptRoot\psql_err.txt"

$out = Get-Content "$PSScriptRoot\psql_out.txt" -Raw -ErrorAction SilentlyContinue
$err = Get-Content "$PSScriptRoot\psql_err.txt" -Raw -ErrorAction SilentlyContinue

if ($proc.ExitCode -ne 0) {
    Write-Host "psql exited with code $($proc.ExitCode)" -ForegroundColor Red
    if ($out) { Write-Host "-- STDOUT --`n$out" }
    if ($err) { Write-Host "-- STDERR --`n$err" }
    exit $proc.ExitCode
}

Write-Host "Schema applied successfully." -ForegroundColor Green
if ($out) { Write-Host "-- STDOUT --`n$out" }
if ($err) { Write-Host "-- STDERR --`n$err" }
