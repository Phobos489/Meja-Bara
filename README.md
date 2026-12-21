# Meja Bara

A restaurant web app for browsing the menu, reserving tables, and ordering food. The app interface is in Indonesian.

## Features

- Interactive menu book and a rotating table on the home page
- Table reservation through a floor plan, with reservation packages
- Dine-in, reservation, online delivery, and takeaway orders
- Meal packages and estimated cooking time
- Account registration and login
- Simulated payment (QRIS, virtual account, e-wallet, card, and cash for dine-in)
- Responsive layout for mobile and desktop

> Payment is a simulation only. No money is charged, so do not enter real card details.

## Tech Stack

| Part | Technology |
|---|---|
| Frontend | React 18, Vite 5, Framer Motion, React Bits components |
| Backend | Go |
| Database | MySQL / MariaDB |

## Project Structure

```
Meja-Bara/
├── backend/    # Go API and database file (meja_bara.sql)
└── frontend/   # React application
```

## Getting Started

You need Node.js 18 or later, Go 1.22 or later, and MySQL/MariaDB (for example, XAMPP).

### 1. Database

Create a database named `meja_bara`, then import `backend/meja_bara.sql` using phpMyAdmin.

### 2. Backend

```bash
cd backend
go run .
```

If your MySQL user has a password, set it first (PowerShell):

```powershell
$env:DB_PASS="your_password"; go run .
```

| Variable | Default | Description |
|---|---|---|
| `DB_USER` | `root` | Database user |
| `DB_PASS` | (empty) | Database password |
| `DB_ADDR` | `127.0.0.1:3306` | Database address |
| `ALAMAT` | `127.0.0.1:8080` | API server address |
| `HTTPS` | (empty) | Set to `1` when using HTTPS |

### 3. Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Version

Current version: 1.0.2

## Author

Rio Syamsuri ([@Phobos489](https://github.com/Phobos489))
