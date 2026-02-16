import express from "express";
import cors from "cors";
import { loadUniversities } from "./loader.js";
import { initFuzzySearch, searchUniversities } from "./search.js";

const app = express();
app.use(cors());

async function start() {
  const universities = await loadUniversities();
  initFuzzySearch(universities);

  app.get("/search", (req, res) => {
    const query = req.query.q as string;
    const results = searchUniversities(query, 15);
    res.json(results);
  });

  app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
  });
}

start();
