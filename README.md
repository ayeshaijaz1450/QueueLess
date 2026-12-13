# QueueLess – Smart Queue & Appointment Management System

### Less Waiting. Better Managing.

QueueLess is a web-based appointment and queue management system designed to make appointment scheduling and queue handling easier and more organized.

The system provides patients with an online appointment booking experience while allowing staff to manage appointments and monitor their status through a dedicated dashboard.

## Overview

Traditional appointment systems can involve long waiting times and inefficient queue handling. QueueLess aims to improve this experience through digital appointment requests, queue tracking, and timely notifications.

## Key Features

### Patient Features
- User registration and login
- Online appointment booking
- Hospital selection
- Department and doctor selection
- Appointment date and time selection
- Digital token and queue information
- Personal appointment dashboard
- View and manage appointments
- Cancel/delete appointments
- Notifications and unread notification count
- Mark notifications as read

### Staff Features
- Dedicated staff dashboard
- View patient appointments
- Manage appointment records
- Update appointment statuses
- Role-based dashboard access

### Website Features
- Modern and responsive interface
- Home and About pages
- Organized navigation
- Patient and staff interfaces
- Burgundy and soft pink visual theme

## Technologies Used

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application functionality |
| HTML5 | Website structure |
| CSS3 | Styling and responsive layout |
| PHP | Backend API integration |
| MySQL | Database requirement |

**Note:** The uploaded project contains the React frontend. PHP API files and MySQL database setup are required separately for complete backend functionality.

## Project Structure

```text
QueueLess/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── main.jsx
│   ├── queuelesspages.css
│   └── notificationcenter.css
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Installation & Setup

Follow these steps to run the frontend locally.

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd QueueLess
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the local URL**

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

## Backend Configuration

QueueLess communicates with PHP API endpoints for authentication, appointments, notifications, and staff operations.

The frontend expects the API at:

```text
/queueless-api
```

For local development, it uses:

```text
http://localhost/queueless-api
```

A PHP backend and configured MySQL database are required to use the complete application functionality.

## Project Goal

The goal of QueueLess is to reduce unnecessary waiting, simplify appointment scheduling, and improve queue management through a convenient digital platform.

---

### QueueLess
**Less Waiting. Better Managing.**
