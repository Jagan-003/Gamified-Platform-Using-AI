import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI!

console.log("ENV FILE VALUE:", process.env.MONGODB_URI);
console.log("ALL ENV KEYS:", Object.keys(process.env).includes("MONGODB_URI"));




if (!uri) {
  throw new Error("MONGODB_URI not set")
}

let client: MongoClient
let clientPromise: Promise<MongoClient>

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (!global._mongoClientPromise) {
  client = new MongoClient(uri)
  global._mongoClientPromise = client.connect()
}

clientPromise = global._mongoClientPromise

export async function connectDB() {
  const client = await clientPromise
  return client.db("LexiTamil")
}
