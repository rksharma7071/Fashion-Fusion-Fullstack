import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    images: [{
        url: { type: String, required: true },
        publicId: { type: String, required: true }
    }]
}, { timestamps: true });

export const Variant = mongoose.model("Variant", variantSchema);