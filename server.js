const express = require("express");
const cors = require("cors");
const path = require("path");
const { processData } = require("./logic");

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


const USER_ID = "aparna_22092004";
const EMAIL_ID = "aparna0377.be23@chitkara.edu.in";
const COLLEGE_ROLL_NUMBER = "2310990377";


app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body;

    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: "Request body must contain a 'data' array." });
    }

    const { hierarchies, invalidEntries, duplicateEdges, summary } = processData(data);

    return res.status(200).json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL_NUMBER,
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary,
    });
  } catch (err) {
    console.error("Error processing /bfhl:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});


app.get("/bfhl", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


app.listen(PORT, () => {
  console.log(`  BFHL server running on http://localhost:${PORT}`);
});
