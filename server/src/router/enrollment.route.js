
import express from "express";

import {
  enrollInCourse,
  getMyEnrollments,
  withdrawFromCourse,
  getAllEnrollments,
} from "../controllers/enrollment.controller.js";

import {
  protect,
  adminOnly,
  studentOnly,
} from "../middleware/auth.middleware.js";

const enrollmentRouter = express.Router();

// ADMIN: View all student enrollments
enrollmentRouter.get("/", protect, adminOnly, getAllEnrollments);

// STUDENT: Enroll in a course
enrollmentRouter.post(
  "/:courseId",
  protect,
  studentOnly,
  enrollInCourse
);

// STUDENT: View their own enrollments
enrollmentRouter.get(
  "/my",
  protect,
  studentOnly,
  getMyEnrollments
);

// STUDENT: Withdraw from a course
enrollmentRouter.patch(
  "/:enrollmentId/withdraw",
  protect,
  studentOnly,
  withdrawFromCourse
);

export default enrollmentRouter;
