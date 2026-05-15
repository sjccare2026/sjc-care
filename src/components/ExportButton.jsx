import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function formatName(r) {
  return r.lastName && r.firstName
    ? `${r.lastName}, ${r.firstName}${r.middleInitial ? ' ' + r.middleInitial + '.' : ''}`
    : r.studentName || '—';
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function toRows(records) {
  return records.map(r => ({
    'Student Name':      formatName(r),
    'Gender':            r.gender || '—',
    'Grade Level':       r.gradeLevel || '—',
    'Section':           r.section || '—',
    'Referral Type':     r.referralType || '—',
    'Counselor':         r.counselor || '—',
    'Concern Type':      r.concernType || '—',
    'Concern Description': r.concernDescription || r.concern || '—',
    'Counselor Notes':   r.notes || '—',
    'Date':              formatDate(r.date),
    'Status':            r.status || '—',
  }));
}

export function exportToExcel(records, filename = 'SJC_Care_Records') {
  const rows  = toRows(records);
  const ws    = XLSX.utils.json_to_sheet(rows);
  const wb    = XLSX.utils.book_new();

  // Column widths
  ws['!cols'] = [
    { wch: 28 }, { wch: 10 }, { wch: 12 }, { wch: 16 },
    { wch: 14 }, { wch: 24 }, { wch: 14 }, { wch: 36 },
    { wch: 36 }, { wch: 14 }, { wch: 10 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Records');
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportToPDF(records, filename = 'SJC_Care_Records') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('SJC Care — Guidance Information System', 14, 14);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Counseling Records Report`, 14, 20);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 25);
  doc.text(`Total Records: ${records.length}`, 14, 30);

  const rows = records.map(r => [
    formatName(r),
    r.gender || '—',
    r.gradeLevel || '—',
    r.section || '—',
    r.referralType || '—',
    r.counselor || '—',
    r.concernType || '—',
    r.concernDescription || r.concern || '—',
    r.notes || '—',
    formatDate(r.date),
    r.status || '—',
  ]);

  autoTable(doc, {
    startY: 35,
    head: [[
      'Student Name', 'Gender', 'Grade', 'Section',
      'Referral', 'Counselor', 'Concern Type',
      'Concern Description', 'Notes', 'Date', 'Status',
    ]],
    body: rows,
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [78, 141, 62],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    alternateRowStyles: { fillColor: [245, 250, 245] },
    columnStyles: {
      0: { cellWidth: 36 },
      1: { cellWidth: 14 },
      2: { cellWidth: 16 },
      3: { cellWidth: 22 },
      4: { cellWidth: 18 },
      5: { cellWidth: 30 },
      6: { cellWidth: 20 },
      7: { cellWidth: 44 },
      8: { cellWidth: 36 },
      9: { cellWidth: 20 },
      10: { cellWidth: 14 },
    },
  });

  doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export default function ExportButton({ records }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => exportToExcel(records)}
        title="Export to Excel"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        Export Excel
      </button>

      <button
        className="btn btn-ghost btn-sm"
        onClick={() => exportToPDF(records)}
        title="Export to PDF"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="9" y1="15" x2="15" y2="15"/>
        </svg>
        Export PDF
      </button>
    </div>
  );
}