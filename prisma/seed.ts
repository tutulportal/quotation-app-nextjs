import { prisma } from "../lib/db";
import bcrypt from "bcryptjs";

const DEFAULT_CATEGORIES = [
  "Processor",
  "CPU Cooler",
  "Motherboard",
  "RAM",
  "SSD",
  "HDD",
  "Graphics Card",
  "Power Supply",
  "Casing",
  "Monitor",
  "Keyboard",
  "Mouse",
  "Mouse Pad",
  "UPS",
  "Software",
  "Others",
];

const DEFAULT_PRODUCTS = [
  { category: "Processor", name: "Intel Core i5-13400 Processor", defaultPrice: 23500, description: "10 Cores, 16 Threads, 2.5 GHz Base, 4.6 GHz Turbo" },
  { category: "Processor", name: "AMD Ryzen 5 5600 Processor", defaultPrice: 13800, description: "6 Cores, 12 Threads, 3.5 GHz Base, 4.4 GHz Turbo" },
  { category: "Processor", name: "Intel Core i7-13700K Processor", defaultPrice: 46000, description: "16 Cores, 24 Threads, 3.4 GHz Base, 5.4 GHz Turbo" },
  { category: "CPU Cooler", name: "Deepcool AK400 CPU Cooler", defaultPrice: 2800, description: "Single-tower CPU air cooler" },
  { category: "Motherboard", name: "ASUS Prime B760M-A WIFI Motherboard", defaultPrice: 17500, description: "LGA1700, DDR5, Micro-ATX" },
  { category: "Motherboard", name: "MSI B550M PRO-VDH WIFI Motherboard", defaultPrice: 12800, description: "AM4, DDR4, Micro-ATX" },
  { category: "RAM", name: "Corsair Vengeance LPX 16GB DDR4 3200MHz RAM", defaultPrice: 4500, description: "Desktop Memory Black" },
  { category: "RAM", name: "G.Skill Ripjaws S5 16GB DDR5 5600MHz RAM", defaultPrice: 6500, description: "Desktop Memory Black" },
  { category: "SSD", name: "Samsung 980 Pro 1TB PCIe 4.0 M.2 NVMe SSD", defaultPrice: 11500, description: "Up to 7000MB/s Read" },
  { category: "SSD", name: "Kingston NV2 500GB M.2 NVMe PCIe 4.0 SSD", defaultPrice: 4200, description: "Up to 3500MB/s Read" },
  { category: "HDD", name: "Toshiba P300 1TB 7200RPM Desktop HDD", defaultPrice: 4600, description: "3.5 inch SATA Hard Drive" },
  { category: "Graphics Card", name: "MSI GeForce RTX 3060 Ventus 2X 12GB GPU", defaultPrice: 38500, description: "Dual Fan GDDR6" },
  { category: "Power Supply", name: "Corsair CV650 650W 80 Plus Bronze PSU", defaultPrice: 6200, description: "Non-modular ATX Power Supply" },
  { category: "Casing", name: "Antec AX20 Mid-Tower Gaming Casing", defaultPrice: 3600, description: "Tempered Glass Side Panel, RGB Fans" },
  { category: "Monitor", name: "ASUS VP229HE 21.5\" FHD IPS Monitor", defaultPrice: 13500, description: "75Hz, Eye Care, Frameless" },
  { category: "Keyboard", name: "Logitech K120 USB Keyboard", defaultPrice: 850, description: "Spill-resistant desktop keyboard" },
  { category: "Mouse", name: "Logitech G102 Lightsync Gaming Mouse", defaultPrice: 1950, description: "8000 DPI, RGB Black" },
  { category: "UPS", name: "MaxGreen 650VA Offline UPS", defaultPrice: 3200, description: "Offline UPS with metal body" },
];

async function main() {
  console.log("Seeding started...");

  // 1. Seed Categories
  console.log("Seeding default categories...");
  const categoryMap: { [name: string]: string } = {};
  for (const catName of DEFAULT_CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { name: catName },
      update: {},
      create: { name: catName },
    });
    categoryMap[catName] = category.id;
  }
  console.log(`${DEFAULT_CATEGORIES.length} categories upserted.`);

  // 2. Seed Default Settings
  console.log("Seeding default settings...");
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Tech World BD",
      address: "Shop-1015, Level-10, ECS Computer City Center (Multiplan Center), New Elephant Road, Dhaka - 1205",
      email: "techworldbd2022@gmail.com",
      phone: "01850-158889",
      website: "www.techworld-bd.com",
    },
  });
  console.log("Company settings seeded.");

  // 3. Seed Products
  console.log("Seeding default products...");
  for (const prod of DEFAULT_PRODUCTS) {
    const categoryId = categoryMap[prod.category];
    if (!categoryId) continue;

    // Check if product already exists
    const existing = await prisma.product.findFirst({
      where: { name: prod.name },
    });

    if (!existing) {
      await prisma.product.create({
        data: {
          name: prod.name,
          defaultPrice: prod.defaultPrice,
          description: prod.description,
          categoryId,
        },
      });
    }
  }
  console.log("Mock products seeded.");

  // 4. Seed Default Admin User
  console.log("Seeding default admin user...");
  const hashedPassword = await bcrypt.hash("Twbd@8889", 10);
  await prisma.user.upsert({
    where: { username: "twbd" },
    update: {},
    create: {
      username: "twbd",
      password: hashedPassword,
      role: "admin",
      name: "Tech World BD Admin",
    },
  });
  console.log("Default admin user seeded.");
  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
