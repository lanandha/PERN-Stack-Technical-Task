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
        // Check if property exists
        const property = await (0, db_1.default)("properties").where({ id: propertyId }).first();
        if (!property) {
            res.status(404).json({ error: "Property listing not found" });
            return;
        }
        // Owner cannot send inquiry to their own property
        if (property.owner_id === userId) {
            res.status(400).json({ error: "You cannot submit an inquiry on your own property listing" });
            return;
        }
        // Check for duplicate inquiries in the last 2 hours
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const duplicate = await (0, db_1.default)("inquiries")
            .where({ property_id: propertyId, user_id: userId })
            .andWhere("created_at", ">=", twoHoursAgo)
            .first();
        if (duplicate) {
            res.status(429).json({ error: "You have already submitted an inquiry for this property recently. Please wait." });
            return;
        }
        // Rate limiting: Prevent spam submissions (Max 5 inquiries per user in the last 10 minutes)
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        const recentInquiriesCount = await (0, db_1.default)("inquiries")
            .where({ user_id: userId })
            .andWhere("created_at", ">=", tenMinutesAgo)
            .count("id as count")
            .first();
        const count = Number(recentInquiriesCount?.count || 0);
        if (count >= 5) {
            res.status(429).json({ error: "Too many requests. You have reached the maximum of 5 inquiries in 10 minutes." });
            return;
        }
        const [newInquiry] = await (0, db_1.default)("inquiries")
            .insert({
            property_id: propertyId,
            user_id: userId,
            name,
            email,
            phone,
            message,
        })
            .returning("*");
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
        // Find all inquiries on properties owned by the current user
        const inquiries = await (0, db_1.default)("inquiries")
            .join("properties", "inquiries.property_id", "properties.id")
            .where("properties.owner_id", ownerId)
            .select("inquiries.id", "inquiries.property_id", "properties.title as property_title", "inquiries.name as lead_name", "inquiries.email as lead_email", "inquiries.phone as lead_phone", "inquiries.message as lead_message", "inquiries.created_at")
            .orderBy("inquiries.created_at", "desc");
        res.json(inquiries);
    }
    catch (error) {
        console.error("Get Property Inquiries Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getMyPropertyInquiries = getMyPropertyInquiries;
