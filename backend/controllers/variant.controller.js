import { Variant } from "../models/variant.model.js"
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

export const getVariants = async (req, res) => {
    try {
        const variants = await Variant.find();
        res.status(200).json({
            success: true,
            data: variants
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const createVariant = async (req, res) => {
    try {
        const { productId, size, color, sku, price, stock } = req.body;

        if (!productId || !size || !color || !sku || !price) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        const files = req.files || [];
        const images = [];

        for (const file of files) {
            const uploaded = await uploadToCloudinary(file.buffer);
            images.push(uploaded); // { url, publicId }
        }

        const newVariant = await Variant.create({
            productId,
            size,
            color,
            sku,
            price,
            stock,
            images
        });

        res.status(201).json({
            success: true,
            message: "Variant created successfully",
            data: newVariant
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create variant",
            error: error.message
        });
    }
};

export const updateVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const { productId, size, color, sku, price, stock, images } = req.body;

        const updateData = {};

        if (productId !== undefined) updateData.productId = productId;
        if (size !== undefined) updateData.size = size;
        if (color !== undefined) updateData.color = color;
        if (sku !== undefined) updateData.sku = sku;
        if (price !== undefined) updateData.price = price;
        if (stock !== undefined) updateData.stock = stock;
        if (images !== undefined) updateData.images = images;

        const updatedVariant = await Variant.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedVariant) {
            return res.status(404).json({
                success: false,
                message: "Variant not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Variant updated successfully",
            data: updatedVariant
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update variant",
            error: error.message
        });
    }
};

export const deleteVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedVariant = await Variant.findByIdAndDelete(id);

        if (!deletedVariant) {
            return res.status(404).json({
                success: false,
                message: "Variant not found"
            });
        }

        // Delete all images from Cloudinary
        if (deletedVariant.images && deletedVariant.images.length) {
            const deletePromises = deletedVariant.images.map((img) =>
                deleteFromCloudinary(img.publicId)
            );
            await Promise.all(deletePromises);
        }

        res.status(200).json({
            success: true,
            message: "Variant and its images deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete variant",
            error: error.message
        });
    }
};

export const getVariantById = async (req, res) => {
    try {
        const { id } = req.params;

        const variant = await Variant.findById(id);

        if (!variant) {
            return res.status(404).json({
                success: false,
                message: "Variant not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Variant fetched successfully",
            data: variant
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch variant",
            error: error.message
        });
    }
};

export const getVariantsByProductId = async (req, res) => {
    try {
        const { productId } = req.params;

        const variants = await Variant.find({ productId });

        if (!variants.length) {
            return res.status(404).json({
                success: false,
                message: "No variants found for this product"
            });
        }

        res.status(200).json({
            success: true,
            message: "Variants fetched successfully",
            data: variants
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch variants",
            error: error.message
        });
    }
};

const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "fashion-fusion/variants" },
            (error, result) => {
                if (error) return reject(error);
                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );
        streamifier.createReadStream(buffer).pipe(stream);
    });
};

const deleteFromCloudinary = async (publicId) => {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (err) {
        console.error("Error deleting from Cloudinary:", err.message);
    }
};
