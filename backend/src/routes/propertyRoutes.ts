import { Router } from "express";
import {
  createProperty,
  updateProperty,
  deleteProperty,
  getAllProperties,
  getPropertyById,
  getSimilarProperties,
} from "../controllers/propertyController";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// Public routes
router.get("/", getAllProperties);
router.get("/:id", getPropertyById);
router.get("/:id/similar", getSimilarProperties);

// Protected routes
router.post("/", authenticateToken, createProperty);
router.put("/:id", authenticateToken, updateProperty);
router.delete("/:id", authenticateToken, deleteProperty);

export default router;
