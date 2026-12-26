#!/bin/bash

# SQL Execution Script
# Runs Ecto migrations (schema) then seeds demo data via priv/repo/seeds.exs
# Database configuration from .env file

set -e  # Exit on error

# Load environment variables from .env
if [ -f .env ]; then
    export $(cat .env | grep -E '^[^#]' | xargs)
else
    echo "Error: .env file not found"
    exit 1
fi

# Database connection parameters
DB_HOST="${DATABASE_HOST:-localhost}"
DB_PORT="${DATABASE_PORT:-5432}"
DB_NAME="${DATABASE_NAME:-blockchain}"
DB_USER="${DATABASE_USERNAME:-postgres}"
DB_PASSWORD="${DATABASE_PASSWORD:-}"
if [ -z "$DB_PASSWORD" ]; then
    echo "Error: DATABASE_PASSWORD is not set in .env"
    exit 1
fi

# Export PostgreSQL password for psql to use
export PGPASSWORD="$DB_PASSWORD"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║        SQL EXECUTION SCRIPT - Database Initialization     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Display connection info
echo -e "${YELLOW}Database Connection:${NC}"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo ""

# Function to execute SQL file
execute_sql_file() {
    local file=$1
    local step_num=$2
    local total_steps=$3
    
    if [ ! -f "$file" ]; then
        echo -e "${RED}✗ Error: File not found: $file${NC}"
        exit 1
    fi
    
    local file_size=$(wc -l < "$file")
    
    echo -e "${YELLOW}[Step $step_num/$total_steps]${NC} Executing: ${BLUE}$file${NC} (${file_size} lines)"
    echo ""
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$file" 2>&1; then
        echo -e "${GREEN}✓ Successfully executed: $file${NC}"
    else
        echo -e "${RED}✗ Error executing: $file${NC}"
        exit 1
    fi
    echo ""
}

# Step 1: run Ecto migrations (schema is managed by priv/repo/migrations)
echo -e "${YELLOW}[Step 1/2]${NC} Running Ecto migrations (mix ecto.migrate)"
echo ""
if mix ecto.migrate; then
    echo -e "${GREEN}✓ Migrations applied successfully${NC}"
else
    echo -e "${RED}✗ Error running migrations${NC}"
    exit 1
fi
echo ""

# Step 2: seed data
echo -e "${YELLOW}[Step 2/2]${NC} Seeding demo data (mix run priv/repo/seeds.exs)"
echo ""
if mix run priv/repo/seeds.exs; then
    echo -e "${GREEN}✓ Seeds applied successfully${NC}"
else
    echo -e "${RED}✗ Error running seeds${NC}"
    exit 1
fi
echo ""

# Summary
echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✓ All SQL scripts executed successfully!${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Verify data in database: psql -h $DB_HOST -U $DB_USER -d $DB_NAME"
echo "  2. Check tables: \\dt"
echo "  3. Query data: SELECT * FROM networks;"
echo ""

# Unset password
unset PGPASSWORD
