const express = require("express");
const csv = require("csvtojson");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/data", async (req, res) => {
  const csvPath = path.join(__dirname, "data", "data.csv");
  console.log("📌 Mencoba membaca:", csvPath);

  if (!fs.existsSync(csvPath)) {
    console.log("❌ FILE TIDAK DITEMUKAN!");
    return res.status(500).json({ error: "File data.csv tidak ditemukan!" });
  }

  try {
    const jsonData = await csv({
      delimiter: ";", // karena csv kamu sudah rapi dan pakai koma
      flatKeys: true,
      noheader: false,
      
    }).fromFile(csvPath);

    console.log("✅ Data berhasil dibaca");
    res.json(jsonData);

  } catch (err) {
    console.log("❌ ERROR PARSE CSV");
    res.status(500).json({ error: "Gagal membaca CSV" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
  
});
