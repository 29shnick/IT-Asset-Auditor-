import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FleetHealth } from '../types';

export function generatePdfReport(healthData: FleetHealth) {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('IT Fleet Health Report', 14, 22);

  // Date
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

  // Summary
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text('Executive Summary', 14, 45);

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.text(`Total Assets: ${healthData.total}`, 14, 55);
  doc.text(`Healthy (In Warranty): ${healthData.healthy}`, 14, 62);
  doc.text(`Expiring Soon (< 90 days): ${healthData.expiringSoon}`, 14, 69);
  
  doc.setTextColor(220, 38, 38); // Red for overdue
  doc.text(`Overdue for Upgrade: ${healthData.overdue}`, 14, 76);

  // Overdue Table
  const overdueAssets = healthData.assets.filter(a => a.status === 'Overdue');

  if (overdueAssets.length > 0) {
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Action Required: Overdue Assets', 14, 95);

    const tableData = overdueAssets.map(a => [
      a.assetTag,
      a.model,
      a.assignedTo,
      a.purchaseDate,
      a.warrantyExpiration,
      `${Math.abs(a.daysUntilExpiration)} days ago`
    ]);

    autoTable(doc, {
      startY: 100,
      head: [['Asset Tag', 'Model', 'Assigned To', 'Purchased', 'Expired', 'Overdue By']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [220, 38, 38] },
      styles: { fontSize: 9 }
    });
  } else {
    doc.setFontSize(12);
    doc.setTextColor(22, 163, 74); // Green
    doc.text('Great news! No assets are currently overdue for an upgrade.', 14, 95);
  }

  // Save the PDF
  doc.save('IT_Fleet_Health_Report.pdf');
}
