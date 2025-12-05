#!/bin/bash
# Bash script to reset and reseed the MongoDB database
# Usage: ./Scripts/reset-database.sh

CONNECTION_STRING="${1:-mongodb://localhost:27017}"
DATABASE_NAME="${2:-mtys}"

echo "========================================"
echo "MongoDB Database Reset Script"
echo "========================================"
echo ""
echo "Connection String: $CONNECTION_STRING"
echo "Database Name: $DATABASE_NAME"
echo ""

# Confirm action
read -p "This will DELETE all data in the '$DATABASE_NAME' database. Are you sure? (yes/no): " confirmation
if [ "$confirmation" != "yes" ]; then
    echo "Operation cancelled."
    exit 0
fi

echo ""
echo "Connecting to MongoDB..."

# Check if mongosh is available
if ! command -v mongosh &> /dev/null; then
    echo "Error: mongosh (MongoDB Shell) is not installed or not in PATH"
    echo "Please install MongoDB Shell from: https://www.mongodb.com/try/download/shell"
    exit 1
fi

# Drop the database
echo "Dropping database '$DATABASE_NAME'..."
DROP_COMMAND="use $DATABASE_NAME; db.dropDatabase();"
mongosh "$CONNECTION_STRING" --eval "$DROP_COMMAND" --quiet

if [ $? -eq 0 ]; then
    echo "Database dropped successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Start the MTYS API application"
    echo "2. The database will be automatically reseeded on startup"
    echo "3. Check the application logs for seeding progress"
    echo ""
    echo "Default login credentials will be available in:"
    echo "  Data/SEED_DATA_README.md"
    echo ""
else
    echo "Error occurred while dropping database"
    exit 1
fi
