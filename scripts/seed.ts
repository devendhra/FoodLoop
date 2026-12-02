import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose, { type Types } from "mongoose";
import { connectDB } from "../src/lib/db";
import { User } from "../src/models/User";
import { NGOProfile } from "../src/models/NGOProfile";
import { Donation } from "../src/models/Donation";
import { RequestModel } from "../src/models/Request";
import { Notification } from "../src/models/Notification";
import { IMPACT_ESTIMATES } from "../src/lib/constants";

config({ path: ".env.local" });
config();

const PASSWORD = "Password@123";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

let seedState = 42;
const rand = () => {
  seedState = (seedState * 1664525 + 1013904223) % 4294967296;
  return seedState / 4294967296;
};
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.round(min + rand() * (max - min));

interface City {
  name: string;
  lng: number;
  lat: number;
  areas: string[];
}

const CITIES: City[] = [
  { name: "Chennai", lng: 80.2707, lat: 13.0827, areas: ["T. Nagar", "Adyar", "Anna Nagar", "Velachery"] },
  { name: "Mumbai", lng: 72.8777, lat: 19.076, areas: ["Bandra", "Andheri", "Dadar", "Powai"] },
  { name: "Bengaluru", lng: 77.5946, lat: 12.9716, areas: ["Indiranagar", "Koramangala", "Whitefield", "Jayanagar"] },
  { name: "Delhi", lng: 77.209, lat: 28.6139, areas: ["Connaught Place", "Saket", "Karol Bagh", "Dwarka"] },
];

const jitter = (v: number) => v + (rand() - 0.5) * 0.06;
const pointIn = (c: City) => ({ type: "Point" as const, coordinates: [jitter(c.lng), jitter(c.lat)] });

const DONORS = [
  { name: "Andhra Restaurant", email: "andhra@foodloop.dev", organization: "Andhra Restaurant", city: CITIES[0] },
  { name: "The Green Restaurant", email: "green@foodloop.dev", organization: "The Green Restaurant", city: CITIES[2] },
  { name: "Arjun Mehta", email: "arjun@foodloop.dev", organization: "Mehta Events", city: CITIES[1] },
];

const NGOS = [
  { name: "Hope Foundation", email: "hope@foodloop.dev", city: CITIES[0], serves: 450, reg: "TN/2015/0451", status: "verified" },
  { name: "Helping Hands NGO", email: "helpinghands@foodloop.dev", city: CITIES[1], serves: 800, reg: "MH/2012/1182", status: "verified" },
  { name: "Community Kitchen", email: "kitchen@foodloop.dev", city: CITIES[2], serves: 300, reg: "KA/2018/0217", status: "verified" },
  { name: "Roti Bank Delhi", email: "rotibank@foodloop.dev", city: CITIES[3], serves: 600, reg: "DL/2019/0933", status: "pending" },
] as const;

const DISHES: { title: string; foodType: "Veg" | "Non-Veg" | "Bakery" | "Packaged" | "Mixed"; category: "Restaurant" | "Event" | "Cafe" | "Individual" }[] = [
  { title: "Veg Biryani", foodType: "Veg", category: "Restaurant" },
  { title: "Lunch Buffet Surplus", foodType: "Mixed", category: "Restaurant" },
  { title: "Bakery Items (Fresh)", foodType: "Bakery", category: "Cafe" },
  { title: "Event Dinner Surplus", foodType: "Non-Veg", category: "Event" },
  { title: "Mixed Meal Boxes", foodType: "Mixed", category: "Event" },
  { title: "Chapati and Dal", foodType: "Veg", category: "Individual" },
  { title: "Packaged Snacks", foodType: "Packaged", category: "Cafe" },
  { title: "Chicken Curry and Rice", foodType: "Non-Veg", category: "Restaurant" },
];

function statusPlan(i: number) {
  if (i < 4) return { donation: "completed", request: "completed" } as const;
  if (i < 7) return { donation: "picked_up", request: "picked_up" } as const;
  if (i < 11) return { donation: "accepted", request: "accepted" } as const;
  if (i < 15) return { donation: "requested", request: "requested" } as const;
  if (i < 20) return { donation: "available", request: "declined" } as const;
  if (i < 28) return { donation: "available", request: null } as const;
  if (i === 28) return { donation: "expired", request: null } as const;
  return { donation: "cancelled", request: null } as const;
}

