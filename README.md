# ForgeHQ CRM Backend System

A complete CRM backend system for AI-powered business assistant platform, designed for auto body shops and service businesses.

## 🚀 Features

### Backend API
- **Lead Management**: Complete CRUD operations for leads
- **Smart Follow-up**: Auto-flagging leads that need attention
- **Status Tracking**: Full workflow from new → closed-won/lost
- **Filtering & Search**: Advanced lead filtering by status, source, tags
- **Authentication**: JWT-based secure authentication
- **Data Validation**: Comprehensive input validation with Joi
- **Performance**: MongoDB indexing for optimal queries

### Frontend Admin Panel
- **Dashboard**: Lead statistics and recent activity
- **Lead Management**: View, edit, add, and delete leads
- **Follow-up Queue**: Dedicated view for leads needing attention
- **Real-time Updates**: Status changes update immediately
- **Responsive Design**: Works on desktop and mobile

### Lead Workflow
```
new → quote-sent → follow-up → booked → closed-won/closed-lost
```

### Lead Sources
- Website forms
- Google My Business
- Cold email campaigns
- Manual entry
- Referrals
- Social media

## 🛠 Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Joi Validation
- Security middleware (Helmet, CORS, Rate Limiting)

**Frontend:**
- React 18
- React Router
- Axios for API calls
- Responsive CSS

## 📦 Installation

### Prerequisites
- Node.js 16+
- MongoDB (local or cloud)
- pnpm (recommended) or npm

### Quick Start

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd forgerhq-crm-backend
pnpm install
cd client && pnpm install && cd ..
```

2. **Set up environment:**
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

3. **Start MongoDB** (if running locally):
```bash
mongod
```

4. **Seed sample data:**
```bash
pnpm run seed
```

5. **Start development servers:**
```bash
pnpm run dev
```

This starts both backend (port 5000) and frontend (port 3000) concurrently.

### Default Login Credentials
- **Email:** admin@forgerhq.com
- **Password:** admin123

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/forgerhq-crm
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
FOLLOW_UP_DAYS=3
```

### Follow-up Logic
Leads are automatically flagged for follow-up if:
- No status change for X days (configurable via `FOLLOW_UP_DAYS`)
- Status is not `closed-won` or `closed-lost`

## 📚 API Documentation

### Authentication
```bash
POST /api/auth/login
POST /api/auth/register
GET  /api/auth/me
```

### Leads
```bash
GET    /api/leads              # List leads with filtering
GET    /api/leads/stats        # Lead statistics
GET    /api/leads/follow-up    # Follow-up queue
GET    /api/leads/:id          # Get single lead
POST   /api/leads              # Create lead
PUT    /api/leads/:id          # Update lead
DELETE /api/leads/:id          # Delete lead
POST   /api/leads/:id/follow-up # Mark for follow-up
```

### Query Parameters (GET /api/leads)
- `page`, `limit` - Pagination
- `status` - Filter by status
- `leadSource` - Filter by source
- `tags` - Filter by tags (comma-separated)
- `followUpFlag` - Filter follow-up flagged leads
- `search` - Search name, email, phone
- `sortBy`, `sortOrder` - Sorting

## 🗄 Database Schema

### Lead Model
```javascript
{
  name: String (required),
  phone: String (required),
  email: String (required),
  leadSource: Enum (required),
  serviceType: Enum (required),
  status: Enum (default: 'new'),
  tags: [String],
  notes: String,
  estimatedValue: Number,
  followUpFlag: Boolean,
  followUpDate: Date,
  lastContactDate: Date,
  assignedTo: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

### User Model
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  role: Enum ['admin', 'manager', 'agent'],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd client && pnpm run build && cd ..

# Start production server
NODE_ENV=production pnpm start
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Use secure JWT secret
3. Configure production MongoDB URI
4. Set up reverse proxy (nginx recommended)
5. Enable HTTPS
6. Configure CORS for production domains

### Recommended Production Stack
- **Server**: Ubuntu 20.04+ / CentOS 8+
- **Process Manager**: PM2
- **Reverse Proxy**: Nginx
- **Database**: MongoDB Atlas or self-hosted
- **SSL**: Let's Encrypt

## 🔒 Security Features

- JWT authentication with secure tokens
- Password hashing with bcrypt
- Rate limiting (100 requests/15min per IP)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- MongoDB injection protection

## 🧪 Testing

### Manual Testing
1. Start the application
2. Login with demo credentials
3. Test lead creation, editing, status changes
4. Verify follow-up queue functionality
5. Test filtering and search

### API Testing
Use tools like Postman or curl:
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@forgerhq.com","password":"admin123"}'

# Get leads (use token from login)
curl -X GET http://localhost:5000/api/leads \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔮 Future Integrations

This backend is designed to integrate with:
- **Email automation** (SendGrid, Mailgun)
- **SMS notifications** (Twilio)
- **Quoting systems** (Custom or third-party)
- **Calendar booking** (Calendly, Acuity)
- **CRM platforms** (HubSpot, Salesforce)
- **Analytics** (Google Analytics, Mixpanel)

## 📁 Project Structure

```
forgerhq-crm-backend/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   └── ...
├── config/                 # Configuration files
├── middleware/             # Express middleware
├── models/                 # Mongoose models
├── routes/                 # API routes
├── scripts/                # Utility scripts
├── .env                    # Environment variables
├── server.js               # Main server file
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Email: support@forgerhq.com

---

**Built for ForgeHQ - Empowering businesses with AI-driven CRM solutions** 🚀
