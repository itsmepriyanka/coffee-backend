// // middleware/authMiddleware.js
// const jwt = require("jsonwebtoken");

// const isLoggedIn = (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.replace("Bearer ", "");

//     if (!token) {
//       return res.status(401).json({ message: "No token provided" });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     next();
//   } catch (error) {
//     res.status(401).json({ message: "Invalid or expired token" });
//   }
// };

// module.exports = { isLoggedIn };

// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");

const isLoggedIn = (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";
    console.log(
      "[AUTH] Authorization:",
      auth ? auth.slice(0, 20) + "…" : "(none)"
    );

    let token = null;
    if (auth.startsWith("Bearer ")) token = auth.slice(7);
    else if (auth.startsWith("bearer ")) token = auth.slice(7);

    if (!token) {
      console.warn("[AUTH] No token provided");
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Normalise to .id even if the token has _id
    req.user = {
      ...decoded,
      id: decoded.id || decoded._id, // <— important
    };

    if (!req.user.id) {
      console.warn("[AUTH] Token verified but no id/_id in payload");
      return res.status(401).json({ message: "Invalid token payload" });
    }

    return next();
  } catch (error) {
    console.warn("[AUTH] verify failed:", error?.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = { isLoggedIn };
