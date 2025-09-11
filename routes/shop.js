const express = require("express");
const router = express.Router();
const path = require("path");
const rootDir = require("../utils/path");
// const adminData = require("./admin");
const {
  getIndex,
  getProducts,
  getCart,
  getCheckout,
  getOrders,
  getProduct,
  postCart,
  postCartDeleteProduct,
} = require("../controllers/shop");

router.get("/", getIndex);
router.get("/products", getProducts);
router.get("/products/:productId", getProduct);
router.post("/cart", postCart);
router.get("/checkout", getCheckout);
router.get("/cart", getCart);
router.get("/orders", getOrders);
router.post("/cart-delete-item", postCartDeleteProduct);

module.exports = router;
