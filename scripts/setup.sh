#!/usr/bin/env bash
set -e

echo "=== Waste Management Database Portal Setup ==="

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

echo "Installing Python dependencies..."
pip install -r backend/requirements.txt

echo ""
echo "Setup complete. Next steps:"
echo "  1. Start MySQL and create database using data/mysql_workbench_schema.sql"
echo "  2. Copy .env.example to .env and configure database credentials"
echo "  3. Run migrations:  cd backend && python manage.py migrate"
echo "  4. Seed data:        cd backend && python manage.py seed_data"
echo "  5. Start backend:    cd backend && python manage.py runserver"
echo "  6. Start frontend:   cd frontend && npm install && npm run dev"
echo ""
echo "Or use Docker: docker-compose up --build"
