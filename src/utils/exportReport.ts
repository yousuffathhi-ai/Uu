import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BAG_SIZES,
  BAG_SIZE_MAP,
  BagSizeId,
  CounterState,
  PAYMENT_TIERS,
  formatRs,
} from '../types/counter';

export interface ComputedSummary {
  bagSizeCounts: Record<BagSizeId, number>;
  totalBags: number;
  totalAmount: number;
}

export function computeSummary(state: CounterState): ComputedSummary {
  const bagSizeCounts: Record<BagSizeId, number> = {
    no1: 0,
    no2: 0,
    no3: 0,
    no4: 0,
  };
  let totalBags = 0;
  let totalAmount = 0;

  for (const tier of PAYMENT_TIERS) {
    const count = state.countsByAmount[tier.amount] || 0;
    bagSizeCounts[tier.bagSize] += count;
    totalBags += count;
    totalAmount += count * tier.amount;
  }

  return {bagSizeCounts, totalBags, totalAmount};
}

function getFileDateStamp(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}-${hh}${min}`;
}

export function generatePDFReport(state: CounterState): void {
  const now = new Date();
  const summary = computeSummary(state);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;

  // Report Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('Narsa Bag Distribution Report', marginX, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text('Puliyam Pokkar Appa Kaburadi', marginX, 26.5);

  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  doc.text(`Generated: ${dateStr} at ${timeStr}`, marginX, 32.5);

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(marginX, 36, pageWidth - marginX, 36);

  // Table 1: Bag Size Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Bag Size Summary', marginX, 44);

  const bagRows = BAG_SIZES.map((size) => [
    size.label,
    size.amountsLabel,
    String(summary.bagSizeCounts[size.id]),
  ]);

  autoTable(doc, {
    startY: 47,
    margin: {left: marginX, right: marginX},
    head: [['Bag Size', 'Payment Tiers', 'Bag Count']],
    body: bagRows,
    foot: [['Grand Total Bags Distributed', '', String(summary.totalBags)]],
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
      halign: 'left',
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 10.5,
    },
    styles: {
      fontSize: 10,
      cellPadding: 3.5,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: {cellWidth: 55, fontStyle: 'bold'},
      1: {cellWidth: 'auto', textColor: [71, 85, 105]},
      2: {cellWidth: 38, halign: 'right', fontStyle: 'bold'},
    },
    didParseCell: (data) => {
      if (data.section === 'head' && data.column.index === 2) {
        data.cell.styles.halign = 'right';
      }
      if (data.section === 'foot' && data.column.index === 2) {
        data.cell.styles.halign = 'right';
      }
    },
  });

  // Get Y after first table
  const afterTable1Y =
    (doc as unknown as {lastAutoTable?: {finalY: number}}).lastAutoTable?.finalY ?? 100;

  // Table 2: Payment Denomination Breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Payment Denomination Breakdown', marginX, afterTable1Y + 12);

  const paymentRows = PAYMENT_TIERS.map((tier) => {
    const count = state.countsByAmount[tier.amount] || 0;
    const subtotal = count * tier.amount;
    return [
      `Rs. ${formatRs(tier.amount)}`,
      BAG_SIZE_MAP[tier.bagSize].label,
      String(count),
      `Rs. ${formatRs(subtotal)}`,
    ];
  });

  autoTable(doc, {
    startY: afterTable1Y + 15,
    margin: {left: marginX, right: marginX},
    head: [['Payment Tier', 'Assigned Bag Size', 'Count', 'Subtotal (Rs.)']],
    body: paymentRows,
    foot: [
      [
        'Grand Total Payment Amount',
        '',
        String(summary.totalBags),
        `Rs. ${formatRs(summary.totalAmount)}`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 10.5,
    },
    styles: {
      fontSize: 10,
      cellPadding: 3.5,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: {cellWidth: 42, fontStyle: 'bold'},
      1: {cellWidth: 'auto'},
      2: {cellWidth: 28, halign: 'right'},
      3: {cellWidth: 48, halign: 'right', fontStyle: 'bold'},
    },
    didParseCell: (data) => {
      if (
        (data.section === 'head' || data.section === 'foot') &&
        (data.column.index === 2 || data.column.index === 3)
      ) {
        data.cell.styles.halign = 'right';
      }
    },
  });

  // Footer Signature Space
  const sigY = Math.max(
    ((doc as unknown as {lastAutoTable?: {finalY: number}}).lastAutoTable?.finalY ?? 190) + 28,
    pageHeight - 36
  );

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.35);
  doc.line(marginX, sigY, marginX + 68, sigY);
  doc.line(pageWidth - marginX - 55, sigY, pageWidth - marginX, sigY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Prepared By / Signature', marginX, sigY + 5);
  doc.text('Verified By / Date', pageWidth - marginX - 55, sigY + 5);

  doc.save(`narsa-bag-report-${getFileDateStamp(now)}.pdf`);
}

export function buildTextSummary(state: CounterState): string {
  const now = new Date();
  const summary = computeSummary(state);
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const bagLines = BAG_SIZES.map(
    (s) => `- ${s.label}: ${summary.bagSizeCounts[s.id]}`
  ).join('\n');

  const tierLines = PAYMENT_TIERS.map((tier) => {
    const count = state.countsByAmount[tier.amount] || 0;
    const subtotal = count * tier.amount;
    return `- Rs. ${formatRs(tier.amount)} x ${count} = Rs. ${formatRs(subtotal)}`;
  }).join('\n');

  return [
    '*Narsa Bag Distribution Summary*',
    'Puliyam Pokkar Appa Kaburadi',
    `Date: ${dateStr}, ${timeStr}`,
    '',
    '*Bag Size Totals:*',
    bagLines,
    `*Total Bags Distributed: ${summary.totalBags}*`,
    '',
    '*Payment Breakdown:*',
    tierLines,
    `*Total Payment Amount: Rs. ${formatRs(summary.totalAmount)}*`,
  ].join('\n');
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCSVLogs(state: CounterState): void {
  const now = new Date();
  const summary = computeSummary(state);

  const lines: string[] = [];
  lines.push('Narsa Bag Distribution Session Export,Puliyam Pokkar Appa Kaburadi');
  lines.push(`Exported At,${escapeCsvCell(now.toLocaleString('en-IN'))}`);
  lines.push('');
  lines.push('BAG SIZE SUMMARY');
  lines.push('Bag Size,Payment Tiers,Count');
  for (const size of BAG_SIZES) {
    lines.push(
      [
        escapeCsvCell(size.label),
        escapeCsvCell(size.amountsLabel),
        summary.bagSizeCounts[size.id],
      ].join(',')
    );
  }
  lines.push(`Total Bags Distributed,,${summary.totalBags}`);
  lines.push('');
  lines.push('PAYMENT DENOMINATION BREAKDOWN');
  lines.push('Payment Tier (Rs.),Assigned Bag Size,Count,Subtotal (Rs.)');
  for (const tier of PAYMENT_TIERS) {
    const count = state.countsByAmount[tier.amount] || 0;
    lines.push(
      [
        tier.amount,
        escapeCsvCell(BAG_SIZE_MAP[tier.bagSize].label),
        count,
        count * tier.amount,
      ].join(',')
    );
  }
  lines.push(`Grand Total Payment (Rs.),,${summary.totalBags},${summary.totalAmount}`);
  lines.push('');
  lines.push('ACTIVITY LOG (NEWEST FIRST)');
  lines.push('Entry #,Date,Time,Amount (Rs.),Bag Size');

  state.logs.forEach((entry, idx) => {
    const d = new Date(entry.timestamp);
    const entryNum = state.logs.length - idx;
    lines.push(
      [
        entryNum,
        escapeCsvCell(d.toLocaleDateString('en-IN')),
        escapeCsvCell(
          d.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          })
        ),
        entry.amount,
        escapeCsvCell(BAG_SIZE_MAP[entry.bagSize].label),
      ].join(',')
    );
  });

  const csvContent = lines.join('\n');
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `narsa-bag-log-${getFileDateStamp(now)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
