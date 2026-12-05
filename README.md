# Good Venture — Frontend

A learning-focused frontend project for a Social Event Management application, developed to practice modern frontend development and full-stack application integration.

This repository contains the client-side implementation, while the backend is maintained in a separate repository.

## Live Demo

[Visit Live Website](<https://good-venture-client.vercel.app>)



## Technologies Used

- **Framework:** Next.js
- **Library:** React
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn UI
- **Icons:** Huge Icons
- **Code Formatting & Linting:** Biome
- **Notifications:** React Hot Toast
- **Database:** MongoDB (through the backend)
- **Authentication:** BetterAuth and JWT

## Features

- **Discover Events:** Browse upcoming social development events and explore available opportunities.
- **View Event Details:** Explore detailed information about events, including descriptions, dates, locations, and other relevant information.
- **Create Events:** Create and publish social development events for the community.
- **Join Events:** Participate in events organized by other users.
- **Track Joined Events:** View and keep track of events you have joined, organized by date.
- **Manage Your Events:** Update or delete events that you have created.
- **Secure Authentication:** Register and log in to access personalized features.
- **Responsive Design:** Access the platform across different screen sizes and devices.
- **Theme Customization:** Switch between light and dark themes.

## Screenshots

### Home Page
![Home Page](./screenshots/home-page.png)

### Events Page
![Events Page](./screenshots/events-page.png)

### Event Details
![Event Details](./screenshots/event-details.png)

### Authentication
![Login Page](./screenshots/login-page.png)



## Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone <repository-url>
```

### 2. Navigate to the Project Directory

```bash
cd <project-folder>
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory and configure the required environment variables.

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

MONGO_URI=

NEXT_PUBLIC_SERVER_BASE_URL=
```

*Update the environment variables according to your actual project configuration.*

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Related Repository

**Backend:** [Backend Repository](<https://github.com/moinul-islam-dev/good-venture-server>)

The backend is developed separately using Node.js, Express.js, JavaScript, JWT and MongoDB.

## Project Purpose

This project is developed for learning and practicing frontend and full-stack web development. The primary focus is understanding Next.js, React, TypeScript, component-based architecture, UI development, and frontend-backend integration.

**Note:** This is a learning project, not a production-ready application.