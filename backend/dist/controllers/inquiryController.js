"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyPropertyInquiries = exports.createInquiry = void 0;
const db_1 = __importDefault(require("../db/db"));
// 1. Create Inquiry
const createInquiry = async (req, res) => {
    try {
        const { propertyId, name, email, phone, message } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized access" });
            return;
        }
        if (!propertyId || !name || !email || !phone || !message) {
            res.status(400).json({ error: "All inquiry fields (propertyId, name, email, phone, message) are required" });
            return;
        }
        // Check if property exists using raw SQL
        const { rows: properties } = await db_1.default.raw("SELECT * FROM properties WHERE id = ? LIMIT 1", [propertyId]);
        const property = properties[0];
        if (!property) {
            res.status(404).json({ error: "Property listing not found" });
            return;
        }
        // Owner cannot send inquiry to their own property
        if (property.owner_id === userId) {
            res.status(400).json({ error: "You cannot submit an inquiry on your own property listing" });
            return;
        }
        // Check for duplicate inquiries in the last 2 hours using raw SQL
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const { rows: duplicates } = await db_1.default.raw(`SELECT * FROM inquiries 
       WHERE property_id = ? 
         AND user_id = ? 
         AND created_at >= ? 
       LIMIT 1`, [propertyId, userId, twoHoursAgo]);
        const duplicate = duplicates[0];
        if (duplicate) {
            res.status(429).json({ error: "You have already submitted an inquiry for this property recently. Please wait." });
            return;
        }
        // Rate limiting: Prevent spam submissions (Max 5 inquiries per user in the last 10 minutes) using raw SQL
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        const { rows: recentCounts } = await db_1.default.raw(`SELECT COUNT(id) AS count FROM inquiries 
       WHERE user_id = ? 
         AND created_at >= ?`, [userId, tenMinutesAgo]);
        const count = Number(recentCounts[0]?.count || 0);
        if (count >= 5) {
            res.status(429).json({ error: "Too many requests. You have reached the maximum of 5 inquiries in 10 minutes." });
            return;
        }
        // Insert inquiry using raw SQL
        const { rows: inserted } = await db_1.default.raw(`INSERT INTO inquiries (property_id, user_id, name, email, phone, message, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, NOW()) 
       RETURNING *`, [propertyId, userId, name, email, phone, message]);
        const newInquiry = inserted[0];
        res.status(201).json({ message: "Inquiry submitted successfully", inquiry: newInquiry });
    }
    catch (error) {
        console.error("Create Inquiry Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.createInquiry = createInquiry;
// 2. View Inquiries for Owner's Properties
const getMyPropertyInquiries = async (req, res) => {
    try {
        const ownerId = req.user?.id;
        if (!ownerId) {
            res.status(401).json({ error: "Unauthorized access" });
            return;
        }
        // Find all inquiries on properties owned by the current user using raw SQL join query
        const { rows: inquiries } = await db_1.default.raw(`SELECT 
         inquiries.id, 
         inquiries.property_id, 
         properties.title AS property_title, 
         inquiries.name AS lead_name, 
         inquiries.email AS lead_email, 
         inquiries.phone AS lead_phone, 
         inquiries.message AS lead_message, 
         inquiries.created_at 
       FROM inquiries 
       INNER JOIN properties ON inquiries.property_id = properties.id 
       WHERE properties.owner_id = ? 
       ORDER BY inquiries.created_at DESC`, [ownerId]);
        res.json(inquiries);
    }
    catch (error) {
        console.error("Get Property Inquiries Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getMyPropertyInquiries = getMyPropertyInquiries;
