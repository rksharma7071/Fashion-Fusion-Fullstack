import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, unique: true },
    description: { type: String },
    category: { type: String, required: true },
    brand: { type: String },
    tags: [String],
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export const Product = mongoose.model("Product", productSchema);
