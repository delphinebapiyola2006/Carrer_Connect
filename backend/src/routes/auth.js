
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

// ===============================
// LOGIN API
// ===============================

router.post("/login", async (req, res) => {

    try {
        const { email, password } = req.body || {};

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user by email
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Verify password
        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                role: user.role
            },
            "some-random-long-string",
            {
                expiresIn: "1d"
            }
        );

        // Login success response
        res.json({
            message: "Login successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },

            token
        });

    } catch (error) {

        console.log("Login error:", error.message);

        res.status(500).json({
            message: "Login failed"
        });
    }
});


// ===============================
// SIGNUP API
// ===============================

router.post("/signup", async (req, res) => {

    try {
        const { name, email, password } = req.body || {};

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Check existing email
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            passwordHash
        });

        res.status(201).json({
            message: "User created successfully",
            userId: user._id
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.log("Signup error:", error.message);

        res.status(500).json({
            message: "Signup failed"
        });
    }
});

export default router;
