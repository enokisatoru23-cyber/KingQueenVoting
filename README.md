# Fresher Welcome King & Queen Selection System

A full-stack web application for managing a university fresher welcome event with king/queen voting, ticket management, vendor payment processing, and AI-powered candidate matchmaker!

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB (Mongoose ODM)
- **File Storage**: Cloudinary
- **QR Code Generation/Scanning**: qrcode, html5-qrcode, sharp
- **PDF Generation**: jsPDF
- **Vector Search**: MongoDB Atlas Vector Search
- **AI Embeddings**: OpenAI text-embedding-3-small

## Project Structure
```
fresherWelcome/
├── app/
│   ├── api/
│   │   ├── candidates/       # Candidate CRUD API with auto-embedding
│   │   ├── tickets/          # Ticket CRUD API (supports 8-character partial IDs)
│   │   ├── votes/            # Vote submission API
│   │   ├── transactions/     # Vendor payment transactions
│   │   ├── auth/
│   │   │   └── login/        # Admin/vendor auth API
│   │   ├── users/            # User (Admin/Vendor) CRUD API
│   │   ├── tickets/[id]/image/[type] # Ticket image generation API
│   │   ├── settings/         # System settings
│   │   ├── init/             # Database initialization
│   │   └── matchmaker/       # Vector search candidate matchmaker API (NEW)
│   ├── login/                # Student QR/login page
│   ├── contestants/          # Contestant gallery & voting (with Matchmaker widget)
│   ├── wallet/               # Student wallet page
│   ├── agenda/               # Event agenda timeline page (NEW)
│   ├── admin/                # Admin dashboard
│   │   ├── tickets/          # Ticket management
│   │   ├── candidates/       # Candidate management
│   │   ├── admins/           # Admin management (NEW)
│   │   ├── vendors/          # Vendor management (NEW)
│   │   ├── vip-tickets/      # VIP ticket management for teachers (NEW)
│   │   ├── settings/         # Settings management (YouTube Live URL) (NEW)
│   │   └── analytics/        # Live analytics
│   ├── vendor/               # Vendor payment portal
│   ├── auth/
│   │   ├── admin-login/      # Admin-only login page (NEW)
│   │   └── vendor-login/     # Vendor-only login page (NEW)
│   └── page.tsx              # Student home page
├── components/
│   ├── BottomNavigation.tsx  # Student navigation
│   ├── CandidateCard.tsx     # Contestant UI card
│   └── TicketDesign.tsx      # Beautiful ticket preview (front/back with VIP styling)
├── models/
│   ├── Ticket.ts             # Ticket model (has food_credit, voted_king, voted_queen, is_scanned, disabled, isVIP)
│   ├── Candidate.ts          # Candidate model (with embedding field for vector search)
│   ├── Vote.ts               # Vote model
│   ├── User.ts               # Admin/vendor user model (NEW: received_credit field)
│   ├── Transaction.ts        # Transaction model
│   └── Setting.ts            # System settings model
├── lib/
│   ├── db.ts                 # MongoDB connection
│   ├── cloudinary.ts         # Cloudinary config
│   ├── ticket-images.ts      # Ticket image generation
│   └── embeddings.ts         # Embedding generation utility (NEW)
├── assets/
│   ├── front.png             # Custom front ticket template
│   └── back.png              # Custom back ticket template
├── vector-search-index.json  # MongoDB Atlas Vector Search index config (NEW)
```

## Features Implemented

### 1. Student Features
- **Login**: Scan ticket QR or enter ticket ID (supports full _id or 8-character partial ID)
- **Vote**: Vote for King and Queen candidates (one vote each per ticket; prevents duplicate votes; voting time-controlled by admin)
- **Wallet**: View remaining food credit (in MMK) and transaction history
- **Ticket Activation**: Tickets are marked active (disabled=false) upon first login
- **Event Agenda**: Real-time agenda timeline with current event highlight, break notifications, and event resume time
- **YouTube Live**: Watch the event live from home (moved below wallet button)
- **Voting Status**: Real-time voting status (Not Open / Open / Closed) with appropriate button labels

### 2. Admin Features
- **Separate Admin Login**: `/auth/admin-login` for admin-only access
- **Dashboard**: Live analytics (5 stats: Total Tickets, Active Tickets, Voted Tickets, Candidates, Total Votes)
- **Ticket Management**:
  - Generate tickets in bulk with configurable food credit (in MMK)
  - View ticket details (QR, credit, status, votes)
  - Edit ticket details (food credit, scanned status, disabled status)
  - Disable/Enable tickets
  - Delete tickets
  - Download individual tickets as images (front/back)
  - Download all tickets as PDF
  - Auto-save ticket images to local `tickets/` folder in development
- **VIP Ticket Management**:
  - Generate VIP tickets for teachers with higher default food credit
  - Separate management UI for VIP tickets
  - Special styling for VIP tickets
- **Candidate Management**:
  - Add candidates with photos
  - Edit candidate details
  - Delete candidates
- **Admin Management**:
  - Create admin accounts (with email, password)
  - Edit admin details
  - Delete admin accounts
- **Vendor Management**:
  - Create vendor accounts (with vendor_name, email, password)
  - Edit vendor details
  - Delete vendor accounts
  - View vendor's received_credit
- **Winners Announcement**:
  - Reveal Prince (King runner-up), Princess (Queen runner-up), King, Queen
  - Grand reveal with countdown (10 seconds for King/Queen, 5 for Prince/Princess)
  - Winner profiles with all details (photo, name, department, hobbies, talents, bio, votes)
  - Massive confetti explosion for grand reveals
