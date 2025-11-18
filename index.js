const express = require("express");
const fs = require("fs");
const csv = require("csv-parser");

const app = express();
app.use(express.static("public")); // folder tempat HTML & script.js kamu

app.get("/data", (req, res) => {
  const results = [];
  fs.createReadStream("data/data.csv") // pastikan nama file sesuai
    .pipe(csv({ separator: '\t' })) // <-- karena file kamu dipisah TAB
    .on("data", (row) => results.push(row))
    .on("end", () => {
      res.json(results);
    });
});

app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});
