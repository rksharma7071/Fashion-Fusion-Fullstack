import express from "express";
import dotenv from "dotenv";
import productRoutes from "./routers/product.route.js";
import variantRoutes from "./routers/variant.route.js"
import mongoose from "mongoose";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const API = process.env.API || "/api/v1";
const MongoDBURL = process.env.MONGODBURL;

app.use(express.json());
app.use(express.urlencoded({ extended: true }))


app.use(`/${API}/variants`, variantRoutes);
app.use(`/${API}/products`, productRoutes);

mongoose.connect(MongoDBURL, {
    dbName: "fashion-fusion"
})
    .then(() => console.log("MongoDB connected successfully!"))
    .catch(err => console.log("MongoDB connection failed: ", err));

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}${API}`);
});
