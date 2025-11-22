import { Product } from "../models/product.model.js";
import { Variant } from "../models/variant.model.js";


export const getProducts = async (req, res) => {
    try {
        const products = await Product.find().lean();
        const productIds = products.map(p => p._id);

        const variants = await Variant.find({ productId: { $in: productIds } }).lean();

        const variantsByProduct = productIds.reduce((acc, id) => {
            acc[id] = [];
            return acc;
        }, {});

        for (const v of variants) {
            const key = v.productId.toString();
            if (!variantsByProduct[key]) variantsByProduct[key] = [];
            variantsByProduct[key].push(v);
        }

        const result = products.map(p => ({
            ...p,
            variants: variantsByProduct[p._id.toString()] || []
        }));

        res.status(200).json({
            success: true,
            message: "Products with variants fetched successfully",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }

};

export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const variants = await Variant.find({ productId: id }).lean();

        res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            data: {
                ...product,
                variants
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        });
    }
};


export const getProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        const product = await Product.findOne({ slug }).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const variants = await Variant.find({ productId: product._id }).lean();

        res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            data: {
                ...product,
                variants
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        });
    }
};


export const createProduct = async (req, res) => {
    try {
        console.log("req.body: ", req.body);
        let {
            title,
            slug,
            description,
            category,
            brand,
            tags,
            isActive
        } = req.body;


        if (!title || !category) {
            return res.status(400).json({
                success: false,
                message: "Title and category are required"
            });
        }

        // Auto-generate slug if not provided
        if (!slug && title) {
            slug = title
                .toLowerCase()
                .trim()
                .replace(/\s+/g, "-")
                .replace(/[^a-z0-9-]/g, "");
        }

        const newProduct = await Product.create({
            title,
            slug,
            description,
            category,
            brand,
            tags,
            isActive
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: newProduct
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create product",
            error: error.message
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            slug,
            description,
            category,
            brand,
            tags,
            isActive
        } = req.body;

        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (slug !== undefined) updateData.slug = slug;
        if (description !== undefined) updateData.description = description;
        if (category !== undefined) updateData.category = category;
        if (brand !== undefined) updateData.brand = brand;
        if (tags !== undefined) updateData.tags = tags;
        if (isActive !== undefined) updateData.isActive = isActive;

        // Optional: auto-slug if slug not provided but title updated
        if (!updateData.slug && updateData.title) {
            updateData.slug = updateData.title
                .toLowerCase()
                .trim()
                .replace(/\s+/g, "-")
                .replace(/[^a-z0-9-]/g, "");
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: updatedProduct
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update product",
            error: error.message
        });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const variants = await Variant.find({ productId: id });

        const imageDeletePromises = [];

        for (const variant of variants) {
            if (variant.images && variant.images.length) {
                for (const img of variant.images) {
                    imageDeletePromises.push(deleteFromCloudinary(img.publicId));
                }
            }
        }

        await Promise.all(imageDeletePromises);

        await Variant.deleteMany({ productId: id });

        await Product.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Product, its variants, and images deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete product",
            error: error.message
        });
    }
};

