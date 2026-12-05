# DevPulse
### Website and API Uptime Monitoring Platform

DevPulse is a full-stack website and API monitoring platform designed to help developers monitor the availability, health and performance of their websites and services through a centralized dashboard.

Users can configure website or API endpoints, monitor their operational status, track incidents, review response-time information and manage customizable status pages.

---

## 1. Project Overview

Website downtime and service interruptions can negatively impact businesses and application users. Developers often need to manually check multiple endpoints to determine whether their services are operational.

DevPulse addresses this problem by providing a centralized monitoring platform that helps users track website availability, identify service failures and review monitoring information.

### Project Objectives

- Automate website and API availability monitoring.
- Provide centralized monitoring and management.
- Track service failures and recovery.
- Record response times and monitoring history.
- Provide analytics for understanding service performance.
- Allow users to configure status pages.

---

## 2. Features

### Authentication
- User authentication using JSON Web Tokens (JWT).
- Protected API endpoints.
- User-specific resource management.

### Monitor Management
- Add and manage website and API endpoints.
- Perform health checks.
- Track endpoint availability.
- Record monitoring results and response times.

### Incident Management
- Track service failures and incidents.
- Maintain incident-related information.
- Track service recovery.

### Analytics
- Review monitoring information.
- Analyze availability and response-time data.
- Access monitoring-related statistics.

### Status Pages
- Create and configure status pages.
- Customize page titles and descriptions.
- Configure visibility and display settings.
- Select monitors to display.
- Save and retrieve status-page configurations.

### Notification Preferences
- Manage notification preferences.
- Maintain notification-related configurations.

---

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Frontend Language | TypeScript |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Backend Language | TypeScript |
| Database | PostgreSQL |
| Database Client | pg / pg-pool |
| Authentication | JWT |
| Build Tool | Vite |
| Version Control | Git and GitHub |

---

## 4. System Architecture

DevPulse follows a client-server architecture in which the frontend communicates with the backend through REST APIs.

```text
             User
               |
               v
      React + TypeScript
           Frontend
               |
               | HTTP / JSON
               v
      Node.js + Express
           Backend
               |
               | Authentication
               | API Processing
               |
               v
          PostgreSQL
           Database
```

### Application Workflow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the backend.
3. Express processes incoming API requests.
4. Authentication middleware verifies protected requests.
5. The backend performs database operations using PostgreSQL.
6. The backend returns JSON responses.
7. The frontend updates its state and displays the retrieved information.

---

## 5. Database

DevPulse uses PostgreSQL for persistent storage of application data.

The database manages information related to:

- Users and authentication.
- Monitored websites and API endpoints.
- Monitoring results.
- Incidents and incident events.
- Notification configurations.
- Status-page configurations.

The backend uses the `pg` library and connection pooling to communicate with PostgreSQL.

Parameterized SQL queries are used for database operations.

---

## 6. Project Structure

```text
DevPulse/
|
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|   |-- .gitignore
|   |-- .env.example
|   |
|
|-- backend/
|   |-- src/
|   |   |-- routes/
|   |   |-- middleware/
|   |   |-- ...
|   |
|   |-- package.json
|   |-- .gitignore
|   |-- .env.example
|
|-- .gitignore
|-- README.md
```

Note: This is a representative structure. Refer to the actual project directories for the complete implementation.

---

## 7. Installation and Setup

### Prerequisites

Ensure the following software is installed:

- Node.js
- npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd DevPulse
```

### Step 2: Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

Example configuration:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/devpulse
JWT_SECRET=your_secure_random_secret
CORS_ORIGIN=http://localhost:5173
```

Replace the placeholder values with your local configuration.

Create a PostgreSQL database named `devpulse` and apply the project's database schema or migrations.

Start the backend development server:

```bash
npm run dev
```

Backend URL:

`http://localhost:4000`

### Step 3: Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory.

Example configuration:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_WS_URL=
VITE_USE_MOCK_DATA=false
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

---

## 8. API Configuration

The backend exposes versioned REST API endpoints under:

`http://localhost:4000/api/v1`

The frontend communicates with these endpoints to perform operations such as:

- User authentication.
- Monitor management.
- Health-check operations.
- Incident management.
- Analytics retrieval.
- Status-page management.
- Notification preference management.

---

## 9. Security Considerations

The project incorporates several security practices:

- JWT-based authentication for protected routes.
- Parameterized SQL queries to help prevent SQL injection.
- Environment variables for sensitive configuration.
- User-specific resource access.
- CORS configuration for frontend-backend communication.

Additional URL-fetching protections should be verified before deploying a monitoring service publicly.

---

## 10. Testing and Debugging

During development, the following debugging approaches were used:

- Browser Developer Tools for frontend debugging.
- Network tab for inspecting HTTP requests and API responses.
- Backend terminal logs for identifying server-side errors.
- PostgreSQL queries for verifying database persistence.
- Manual testing of application workflows.
- Testing frontend and backend integration.

---

## 11. Future Enhancements

Potential improvements include:

- Email and Slack notification delivery.
- Real-time monitoring updates.
- Advanced uptime and latency analytics.
- Automated backend and integration testing.
- Improved monitoring scalability.
- Enhanced security for user-configured endpoint checks.
- More comprehensive monitoring history and reporting.

---

## 12. Team and Development

**Project Name:** DevPulse

**Project Type:** Full-Stack Web Application

**Development Approach:** Collaborative development with separate frontend and backend branches.

---

## 13. Project Status

DevPulse is an ongoing development project. Core application modules have been developed, with further testing, integration and enhancements planned.

---

### DevPulse

**Monitor. Detect. Stay Operational.**
