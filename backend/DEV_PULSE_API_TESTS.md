# DevPulse smoke-test sequence

Start PostgreSQL, initialize the schema, then run `npm run dev`. Use Postman or Thunder Client.

1. Health check
   - `GET http://localhost:4000/api/v1/health`

2. Register
   - `POST http://localhost:4000/api/v1/auth/register`
   - JSON:
     ```json
     {
       "name": "Demo Developer",
       "email": "demo@example.com",
       "password": "devpulse-demo-123",
       "organization": "Personal Workspace"
     }
     ```
   - Copy `token` from the response.

3. Add this header to all later requests:
   - `Authorization: Bearer YOUR_TOKEN`
   - `Content-Type: application/json`

4. Create a monitor
   - `POST http://localhost:4000/api/v1/monitors`
   - JSON:
     ```json
     {
       "name": "Example website",
       "url": "https://example.com",
       "method": "GET",
       "intervalSeconds": 60,
       "timeoutSeconds": 5,
       "expectedStatusCode": 200,
       "consecutiveFailuresThreshold": 3
     }
     ```
   - The backend runs an initial check and returns the monitor model expected by the frontend.

5. List monitors
   - `GET http://localhost:4000/api/v1/monitors`

6. Trigger another check
   - `POST http://localhost:4000/api/v1/monitors/MONITOR_UUID/check`

7. View incidents
   - `GET http://localhost:4000/api/v1/incidents`

8. View analytics
   - `GET http://localhost:4000/api/v1/analytics/summary?range=7d`

9. View recent activity
   - `GET http://localhost:4000/api/v1/activity`

The in-process scheduler also runs checks automatically based on each monitor's interval.
