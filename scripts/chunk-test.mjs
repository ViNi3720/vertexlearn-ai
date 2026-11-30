import { chunkText } from "../lib/chunking.js";

const text =
  "A loop repeats a block of code many times. " +
  "The for loop is used to iterate over a sequence such as a list or a range of numbers. " +
  "The while loop keeps running as long as a condition stays true. " +
  "You must make sure the condition eventually becomes false to avoid an infinite loop. " +
  "The break statement exits a loop early. " +
  "The continue statement skips to the next iteration. " +
  "A function is a reusable block of code that performs one task. " +
  "You define it with the def keyword and give it a name.";

// Chhota maxChars (200) rakha, taaki 3-4 chunks dikhein
const chunks = chunkText(text, 200, 1);

console.log("total chunks:", chunks.length);
chunks.forEach((chunk, i) => {
  console.log(`\n--- chunk ${i} (${chunk.length} chars) ---`);
  console.log(chunk);
});
