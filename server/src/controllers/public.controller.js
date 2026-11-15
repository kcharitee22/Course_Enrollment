import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export const getPublicSummary = async (req, res) => {
  try {
    const [courses, enrolledStudentIds] = await Promise.all([
      Course.find({ status: "published" })
        .select("title code introduction description concepts instructor capacity status")
        .sort({ createdAt: -1 }),
      Enrollment.distinct("student", {
        status: { $in: ["active", "completed"] },
      }),
    ]);

    return res.status(200).json({
      message: "Public course summary retrieved successfully.",
      enrolledStudents: enrolledStudentIds.length,
      publishedCourses: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get public summary error:", error);

    return res.status(500).json({
      message: "Unable to retrieve public course information.",
    });
  }
};
