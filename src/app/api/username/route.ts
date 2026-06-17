import { NextResponse } from "next/server"
import { connectDB } from "@/lib/Mongodb"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json(
        { message: "Email required" },
        { status: 400 }
      )
    }

    const db = await connectDB()

    const user = await db.collection("Signup").findOne(
      { email },
      { projection: { username: 1, email: 1 } }
    )

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      username: user.username,
      email: user.email,
    })
  } catch (error) {
    console.error("User fetch error:", error)
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    )
  }
}
