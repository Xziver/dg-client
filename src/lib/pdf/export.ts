import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export type PdfExportMode = "FULL" | "PUBLIC" | "SWAP";

interface ExportOptions {
  /** The HTML element to capture */
  element: HTMLElement;
  /** Output file name (without .pdf) */
  fileName: string;
  /** Export mode determines what content is shown */
  mode: PdfExportMode;
}

/**
 * Export an HTML element as a PDF using html2canvas + jsPDF.
 *
 * Workflow:
 * 1. Capture the element as a canvas at 2x resolution
 * 2. Convert to JPEG image
 * 3. Calculate multi-page A4 layout
 * 4. Generate PDF and trigger download (or return blob for Tauri save)
 */
export async function exportToPdf({
  element,
  fileName,
}: ExportOptions): Promise<Blob> {
  // Force element to expand for capture
  const originalOverflow = element.style.overflow;
  const originalHeight = element.style.height;
  element.style.overflow = "visible";
  element.style.height = "auto";

  // Expand textareas
  const textareas = element.querySelectorAll("textarea");
  const originalTextareaStyles: { overflow: string; height: string }[] = [];
  textareas.forEach((ta) => {
    originalTextareaStyles.push({
      overflow: ta.style.overflow,
      height: ta.style.height,
    });
    ta.style.overflow = "visible";
    ta.style.height = `${ta.scrollHeight}px`;
  });

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#141414",
      width: 1080,
      windowWidth: 1080,
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.92);
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // First page
    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Additional pages
    while (heightLeft > 0) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    const blob = pdf.output("blob");
    // Also trigger browser download
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName}.pdf`;
    link.click();
    URL.revokeObjectURL(url);

    return blob;
  } finally {
    // Restore original styles
    element.style.overflow = originalOverflow;
    element.style.height = originalHeight;
    textareas.forEach((ta, i) => {
      const orig = originalTextareaStyles[i]!;
      ta.style.overflow = orig.overflow;
      ta.style.height = orig.height;
    });
  }
}
