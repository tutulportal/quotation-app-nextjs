const fs = require("fs");
const path = require("path");

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  let entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    if (entry.name === "node_modules") continue; // Skip node_modules recursively to prevent copying Windows binaries and EPERM errors
    
    let srcPath = path.join(src, entry.name);
    let destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function main() {
  console.log("--------------------------------------------------");
  console.log("Preparing cPanel Deployment Package...");
  console.log("--------------------------------------------------");
  
  const deployDir = path.join(process.cwd(), "cpanel-deploy");
  
  // Clean previous deploy folder
  if (fs.existsSync(deployDir)) {
    fs.rmSync(deployDir, { recursive: true, force: true });
  }
  fs.mkdirSync(deployDir);

  // 1. Copy standalone server files
  const standaloneDir = path.join(process.cwd(), ".next", "standalone");
  if (!fs.existsSync(standaloneDir)) {
    console.error("Error: Standalone build not found. Please run 'npm run build' first.");
    process.exit(1);
  }
  
  // Copy everything from standalone except node_modules
  const standaloneEntries = fs.readdirSync(standaloneDir);
  for (let entry of standaloneEntries) {
    if (entry === "node_modules") continue; // Exclude node_modules (needs to compile natively on Linux cPanel)
    const srcPath = path.join(standaloneDir, entry);
    const destPath = path.join(deployDir, entry);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
  console.log("✓ Copied standalone server configurations.");

  // 2. Copy static files (.next/static) to standalone's .next/static
  const srcStatic = path.join(process.cwd(), ".next", "static");
  const destStatic = path.join(deployDir, ".next", "static");
  if (fs.existsSync(srcStatic)) {
    copyDirSync(srcStatic, destStatic);
    console.log("✓ Copied static styles & script assets.");
  }

  // 3. Copy public assets folder (images, logos, etc.)
  const srcPublic = path.join(process.cwd(), "public");
  const destPublic = path.join(deployDir, "public");
  if (fs.existsSync(srcPublic)) {
    copyDirSync(srcPublic, destPublic);
    console.log("✓ Copied public assets folder.");
  }

  // 4. Copy prisma schema (optional but recommended for updates)
  const srcPrisma = path.join(process.cwd(), "prisma");
  const destPrisma = path.join(deployDir, "prisma");
  if (fs.existsSync(srcPrisma)) {
    copyDirSync(srcPrisma, destPrisma);
    console.log("✓ Copied Prisma schema.");
  }

  console.log("--------------------------------------------------");
  console.log("Package Prepared Successfully!");
  console.log("--------------------------------------------------");
  console.log(`Target folder: ${deployDir}`);
  console.log("\nNext Steps for Deployment:");
  console.log("1. Zip the contents of the 'cpanel-deploy' directory.");
  console.log("2. Upload and extract that zip file into your cPanel Node.js Application root folder.");
  console.log("3. In cPanel's Setup Node.js App page, click 'NPM Install' or 'Run JS Install'. This automatically installs and compiles all dependencies (better-sqlite3, Prisma, etc.) natively for the cPanel Linux system.");
  console.log("4. Set 'server.js' as your application startup file.");
  console.log("5. Click 'Start App' and enjoy your live site!");
  console.log("--------------------------------------------------");
}

main().catch(err => {
  console.error("Packaging failed:", err);
});
