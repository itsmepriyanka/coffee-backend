const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const app = express();

const favouriteRouter = require("./routes/favouriteRoute");
app.use("/api/favourites", favouriteRouter); // don't add isLoggedIn again here if already on routes

app.use(
  cors({
    origin: "*",
    credentials: false,
    allowedHeaders: ["Content-Type", "Authorization"], // <— allow Authorization header
    methods: ["GET", "POST", "DELETE", "PUT", "PATCH", "OPTIONS"],
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/users", require("./routes/authRoute"));
app.use("/api/products", require("./routes/productRoute"));
app.use("/api/categories", require("./routes/categoryRoute"));
app.use("/api/recommendations", require("./routes/recommendationRoute"));
// app.use("/api/favourites", require("./routes/favouriteRoute"));

// DB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 5513;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
