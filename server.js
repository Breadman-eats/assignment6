/********************************************************************************
*  WEB700 – Assignment 06
* 
*  I declare that this assignment is my own work in accordance with Seneca's
*  Academic Integrity Policy:
*  https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
* 
*  Name: Matthaus Matthew Student ID: 137314233 Date: 04/08/2025
*
*  Published URL: https://your-vercel-url.vercel.app
*
********************************************************************************/

// Required Modules & Setup
const express = require("express");
const path = require("path");
const app = express();
const HTTP_PORT = process.env.PORT || 8080;

const LegoData = require("./modules/LegoSets");
const legoData = new LegoData();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname + "/public"));

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

// Routes

// Home
app.get("/", (req, res) => {
  res.render("home", { page: "/" });
});

// About
app.get("/about", (req, res) => {
  res.render("about", { page: "/about" });
});

// Show form to add a Lego set
app.get("/lego/addSet", async (req, res) => {
  try {
    const themes = await legoData.getAllThemes();
    res.render("addSet", { themes, page: "/lego/addSet" });
  } catch (err) {
    res.status(500).render("500", { message: "Unable to load addSet form." });
  }
});

// Handle form submission for adding a set
app.post("/lego/addSet", async (req, res) => {
  try {
    await legoData.addSet(req.body);
    res.redirect("/lego/sets");
  } catch (err) {
    res.status(500).render("500", { message: err });
  }
});

// View all sets (with optional theme filter)
app.get("/lego/sets", async (req, res) => {
  try {
    let sets;
    if (req.query.theme) {
      sets = await legoData.getSetsByTheme(req.query.theme);
    } else {
      sets = await legoData.getAllSets();
    }
    res.render("sets", { sets, page: "/lego/sets" });
  } catch (err) {
    res.status(404).render("404", { message: "Sets not found: " + err });
  }
});

// View a single set by set_num
app.get("/lego/sets/:set_num", async (req, res) => {
  try {
    const set = await legoData.getSetByNum(req.params.set_num);
    res.render("set", { set, page: "" });
  } catch (err) {
    res.status(404).render("404", { message: "Set not found: " + err });
  }
});

// Delete a set
app.get("/lego/deleteSet/:set_num", async (req, res) => {
  try {
    await legoData.deleteSetByNum(req.params.set_num);
    res.redirect("/lego/sets");
  } catch (err) {
    res.status(500).render("500", { message: "Failed to delete set: " + err });
  }
});

// Fallback for any undefined route (404)
app.use((req, res) => {
  res.status(404).render("404", { message: "Page Not Found" });
});

// Initialize Sequelize and start the server
legoData.initialize()
  .then(() => {
    app.listen(HTTP_PORT, () => {
      console.log(`Server listening on port ${HTTP_PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
  });
