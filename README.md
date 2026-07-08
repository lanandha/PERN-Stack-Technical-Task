# PERN Stack Real Estate Listing Platform

A fullstack real-estate portal built using Next.js (App Router), Node.js, Express.js, and PostgreSQL. It functions as a clone of platforms like **99acres** or **NoBroker**, incorporating user authentication, property listing creation and management, advanced filtering/searching, similar recommendations, and inquiry/lead generation.

---

## Project Structure

```
PERN-Stack-Technical-Task/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Handles requests & business logic
│   │   ├── db/               # Connection & Knex migration files
│   │   ├── middleware/       # JWT authentication & rate limiting
│   │   ├── routes/           # Express endpoint router definitions
│   │   └── app.ts            # Entry point for the Express API
│   ├── swagger.json          # Static Swagger API Documentation
│   ├── tsconfig.json         # TypeScript compiler configurations
│   ├── .env.example          # Backend env template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/              # Next.js App Router pages, components & layouts
│   │   ├── components/       # Reusable components (e.g. Navbar)
│   │   └── lib/              # Client API helper client
│   ├── .env.example          # Frontend env template
│   └── package.json
└── README.md
```

---

## Environment Variables Configuration

Set up separate environment variables for both services:

### 1. Backend Setup
Go to the `backend/` folder, copy `.env.example` to `.env`, and update the values:
```bash
cd backend
cp .env.example .env
```
Ensure your PostgreSQL credentials (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) are filled.

### 2. Frontend Setup
Go to the `frontend/` folder, copy `.env.example` to `.env.local`, and update the API URL:
```bash
cd frontend
cp .env.example .env.local
```

---

## Running Separately

### 1. Run the Backend API
From the `backend/` folder:
```bash
# Install dependencies
npm install

# Run database migrations
npm run db:migrate

# Run database seed
npm run db:seed

# Start development server
npm run dev
```

### 2. Run the Frontend Portal
From the `frontend/` folder:
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

---

## Implemented Core Features

1.  **Authentication**: Secure user registration & login using JWT (JSON Web Tokens). Password hashing using `bcryptjs`.
2.  **Property Management**: Full CRUD capabilities (Create, Read, Update, Delete) for property listings (owners can manage their own listings).
3.  **Search & Filtering**: Search listings by keyword/location, filter by budget/price range, property type, and bedroom count, with pagination and custom sorting.
4.  **Similar Property Recommendations**: Suggests matching properties (within same city, matching type, or +/- 25% price range).
5.  **Lead / Inquiry Protection**: Prevents duplicate inquiries (same property & user in last 2 hours) and limits spam (max 5 inquiries per user in 10 minutes).
6.  **Interactive API Docs**: Fully compliant OpenAPI documentation served at `http://localhost:5000/api-docs`.
