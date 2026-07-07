"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inquiryController_1 = require("../controllers/inquiryController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Protected routes
router.post("/", auth_1.authenticateToken, inquiryController_1.createInquiry);
router.get("/my-leads", auth_1.authenticateToken, inquiryController_1.getMyPropertyInquiries);
exports.default = router;
