const Product = require("../Modals/product");
const Cart = require("../Modals/cart.js");

exports.getProducts = async (req, res, next) => {
  const [rows, fieldData] = await Product.fetchAll();
  res.render("shop/product-list", {
    products: rows,
    pageTitle: "shop",
    path: "/products",
    hasProducts: rows.length > 0,
    activeShop: true,
    productCSS: true,
  });
};

exports.getProduct = async (req, res, next) => {
  const prodId = req.params.productId;

  try {
    const product = await Product.findById(prodId);

    if (!product) {
      return res.status(404).render("404", { pageTitle: "Product not found" });
    }

    res.render("shop/product-details", {
      product: product,
      pageTitle: product.title,
      path: "/products",
    });
  } catch (error) {
    console.error("Error fetching product:", err);
  }
};

//TODO (recent made changes)
exports.postCart = async (req, res, next) => {
  try {
    const rawId = req.body.productId;
    if (!rawId) {
      return res.redirect("/cart");
    }

    const prodId = Number(rawId); // convert to number if you use numeric IDs
    if (Number.isNaN(prodId)) {
      return res.status(400).send("Invalid product id");
    }

    const product = await Product.findById(prodId);
    if (!product) {
      return res.status(404).render("404", { pageTitle: "Product not found" });
    }

    const price = Number(product.price);
    if (Number.isNaN(price)) {
      return res.status(500).send("Invalid product price");
    }
    await Cart.addProduct(prodId, price);

    return res.redirect("/cart");
  } catch (err) {
    console.error("Error in postCart:", err);
  }
};

exports.getIndex = async (req, res, next) => {
  const [rows, fieldData] = await Product.fetchAll();
  console.log("data we got is : ", rows);

  res.render("shop/index", {
    products: rows,
    pageTitle: "shop",
    path: "/",
    hasProducts: rows.length > 0,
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
  console.log("productId2134", productId);
  const product = Product.findById(productId, (pro) => {
    Cart.deleteProduct(productId, pro.price);
    res.redirect("/cart");
  });
};
