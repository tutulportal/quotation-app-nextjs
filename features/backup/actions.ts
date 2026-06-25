"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

// Helper to format date as YYYY-MM-DD_HH-mm-ss
const formatBackupDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${y}-${m}-${d}_${hh}-${mm}-${ss}`;
};

// Helper to get backups directory and ensure it exists
const getBackupsDir = () => {
  const dir = path.join(process.cwd(), "backups");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
};

export async function createBackup() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can create backups.");
  }

  try {
    const dbPath = path.join(process.cwd(), "dev.db");
    if (!fs.existsSync(dbPath)) {
      throw new Error("Database file dev.db not found.");
    }

    const backupsDir = getBackupsDir();
    const filename = `backup-${formatBackupDate(new Date())}.db`;
    const backupPath = path.join(backupsDir, filename);

    // Copy the database file
    fs.copyFileSync(dbPath, backupPath);

    revalidatePath("/settings");
    return { success: true, filename };
  } catch (error: any) {
    console.error("Backup creation error:", error);
    throw new Error(error.message || "Failed to create database backup.");
  }
}

export async function listBackups() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can list backups.");
  }

  try {
    const backupsDir = getBackupsDir();
    const files = fs.readdirSync(backupsDir);

    const list = files
      .filter((file) => file.endsWith(".db"))
      .map((file) => {
        const filePath = path.join(backupsDir, file);
        const stats = fs.statSync(filePath);
        return {
          filename: file,
          size: stats.size,
          createdAt: stats.birthtime || stats.mtime,
        };
      });

    // Sort by newest first
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error: any) {
    console.error("Failed to list backups:", error);
    throw new Error(error.message || "Failed to retrieve backup list.");
  }
}

export async function deleteBackup(filename: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can delete backups.");
  }

  try {
    const safeFilename = path.basename(filename);
    const backupsDir = getBackupsDir();
    const filePath = path.join(backupsDir, safeFilename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    revalidatePath("/settings");
    return { success: true };
  } catch (error: any) {
    console.error("Delete backup error:", error);
    throw new Error(error.message || "Failed to delete backup file.");
  }
}

export async function restoreBackup(filename: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can restore database backups.");
  }

  try {
    const safeFilename = path.basename(filename);
    const backupsDir = getBackupsDir();
    const filePath = path.join(backupsDir, safeFilename);

    if (!fs.existsSync(filePath)) {
      throw new Error("Backup file not found.");
    }

    const dbPath = path.join(process.cwd(), "dev.db");

    // 1. Create safety backup of the current state before replacing
    const safetyFilename = `safety-auto-backup-${formatBackupDate(new Date())}.db`;
    fs.copyFileSync(dbPath, path.join(backupsDir, safetyFilename));

    // 2. Disconnect Prisma
    await prisma.$disconnect();

    // 3. Overwrite the database file
    fs.copyFileSync(filePath, dbPath);

    revalidatePath("/");
    return { success: true, safetyBackup: safetyFilename };
  } catch (error: any) {
    console.error("Restore backup error:", error);
    throw new Error(error.message || "Failed to restore database from backup.");
  }
}

export async function restoreFromUpload(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can restore database from upload.");
  }

  try {
    const file = formData.get("file") as File;
    if (!file) {
      throw new Error("No file uploaded.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const dbPath = path.join(process.cwd(), "dev.db");
    const backupsDir = getBackupsDir();

    // 1. Create safety backup of the current state before replacing
    const safetyFilename = `safety-auto-backup-${formatBackupDate(new Date())}.db`;
    fs.copyFileSync(dbPath, path.join(backupsDir, safetyFilename));

    // 2. Save the uploaded file to backups directory for record keeping
    const recordFilename = `uploaded-backup-${formatBackupDate(new Date())}.db`;
    fs.writeFileSync(path.join(backupsDir, recordFilename), buffer);

    // 3. Disconnect Prisma
    await prisma.$disconnect();

    // 4. Overwrite the database file
    fs.writeFileSync(dbPath, buffer);

    revalidatePath("/");
    return { success: true, safetyBackup: safetyFilename, recordFilename };
  } catch (error: any) {
    console.error("Restore from upload error:", error);
    throw new Error(error.message || "Failed to restore database from uploaded file.");
  }
}
