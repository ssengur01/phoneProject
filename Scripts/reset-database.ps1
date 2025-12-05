# PowerShell script to reset and reseed the MongoDB database
# Usage: .\Scripts\reset-database.ps1

param(
    [string]$ConnectionString = "mongodb://localhost:27017",
    [string]$DatabaseName = "mtys"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Database Reset Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Connection String: $ConnectionString" -ForegroundColor Yellow
Write-Host "Database Name: $DatabaseName" -ForegroundColor Yellow
Write-Host ""

# Confirm action
$confirmation = Read-Host "This will DELETE all data in the '$DatabaseName' database. Are you sure? (yes/no)"
if ($confirmation -ne "yes") {
    Write-Host "Operation cancelled." -ForegroundColor Red
    exit
}

Write-Host ""
Write-Host "Connecting to MongoDB..." -ForegroundColor Green

try {
    # Check if mongosh is available
    $mongoshPath = Get-Command mongosh -ErrorAction SilentlyContinue
    
    if ($null -eq $mongoshPath) {
        Write-Host "Error: mongosh (MongoDB Shell) is not installed or not in PATH" -ForegroundColor Red
        Write-Host "Please install MongoDB Shell from: https://www.mongodb.com/try/download/shell" -ForegroundColor Yellow
        exit 1
    }

    # Drop the database
    Write-Host "Dropping database '$DatabaseName'..." -ForegroundColor Yellow
    $dropCommand = "use $DatabaseName; db.dropDatabase();"
    $result = mongosh $ConnectionString --eval $dropCommand --quiet
    
    Write-Host "Database dropped successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Start the MTYS API application" -ForegroundColor White
    Write-Host "2. The database will be automatically reseeded on startup" -ForegroundColor White
    Write-Host "3. Check the application logs for seeding progress" -ForegroundColor White
    Write-Host ""
    Write-Host "Default login credentials will be available in:" -ForegroundColor Yellow
    Write-Host "  Data/SEED_DATA_README.md" -ForegroundColor White
    Write-Host ""
}
catch {
    Write-Host "Error occurred: $_" -ForegroundColor Red
    exit 1
}
