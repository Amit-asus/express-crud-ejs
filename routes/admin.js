const express = require("express");
const path = require("path");
const router = express.Router();
const rootDir = require("../utils/path");
const {
  getAddProduct,
  postAddProducts,
  getProducts,
  getEditProduct,
  postEditProducts,
} = require("../controllers/admin");

router.get("/add-product", getAddProduct);

// router.post("/product", (req, res, next) => {
//   console.log("Inside /admin/product POST");
//   console.log(req.body);
//   res.redirect("shop", { products: product, pageTitle: "shop" });
// });

// router.get('/add-product',getAddProduct)
router.post("/add-product", postAddProducts);
router.get("/products", getProducts); //todo
router.get("/edit-product/:productId", getEditProduct);
router.post("/edit-product", postEditProducts);
router.post("/delete-product", postEditProducts);


exports.routes = router;
