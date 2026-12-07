require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const app = express();
const chat = require("./models/chat.js");
const methodoverride = require("method-override");

const PORT = process.env.PORT || 8000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/Whatsapp";

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodoverride("_method"));

// Call the main function to connect database
main()
  .then(() => {
    console.log("Connection built successfully.");
  })
  .catch((err) => console.log(err));

// Connecting database function
async function main() {
  await mongoose.connect(MONGO_URL);
}

// Root route - Landing & navigation guide
app.get("/", (req, res) => {
  res.render("home.ejs");
});

// Chats URL for all chats
app.get("/chats", async (req, res) => {
  try {
    let chats = await chat.find().sort({ created_at: -1 });
    res.render("index.ejs", { chats });
  } catch (err) {
    console.log(err);
    res.status(500).send("Unable to load chats.");
  }
});

// New Route
app.get("/chats/new", (req, res) => {
  res.render("new.ejs");
});

// Create Route
app.post("/chats", async (req, res) => {
  try {
    let { from, message, to } = req.body;
    let newchat = new chat({
      from: from,
      to: to,
      message: message,
    });

    await newchat.save();
    console.log("Chat saved successfully");
    res.redirect("/chats");
  } catch (err) {
    console.log(err);
    res.status(400).send("Error saving chat. Please check all fields.");
  }
});

// Edit Route
app.get("/chats/:id/edit", async (req, res) => {
  try {
    let { id } = req.params;
    let chats = await chat.findById(id);
    if (!chats) {
      return res.status(404).send("Chat not found.");
    }
    res.render("edit.ejs", { chats });
  } catch (err) {
    console.log(err);
    res.status(400).send("Invalid chat ID.");
  }
});

// Update Route
app.put("/chats/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let { from, message, to } = req.body;

    await chat.findByIdAndUpdate(
      id,
      {
        from: from,
        message: message,
        to: to,
      },
      { new: true, runValidators: true }
    );

    res.redirect("/chats");
  } catch (err) {
    console.log(err);
    res.status(400).send("Error updating chat.");
  }
});

// Destroy Route
app.delete("/chats/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let deletechat = await chat.findByIdAndDelete(id);
    console.log(deletechat);
    res.redirect("/chats");
  } catch (err) {
    console.log(err);
    res.status(400).send("Error deleting chat.");
  }
});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
