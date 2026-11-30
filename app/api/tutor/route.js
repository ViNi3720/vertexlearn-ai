// File: app/api/tutor/route.js

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";
import { retrieveChunks } from "@/lib/retrieve"; // NAYA: Step 5 ka function

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    const { message } = await request.json();

    // Khaali sawaal Gemini ko mat bhejo
    if (!message) {
      return NextResponse.json(
        { message: "Message is required" },
        { status: 400 },
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    let context = ""; // student ka personal context
    let notes = []; // NAYA: retrieve hue course notes

    if (token) {
      const user = jwt.verify(token.value, process.env.JWT_SECRET);

      // NAYA: courses.id bhi select kiya, kyunki retrieval ko ids chahiye
      const enrollmentsResult = await pool.query(
        `SELECT courses.id, courses.title, enrollments.progress_pct
         FROM enrollments
         JOIN courses ON enrollments.course_id = courses.id
         WHERE enrollments.student_id = $1`,
        [user.id],
      );
      const enrolledCourses = enrollmentsResult.rows;

      if (enrolledCourses.length > 0) {
        // Purana personalization (jaisa tha waisa)
        context = `This student (${user.name}) is enrolled in: `;
        enrolledCourses.forEach((course) => {
          context += `${course.title} (${course.progress_pct}% complete), `;
        });

        // NAYA: Enrolled courses ke chunks mein sawaal ke sabse paas wale 3 dhundo
        try {
          const courseIds = enrolledCourses.map((c) => c.id);
          notes = await retrieveChunks(message, courseIds, 3);
        } catch (err) {
          // Retrieval fail hua toh tutor band nahi hoga, bina notes ke chalega
          console.log(
            "retrieval failed, continuing without notes:",
            err.message,
          );
        }
      }
    }

    console.log("notes used:", notes.length); // terminal mein dikhega RAG chala ya nahi

    // NAYA: Notes ko numbered text mein badlo
    let notesText = "";
    if (notes.length > 0) {
      notesText =
        "Course notes:\n" +
        notes.map((n, i) => `[${i + 1}] ${n.content}`).join("\n\n");
    }

    // NAYA: AI ko rule batao (notes hain tabhi)
    const rules =
      notes.length > 0
        ? "Answer mainly using the course notes above. If the notes do not cover the question, say so briefly, then answer from general knowledge."
        : "";

    // Saare hisse jodo, khaali wale hata do (.filter(Boolean))
    const fullPrompt = [
      context,
      notesText,
      rules,
      `Student's question: ${message}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });
    const result = await model.generateContent(fullPrompt);
    const text = result.response.text();

    return NextResponse.json({ reply: text }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
