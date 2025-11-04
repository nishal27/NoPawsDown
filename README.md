# No Paws Down - Pet Adoption Application

A full-stack web application for pet adoption built with Angular (frontend), Django REST Framework (backend), and PostgreSQL (database). Features include computer vision-based pet image classification, secure payment processing with Razorpay, and role-based authentication.

## Features

- 🐾 **Pet Management**: Browse, search, and filter available pets
- 🤖 **AI Classification**: Computer vision models using OpenCV to classify pet images
- 💳 **Secure Donations**: Razorpay payment gateway integration for donations
- 🔐 **Authentication**: JWT-based authentication with role-based authorization (Admin, Staff, User)
- 📊 **Transaction Logging**: Detailed transaction logs stored in MongoDB
- 📝 **Adoption System**: Apply for pet adoption with approval workflow

## Tech Stack

### Backend
- Django 4.2.7
- Django REST Framework
- PostgreSQL
- JWT Authentication (djangorestframework-simplejwt)
- OpenCV for image classification
- Razorpay payment gateway
- MongoDB for transaction logging

### Frontend
- Angular 17
- RxJS
- TypeScript
- Razorpay Checkout

## Project Structure

```
Pet/
├── backend/              # Django backend
│   ├── api/              # Main API application
│   ├── no_paws_down/    # Django project settings
│   ├── manage.py
│   └── requirements.txt
├── frontend/            # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── guards/
│   │   │   └── interceptors/
│   │   └── environments/
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 18+
- PostgreSQL
- MongoDB
- Razorpay account (for payments)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the backend directory (copy from `.env.example`):
```bash
cp .env.example .env
```

5. Update the `.env` file with your database and Razorpay credentials.

6. Set up PostgreSQL database:
```sql
CREATE DATABASE no_paws_down;
```

7. Run migrations:
```bash
python manage.py migrate
```

8. Create a superuser:
```bash
python manage.py createsuperuser
```

9. Start the development server:
```bash
python manage.py runserver
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update `src/environments/environment.ts` with your Razorpay key ID:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
  razorpayKeyId: 'YOUR_RAZORPAY_KEY_ID'
};
```

4. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:4200`

### MongoDB Setup

1. Install MongoDB and start the service:
```bash
# macOS (using Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
# Start MongoDB service from Services
```

2. MongoDB will run on `mongodb://localhost:27017/` by default

## API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/token/refresh/` - Refresh JWT token

### Pets
- `GET /api/pets/` - List all pets (with filters)
- `GET /api/pets/:id/` - Get pet details
- `POST /api/pets/` - Create pet (Staff/Admin only)
- `PATCH /api/pets/:id/` - Update pet (Staff/Admin only)
- `POST /api/pets/classify/` - Classify pet image
- `POST /api/pets/:id/classify_image/` - Classify and update pet

### Adoptions
- `GET /api/adoptions/` - List user's adoptions
- `POST /api/adoptions/` - Apply for adoption
- `POST /api/adoptions/:id/approve/` - Approve adoption (Staff/Admin only)
- `POST /api/adoptions/:id/reject/` - Reject adoption (Staff/Admin only)

### Donations
- `GET /api/donations/` - List user's donations
- `POST /api/donations/create_order/` - Create Razorpay order
- `POST /api/donations/:id/verify_payment/` - Verify payment

### Transactions
- `GET /api/transactions/logs/` - Get transaction logs (Staff/Admin only)

## User Roles

- **Admin**: Full access to all features, can manage users, approve/reject adoptions
- **Staff**: Can create/update pets, approve/reject adoptions
- **User**: Can browse pets, apply for adoption, make donations

## Computer Vision Classification

The application uses OpenCV for pet image classification. The classification analyzes:
- Image features (histogram, edge density, color features)
- Aspect ratio and texture patterns
- Simple heuristics to predict pet type (dog, cat, bird, rabbit)

For production use, consider integrating a trained deep learning model (e.g., TensorFlow, PyTorch) for more accurate classification.

## Payment Integration

The application uses Razorpay for secure payment processing:
1. User initiates donation
2. Backend creates Razorpay order
3. Frontend opens Razorpay checkout
4. Payment is verified on the backend
5. Transaction is logged to MongoDB

## Security Features

- JWT token-based authentication
- Role-based access control
- CORS configuration
- Secure password validation
- Payment signature verification

## Development

### Running Tests
```bash
# Backend
cd backend
python manage.py test

# Frontend
cd frontend
npm test
```

### Building for Production
```bash
# Frontend
cd frontend
npm run build
```





