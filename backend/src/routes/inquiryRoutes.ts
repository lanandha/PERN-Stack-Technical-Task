import { Router } from "express";
import { createInquiry, getMyPropertyInquiries } from "../controllers/inquiryController";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// Protected routes
router.post("/", authenticateToken, createInquiry);
router.get("/my-leads", authenticateToken, getMyPropertyInquiries);

export default router;
