import mongoose from "mongoose";

const gradeSchema = new mongoose.Schema(
  {
    scores: [
      {
        type: { type: String },
        scores: { type: Number },
      },
    ],
    class_id: {
      type: Number,
      required: true,
      validate: {
        validator: function (value) {
          return value >= 0 && value <= 300;
        },
        message: "class_id must be between 0 and 300",
      },
    },
    student_id: {
      type: Number,
      required: true,
      validate: {
        validator: function (value) {
          return value >= 0;
        },
        message: "student_id must be greater than or equal to 0",
      },
    },
  },
  {
    validationAction: "warn",
  },
);

// INDEX 1: Single-field index on class_id
gradeSchema.index({ class_id: 1 });

// INDEX 2: Single-field index on student_id
gradeSchema.index({ student_id: 1 });

// INDEX 3: Compound index on student_id and class_id
gradeSchema.index({ student_id: 1, class_id: 1 });

export default mongoose.model("grade", gradeSchema, "grades");
