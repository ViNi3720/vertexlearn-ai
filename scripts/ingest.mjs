import pool from "../lib/db.js";
import { chunkText } from "../lib/chunking.js";
import { embedText } from "../lib/embeddings.js";

try {
  // sara lession nikalo
  const { rows: lessons } = await pool.query(
    "SELECT id, course_id, title, body FROM lessons",
  );
  console.log(`found ${lessons.length} lessons`);

  for (const lesson of lessons) {
    //lession ko chunck mai todna
    const chunks = chunkText(lesson.body, 300, 1);

    //sare chunks ke ak vector ak he api call mai
    // Step 3: Har chunk ka vector alag-alag banao (ek-ek API call)
    const vectors = [];
    for (const chunk of chunks) {
      const vec = await embedText(chunk);

      // Step 3b: Vector sahi hai? Nahi toh yahin ruk jao, database mein null mat daalo
      if (!Array.isArray(vec) || vec.length !== 768) {
        throw new Error("Bad embedding for chunk: " + chunk.slice(0, 30));
      }
      vectors.push(vec);
    }
    // purane chunks htane pdenge nhi to duplicaty aayegi
    await pool.query("DELETE FROM course_chunks WHERE lesson_id = $1", [
      lesson.id,
    ]);
    //hr chunks ko uske vector ke sath insert
    for (let i = 0; i < chunks.length; i++) {
      await pool.query(
        `INSERT INTO course_chunks (lesson_id, course_id, chunk_index, content, embedding)
                VALUES ($1, $2, $3, $4, $5::vector)`,
        [
          lesson.id,
          lesson.course_id,
          i, // chunk_index
          chunks[i], // asli text
          JSON.stringify(vectors[i]), // [0.01, -0.03, ...] text ban jata hai, ::vector use vector bana deta hai
        ],
      );
    }
    console.log(`"${lesson.title}": ${chunks.length} chunks saved`);
  }
} finally {
  // Step 6: Connection band karo, warna script atki rehti hai
  await pool.end();
}
