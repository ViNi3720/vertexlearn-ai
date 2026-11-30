// File: scripts/retrieve-test.mjs

import pool from "../lib/db.js";
import { retrieveChunks } from "../lib/retrieve.js";

try {
  // Abhi ek hi course hai, toh uski id utha lo
  const { rows } = await pool.query("SELECT id FROM courses LIMIT 1");
  const courseId = rows[0].id;

  const questions = [
    "How do I run the same code again and again?", // loops wale chunk ke paas hona chahiye
    "How can I avoid writing the same code twice?", // functions wale chunk ke paas hona chahiye
    "What is the capital of France?", // bilkul unrelated
  ];

  for (const q of questions) {
    const results = await retrieveChunks(q, courseId, 2); // top 2 chunks
    console.log("\nQ:", q);
    results.forEach((r, i) => {
      console.log(
        `  #${i + 1} (similarity ${Number(r.similarity).toFixed(3)}): ${r.content.slice(0, 70)}...`,
      );
    });
  }
} finally {
  await pool.end(); // connection band, warna script atki rehti hai
}
