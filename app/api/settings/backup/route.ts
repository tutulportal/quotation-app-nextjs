import { NextResponse, NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // 1. Verify user authentication & admin role
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // 2. Parse filename parameter
    const { searchParams } = new URL(req.url);
    const filename = searchParams.get("filename");

    if (!filename) {
      return new NextResponse("Bad Request: Filename required", { status: 400 });
    }

    // 3. Resolve path and protect against directory traversal
    const safeFilename = path.basename(filename);
    const filePath = path.join(process.cwd(), "backups", safeFilename);

    if (!fs.existsSync(filePath)) {
      return new NextResponse("Not Found: Backup file not found", { status: 404 });
    }

    // 4. Read the file buffer
    const fileBuffer = fs.readFileSync(filePath);
    const stats = fs.statSync(filePath);

    // 5. Respond with downloadable content headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/x-sqlite3",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
        "Content-Length": stats.size.toString(),
      },
    });
  } catch (error) {
    console.error("Backup download route error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