async function main() {
  await connectDB();
  await User.deleteMany({});
  await NGOProfile.deleteMany({});
  await Donation.deleteMany({});
  await RequestModel.deleteMany({});
  await Notification.deleteMany({});
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const admin = await User.create({ name: "FoodLoop Admin", email: "admin@foodloop.dev", passwordHash, role: "admin", isVerified: true });

  const donors = await User.create(
    DONORS.map((d) => ({
      name: d.name,
      email: d.email,
      passwordHash,
      role: "donor" as const,
      organization: d.organization,
      phone: `+91 98${between(10000000, 99999999)}`,
      address: `${pick(d.city.areas)}, ${d.city.name}`,
      location: pointIn(d.city),
      isVerified: true,
    })),
  );

  const ngos = await User.create(
    NGOS.map((n) => ({
      name: n.name,
      email: n.email,
      passwordHash,
      role: "ngo" as const,
      organization: n.name,
      phone: `+91 99${between(10000000, 99999999)}`,
      address: `${pick(n.city.areas)}, ${n.city.name}`,
      location: pointIn(n.city),
      isVerified: n.status === "verified",
    })),
  );

  await NGOProfile.create(
    ngos.map((u, i) => ({
      user: u._id,
      registrationNumber: NGOS[i].reg,
      servesPeople: NGOS[i].serves,
      serviceArea: NGOS[i].city.name,
      verificationStatus: NGOS[i].status,
    })),
  );

  const now = Date.now();
  const requests: Record<string, unknown>[] = [];
  const notifications: Record<string, unknown>[] = [];
  const createdDonations: { id: Types.ObjectId; donor: Types.ObjectId; title: string }[] = [];

  for (let i = 0; i < 30; i++) {
    const plan = statusPlan(i);
    const donorIdx = i % donors.length;
    const donor = donors[donorIdx];
    const city = DONORS[donorIdx].city;
    const dish = pick(DISHES);
    const meals = between(15, 120);
    const past = plan.donation === "completed" || plan.donation === "picked_up" || plan.donation === "expired";
    const createdAt = new Date(now - (past ? between(1, 27) : between(0, 2)) * DAY - between(0, 12) * HOUR);
    const windowStart = new Date(createdAt.getTime() + 1 * HOUR);
    const expiresAt = past ? new Date(createdAt.getTime() + between(4, 10) * HOUR) : new Date(now + between(3, 36) * HOUR);
    const windowEnd = new Date(Math.min(expiresAt.getTime() - HOUR, windowStart.getTime() + 4 * HOUR));

    const donation = await Donation.create({
      donor: donor._id,
      title: `${dish.title} (${meals} meals)`,
      foodType: dish.foodType,
      category: dish.category,
      quantityMeals: meals,
      quantityKg: Math.round(meals * IMPACT_ESTIMATES.KG_PER_MEAL),
      images: [],
      description: `Freshly prepared ${dish.title.toLowerCase()} from ${DONORS[donorIdx].organization}. Hygienically packed and ready for pickup.`,
      pickupAddress: `${pick(city.areas)}, ${city.name}`,
      location: pointIn(city),
      pickupWindowStart: windowStart,
      pickupWindowEnd: windowEnd,
      expiresAt,
      status: plan.donation,
      createdAt,
      updatedAt: createdAt,
    });
    createdDonations.push({ id: donation._id, donor: donor._id, title: donation.title });

    if (plan.request) {
      const ngo = ngos[i % 3];
      const t0 = new Date(createdAt.getTime() + 2 * HOUR);
      const at = (h: number) => new Date(t0.getTime() + h * HOUR);
      requests.push({
        donation: donation._id,
        ngo: ngo._id,
        status: plan.request,
        note: "We can collect within the pickup window.",
        deliveryMode: i % 2 === 0 ? "pickup" : "delivery",
        requestedAt: t0,
        acceptedAt: ["accepted", "picked_up", "completed"].includes(plan.request) ? at(0.5) : undefined,
        pickedUpAt: ["picked_up", "completed"].includes(plan.request) ? at(1.5) : undefined,
        completedAt: plan.request === "completed" ? at(3) : undefined,
        declinedAt: plan.request === "declined" ? at(0.7) : undefined,
        createdAt: t0,
        updatedAt: t0,
      });
      notifications.push({
        user: donor._id,
        type: "request_received",
        message: `${ngo.name} requested "${donation.title}"`,
        read: plan.request !== "requested",
        link: "/requests",
      });
    }
  }

  await RequestModel.create(requests);
  await Notification.create(notifications);

  console.log(
    `Seeded: 1 admin, ${donors.length} donors, ${ngos.length} NGOs, ${createdDonations.length} donations, ${requests.length} requests.`,
  );
  console.log(`Login with any seeded email (admin@foodloop.dev, andhra@foodloop.dev, hope@foodloop.dev) and password: ${PASSWORD}`);
  void admin;
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
