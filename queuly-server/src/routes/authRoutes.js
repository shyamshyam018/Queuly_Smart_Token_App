import express from "express";
import {
  registerAdmin,
  loginAdmin,
  verifyToken,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.get("/verify", verifyToken);

export default router;
