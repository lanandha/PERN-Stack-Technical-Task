"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSimilarProperties = exports.getPropertyById = exports.getAllProperties = exports.deleteProperty = exports.updateProperty = exports.createProperty = void 0;
const db_1 = __importDefault(require("../db/db"));
// 1. Create Property
const createProperty = async (req, res) => {
    try {
        const { title, description, city, location, price, type, bedrooms, images } = req.body;
        const ownerId = req.user?.id;
        if (!ownerId) {
            res.status(401).json({ error: "Unauthorized access" });
            return;
        }
        if (!title || !description || !city || !location || !price || !type || bedrooms === undefined) {
            res.status(400).json({ error: "All properties fields are required" });
            return;
        }
        // Insert using raw SQL
        const { rows } = await db_1.default.raw(`INSERT INTO properties (owner_id, title, description, city, location, price, type, bedrooms, images, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW()) 
       RETURNING *`, [ownerId, title, description, city, location, Number(price), type, Number(bedrooms), JSON.stringify(images || [])]);
        res.status(201).json({ message: "Property listed successfully", property: rows[0] });
    }
    catch (error) {
        console.error("Create Property Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.createProperty = createProperty;
// 2. Update Property
const updateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, city, location, price, type, bedrooms, images } = req.body;
        const ownerId = req.user?.id;
        // Fetch property using raw SQL
        const { rows: properties } = await db_1.default.raw("SELECT * FROM properties WHERE id = ? LIMIT 1", [id]);
        const property = properties[0];
        if (!property) {
            res.status(404).json({ error: "Property not found" });
            return;
        }
        if (property.owner_id !== ownerId) {
            res.status(403).json({ error: "Forbidden: You do not own this property listing" });
            return;
        }
        // Update using raw SQL
        const { rows: updatedProperties } = await db_1.default.raw(`UPDATE properties 
       SET title = ?, description = ?, city = ?, location = ?, price = ?, type = ?, bedrooms = ?, images = ?, updated_at = NOW() 
       WHERE id = ? 
       RETURNING *`, [
            title || property.title,
            description || property.description,
            city || property.city,
            location || property.location,
            price !== undefined ? Number(price) : property.price,
            type || property.type,
            bedrooms !== undefined ? Number(bedrooms) : property.bedrooms,
            images ? JSON.stringify(images) : (typeof property.images === "string" ? property.images : JSON.stringify(property.images)),
            id,
        ]);
        res.json({ message: "Property updated successfully", property: updatedProperties[0] });
    }
    catch (error) {
        console.error("Update Property Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.updateProperty = updateProperty;
// 3. Delete Property
const deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const ownerId = req.user?.id;
        // Fetch property using raw SQL
        const { rows: properties } = await db_1.default.raw("SELECT * FROM properties WHERE id = ? LIMIT 1", [id]);
        const property = properties[0];
        if (!property) {
            res.status(404).json({ error: "Property not found" });
            return;
        }
        if (property.owner_id !== ownerId) {
            res.status(403).json({ error: "Forbidden: You do not own this property listing" });
            return;
        }
        // Delete using raw SQL
        await db_1.default.raw("DELETE FROM properties WHERE id = ?", [id]);
        res.json({ message: "Property listing deleted successfully" });
    }
    catch (error) {
        console.error("Delete Property Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.deleteProperty = deleteProperty;
// 4. View All Properties (with search, filtering, sorting, pagination using Raw SQL)
const getAllProperties = async (req, res) => {
    try {
        const { search, city, minPrice, maxPrice, type, bedrooms, sortBy = "created_at", order = "desc", page = "1", limit = "10", } = req.query;
        let querySql = "SELECT * FROM properties WHERE 1=1";
        let countSql = "SELECT COUNT(id) AS count FROM properties WHERE 1=1";
        const params = [];
        // Search by city/location/title
        if (search) {
            const searchPattern = `%${search}%`;
            querySql += " AND (city ILIKE ? OR location ILIKE ? OR title ILIKE ?)";
            countSql += " AND (city ILIKE ? OR location ILIKE ? OR title ILIKE ?)";
            params.push(searchPattern, searchPattern, searchPattern);
        }
        if (city) {
            querySql += " AND city ILIKE ?";
            countSql += " AND city ILIKE ?";
            params.push(`%${city}%`);
        }
        // Filter by budget
        if (minPrice) {
            querySql += " AND price >= ?";
            countSql += " AND price >= ?";
            params.push(Number(minPrice));
        }
        if (maxPrice) {
            querySql += " AND price <= ?";
            countSql += " AND price <= ?";
            params.push(Number(maxPrice));
        }
        // Filter by property type
        if (type) {
            querySql += " AND type ILIKE ?";
            countSql += " AND type ILIKE ?";
            params.push(type);
        }
        // Filter by bedrooms
        if (bedrooms) {
            querySql += " AND bedrooms = ?";
            countSql += " AND bedrooms = ?";
            params.push(Number(bedrooms));
        }
        // Run Count Query
        const { rows: countResult } = await db_1.default.raw(countSql, params);
        const totalCount = Number(countResult[0]?.count || 0);
        // Sorting (Safe parameter injection via Whitelist validation)
        const validSortFields = ["price", "created_at", "bedrooms"];
        const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
        const sortOrder = order.toLowerCase() === "asc" ? "ASC" : "DESC";
        querySql += ` ORDER BY ${sortField} ${sortOrder}`;
        // Pagination
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const offsetNum = (pageNum - 1) * limitNum;
        querySql += " LIMIT ? OFFSET ?";
        const queryParams = [...params, limitNum, offsetNum];
        // Run Select Query
        const { rows: properties } = await db_1.default.raw(querySql, queryParams);
        res.json({
            total: totalCount,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(totalCount / limitNum),
            properties,
        });
    }
    catch (error) {
        console.error("Get All Properties Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getAllProperties = getAllProperties;
// 5. View Property Details
const getPropertyById = async (req, res) => {
    try {
        const { id } = req.params;
        // Fetch property using raw SQL
        const { rows: properties } = await db_1.default.raw("SELECT * FROM properties WHERE id = ? LIMIT 1", [id]);
        const property = properties[0];
        if (!property) {
            res.status(404).json({ error: "Property not found" });
            return;
        }
        // Fetch owner details using raw SQL
        const { rows: owners } = await db_1.default.raw("SELECT id, name, email FROM users WHERE id = ? LIMIT 1", [property.owner_id]);
        const owner = owners[0];
        res.json({ ...property, owner });
    }
    catch (error) {
        console.error("Get Property By Id Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getPropertyById = getPropertyById;
// 6. Similar Properties Recommendations
// Find properties in same city or similar price (+/- 25%) or same type, excluding current property
const getSimilarProperties = async (req, res) => {
    try {
        const { id } = req.params;
        // Fetch property using raw SQL
        const { rows: properties } = await db_1.default.raw("SELECT * FROM properties WHERE id = ? LIMIT 1", [id]);
        const property = properties[0];
        if (!property) {
            res.status(404).json({ error: "Property not found" });
            return;
        }
        const minPrice = property.price * 0.75;
        const maxPrice = property.price * 1.25;
        // Query similar properties using raw SQL
        const { rows: similar } = await db_1.default.raw(`SELECT * FROM properties 
       WHERE id != ? 
         AND (city ILIKE ? OR type = ? OR price BETWEEN ? AND ?) 
       LIMIT 5`, [id, property.city, property.type, minPrice, maxPrice]);
        res.json(similar);
    }
    catch (error) {
        console.error("Get Similar Properties Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getSimilarProperties = getSimilarProperties;
