
import mongoose from "mongoose";
import User from "../models/User.js";
import DeletedStudent from "../models/DeletedStudent.js";
import Enrollment from "../models/Enrollment.js";
import Progress from "../models/Progress.js";

// GET ALL REGISTERED STUDENTS
export const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Students retrieved successfully.",
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);

    return res.status(500).json({
      message: "Unable to retrieve students.",
    });
  }
};

// DELETE A STUDENT ACCOUNT
export const deleteStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        message: "Invalid student ID.",
      });
    }

    const student = await User.findOne({
      _id: studentId,
      role: "student",
    }).select("_id email");

    if (!student) {
      return res.status(404).json({
        message: "Student account not found.",
      });
    }

    await DeletedStudent.updateOne(
      { email: student.email },
      { $set: { deletedAt: new Date() } },
      { upsert: true }
    );

    await Promise.all([
      Enrollment.deleteMany({ student: student._id }),
      Progress.deleteMany({ student: student._id }),
    ]);

    const deletion = await User.deleteOne({
      _id: student._id,
      role: "student",
    });

    if (deletion.deletedCount !== 1) {
      return res.status(409).json({
        message: "Student account could not be deleted.",
      });
    }

    return res.status(200).json({
      message:
        "Student account and related enrollments and progress were deleted.",
    });
  } catch (error) {
    console.error("Delete student error:", error);

    return res.status(500).json({
      message: "Unable to delete the student account.",
    });
  }
};
