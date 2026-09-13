import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";

export async function POST(request) {
  try {
    //frontend se data
    const { courseId, message } = await request.json();

    // login check kro cookies se
    const cookieStor = await cookies();
    const token = cookieStor.get("token");
    if (!token) {
      return NextResponse({ message: "Please login first" }, { status: 401 });
    }
    const user = jwt.verify(token.value, process.env.JWT_SECRET);

    //student ko permission
    if (user.role !== "student") {
      return NextResponse.json(
        { message: "Only student can send the message" },
        { status: 403 },
      );
    }

    // data base mai add kro
    const result = await pool.query(
      "INSERT INTO messages (student_id, course_id, message) VALUES ($1, $2, $3) RETURNING *",
      [user.id, courseId, message],
    );

    // response return kro
    return NextResponse.json(
      { message: "Message sent", data: result.rows[0] },
      { status: 201 },
    );
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
