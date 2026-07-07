import { Request, Response } from "express";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import db from "../db/db";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_for_real_estate_portal";

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: "Name, email, and password are required" });
      return;
    }

    // Check if email already exists using raw SQL
    const { rows: existingUsers } = await db.raw(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      res.status(409).json({ error: "Email is already registered" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user using raw SQL
    const { rows: insertedUsers } = await db.raw(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?) RETURNING id, name, email, created_at",
      [name, email, hashedPassword]
    );
    const newUser = insertedUsers[0];

    res.status(201).json({ message: "Registration successful", user: newUser });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    // Fetch user using raw SQL
    const { rows: matchedUsers } = await db.raw(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = matchedUsers[0];

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