- **Analytics**: Real-time vote tracking
- **Event Agenda Management**:
  - Create/Edit/Delete agenda items
  - Set agenda status (upcoming/live/finished)
  - Set start/end/resume times
  - Set event-wide break/resume time
  - Real-time auto-refresh on student view
- **Settings Management**:
  - Set YouTube Live URL for remote viewing
  - Set voting enable time
  - Set voting close time
  - Set event resume time

### 3. Vendor Features
- **Separate Vendor Login**: `/auth/vendor-login` for vendor-only access
- **QR Scanner**: Scan student tickets to process payments
- **Payment Processing**: Deduct food credit from ticket; supports multiple partial payments
- **Transaction History**: View recent transactions (shows +MMK for received payments)
- **Received Credit Display**: Shows total credit received by vendor

### 4. Ticket Design
- Beautiful front design with purple/indigo gradient and gold accents
- Special VIP ticket design with yellow/amber gradient
- Back design with event details
- Auto-generated QR code with ticket ID
- QR code placed exactly in green region of front template
- Downloadable as high-resolution PNG (front and back)
- Generated using sharp for high quality
- Auto-saved locally in `tickets/` folder in development mode

## Vector Search & Matchmaker (NEW)

### Candidate Embedding
All candidates automatically get an embedding generated using OpenAI's `text-embedding-3-small` when created or updated. The embedding combines the candidate's bio, hobbies, talents, department, name, and category.

### Fallback Mode
- **Dummy Embeddings**: If no `OPENAI_API_KEY` is provided, the system uses random dummy embeddings for development
- **Fallback Candidates**: If MongoDB Vector Search index isn't available, returns random candidates

### MongoDB Atlas Vector Search Index
1. Go to your MongoDB Atlas cluster
2. Navigate to "Search" → "Create Index"
3. Select "JSON Editor"
4. Paste the contents of `vector-search-index.json`
5. Create the index named `candidate_vector_index`

### How it Works
1. Students type a query about their hobbies, major, or vibe
2. The query is converted to an embedding
3. MongoDB performs fast cosine similarity search to find top matching candidates
4. Results are displayed with match score (0-100%)

## Default Credentials
Demo users are auto-created when you first try to log in (or after visiting `/api/init`):
- **Admin**: `admin@university.edu` / `admin123`
- **Vendor**: `vendor@restaurant.com` / `admin123`
- **Owner Admin**: `linhtet.1102003.kolay@gmail.com` / `Ll086395@` (only created if you visit `/api/init`)

## Setup Instructions
1. Install dependencies: `npm install`
2. Create `.env.local` with:
   ```
   MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/...
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   OPENAI_API_KEY=sk-...
   ```
3. Start dev server: `npm run dev`
4. Log in as admin at `/auth/admin-login` (demo admin is auto-created on first login)
5. Log in as vendor at `/auth/vendor-login` (demo vendor is auto-created on first login)
6. (Optional) Full database initialization: Visit `/api/init` in your browser to also add sample candidates and ticket

## Currency
All food credit and transactions are in **Myanmar Kyat (MMK)**.

## Completed Tasks
✅ Initial project setup with Next.js + Tailwind CSS
✅ Supabase → MongoDB migration complete
✅ Cloudinary integration for photo uploads
✅ Ticket generation with QR codes
✅ Voting system (one vote per category per ticket)
✅ Vendor payment processing
✅ Admin dashboard with analytics
✅ Beautiful ticket design with front/back views
✅ Full ticket CRUD operations
✅ Download tickets as PNG (using custom front.png and back.png templates) and PDF
✅ Disable/enable tickets
✅ Remove live leaderboard from client view
✅ Add disabled field to Ticket model
✅ Update all UI to use _id instead of id
✅ Initialize database with correct admin credentials
✅ Auto-generate ticket images with QR codes on custom templates
✅ Fixed QR code placement in green region of front ticket template with sharp
✅ New tickets created with disabled=true (inactive by default)
✅ Ticket activation on login (disabled=false)
✅ Vendor management page in admin dashboard
✅ Users API for vendor/account management
✅ Added received_credit field to User model
✅ Separate admin and vendor login routes
✅ All APIs now handle 8-character partial ticket IDs
✅ All APIs gracefully handle invalid/undefined IDs
✅ Currency changed to MMK from USD
✅ Separate admin and vendor management pages
✅ Local ticket image saving (development only) to tickets/ folder
✅ Demo users auto-created on first login if no users exist
✅ VIP ticket management for teachers with special styling
✅ Event agenda with timeline view for students
✅ Admin agenda management with real-time updates
✅ YouTube Live stream integration for remote viewing
✅ Transaction history on student wallet page
✅ Time-controlled voting system (set enable/close times)
✅ Dynamic voting button labels (Voting Not Open / Vote / Voting Closed / Voted)
✅ Agenda status colors (upcoming/live/finished) with purple for finished
✅ Event break/resume time management with real-time notifications
✅ Removed matchmaker feature from contestants page
✅ Removed agenda widget from home page
✅ Moved YouTube Live below wallet button
✅ Fixed active tickets count (now counts non-disabled, both student and VIP)
✅ Added "Voted Tickets" stat (voted for both king and queen) to admin dashboard
✅ Grand winners announcement page (Prince, Princess, King, Queen)
✅ Winners derived from votes: Prince = King runner-up, Princess = Queen runner-up
✅ Countdown timers: 10 seconds for King/Queen, 5 seconds for Prince/Princess
✅ Confetti explosions for grand reveals
