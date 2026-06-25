"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Edit2, 
  Copy, 
  Loader2, 
  Mail, 
  Phone, 
  Globe, 
  MapPin,
  CheckCircle,
  FileText
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { cloneQuotation } from "@/features/quotations/actions";
// Dynamically imported on client-side

interface QuotationPreviewProps {
  quotation: any;
  settings: any;
}

export default function QuotationPreview({ quotation, settings }: QuotationPreviewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [pdfLoading, setPdfLoading] = useState(false);
  const [cloneLoading, setCloneLoading] = useState(false);
  const [isPadMode, setIsPadMode] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    const element = document.getElementById("quotation-print-area");
    if (!element) {
      showToast("Quotation print area not found", "error");
      setPdfLoading(false);
      return;
    }

    try {
      // Safe import of client-only modules with robust resolution fallbacks
      const jspdfModule = await import("jspdf");
      let jsPDFConstructor = jspdfModule.default || jspdfModule.jsPDF || jspdfModule;
      if (jsPDFConstructor && (jsPDFConstructor as any).default) {
        jsPDFConstructor = (jsPDFConstructor as any).default;
      }

      const html2canvasModule = await import("html2canvas-pro");
      let html2canvasConstructor = html2canvasModule.default || html2canvasModule;
      if (html2canvasConstructor && (html2canvasConstructor as any).default) {
        html2canvasConstructor = (html2canvasConstructor as any).default;
      }

      if (typeof jsPDFConstructor !== "function" || typeof html2canvasConstructor !== "function") {
        throw new Error("PDF generator modules did not load correctly. Please refresh and try again.");
      }

      // Save current scroll position
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;
      
      // Scroll to top to prevent html2canvas clipping bugs
      window.scrollTo(0, 0);

      // Temporarily remove border and shadow for PDF capture to avoid black/grey margins on sheet
      element.classList.remove("border", "border-zinc-250", "shadow-lg");

      // Create a canvas representation of our A4 element
      const canvas = await (html2canvasConstructor as any)(element, {
        scale: 2, // Double resolution for crystal-clear text
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      // Restore border and shadow classes
      element.classList.add("border", "border-zinc-250", "shadow-lg");

      // Restore scroll position
      window.scrollTo(scrollX, scrollY);

      const imgData = canvas.toDataURL("image/png");
      const pdf = new (jsPDFConstructor as any)("p", "mm", "a4");
      
      const imgWidth = 210; // A4 Width in mm
      const pageHeight = 297; // A4 Height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let finalWidth = imgWidth;
      let finalHeight = imgHeight;
      let xOffset = 0;
      let yOffset = 0;

      // If the height of the generated content exceeds A4 height, scale it down to fit page 1
      if (imgHeight > pageHeight) {
        const ratio = pageHeight / imgHeight;
        finalHeight = pageHeight;
        finalWidth = imgWidth * ratio;
        // Center horizontally
        xOffset = (imgWidth - finalWidth) / 2;
      }

      pdf.addImage(imgData, "PNG", xOffset, yOffset, finalWidth, finalHeight);
      pdf.save(`Quotation-${quotation.quotationNumber}.pdf`);
      showToast("PDF downloaded successfully", "success");
    } catch (error: any) {
      console.error("Failed to generate PDF:", error);
      showToast(`Failed to generate PDF: ${error?.message || String(error)}`, "error");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleClone = async () => {
    setCloneLoading(true);
    try {
      const cloned = await cloneQuotation(quotation.id);
      showToast("Quotation cloned successfully! Opening draft in edit mode...", "success");
      router.push(`/quotations/edit/${cloned.id}`);
      router.refresh();
    } catch (error: any) {
      showToast(error.message || "Failed to clone quotation", "error");
    } finally {
      setCloneLoading(false);
    }
  };

  const formatBDT = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted}/=`;
  };

  // Dynamic spacing and scaling calculations (to bypass Tailwind rem variables and ensure page fitting)
  const itemCount = quotation.items.length;
  let containerPadding = "20mm";
  let cellPaddingTopBottom = "8px";
  let cellPaddingLeftRight = "12px";
  let sectionSpacing = "24px";
  let fontSize = "12px";
  let signatureMarginTop = "48px";
  let cardPadding = "16px";

  if (itemCount > 20) {
    fontSize = "10px";
    containerPadding = "10mm";
    cellPaddingTopBottom = "4px";
    cellPaddingLeftRight = "8px";
    sectionSpacing = "12px";
    signatureMarginTop = "20px";
    cardPadding = "8px";
  } else if (itemCount > 14) {
    fontSize = "11px";
    containerPadding = "12mm";
    cellPaddingTopBottom = "5px";
    cellPaddingLeftRight = "10px";
    sectionSpacing = "16px";
    signatureMarginTop = "28px";
    cardPadding = "10px";
  } else if (itemCount > 9) {
    fontSize = "12px";
    containerPadding = "15mm";
    cellPaddingTopBottom = "6px";
    cellPaddingLeftRight = "12px";
    sectionSpacing = "20px";
    signatureMarginTop = "36px";
    cardPadding = "12px";
  }

  if (isPadMode) {
    // Further compress to make room for 2.65in spacer
    if (itemCount > 14) {
      fontSize = "9px";
      containerPadding = "8mm";
      cellPaddingTopBottom = "3px";
      cellPaddingLeftRight = "6px";
      sectionSpacing = "10px";
      signatureMarginTop = "12px";
      cardPadding = "6px";
    } else if (itemCount > 9) {
      fontSize = "10px";
      containerPadding = "10mm";
      cellPaddingTopBottom = "4px";
      cellPaddingLeftRight = "8px";
      sectionSpacing = "12px";
      signatureMarginTop = "18px";
      cardPadding = "8px";
    } else {
      fontSize = "11px";
      containerPadding = "12mm";
      cellPaddingTopBottom = "5px";
      cellPaddingLeftRight = "10px";
      sectionSpacing = "16px";
      signatureMarginTop = "24px";
      cardPadding = "10px";
    }
  }

  return (
    <div className="space-y-6">
      {/* Action Toolbar - Not printed */}
      <div className="no-print bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/quotations"
            className="inline-flex items-center gap-2 px-3 py-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to list
          </Link>

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 shadow-sm">
            <input
              type="checkbox"
              checked={isPadMode}
              onChange={(e) => setIsPadMode(e.target.checked)}
              className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4 cursor-pointer"
            />
            Print on Official Pad
          </label>
        </div>

        <div className="flex items-center gap-2">
          {/* Edit */}
          <Link
            href={`/quotations/edit/${quotation.id}`}
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm font-semibold rounded-lg transition-all"
          >
            <Edit2 className="h-4 w-4" />
            Edit
          </Link>

          {/* Clone */}
          <button
            onClick={handleClone}
            disabled={cloneLoading}
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-355 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm font-semibold rounded-lg transition-all disabled:opacity-50"
          >
            {cloneLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            Clone Quotation
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={pdfLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-850 dark:text-zinc-200 text-sm font-semibold rounded-lg transition-all disabled:opacity-50"
          >
            {pdfLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </button>

          {/* Print */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white text-sm font-semibold rounded-lg transition-all shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Print Quotation
          </button>
        </div>
      </div>

      {/* A4 Paper Canvas Container */}
      <div className="flex justify-center bg-zinc-100 dark:bg-zinc-950 p-2 sm:p-6 overflow-x-auto rounded-xl print:block print:overflow-visible print:bg-transparent print:p-0 print:border-none print:shadow-none">
        <div
          id="quotation-print-area"
          className="print-container w-[210mm] min-h-[297mm] bg-white text-zinc-900 border border-zinc-250 shadow-lg flex flex-col justify-between font-sans shrink-0 print:border-none print:shadow-none"
          style={{
            padding: containerPadding,
            fontSize: fontSize,
            width: "210mm",
            minHeight: "297mm",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "between",
          } as React.CSSProperties}
        >
          {/* Header & Body Container */}
          <div className="flex flex-col animate-none" style={{ gap: sectionSpacing }}>
            {/* Pad Mode Blank Space */}
            {isPadMode ? (
              <div style={{ height: "2.65in" }} className="w-full shrink-0 animate-none" />
            ) : (
              /* 1. Company Information / Header */
              <div 
                className="flex flex-row justify-between items-start border-b border-zinc-200"
                style={{ paddingBottom: `calc(${sectionSpacing} * 0.7)` }}
              >
                <div className="flex flex-col animate-none" style={{ gap: "4px" }}>
                  <h1 className="text-2xl font-black uppercase tracking-wider text-zinc-950">
                    {settings.companyName}
                  </h1>
                  <p className="text-xs text-zinc-500 max-w-sm whitespace-pre-wrap leading-relaxed">
                    {settings.address}
                  </p>
                </div>

                {/* Company Details (Right side) */}
                <div className="flex flex-col text-right text-xs text-zinc-600" style={{ gap: "4px" }}>
                  {settings.phone && (
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="font-semibold text-zinc-800">Phone:</span>
                      <span>{settings.phone}</span>
                    </div>
                  )}
                  {settings.email && (
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="font-semibold text-zinc-800">Email:</span>
                      <span className="lowercase">{settings.email}</span>
                    </div>
                  )}
                  {settings.website && (
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="font-semibold text-zinc-800">Web:</span>
                      <span>{settings.website}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Document Title, Number & Date Row */}
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-zinc-900 uppercase">
                  Quotation
                </h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <span 
                    className="text-[10px] uppercase font-bold text-zinc-450 bg-zinc-100 rounded border border-zinc-200"
                    style={{ padding: "2px 8px" }}
                  >
                    {quotation.status === "DRAFT" ? "Draft" : "Final"}
                  </span>
                </div>
              </div>

              <div className="text-right flex flex-col text-xs" style={{ gap: "4px" }}>
                <div className="flex justify-end gap-2">
                  <span className="text-zinc-500 font-semibold">Quote Number:</span>
                  <span className="font-mono font-bold text-zinc-950">{quotation.quotationNumber}</span>
                </div>
                <div className="flex justify-end gap-2">
                  <span className="text-zinc-500 font-semibold">Date:</span>
                  <span className="font-medium text-zinc-950">
                    {new Date(quotation.quotationDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Customer Information */}
            <div 
              className="customer-info-box bg-zinc-50 rounded-lg border border-zinc-150 flex flex-col"
              style={{ 
                padding: cardPadding,
                gap: `calc(${cardPadding} * 0.6)` 
              }}
            >
              <h3 
                className="text-[10px] uppercase tracking-wider font-bold text-zinc-450 border-b border-zinc-200"
                style={{ paddingBottom: `calc(${cardPadding} * 0.3)` }}
              >
                Bill To Customer
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex flex-col" style={{ gap: "4px" }}>
                  <div className="font-bold text-sm text-zinc-950">{quotation.customer.name}</div>
                  {quotation.customer.address && (
                    <div className="flex items-start gap-1.5 text-zinc-600 leading-relaxed" style={{ marginTop: "4px" }}>
                      <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0 mt-0.5" />
                      <span>{quotation.customer.address}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col text-right items-end" style={{ gap: "4px" }}>
                  <div className="flex items-center justify-end gap-1.5 text-zinc-650">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    <span>{quotation.customer.phone}</span>
                  </div>
                  {quotation.customer.email && (
                    <div className="flex items-center justify-end gap-1.5 text-zinc-600">
                      <Mail className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{quotation.customer.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Quotation Item Table */}
            <div>
              <table className="w-full text-left border-collapse text-xs" style={{ width: "100%", tableLayout: "fixed" }}>
                <thead>
                  <tr className="border-y border-zinc-300 bg-zinc-50 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">
                    <th 
                      style={{ 
                        width: "40px", 
                        textAlign: "center", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      #
                    </th>
                    <th 
                      style={{ 
                        width: "120px", 
                        textAlign: "left", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      Category
                    </th>
                    <th 
                      style={{ 
                        width: "auto", 
                        textAlign: "left", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      Item Description
                    </th>
                    <th 
                      style={{ 
                        width: "50px", 
                        textAlign: "center", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      Qty
                    </th>
                    <th 
                      style={{ 
                        width: "100px", 
                        textAlign: "right", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      Unit Price
                    </th>
                    <th 
                      style={{ 
                        width: "100px", 
                        textAlign: "right", 
                        paddingTop: cellPaddingTopBottom, 
                        paddingBottom: cellPaddingTopBottom,
                        paddingLeft: cellPaddingLeftRight,
                        paddingRight: cellPaddingLeftRight
                      }}
                    >
                      Total Price
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {quotation.items.map((item: any, i: number) => (
                    <tr key={item.id} className="align-top hover:bg-zinc-50/50 border-b border-zinc-200">
                      <td 
                        className="text-zinc-400 font-medium"
                        style={{ 
                          width: "40px", 
                          textAlign: "center", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {i + 1}
                      </td>
                      <td 
                        className="font-semibold text-zinc-700"
                        style={{ 
                          width: "120px", 
                          textAlign: "left", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {item.category.name}
                      </td>
                      <td 
                        className="text-zinc-950 font-medium whitespace-pre-wrap"
                        style={{ 
                          width: "auto", 
                          textAlign: "left", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {item.productName}
                      </td>
                      <td 
                        className="font-mono font-medium text-zinc-800"
                        style={{ 
                          width: "50px", 
                          textAlign: "center", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {item.qty}
                      </td>
                      <td 
                        className="font-mono text-zinc-800"
                        style={{ 
                          width: "100px", 
                          textAlign: "right", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {formatBDT(item.unitPrice)}
                      </td>
                      <td 
                        className="font-mono font-semibold text-zinc-950"
                        style={{ 
                          width: "100px", 
                          textAlign: "right", 
                          paddingTop: cellPaddingTopBottom, 
                          paddingBottom: cellPaddingTopBottom,
                          paddingLeft: cellPaddingLeftRight,
                          paddingRight: cellPaddingLeftRight
                        }}
                      >
                        {formatBDT(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 5. Pricing Summary Section */}
            <div 
              className="summary-divider flex flex-row justify-between items-start border-t border-zinc-200"
              style={{ 
                paddingTop: `calc(${sectionSpacing} * 0.7)`,
                gap: sectionSpacing 
              }}
            >
              {/* Validity details on bottom left */}
              <div className="flex flex-col flex-1" style={{ gap: `calc(${sectionSpacing} * 0.4)` }}>
                <div 
                  className="validity-box bg-zinc-50 border rounded-lg text-xs flex flex-col"
                  style={{ 
                    padding: cardPadding,
                    gap: "4px"
                  }}
                >
                  <div className="font-bold text-zinc-800">Validity Period:</div>
                  <div className="text-zinc-650 font-semibold">{quotation.validityText}</div>
                </div>
                <div className="text-[10px] text-zinc-450 leading-relaxed max-w-sm">
                  * Prices are subject to change without prior notice depending on market stock availability. This quotation is generated electronically and works as an official offer.
                </div>
              </div>

              {/* Pricing Totals Box (bottom right) */}
              <div 
                className="w-72 flex flex-col text-xs font-semibold text-zinc-600 animate-none"
                style={{ gap: `calc(${cellPaddingTopBottom} * 1.2)` }}
              >
                <div className="flex justify-between items-center">
                  <span>Sub Total</span>
                  <span className="font-mono text-zinc-950">{formatBDT(quotation.subtotal)}</span>
                </div>

                {quotation.vatRate > 0 && (
                  <div className="flex justify-between items-center">
                    <span>VAT ({quotation.vatRate}%)</span>
                    <span className="font-mono text-zinc-950">{formatBDT(quotation.vatAmount)}</span>
                  </div>
                )}

                {quotation.taxRate > 0 && (
                  <div className="flex justify-between items-center">
                    <span>Tax ({quotation.taxRate}%)</span>
                    <span className="font-mono text-zinc-950">{formatBDT(quotation.taxAmount)}</span>
                  </div>
                )}

                {quotation.discount > 0 && (
                  <div className="flex justify-between items-center text-rose-650">
                    <span>Discount</span>
                    <span className="font-mono">- {formatBDT(quotation.discount)}</span>
                  </div>
                )}

                <div 
                  className="summary-divider flex justify-between items-center border-t border-zinc-200 text-sm font-bold text-zinc-950"
                  style={{ paddingTop: `calc(${cellPaddingTopBottom} * 1.2)` }}
                >
                  <span>Grand Total</span>
                  <span className="font-mono text-lg text-zinc-950">{formatBDT(quotation.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 6. Signature Area Footer */}
          <div 
            className="summary-divider flex justify-between items-end border-t border-zinc-200 text-xs"
            style={{ 
              marginTop: signatureMarginTop, 
              paddingTop: `calc(${sectionSpacing} * 1.2)` 
            }}
          >
            <div className="w-48 text-center flex flex-col" style={{ gap: "16px" }}>
              <div 
                className="signature-line border-t border-zinc-400 text-zinc-500 font-semibold uppercase tracking-wider text-[9px]"
                style={{ paddingTop: "6px" }}
              >
                Prepared By
              </div>
            </div>

            <div className="w-48 text-center flex flex-col" style={{ gap: "16px" }}>
              <div 
                className="signature-line border-t border-zinc-400 text-zinc-500 font-semibold uppercase tracking-wider text-[9px]"
                style={{ paddingTop: "6px" }}
              >
                Authorized Signature
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
