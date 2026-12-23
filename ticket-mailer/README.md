# Ticket Mailer Service

This service reads student emails from a text file or Google Sheets, generates tickets, and sends them via email.

## Setup Instructions

### 1. Install Dependencies

Make sure you're in the main project directory and have installed all dependencies:

```bash
cd d:\fresherWelcome
npm install
```

### 2. Configure Environment Variables

Add these variables to your `.env.local` file in the main project directory:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Ticket Configuration
DEFAULT_FOOD_CREDIT=5000
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000

# Optional: Google Sheets Integration
GOOGLE_SHEETS_ID=your-google-sheet-id
GOOGLE_SERVICE_ACCOUNT_KEY=./ticket-mailer/service-account-key.json
```

#### Getting a Gmail App Password:
1. Go to your Google Account
2. Enable 2-Step Verification
3. Go to "App Passwords"
4. Generate a new app password and use it as `EMAIL_PASS`

### 3. Prepare Email List

#### Option A: Text File (Simple & Recommended)
Create/Edit the `emails.txt` file in the `ticket-mailer` folder with one email per line:
```
# Add your student emails here, one per line!
student1@example.com
student2@example.com
student3@example.com
```

#### Option B: Google Sheets (Advanced)
1. Create a Google Sheet with emails in column A
2. Share the sheet with the service account email
3. Place your `service-account-key.json` file in the `ticket-mailer` folder
4. Set `GOOGLE_SHEETS_ID` in your `.env.local`

### 4. Run the Service

```bash
cd d:\fresherWelcome
npm run mailer
```

## How It Works

1. Connects to your MongoDB database
2. Reads emails from either `emails.txt` (priority) or Google Sheets
3. For each email:
   - Creates a new ticket in the database
   - Generates front and back ticket images with QR code
   - Sends an email with the ticket images attached
   - Includes usage instructions in the email body

## Features

- ✅ Reads emails from text file or Google Sheets
- ✅ Generates beautiful ticket images with QR codes
- ✅ Sends emails with attachments
- ✅ Stores tickets in MongoDB
- ✅ Configurable food credit amount
- ✅ Rate limiting to avoid email service limits

## Notes

- Tickets are created as inactive (`disabled: true`) and activate on first login
- The service adds a 1-second delay between emails to avoid hitting limits
- Make sure your MongoDB connection is working before running
