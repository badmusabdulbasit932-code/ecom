const express = require ('express');
const app = express();
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const product =  require("./models/product");
const methodOverride = require("method-override");
const flash = require('connect-flash');
const session = require('express-session');
const adminAuth = require("./middleware/admin.middleware");

app.set("view engine", "ejs");
app.set("views", "./views");

app.use(session({
    secret:'GeegstackEcom',
    resave:true,
    saveUninitialized:true,
}))

app.use(flash());

app.use(methodOverride("_method"));

app.use(bodyParser.urlencoded())
app.use("/static", express.static("./public"));
app.use((req, res, next) => {
    res.locals.adminSession = req.session.adminId;
    next();
})
mongoose.connect("mongodb+srv://badmusabdulbasit932_db_user:geegstackecom@ecom.abomlsh.mongodb.net/?appName=ecom")
.then(() => {
    console.log("Database connected successfully....");
})
.catch((err) => {
console.log("Error connecting to Database:", err.message);              
})

const {signupPage, addAdmin, loginPage, login, profilePage, logout} = require("./controllers/admin.controller");

app.get("/", (req, res) => {
    res.render("index.ejs");
})

app.get("/products", (req, res) => {
    product.find({}, {_id: 1, name: 1, image: 1, category: 1, price: 1, price: 1})
    .then((products) => {
        res.render("products", {products});
    })
   .catch(() => {
    res.redirect("/");
   })
})

app.get("/products/new", adminAuth, (req, res) => {
    res.render("create_product", {error: req.flash("errorMsg"), form:req.flash("formData")[0] || {} });
})

app.get("/products/:id", (req, res) => {
    const productId = req.params.id;
    product.findById(productId)
    .then((product) => {
         res.render("single_product", {product});
    })
    .catch((err) => {
        res.redirect("/products");
    })
})

app.post("/products", adminAuth, (req, res) => {
    const {name, price, description, imageurl, category, admin} = req.body
    if (!name || !price || !description ||!imageurl){
        req.flash("errorMsg", "A required is missing....");
        req.flash("formData", req.body);
        return res.redirect("/products/new");
    } else if (description.trim().length < 10) {
        req.flash("errorMsg", "product description cannot be less than 10 characters.");
        req.flash("formData", req.body);
        return res.redirect("/products/new");
    }

    const productData = {
        name: name.trim(),
        price,
        description:description.trim(),
        image:imageurl,
        category,
        admin: req.session.adminId
    }
    
    product.create(productData)
    .then((resp) => {
        res.redirect("/products");
    })
    .catch(() => {
        req.flash("errorMsg", "server error....");
        res.redirect("/products/new");
    })

})

app.get("/products/:id/edit", adminAuth, (req, res) => {
    const productId = req.params.id;
    product.findOne({_id: productId})
    .then(product => {
        res.render("edit_product", {product, error: req.flash("errorMsg")})
    })
    .catch(() => {
        res.redirect("/products");
    })
})

app.put("/products/:id", adminAuth, (req, res) => {
    const productId = req.params.id;
    const {name, price, description, imageurl, category} = req.body
    if (!name || !price || !description || !imageurl){
        req.flash("errorMsg", "A required is missing....")
        return res.redirect("/products/" + productId + "/edit");
    } else if (description.trim().length < 10) {
        req.flash("errorMsg", "product description cannot be less than 10 characters.")
        return res.redirect("/products/" + productId + "/edit");
    }

    const productData = {
        name: name.trim(),
        price,
        description:description.trim(),
        image:imageurl,
        category
    }

    product.findByIdAndUpdate(productId, productData)
    .then((resp) => {
        res.redirect("/products/" + productId);
    })
    .catch((err) => {
        console.log(err);
        res.redirect("/products/" + productId + "/edit");
    })
})

app.delete("/products/:id",  adminAuth, (req, res) => {
    const productId = req.params.id;
    product.findByIdAndDelete(productId)
    .then(() => {
        res.redirect("/products");
    })
    .catch((err) => {
        console.log(err);
        res.redirect("/products");
    })
})

app.get("/admin/signup", signupPage);
app.post("/admin/signup", addAdmin );
app.get("/admin/login", loginPage);
app.post("/admin/login", login );
app.get("/admin/profile", adminAuth, profilePage)

app.post("/admin/logout", logout);

app.listen(3003, () => {
    console.log("Ecommerce is currently running...")
}) ;