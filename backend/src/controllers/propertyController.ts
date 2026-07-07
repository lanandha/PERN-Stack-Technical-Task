import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import db from "../db/db";

// 1. Create Property
export const createProperty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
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

    const [newProperty] = await db("properties")
      .insert({
        owner_id: ownerId,
        title,
        description,
        city,
        location,
        price: Number(price),
        type,
        bedrooms: Number(bedrooms),
        images: JSON.stringify(images || []),
      })
      .returning("*");

    res.status(201).json({ message: "Property listed successfully", property: newProperty });
  } catch (error) {
    console.error("Create Property Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 2. Update Property
export const updateProperty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, city, location, price, type, bedrooms, images } = req.body;
    const ownerId = req.user?.id;

    const property = await db("properties").where({ id }).first();
    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    if (property.owner_id !== ownerId) {
      res.status(403).json({ error: "Forbidden: You do not own this property listing" });
      return;
    }

    const updatedData: any = {};
    if (title) updatedData.title = title;
    if (description) updatedData.description = description;
    if (city) updatedData.city = city;
    if (location) updatedData.location = location;
    if (price !== undefined) updatedData.price = Number(price);
    if (type) updatedData.type = type;
    if (bedrooms !== undefined) updatedData.bedrooms = Number(bedrooms);
    if (images) updatedData.images = JSON.stringify(images);
    updatedData.updated_at = db.fn.now();

    const [updatedProperty] = await db("properties")
      .where({ id })
      .update(updatedData)
      .returning("*");

    res.json({ message: "Property updated successfully", property: updatedProperty });
  } catch (error) {
    console.error("Update Property Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 3. Delete Property
export const deleteProperty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const ownerId = req.user?.id;

    const property = await db("properties").where({ id }).first();
    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    if (property.owner_id !== ownerId) {
      res.status(403).json({ error: "Forbidden: You do not own this property listing" });
      return;
    }

    await db("properties").where({ id }).del();
    res.json({ message: "Property listing deleted successfully" });
  } catch (error) {
    console.error("Delete Property Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 4. View All Properties (with search, filtering, sorting, pagination)
export const getAllProperties = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      search,
      city,
      minPrice,
      maxPrice,
      type,
      bedrooms,
      sortBy = "created_at",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query as any;

    const query = db("properties");

    // Search by city/location
    if (search) {
      query.where((builder) => {
        builder.whereILike("city", `%${search}%`)
          .orWhereILike("location", `%${search}%`)
          .orWhereILike("title", `%${search}%`);
      });
    }

    if (city) {
      query.whereILike("city", `%${city}%`);
    }

    // Filter by budget
    if (minPrice) {
      query.where("price", ">=", Number(minPrice));
    }
    if (maxPrice) {
      query.where("price", "<=", Number(maxPrice));
    }

    // Filter by property type
    if (type) {
      query.whereILike("type", type);
    }

    // Filter by bedrooms
    if (bedrooms) {
      query.where("bedrooms", Number(bedrooms));
    }

    // Clone query for total count (for pagination)
    const countQuery = query.clone();
    const [{ count }] = await countQuery.count("id as count");

    // Sorting
    const validSortFields = ["price", "created_at", "bedrooms"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
    const sortOrder = order.toLowerCase() === "asc" ? "asc" : "desc";
    query.orderBy(sortField, sortOrder);

    // Pagination
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const offsetNum = (pageNum - 1) * limitNum;
    query.limit(limitNum).offset(offsetNum);

    const properties = await query.select("*");

    res.json({
      total: Number(count),
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(Number(count) / limitNum),
      properties,
    });
  } catch (error) {
    console.error("Get All Properties Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 5. View Property Details
export const getPropertyById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const property = await db("properties").where({ id }).first();

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    // Fetch owner details
    const owner = await db("users").where({ id: property.owner_id }).select("id", "name", "email").first();

    res.json({ ...property, owner });
  } catch (error) {
    console.error("Get Property By Id Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 6. Similar Properties Recommendations
// Find properties in same city or similar price (+/- 25%) or same type, excluding current property
export const getSimilarProperties = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const property = await db("properties").where({ id }).first();

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    const minPrice = property.price * 0.75;
    const maxPrice = property.price * 1.25;

    const similar = await db("properties")
      .whereNot("id", id)
      .andWhere((builder) => {
        builder.whereILike("city", property.city)
          .orWhere("type", property.type)
          .orWhereBetween("price", [minPrice, maxPrice]);
      })
      .limit(5);

    res.json(similar);
  } catch (error) {
    console.error("Get Similar Properties Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
