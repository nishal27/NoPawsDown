# Quick Setup Guide

## Backend Quick Start

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Frontend Quick Start

```bash
cd frontend
npm install
# Update src/environments/environment.ts with your Razorpay key
npm start
```

## Database Setup

### PostgreSQL
```sql
CREATE DATABASE no_paws_down;
CREATE USER your_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE no_paws_down TO your_user;
```

### MongoDB
```bash
# Start MongoDB service
# Default connection: mongodb://localhost:27017/
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=no_paws_down
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
MONGODB_HOST=mongodb://localhost:27017/
MONGODB_DB=no_paws_down
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

## Razorpay Setup

1. Sign up at https://razorpay.com
2. Get your API keys from the dashboard
3. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env`
4. Update `razorpayKeyId` in `frontend/src/environments/environment.ts`

## Testing the Application

1. Start backend: `cd backend && python manage.py runserver`
2. Start frontend: `cd frontend && npm start`
3. Open browser: http://localhost:4200
4. Register a new user or login
5. Browse pets and test features

