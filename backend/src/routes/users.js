
import { Router } from "express";
import User from "../models/User.js";

const router = Router();

// GET ALL USERS
router.get("/", async (req, res) => {
    try {
        const users = await User.find().select("-passwordHash");

        const formattedUsers = users.map((user) => ({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            username: user.role
        }));

        res.status(200).json(formattedUsers);

    } catch (error) {
        console.log("Get users error:", error.message);

        res.status(500).json({
            message: "Unable to load users"
        });
    }
});

// UPDATE USER
router.put("/:id", async (req, res) => {
    try {
        const { name, email, username } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                name,
                email,
                role: username
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-passwordHash");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User updated successfully",
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                username: user.role
            }
        });

    } catch (error) {
        console.log("Update user error:", error.message);

        res.status(500).json({
            message: "Unable to update user"
        });
    }
});

// DELETE USER
router.delete("/:id", async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully"
        });

    } catch (error) {
        console.log("Delete user error:", error.message);

        res.status(500).json({
            message: "Unable to delete user"
        });
    }
});

export default router;
