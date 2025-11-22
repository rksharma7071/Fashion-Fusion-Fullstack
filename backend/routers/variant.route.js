import { Router } from "express";
import { getVariants, createVariant, updateVariant, deleteVariant, getVariantById, getVariantsByProductId } from "../controllers/variant.controller.js";
import upload from "../config/multer.js";

const router = Router();

router
    .get("/products/:productId/variants", getVariantsByProductId)
    .get("", getVariants)
    .post("", upload.array("images", 5), createVariant)
    .get("/:id", getVariantById)
    .put("/:id", updateVariant)
    .delete("/:id", deleteVariant);

export default router;
