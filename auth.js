const jwt = require("jsonwebtoken");

const isLoggedIn = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).send("Access denied. Please login.");
    }

    const decoded = jwt.verify(token, "shhhh");
    req.user = decoded; // attach user data
    next();
  } catch (error) {
    return res.status(401).send("Invalid or expired token");
  }
};

module.exports = isLoggedIn;
