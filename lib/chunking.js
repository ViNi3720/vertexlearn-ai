export function chunkText(text, maxChars = 500, overlapSentences = 1) {
  //ab text ko sentence mai todo
  const sentences = text.trim().split(/(?<=[.!?])\s+/);
  const chunks = [];
  let current = [];

  // ab loop lga ke jodo
  for (const sentence of sentences) {
    const condidate = [...current, sentence].join(" ");
    if (condidate.length > maxChars && current.length > 0) {
      chunks.push(current.join(" "));

      // overlaping wala kam
      current = current.splice(-overlapSentences);
    }
    //sentence ko current chunk mai dal do
    current.push(sentence);
  }
  if (current.length > 0) {
    chunks.push(current.join(" "));
  }
  return chunks;
}
