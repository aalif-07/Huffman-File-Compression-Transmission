const express = require("express");
const multer = require("multer");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());

// storage config
const upload = multer({ dest: "uploads/" });

// compress route
app.post("/compress", upload.single("file"), (req, res) => {
  const inputPath = req.file.path;
  const outputPath = inputPath + ".huff";

  const exePath = path.join(__dirname, "../huffman/huff_compress.exe");

  console.log("Running EXE:", exePath);

  // ✅ FIX: wrap paths in quotes
  exec(`"${exePath}" "${inputPath}" "${outputPath}"`, (err, stdout, stderr) => {
    if (err) {
      console.error("EXEC ERROR:", err);
      console.error("STDERR:", stderr);
      return res.status(500).send("Compression failed");
    }

    console.log("SUCCESS:", stdout);

    res.download(outputPath, "compressed.huff", () => {
      try {
        fs.unlinkSync(inputPath);
        fs.unlinkSync(outputPath);
      } catch (e) {
        console.error("Cleanup error:", e);
      }
    });
  });
});
app.post("/decompress", upload.single("file"), (req, res) => {
  const inputPath = req.file.path;
  const outputPath = inputPath + "_decompressed.txt"; // or original name

  const exePath = path.join(__dirname, "../huffman/huff_decompress.exe");

  console.log("Running DECOMPRESS EXE:", exePath);

  exec(`"${exePath}" "${inputPath}" "${outputPath}"`, (err, stdout, stderr) => {
    if (err) {
      console.error("EXEC ERROR:", err);
      console.error("STDERR:", stderr);
      return res.status(500).send("Decompression failed");
    }

    res.download(outputPath, "decompressed.txt", () => {
      try {
        fs.unlinkSync(inputPath);
        fs.unlinkSync(outputPath);
      } catch (e) {
        console.error("Cleanup error:", e);
      }
    });
  });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});