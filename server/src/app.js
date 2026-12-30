import "dotenv/config.js";
import express from "express";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import authRouter from "./router/auth.route.js";
import courseRouter from "./router/course.route.js";
import lessonRouter from "./router/lesson.route.js";
import moduleRouter from "./router/module.route.js";
import studentRouter from "./router/student.route.js";
import enrollmentRouter from "./router/enrollment.route.js";
import progressRouter from "./router/progress.route.js"
import publicRouter from "./router/public.route.js";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }),
);

// Configure session management
app.use(
  session({
    name: "classEnroll.sid", // Name of the cookie (the wristband's label)
    secret: process.env.SESSION_SECRET, // Secret key used to sign the cookie so it can't be faked
    resave: false, // Don't re-save the session if nothing changed
    saveUninitialized: false, // Don't create a session for visitors who haven't logged in

    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI1, // Which MongoDB database to use
      collectionName: "sessions", // The folder (collection) where sessions are saved
      ttl: 14 * 24 * 60 * 60,  // Session expires after 14 days (in SECONDS)
    }),

    cookie: {
      httpOnly: true, // JavaScript in the browser can't read this cookie
      secure: process.env.NODE_ENV === "production", // Only send over HTTPS when live
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 14 * 24 * 60 * 60 * 1000,  // Cookie lives 14 days (in MILLISECONDS)
    },
  }),
);
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRouter);
app.use("/api/courses",courseRouter);
app.use("/api/modules",moduleRouter);
app.use("/api/lessons",lessonRouter);
app.use("/api/enrollments",enrollmentRouter);
app.use("/api/progress", progressRouter);
app.use("/api/students", studentRouter);
app.use("/api/public", publicRouter);

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(currentDirectory, "../../client/dist");

if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));

  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

export default app;
