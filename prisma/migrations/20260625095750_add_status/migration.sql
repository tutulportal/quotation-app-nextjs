-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Quotation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quotationNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "quotationDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validityText" TEXT NOT NULL DEFAULT 'Quotation Valid For 48 Hours',
    "status" TEXT NOT NULL DEFAULT 'FINAL',
    "subtotal" REAL NOT NULL,
    "vatRate" REAL NOT NULL DEFAULT 0,
    "vatAmount" REAL NOT NULL DEFAULT 0,
    "taxRate" REAL NOT NULL DEFAULT 0,
    "taxAmount" REAL NOT NULL DEFAULT 0,
    "discount" REAL NOT NULL DEFAULT 0,
    "grandTotal" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Quotation_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Quotation" ("createdAt", "customerId", "discount", "grandTotal", "id", "quotationDate", "quotationNumber", "subtotal", "taxAmount", "taxRate", "updatedAt", "validityText", "vatAmount", "vatRate") SELECT "createdAt", "customerId", "discount", "grandTotal", "id", "quotationDate", "quotationNumber", "subtotal", "taxAmount", "taxRate", "updatedAt", "validityText", "vatAmount", "vatRate" FROM "Quotation";
DROP TABLE "Quotation";
ALTER TABLE "new_Quotation" RENAME TO "Quotation";
CREATE UNIQUE INDEX "Quotation_quotationNumber_key" ON "Quotation"("quotationNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
