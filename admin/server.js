import express from "express";
import User from "../models/User.js"; // adjust path as per your setup
const router = express.Router();

// GET user by ID
router.get("/api/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("firstName lastName email phone");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      phone: user.phone
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
