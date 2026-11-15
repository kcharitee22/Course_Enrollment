import mongoose from "mongoose";

const deletedStudentSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    deletedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const DeletedStudent = mongoose.model(
  "DeletedStudent",
  deletedStudentSchema
);

export default DeletedStudent;
