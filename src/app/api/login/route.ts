import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/Mongodb"

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password required" },
        { status: 400 }
      )
    }

    const db = await connectDB()

    // 1️⃣ Check user exists in Signup collection
    const user = await db.collection("Signup").findOne({ email })

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      )
    }

    // 2️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      )
    }

    // 3️⃣ Store login info in Login collection
    await db.collection("Login").insertOne({
      userId: user._id,
      email: user.email,
      loginAt: new Date(),
    })

    // 4️⃣ Success response
    return NextResponse.json(
      {
        message: "Login successful",
        user: {
          username: user.username,
          email: user.email,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    )
  }
}
