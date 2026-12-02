import { config } from "dotenv";
import mongoose from "mongoose";

config({ path: ".env.local" });
config();

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(uri);
  const res = await mongoose.connection.db!.collection("users").updateMany(
    { role: "donor", isVerified: { $ne: true } },
    { $set: { isVerified: true } },
  );
  console.log(`Verified ${res.modifiedCount} donor account(s).`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
