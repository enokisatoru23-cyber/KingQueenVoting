import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

import fs from 'fs';
import { google } from 'googleapis';

// Import models from main project
import Ticket from '../../models/Ticket';
import dbConnect from '../../lib/db';

// Import ticket generation
import { generateTicketImage } from '../../lib/ticket-images';

// Load environment variables from .env.local in root
dotenv.config({
  path: path.join(__dirname, '../../.env.local')
});

// Email configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Read emails from text file (one email per line)
function readEmailsFromTextFile(filePath: string): string[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content
      .split('\n')
      .map(email => email.trim())
      .filter(email => email && email.includes('@'));
  } catch (error) {
    console.error('Error reading text file:', error);
    return [];
  }
}

// Read emails from Google Sheets
async function readEmailsFromGoogleSheets(sheetId: string, range: string = 'A:A'): Promise<string[]> {
  try {
    // Load service account key
    const keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_KEY || './service-account-key.json';
    const auth = new google.auth.GoogleAuth({
      keyFile,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly']
    });
    const sheets = google.sheets({ version: 'v4', auth });
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range
    });
    
    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return [];
    }
    
    return rows
      .flat()
      .map(email => email.trim())
      .filter(email => email && email.includes('@'));
  } catch (error) {
    console.error('Error reading Google Sheets:', error);
    return [];
  }
}

// Create ticket in database
async function createTicket(email: string) {
  const ticket = new Ticket({
    food_credit: parseInt(process.env.DEFAULT_FOOD_CREDIT || '5000'),
    disabled: true, // inactive until first login
    isVIP: false,
    email // optional: store email with ticket
  });
  
  await ticket.save();
  return ticket;
}

// Send email with ticket attachments
async function sendTicketEmail(email: string, ticketId: string, frontBuffer: Buffer, backBuffer: Buffer) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your Fresher Welcome Event Ticket!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>🎉 Welcome to Fresher Welcome! 🎉</h2>
        
        <p>Hi there!</p>
        
        <p>We're excited to have you at the Fresher Welcome event! Please find your event tickets attached to this email.</p>
        
        <h3>Your Ticket Details:</h3>
        <ul>
          <li><strong>Ticket ID:</strong> ${ticketId}</li>
          <li><strong>Food Credit:</strong> ${process.env.DEFAULT_FOOD_CREDIT || 5000} MMK</li>
        </ul>
        
        <h3>📋 Guide for Using Your Ticket:</h3>
        <ol>
          <li><strong>First Login:</strong> Scan the QR code on your front ticket or enter your Ticket ID at <a href="${process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'}">${process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'}</a> to activate your ticket.</li>
          <li><strong>Voting:</strong> Once your ticket is activated, you can vote once in each of seven categories: King, Queen, Best Couple, Best Popular (Male), Best Popular (Female), Best Outfit (Male), and Best Outfit (Female).</li>
          <li><strong>Food Credit:</strong> Use your ticket to purchase food from our vendors. Just show the QR code to the vendor.</li>
          <li><strong>Keep It Safe:</strong> Don't share your ticket QR code or ID with anyone else!</li>
        </ol>
        
        <p>We can't wait to see you at the event! 😊</p>
        
        <p>Best regards,<br>The Fresher Welcome Team</p>
      </div>
    `,
    attachments: [
      {
        filename: `ticket-${ticketId}-front.png`,
        content: frontBuffer
      },
      {
        filename: `ticket-${ticketId}-back.png`,
        content: backBuffer
      }
    ]
  };
  
  return transporter.sendMail(mailOptions);
}

// Main process
async function main() {
  console.log('🎫 Ticket Mailer Starting...');
  
  // Connect to database
  await dbConnect();
  console.log('✅ Connected to database');
  
  // Read emails (check if text file exists first)
  let emails: string[] = [];
  const textFilePath = path.join(__dirname, '..', 'emails.txt');
  
  if (fs.existsSync(textFilePath)) {
    console.log('📄 Reading emails from text file...');
    emails = readEmailsFromTextFile(textFilePath);
  } else if (process.env.GOOGLE_SHEETS_ID) {
    console.log('📊 Reading emails from Google Sheets...');
    emails = await readEmailsFromGoogleSheets(process.env.GOOGLE_SHEETS_ID);
  } else {
    console.error('❌ No email source found! Please create emails.txt or set GOOGLE_SHEETS_ID in .env.local');
    process.exit(1);
  }
  
  console.log(`📧 Found ${emails.length} emails`);
  
  if (emails.length === 0) {
    console.error('❌ No valid emails found');
    process.exit(1);
  }
  
  // Process each email
  for (let i = 0; i < emails.length; i++) {
    const email = emails[i];
    console.log(`\n🔄 Processing ${i + 1}/${emails.length}: ${email}`);
    
    try {
      // Create ticket
      const ticket = await createTicket(email);
      console.log(`   ✅ Ticket created: ${ticket._id}`);
      
      // Generate ticket images
      const frontBuffer = await generateTicketImage(ticket._id.toString(), 'front', false, false);
      const backBuffer = await generateTicketImage(ticket._id.toString(), 'back', false, false);
      console.log(`   ✅ Ticket images generated`);
      
      // Send email
      await sendTicketEmail(email, ticket._id.toString(), frontBuffer, backBuffer);
      console.log(`   ✅ Email sent to ${email}`);
      
      // Add delay to avoid hitting email limits
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`   ❌ Error processing ${email}:`, error);
    }
  }
  
  console.log('\n✅ Ticket mailer process complete!');
  process.exit(0);
}

// Run
main().catch(console.error);
