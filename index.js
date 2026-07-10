import "dotenv/config";

import express from "express";

import connectDB from "./db.js";

import Grade from "./models/grades.js";

const app = express();

const port = 3000;

// ROUTE 1: Root route (the example)
app.get("/", async (req, res) => {
  const result = await Grade.aggregate([
    {
      $match: {
        class_id: 300,
      },
    },
    {
      $count: "ourMadeUpField",
    },
  ]);

  res.send(result);
});

// ROUTE 2: Stats for all learners
app.get("/grades/stats", async (req, res) => {
  const result = await Grade.aggregate([
    {
      $project: {
        student_id: 1,
        average: {
          $avg: "$scores.scores",
        },
      },
    },
    {
      $group: {
        _id: "$student_id",
        learnerAverage: { $avg: "$average" },
      },
    },
    {
      $group: {
        _id: null,
        totalLearners: { $sum: 1 },
        learnersAbove70: {
          $sum: {
            $cond: [{ $gte: ["$learnerAverage", 70] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalLearners: 1,
        learnersAbove70: 1,
        percentage: {
          $multiply: [{ $divide: ["$learnersAbove70", "$totalLearners"] }, 100],
        },
      },
    },
  ]);

  res.send(result);
});

// ROUTE 3: Stats for learners in a specific class
app.get("/grades/stats/:id", async (req, res) => {
  const classId = req.params.id;

  const result = await Grade.aggregate([
    {
      $match: {
        class_id: parseInt(classId),
      },
    },
    {
      $project: {
        student_id: 1,
        average: {
          $avg: "$scores.scores",
        },
      },
    },
    {
      $group: {
        _id: "$student_id",
        learnerAverage: { $avg: "$average" },
      },
    },
    {
      $group: {
        _id: null,
        totalLearners: { $sum: 1 },
        learnersAbove70: {
          $sum: {
            $cond: [{ $gte: ["$learnerAverage", 70] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalLearners: 1,
        learnersAbove70: 1,
        percentage: {
          $multiply: [{ $divide: ["$learnersAbove70", "$totalLearners"] }, 100],
        },
      },
    },
  ]);

  res.send(result);
});

// Server starts here
app.listen(port, () => {
  console.log("Listening on port: " + port);
  connectDB();
});
