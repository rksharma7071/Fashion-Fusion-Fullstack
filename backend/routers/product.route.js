import { Router } from "express";
import { getProducts, getProductById, getProductBySlug, createProduct, updateProduct, deleteProduct } from "../controllers/product.controller.js";

const router = Router();

router
    .get("", getProducts)
    .post("", createProduct)
    .get("/slug/:slug", getProductBySlug)
    .get("/:id", getProductById)
    .put("/:id", updateProduct)
    .delete("/:id", deleteProduct);

export default router;
