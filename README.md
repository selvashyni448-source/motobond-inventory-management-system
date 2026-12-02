# Motobond Industries – Inventory Management System

## Overview

The Motobond Industries Inventory Management System is a full-stack web application developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

The application is designed to simplify and automate inventory operations for automotive adhesive tape products. It helps employees and administrators monitor stock availability, manage individual tape rolls, record stock purchases, track tape consumption, and maintain accurate inventory records.

## Key Features

### 1. Company Landing Page
- Professional company introduction.
- Automotive tape product categories.
- Industries served and company capabilities.
- Contact and enquiry section.

### 2. Employee Portal
- View available inventory.
- Search products by name or SKU.
- Track available roll quantities.
- View individual roll lengths.
- Add newly purchased stock.
- Record tape cutting transactions.
- Automatically calculate remaining roll length.
- View stock transaction history.

### 3. Admin Portal
- Inventory dashboard.
- Total products and available rolls.
- Total available stock in metres.
- Inventory value overview.
- Product management.
- Vendor management.
- Low-stock monitoring.
- Recent stock movement history.

### 4. Inventory Tracking
- Unique identification for every roll.
- Individual roll-length tracking.
- Automatic stock updates.
- Stock purchase and consumption records.
- Prevention of cutting beyond available roll length.

## Technology Stack

**Frontend**
- React.js
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Tools**
- Visual Studio Code
- Git and GitHub
- Postman

## Project Structure

```text
Inventory-Management-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

*Adjust this structure to match your actual project folders.*

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project

```bash
cd Inventory-Management-System
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 5. Start the backend server

```bash
npm start
```

### 6. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 7. Start the frontend

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

*Note: Update the commands according to your actual package.json scripts.*

## Future Enhancements

- Secure authentication and authorization.
- Advanced inventory analytics.
- PDF and Excel report generation.
- Automated email notifications.
- Barcode and QR code integration.

## Project Information

**Project Name:** Motobond Industries – Inventory Management System

**Project Type:** Full Stack Web Application

**Technology:** MERN Stack

**Purpose:** Automotive Adhesive Tape Inventory Management

---

Developed as a full-stack development project to improve inventory tracking, stock management, and operational efficiency.