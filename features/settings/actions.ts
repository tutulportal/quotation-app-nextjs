"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getSettings() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          id: 1,
          companyName: "Tech World BD",
          address: "Shop-1015, Level-10, ECS Computer City Center (Multiplan Center), New Elephant Road, Dhaka - 1205",
          email: "techworldbd2022@gmail.com",
          phone: "01850-158889",
          website: "www.techworld-bd.com",
        },
      });
    }

    return settings;
  } catch (error) {
    console.error("Failed to fetch settings:", error);
    throw new Error("Failed to fetch settings");
  }
}

export async function updateSettings(data: {
  companyName: string;
  address: string;
  email: string;
  phone: string;
  website: string;
}) {
  try {
    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: {
        companyName: data.companyName.trim(),
        address: data.address.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        website: data.website.trim(),
      },
      create: {
        id: 1,
        companyName: data.companyName.trim(),
        address: data.address.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        website: data.website.trim(),
      },
    });
    revalidatePath("/settings");
    revalidatePath("/quotations");
    return settings;
  } catch (error) {
    console.error("Failed to update settings:", error);
    throw new Error("Failed to update settings");
  }
}
