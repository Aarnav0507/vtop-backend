import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import auth from "./middleware/auth.js";
// import authMiddleware from "./middlewares/authMiddleware.js";
// import roleMiddleware from "./middlewares/roleMiddleware.js";

dotenv.config();

const app = express();
app.use(express.json());

// 🔗 MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/vtop")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// 🧪 Test Route
app.get("/", (req, res) => {
  res.send("VTOP Backend Running");
});
//studeent dashboard
// app.get(
//   "/api/student/dashboard",
//   authMiddleware,
//   roleMiddleware(["STUDENT"]),
//   (req, res) => {
//     res.json({
//       message: "Welcome to Student Dashboard",
//       user: req.user
//     });
//   }
// );

// 📝 Register API
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      message: "User registered successfully",
      user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// LOGIN API
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "SECRET_KEY",
      { expiresIn: "1d" }
    );

    res.json({ token, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//profle
app.get("/profile", async(req, res) => {
  res.json({
    message: "You are logged in",
    user: req.user
  });
});

//new code 
// const studentRoutes = require("./routes/studentRoutes");
// const adminRoutes = require("./routes/adminRoutes");

// app.use("/api/student", studentRoutes);
// app.use("/api/admin", adminRoutes);

//port


const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
