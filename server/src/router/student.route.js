
import express from "express";
import {
  deleteStudent,
  getAllStudents,
} from "../controllers/student.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const studentRouter = express.Router();

studentRouter.get("/", protect, adminOnly, getAllStudents);
studentRouter.delete("/:studentId", protect, adminOnly, deleteStudent);

export default studentRouter;
