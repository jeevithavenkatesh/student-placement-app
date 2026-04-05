const express = require("express");
const bodyParser = require("body-parser");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

async function startServer() {
  await client.connect();
  console.log("Connected to MongoDB ✅");

  const db = client.db("placementDB");
  const collection = db.collection("students");

  // 🏠 HOME PAGE
  app.get("/", async (req, res) => {
    const students = await collection.find().toArray();

    let html = `
    <html>
    <head>
    <title>Placement System</title>

    <style>
    body {
      font-family: 'Segoe UI';
      background: linear-gradient(to right, #667eea, #764ba2);
      margin:0;
      padding:20px;
      color:#333;
    }

    .container {
      max-width: 1000px;
      margin:auto;
    }

    h1 {
      text-align:center;
      color:white;
    }

    form {
      background:white;
      padding:15px;
      border-radius:10px;
      display:flex;
      flex-wrap:wrap;
      gap:10px;
      justify-content:center;
      margin-bottom:20px;
    }

    input {
      padding:10px;
      border:1px solid #ccc;
      border-radius:5px;
    }

    button {
      padding:10px 15px;
      border:none;
      border-radius:5px;
      cursor:pointer;
    }

    .add { background:#28a745; color:white; }
    .delete { background:#dc3545; color:white; }
    .edit { background:#ffc107; }

    .search {
      display:block;
      margin:10px auto;
      padding:10px;
      width:50%;
      border-radius:5px;
      border:none;
    }

    .table-container {
      background:white;
      padding:15px;
      border-radius:10px;
      box-shadow:0 0 10px #00000030;
    }

    table {
      width:100%;
      border-collapse:collapse;
    }

    th, td {
      padding:12px;
      text-align:center;
    }

    th {
      background:#333;
      color:white;
    }

    tr:nth-child(even) {
      background:#f2f2f2;
    }
    </style>

    <script>
    function searchTable() {
      let input = document.getElementById("search").value.toLowerCase();
      let rows = document.querySelectorAll("tbody tr");

      rows.forEach(row => {
        let text = row.innerText.toLowerCase();
        row.style.display = text.includes(input) ? "" : "none";
      });
    }
    </script>

    </head>

    <body>

    <div class="container">

    <h1>🎓 Student Placement System</h1>

    <form method="POST" action="/add">
      <input name="name" placeholder="Name" required />
      <input name="department" placeholder="Department" required />
      <input name="cgpa" type="number" step="0.1" placeholder="CGPA" required />
      <input name="company" placeholder="Company" />
      <button class="add">Add Student</button>
    </form>

    <input type="text" id="search" class="search" placeholder="🔍 Search..." onkeyup="searchTable()"/>

    <div class="table-container">
    <table>
    <thead>
    <tr>
      <th>Name</th>
      <th>Dept</th>
      <th>CGPA</th>
      <th>Placed</th>
      <th>Company</th>
      <th>Actions</th>
    </tr>
    </thead>
    <tbody>
    `;

    students.forEach(s => {
      html += `
        <tr>
          <td>${s.name}</td>
          <td>${s.department}</td>
          <td>${s.cgpa}</td>
          <td>${s.placed}</td>
          <td>${s.company || "Not placed"}</td>
          <td>
            <a href="/edit/${s._id}"><button class="edit">Edit</button></a>
            <a href="/delete/${s._id}"><button class="delete">Delete</button></a>
          </td>
        </tr>
      `;
    });

    html += `
    </tbody>
    </table>
    </div>

    </div>

    </body>
    </html>
    `;

    res.send(html);
  });

  // ➕ ADD
  app.post("/add", async (req, res) => {
    const { name, department, cgpa, company } = req.body;

    await collection.insertOne({
      name,
      department,
      cgpa: parseFloat(cgpa),
      placed: company ? true : false,
      company: company || null
    });

    res.redirect("/");
  });

  // ❌ DELETE
  app.get("/delete/:id", async (req, res) => {
    await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.redirect("/");
  });

  // ✏️ EDIT PAGE
  app.get("/edit/:id", async (req, res) => {
    const s = await collection.findOne({ _id: new ObjectId(req.params.id) });

    res.send(`
      <h2>Edit Student</h2>
      <form method="POST" action="/update/${s._id}">
        <input name="name" value="${s.name}" />
        <input name="department" value="${s.department}" />
        <input name="cgpa" value="${s.cgpa}" />
        <input name="company" value="${s.company || ""}" />
        <button type="submit">Update</button>
      </form>
    `);
  });

  // 🔄 UPDATE
  app.post("/update/:id", async (req, res) => {
    const { name, department, cgpa, company } = req.body;

    await collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      {
        $set: {
          name,
          department,
          cgpa: parseFloat(cgpa),
          placed: company ? true : false,
          company: company || null
        }
      }
    );

    res.redirect("/");
  });

  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer();