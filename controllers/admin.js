const Product = require("../Modals/product");
const path = require("../utils/path");
const { getProducts } = require("./shop");

exports.getAddProduct = (req, res, next) => {
  res.render("admin/edit-product", {
    pageTitle: "Add Product",
    path: "/admin/add-product",
    editing: false,
  });
};

exports.postAddProducts = async (req, res, next) => {
  const { title, imageUrl, description, price } = req.body;
  const product = new Product(null, title, imageUrl, description, price);
  await product.save();
  res.redirect("/");
};

exports.getEditProduct = (req, res, next) => {
  const editMode = !!req.query.edit;
  if (!editMode) {
    return res.redirect("/"); // <- important: return so we don't continue
  }

  const prodId = req.params.productId;
  const product = Product.findById(prodId, (product) => {
    if (!product) {
      return res.redirect("/");
    }
    return res.render("admin/edit-product", {
      pageTitle: "Edit Product",
      path: "/admin/edit-product",
      editing: editMode,
      product: product,
    });
  });
};

exports.getAddProducts = async (req, res, next) => {
  const products = await Product.fetchAll();
  res.render("shop/product-list", {
    products: products,
    pageTitle: "shop",
    path: "/",
    hasProducts: products.length > 0,
    activeShop: true,
    productCSS: true,
  });
};

exports.getProducts = async (req, res, next) => {
  const products = await Product.fetchAll();
  console.log("inside_getProduces", products);
  res.render("admin/products", {
    products: products,
    pageTitle: "Admin Products",
    path: "/admin/product/",
    hasProducts: products.length > 0,
    activeShop: true,
    productCSS: true,
  });
};

exports.postEditProducts = async (req, res, next) => {
  try {
    console.log("req1312", req.body);
    const { productId, title, imageUrl, description, price } = req.body;

    const product = new Product(productId, title, imageUrl, description, price);

    await product.save();
    res.redirect("/");
  } catch (err) {
    console.error("Failed to update product:", err);
    res.status(500).send("Error saving product");
  }
};



exports.deleteProduct = async (req, res, next) => {
  try {
    console.log("req1312", req.body);
    const { productId } = req.body;
     await Product(productId, title, imageUrl, description, price);

    await product.save();
    res.redirect("/");
  } catch (err) {
    console.error("Failed to update product:", err);
    res.status(500).send("Error saving product");
  }
};

