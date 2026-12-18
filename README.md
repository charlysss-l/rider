# RideNow – Ride Booking System

A full-stack ride-booking web application that connects passengers with riders through an online booking platform. RideNow allows users to book rides, track ride information, and manage bookings through a responsive dashboard.

🌐 **Live Demo:** [https://rider-sage-nine.vercel.app/](https://rider-sage-nine.vercel.app/)

---

## Overview

RideNow is a web-based ride-booking system built to provide a convenient way for passengers to request rides and for riders to manage their assigned bookings. It includes role-based dashboards, booking management, map integration, and real-time ride updates.

The application uses a React frontend, Node.js backend, and PostgreSQL database. It is deployed using Vercel, Render, and Neon.

## Features

- **User Authentication** – User registration and login.
- **Role-Based Access Control** – Separate access and dashboards for administrators, customers, and riders.
- **Ride Booking** – Create and manage ride requests.
- **Fare Estimation** – Calculate estimated fares based on ride distance.
- **Map Integration** – Display pickup and destination locations.
- **Route Visualization** – Show the route between pickup and destination.
- **Real-Time Updates** – Receive ride status and rider location updates.
- **Booking Management** – View and manage ride bookings.
- **Admin Dashboard** – Monitor dashboard statistics, revenue, and ride information.
- **Responsive Interface** – Designed for desktop, tablet, and mobile devices.

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- React Leaflet
- Leaflet

### Backend
- Node.js
- Express.js
- PostgreSQL
- Socket.IO
- JSON Web Token (JWT)

### Maps and Routing
- OpenStreetMap
- OSRM (Open Source Routing Machine)
- Nominatim Geocoding

### Deployment and Infrastructure
- **Vercel** – Frontend hosting
- **Render** – Backend hosting
- **Neon** – PostgreSQL database hosting
- **Git & GitHub** – Version control

## Live Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | Neon PostgreSQL |

**Live Application:**  
https://rider-sage-nine.vercel.app/

## Project Structure

```text
rider/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── ...
│   ├── package.json
│   └── ...
│
└── README.md
```

*The directory structure above is a high-level overview; actual folders may vary.*

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/charlysss-l/rider.git
cd rider
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your local database connection and a secure JWT secret.

Start the backend using the development script configured in `backend/package.json`.

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL using the environment variable expected by the frontend service configuration.

Start the Vite development server:

```bash
npm run dev
```

### 4. Open the Application

Visit:

```text
http://localhost:5173
```

Make sure the backend and database are running before testing the application.

## Environment Variables

Never commit actual credentials or secret keys to GitHub.

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `NODE_ENV` | Application environment |
| `CLIENT_URL` | Frontend URL allowed by the backend |

## Security

- Authentication using JSON Web Tokens.
- Role-based access control.
- Protected application routes.
- Environment variables for sensitive configuration.
- Prevention of unauthorized administrator self-registration.

## Future Improvements

- Enhanced ride tracking and location accuracy.
- Improved booking notifications.
- Additional payment gateway integration.
- More detailed analytics and reporting.
- Further performance and accessibility improvements.

## Author

**Charlize Nadela**

- GitHub: [@charlysss-l](https://github.com/charlysss-l)
- Portfolio: [charlysss-l.github.io/Portfolio](https://charlysss-l.github.io/Portfolio/)

---

## License

This project is developed for educational and portfolio purposes.
