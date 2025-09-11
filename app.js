const http = require("http");
const express = require("express");
const bodyParser = require("body-parser");
const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const path = require("path");
const { get404 } = require("./controllers/error");
const db = require("./utils/database");
console.log("we got the db as", db);

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

db.execute("select * from products")
  .then((data) => {
    console.log("we got data is :", data);
  })
  .catch((err) => {
    console.log("we got an error", err);
  });
//setting the template engine
app.set("view engine", "ejs");
//where to find the templates
app.set("views", "views");
app.use("/admin", adminRoutes.routes);
app.use(shopRoutes);

app.use(get404);

app.listen(3000, () => {
  console.log("🚀 Server has started on port 3000");
});
