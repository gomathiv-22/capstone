
import { connectDB, disconnectDB } from "../config/db.js";
import User from "../models/User.js";
import Service from "../models/Service.js";
import Booking from "../models/Booking.js";

async function seed() {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log("Connected to MongoDB. Starting seed...");

    // Clear existing project data
    await Promise.all([
      User.deleteMany({}),
      Service.deleteMany({}),
      Booking.deleteMany({})
    ]);

    console.log("Existing data cleared.");

    // Create demo users
    await User.create([
      {
        name: "Demo Admin",
        email: "admin@example.com",
        password: "AdminPass123!",
        role: "admin"
      },
      {
        name: "Demo Customer",
        email: "customer@example.com",
        password: "CustomerPass123!",
        role: "customer"
      }
    ]);

    console.log("Demo users created.");

    // Create demo services
    await Service.create([
      {
        name: "AC Inspection",
        description:
          "Inspection and basic troubleshooting for air conditioners.",
        category: "hvac",
        price: 499,
        durationMinutes: 45
      },
      {
        name: "Pipe Leak Repair",
        description:
          "Inspection and repair of common household pipe leaks.",
        category: "plumbing",
        price: 699,
        durationMinutes: 60
      },
      {
        name: "Electrical Safety Check",
        description:
          "Basic household switchboard and wiring inspection.",
        category: "electrical",
        price: 599,
        durationMinutes: 45
      },
      {
        name: "Home Deep Cleaning",
        description:
          "A focused deep clean for common living areas.",
        category: "cleaning",
        price: 1499,
        durationMinutes: 120
      },
      {
        name: "Appliance Diagnosis",
        description:
          "Diagnosis of common household appliance issues.",
        category: "appliance",
        price: 399,
        durationMinutes: 30
      }
    ]);

    console.log("Demo services created.");
    console.log("==================================");
    console.log("SEED COMPLETED SUCCESSFULLY");
    console.log("==================================");
    console.log("Admin email: admin@example.com");
    console.log("Customer email: customer@example.com");
    console.log("Demo password: Use the password set in this seed file.");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    // Close MongoDB connection
    await disconnectDB();
  }
}

seed();
