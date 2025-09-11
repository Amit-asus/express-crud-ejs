const Product = require("../Modals/product");
const Cart = require("../Modals/cart.js");

exports.getProducts = async (req, res, next) => {
  const products = await Product.fetchAll();
  res.render("shop/product-list", {
    products: products,
    pageTitle: "shop",
    path: "/products",
    hasProducts: products.length > 0,
    activeShop: true,
    productCSS: true,
  });
};

exports.getProduct = (req, res, next) => {
  const prodId = req.params.productId;
  Product.findById(prodId, (product) => {
    res.render("shop/product-details", {
      product: product,
      pageTitle: product.title,
      path: "/products",
    });
  });
};

exports.postCart = (req, res, next) => {
  const prodId = req.body.productId;
  if (!prodId) {
    return res.redirect("/cart");
  }
  Product.findById(prodId, (product) => {
    Cart.addProduct(prodId, product.price);
  });
  res.redirect("/cart");
};

exports.getIndex = async (req, res, next) => {
  const products = await Product.fetchAll();
  res.render("shop/index", {
    products: products,
    pageTitle: "shop",
    path: "/",
    hasProducts: products.length > 0,
    activeShop: true,
    productCSS: true,
  });
};

exports.getCart = async (req, res, next) => {
  try {
    const cart = await new Promise((resolve) => {
      Cart.getCart((c) => resolve(c));
    });

    const products = await Product.fetchAll();

    const cartProducts = [];

    if (cart && Array.isArray(cart.products)) {
      for (const product of products) {
        const cartProductData = cart.products.find(
          (prod) => prod.id === product.id
        );

        if (cartProductData) {
          cartProducts.push({
            productData: product,
            qty: cartProductData.qty,
          });
        }
      }
    }

    return res.render("shop/cart", {
      path: "/cart",
      pageTitle: "Your Cart",
      products: cartProducts,
    });
  } catch (err) {
    return res.status(500).send("Server error while fetching cart.");
  }
};

exports.getCheckout = async (req, res, next) => {
  res.render("shop/checkout", {
    path: "/checkout",
    pageTitle: "Checkout",
  });
};

exports.getOrders = async (req, res, next) => {
  res.render("shop/orders", {
    path: "/orders",
    pageTitle: "Your Orders",
  });
};

exports.postCartDeleteProduct = async (req, res, next) => {
  const productId = req.body.productId;
  console.log("productId2134", productId)
  const product = Product.findById(productId, (pro) => {
    Cart.deleteProduct(productId, pro.price);
    res.redirect("/cart");
  });
};
