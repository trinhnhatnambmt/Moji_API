import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        hashedPassword: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        displayName: {
            type: String,
            required: true,
            trim: true,
        },
        avatarUrl: {
            type: String,
        },
        avatarId: {
            type: String, // Cloudinary public_id to delete
        },
        bio: {
            type: String,
            maxLength: 500,
        },
        phone: {
            type: String,
            sparse: true, // Allows null, but enforces uniqueness
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
