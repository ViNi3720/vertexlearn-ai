// File: lib/retrieve.js

import pool from "./db.js";
import { embedText } from "./embeddings.js";

// courseIds: ek id ya ids ki list, dono chalega
export async function retrieveChunks(question, courseIds, k = 3) {
  // Step 1: Ek id aayi toh usse list bana lo
  const ids = Array.isArray(courseIds) ? courseIds : [courseIds];

  // Step 2: Sawaal ka vector (wahi model + 768 dims)
  const queryVector = await embedText(question);

  // Step 3: ANY($2::uuid[]) = "in mein se kisi bhi course ka chunk chalega"
  const { rows } = await pool.query(
    `SELECT content,
            1 - (embedding <=> $1::vector) AS similarity
     FROM course_chunks
     WHERE course_id = ANY($2::uuid[])
     ORDER BY embedding <=> $1::vector
     LIMIT $3`,
    [JSON.stringify(queryVector), ids, k],
  );

  return rows; // [{ content, similarity }, ...]
}
