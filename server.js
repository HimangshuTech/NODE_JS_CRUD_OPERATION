const express = require('express');
const app = express();
const dotenv = require("dotenv");
dotenv.config();
const connection = require("./config/db");
const bodyParser = require('body-parser');

app.use(express.static(__dirname + "/public"));
app.use(express.static(__dirname + "/views"));
app.use(bodyParser.urlencoded({ extended: true }));

// Set EJS as template engine
app.set('view engine', 'ejs');

// Redirect root to registration page
app.get("/", (req, res) => {
  res.redirect("/create.html");
});

// Insert data into DB
app.post("/create", (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  connection.query(
    "INSERT INTO NodejsCrudTable(name,email) VALUES(?,?)",
    [name, email],
    (err, rows) => {
      if (err) {
        console.log(err);
        res.send("Error inserting data");
      } else {
        res.redirect("/readData"); // After insert, show all users
      }
    }
  );
});

// Display all users
app.get("/readData", (req, res) => {
  connection.query("SELECT * FROM NodejsCrudTable", (err, rows) => {
    if (err) {
      console.log(err);
      res.send("Error fetching data");
    } else {
      res.render("view", { data: rows });
    }
  });
});


// Render same form in EDIT mode: fetch user and prefill form
app.get("/edit/:id", (req, res) => {
  const id = req.params.id;
  connection.query("SELECT * FROM NodejsCrudTable WHERE id = ?", [id], (err, rows) => {
    if (err) {
      console.log(err);
      return res.send("Error fetching user");
    }
    if (!rows.length) return res.send("User not found");
    // rows[0] contains user: render create.ejs but with user data
    res.render("editdata", { user: rows[0] });

  });
});

app.post("/update/:id", (req, res) => {
  const id = req.params.id;
  const { name, email } = req.body;

  const sql = "UPDATE NodejsCrudTable SET name = ?, email = ? WHERE id = ?";
  connection.query(sql, [name, email, id], (err, result) => {
    if (err) {
      console.log(err);
      return res.send("Error updating user");
    }
    console.log("User updated successfully");
    res.redirect("/readData"); // redirect to page showing all users
  });
});

app.post("/delete/:id", (req, res) => {
  const id = req.params.id;

  const sql = "DELETE FROM NodejsCrudTable WHERE id = ?";
  connection.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.send("Error deleting user");
    }

    console.log("User deleted successfully");
    res.redirect("/readData"); // redirect to page showing all users
  });
});


app.listen(process.env.PORT || 5001, (error) => {
  if (error) throw error;
  console.log(`Server running on port ${process.env.PORT || 5001}`);
});

