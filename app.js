const express = require("express");
const csv = require("csvtojson");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware public untuk akses CSS / JS / Chart.js
app.use(express.static(path.join(__dirname, "public")));

// Route untuk halaman utama dashboard
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Endpoint untuk mengirim data CSV dalam bentuk JSON
app.get("/data", async (req, res) => {
  try {
    const jsonData = await csv().fromFile("./data/destinasi.csv");
    res.json(jsonData);
  } catch (error) {
    res.status(500).json({ error: "Gagal membaca CSV" });
  }
});

// Menjalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
