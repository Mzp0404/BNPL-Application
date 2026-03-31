# BNPL Pro - Buy Now Pay Later Application

A production-grade full-stack BNPL (Buy Now Pay Later) application built with React, Redux Toolkit, Node.js, Express, and MongoDB. This project demonstrates advanced concepts suitable for internship-level evaluation and portfolio presentation.

## 🚀 Features

### Frontend (React + TypeScript + Redux Toolkit)
- **Modern UI**: Beautiful fintech dark theme with TailwindCSS
- **State Management**: Redux Toolkit with slices for auth, BNPL plans, and payments
- **Authentication**: JWT-based authentication with protected routes
- **Dashboard**: Credit usage visualization with charts (Recharts)
- **Responsive Design**: Mobile-first responsive layout
- **Forms**: React Hook Form with validation
- **Notifications**: React Hot Toast for user feedback

### Backend (Node.js + Express + MongoDB)
- **Authentication**: JWT with secure password hashing (bcryptjs)
- **Database**: MongoDB with Mongoose ODM
- **Validation**: Express-validator for input validation
- **Error Handling**: Centralized error handling middleware
- **Security**: Helmet, CORS, rate limiting
- **Logging**: Winston for structured logging
- **API Documentation**: RESTful API design

### Business Features
- **User Management**: Registration, login, profile management
- **BNPL Plans**: Create and manage installment plans
- **Credit Scoring**: Basic credit scoring based on user behavior
- **Installment Tracking**: Real-time status updates (paid, pending, overdue)
- **Payment Integration**: Razorpay integration (backend ready)
- **KYC Verification**: User verification workflow

## 📁 Project Structure

```
windsurf-project-3/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Redux store and slices
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript type definitions
│   │   ├── hooks/          # Custom React hooks
│   │   └── utils/          # Utility functions
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # Node.js backend
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic services
│   │   ├── utils/          # Utility functions
│   │   ├── types/          # TypeScript types
│   │   └── config/         # Configuration files
│   └── package.json
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **TailwindCSS** - Styling
- **React Hook Form** - Form handling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Winston** - Logging
- **Joi** - Validation
- **Razorpay** - Payment gateway

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd windsurf-project-3
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   Backend (create `.env` file in `backend/`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/bnpl-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
   FRONTEND_URL=http://localhost:3000
   ```

   Frontend (create `.env` file in `frontend/`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_RAZORPAY_KEY_ID=your-razorpay-key-id
   ```

### Running the Application

1. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

2. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/health

## 📊 Database Schema

### User Model
```typescript
{
  name: string;
  email: string;
  password: string; // hashed
  phone: string;
  dateOfBirth: Date;
  address: Address;
  creditScore: number;
  maxCreditLimit: number;
  currentCreditUsed: number;
  kycStatus: 'pending' | 'verified' | 'rejected';
  isVerified: boolean;
}
```

### BNPL Plan Model
```typescript
{
  user: ObjectId;
  merchantName: string;
  productName: string;
  totalAmount: number;
  downPayment: number;
  installmentAmount: number;
  installmentCount: number;
  installmentFrequency: 'weekly' | 'bi-weekly' | 'monthly';
  status: 'pending' | 'approved' | 'active' | 'completed' | 'cancelled';
  installments: ObjectId[];
  paidInstallments: number;
  remainingBalance: number;
}
```

### Installment Model
```typescript
{
  bnplPlan: ObjectId;
  user: ObjectId;
  installmentNumber: number;
  dueDate: Date;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  paidAmount: number;
  overdueDays: number;
}
```

## 🔐 Authentication Flow

1. User registers with email/password
2. Backend validates input and creates user account
3. JWT token is generated and returned
4. Frontend stores token in localStorage
5. Token is sent with each API request in Authorization header
6. Backend validates token for protected routes

## 💳 Payment Integration (Razorpay)

The application is prepared for Razorpay integration:

1. **Order Creation**: Backend creates Razorpay order
2. **Payment Processing**: Frontend opens Razorpay checkout
3. **Payment Verification**: Backend verifies payment signature
4. **Status Update**: Installment status is updated

## 🧪 Testing

### Frontend Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
cd backend
npm test
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### BNPL Plans
- `POST /api/bnpl/create` - Create new plan
- `GET /api/bnpl/plans` - Get user plans
- `GET /api/bnpl/plans/:id` - Get plan details
- `GET /api/bnpl/plans/:id/installments` - Get plan installments

### Payments
- `POST /api/payments/create-order` - Create payment order
- `POST /api/payments/verify` - Verify payment

## 🎨 UI Components

The application includes reusable components:
- `Navbar` - Navigation with user menu
- `ProtectedRoute` - Route protection wrapper
- `Card` - Styled container component
- `Button` variants - Primary, secondary buttons
- `StatusBadge` - Status indicators
- `InputField` - Styled input component

## 📈 Features to Implement

1. **Complete Razorpay Integration**
   - Frontend checkout implementation
   - Webhook handling
   - Payment history

2. **Advanced Dashboard**
   - Spending analytics
   - Payment reminders
   - Credit score insights

3. **Admin Panel**
   - User management
   - Plan approval workflow
   - Analytics dashboard

4. **Mobile App**
   - React Native implementation
   - Push notifications
   - Biometric authentication

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Redux Toolkit for excellent state management
- TailwindCSS for the utility-first CSS framework
- MongoDB for the flexible database solution
- Razorpay for payment gateway integration

---

**Note**: This is a demonstration project for internship evaluation. For production use, ensure proper security measures, testing, and compliance with financial regulations.
