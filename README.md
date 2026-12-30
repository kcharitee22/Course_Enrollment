# ClassEnroll

ClassEnroll is a course enrollment and learning platform with a React/Vite
client and an Express/MongoDB API.

## Student experience

- Browse published courses and enroll from the student dashboard.
- Open enrolled courses, study published modules and lessons, and mark lessons
  complete to save course progress.
- Course pages and progress are limited to students enrolled in that course.
- Newly created courses are published by default so they are available to
  students immediately. New modules and lessons are published by default too.
  Administrators can choose Draft instead; drafts are hidden from students
  until published. Archiving a course removes it from the public catalog.

## Home page and appearance

- The home page shows currently published courses and the number of distinct
  students with an active or completed enrollment.
- A theme control switches between light and dark appearance across the client.
  The selected theme is saved in browser storage.

## Main client and API areas

- `client/src/pages`: home, admin, student, and course-learning pages.
- `client/src/context`: authentication and theme state.
- `server/src/controllers` and `server/src/router`: course, enrollment, module,
  lesson, progress, and public summary endpoints.

## Production setup

1. Create MongoDB databases for application data and Express sessions.
2. Set `MONGODB_URI`, `MONGODB_URI1`, `SESSION_SECRET`, `CLIENT_URL`, and
   `NODE_ENV=production` on the server.
3. Build the React client with `npm --prefix client run build`.
4. Start the API with `npm --prefix server start`.

When `NODE_ENV=production`, the Express server serves `client/dist` and the
React routes as a single deployment. For separate frontend and API hosts,
set `VITE_API_URL` before the client build and add every frontend origin to
`CLIENT_URL` as a comma-separated list.
