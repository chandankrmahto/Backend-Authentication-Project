const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const path = require("path");

const isLoggedIn = require("./middleware/auth");
const userModel = require("./models/user");

const DB_URL = "mongodb://localhost:27017/mini-project";

const app = express();

// view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// db connection
mongoose.connect(DB_URL);
mongoose.connection.on("connected", () => {
  console.log("MongoDB connected");
});
mongoose.connection.on("error", (err) => {
  console.log("Mongo error:", err);
});

// routes
app.get("/", (req, res) => {
  res.render("index", { message: null, error: null });
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/profile", isLoggedIn, (req, res) => {
  res.send(`
    <h2>Welcome to your profile</h2>
    <p>User ID: ${req.user.userid}</p>
    <p>Email: ${req.user.email}</p>
  `);
});

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const { email, password, username, name, age } = req.body;

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).send("User already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
      email,
      username,
      name,
      age,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { email: newUser.email, userid: newUser._id },
      "shhhh",
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });
    res.send("User registered successfully");
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) return res.status(400).send("Invalid credentials");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.redirect("/login");

    const token = jwt.sign({ email: user.email, userid: user._id }, "shhhh", {
      expiresIn: "1d",
    });

    res.cookie("token", token, { httpOnly: true });
    res.send("Login successful");
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// LOGOUT
app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
