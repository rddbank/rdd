// Client-side export helpers: CSV, JSON, XLSX (stored zip, no dependencies),
// PNG and JPG (drawn on a canvas, so virtualized tables export every row).

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const FORMAT_MIME = {
  csv: "text/csv;charset=utf-8",
  json: "application/json;charset=utf-8",
  xlsx: XLSX_MIME,
};

const encoder = new TextEncoder();

export function toMatrix(columns, rows) {
  return [
    columns.map((column) => column.label),
    ...rows.map((row) => columns.map((column) => row[column.key] ?? "")),
  ];
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(columns, rows) {
  return toMatrix(columns, rows)
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function toJson(columns, rows) {
  const data = rows.map((row) =>
    Object.fromEntries(
      columns.map((column) => [column.key, row[column.key] ?? null]),
    ),
  );
  return JSON.stringify(data, null, 2);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function columnName(index) {
  let name = "";
  let n = index + 1;

  while (n > 0) {
    const rest = (n - 1) % 26;
    name = String.fromCharCode(65 + rest) + name;
    n = Math.floor((n - 1) / 26);
  }

  return name;
}

function xlsxCell(ref, value, style) {
  const styleAttr = style ? ` s="${style}"` : "";

  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${ref}"${styleAttr}><v>${value}</v></c>`;
  }

  const text = value == null ? "" : String(value);
  if (!text) return `<c r="${ref}"${styleAttr}/>`;

  return `<c r="${ref}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`;
}

function sheetXml(columns, rows) {
  const matrix = toMatrix(columns, rows);
  const widths = columns.map((_, index) => {
    const longest = matrix.reduce(
      (max, row) => Math.max(max, String(row[index] ?? "").length),
      columns[index].label.length,
    );
    return Math.min(Math.max(longest + 2, 10), 48);
  });

  const cols = widths
    .map(
      (width, index) =>
        `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`,
    )
    .join("");

  const body = matrix
    .map((row, rowIndex) => {
      const cells = row
        .map((value, columnIndex) =>
          xlsxCell(
            `${columnName(columnIndex)}${rowIndex + 1}`,
            value,
            rowIndex === 0 ? 1 : 0,
          ),
        )
        .join("");
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${cols}</cols><sheetData>${body}</sheetData></worksheet>`;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);

  for (let i = 0; i < 256; i += 1) {
    let value = i;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[i] = value >>> 0;
  }

  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;

  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function zipStore(files) {
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data =
      typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, name.length, true);
    local.set(name, 30);

    const directory = new Uint8Array(46 + name.length);
    const directoryView = new DataView(directory.buffer);
    directoryView.setUint32(0, 0x02014b50, true);
    directoryView.setUint16(4, 20, true);
    directoryView.setUint16(6, 20, true);
    directoryView.setUint32(16, crc, true);
    directoryView.setUint32(20, data.length, true);
    directoryView.setUint32(24, data.length, true);
    directoryView.setUint16(28, name.length, true);
    directoryView.setUint32(42, offset, true);
    directory.set(name, 46);

    chunks.push(local, data);
    central.push(directory);
    offset += local.length + data.length;
  }

  const centralSize = central.reduce((size, item) => size + item.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);

  return new Blob([...chunks, ...central, end], { type: XLSX_MIME });
}

export function toXlsx(columns, rows) {
  const files = [
    {
      name: "[Content_Types].xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    },
    {
      name: "_rels/.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    },
    {
      name: "xl/workbook.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Export" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    },
    {
      name: "xl/styles.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/></cellXfs></styleSheet>`,
    },
    {
      name: "xl/worksheets/sheet1.xml",
      data: sheetXml(columns, rows),
    },
  ];

  return zipStore(files);
}

const IMAGE_PADDING = 14;
const IMAGE_ROW_HEIGHT = 30;
const IMAGE_HEADER_HEIGHT = 36;
const IMAGE_MAX_ROWS = 500;
const IMAGE_MAX_WIDTH = 2400;

export function toImageBlob(columns, rows, { type = "png", title = "" } = {}) {
  const visibleRows = rows.slice(0, IMAGE_MAX_ROWS);
  const matrix = toMatrix(columns, visibleRows);
  const font = '13px ui-sans-serif, system-ui, "Segoe UI", sans-serif';
  const headerFont = `600 ${font}`;
  const dpr = 2;

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = font;

  const widths = columns.map((column, index) => {
    const longest = matrix.reduce(
      (max, row) =>
        Math.max(max, measure.measureText(String(row[index] ?? "")).width),
      measure.measureText(column.label).width,
    );
    return Math.min(Math.max(Math.ceil(longest) + IMAGE_PADDING * 2, 90), 360);
  });

  const naturalWidth = widths.reduce((sum, width) => sum + width, 0);
  const scale =
    naturalWidth > IMAGE_MAX_WIDTH ? IMAGE_MAX_WIDTH / naturalWidth : 1;
  const tableWidth = Math.round(naturalWidth * scale);
  const scaledWidths = widths.map((width) => Math.round(width * scale));

  const titleHeight = title ? 34 : 0;
  const height =
    titleHeight +
    IMAGE_HEADER_HEIGHT +
    visibleRows.length * IMAGE_ROW_HEIGHT +
    (rows.length > visibleRows.length ? IMAGE_ROW_HEIGHT : 0) +
    1;

  const canvas = document.createElement("canvas");
  canvas.width = tableWidth * dpr;
  canvas.height = height * dpr;

  const context = canvas.getContext("2d");
  context.scale(dpr, dpr);
  context.textBaseline = "middle";

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, tableWidth, height);

  if (title) {
    context.fillStyle = "#18181b";
    context.font = `600 14px ui-sans-serif, system-ui, "Segoe UI", sans-serif`;
    context.fillText(title, IMAGE_PADDING, titleHeight / 2 + 2);
  }

  let top = titleHeight;

  context.fillStyle = "#f4f4f5";
  context.fillRect(0, top, tableWidth, IMAGE_HEADER_HEIGHT);

  const drawRow = (row, rowTop, isHeader) => {
    context.fillStyle = isHeader ? "#52525b" : "#18181b";
    context.font = isHeader ? headerFont : font;

    let left = 0;
    row.forEach((value, index) => {
      const width = scaledWidths[index];
      const text = String(value ?? "");
      context.fillText(
        text,
        left + IMAGE_PADDING * scale,
        rowTop + IMAGE_ROW_HEIGHT / 2 + 1,
        width - IMAGE_PADDING * scale,
      );
      left += width;
    });
  };

  drawRow(matrix[0], top, true);
  top += IMAGE_HEADER_HEIGHT;

  for (let index = 1; index < matrix.length; index += 1) {
    if (index % 2 === 0) {
      context.fillStyle = "#fafafa";
      context.fillRect(0, top, tableWidth, IMAGE_ROW_HEIGHT);
    }
    drawRow(matrix[index], top, false);
    top += IMAGE_ROW_HEIGHT;
  }

  if (rows.length > visibleRows.length) {
    context.fillStyle = "#71717a";
    context.font = font;
    context.fillText(
      `+${rows.length - visibleRows.length}`,
      IMAGE_PADDING,
      top + IMAGE_ROW_HEIGHT / 2,
    );
  }

  context.strokeStyle = "#e4e4e7";
  context.lineWidth = 1;

  const totalHeight =
    top + (rows.length > visibleRows.length ? IMAGE_ROW_HEIGHT : 0);

  let x = 0;
  for (const width of scaledWidths.slice(0, -1)) {
    x += width;
    context.beginPath();
    context.moveTo(x, titleHeight);
    context.lineTo(x, totalHeight);
    context.stroke();
  }

  for (
    let y = titleHeight + IMAGE_HEADER_HEIGHT;
    y <= totalHeight;
    y += IMAGE_ROW_HEIGHT
  ) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(tableWidth, y);
    context.stroke();
  }

  const mime = type === "jpg" ? "image/jpeg" : "image/png";

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Canvas export failed")),
      mime,
      0.92,
    );
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportData({ format, columns, rows, filename, title }) {
  const stamp = new Date().toISOString().slice(0, 10);
  const base = `${filename}-${stamp}`;

  if (format === "png" || format === "jpg") {
    return toImageBlob(columns, rows, { type: format, title }).then((blob) => {
      downloadBlob(blob, `${base}.${format}`);
    });
  }

  if (format === "xlsx") {
    downloadBlob(toXlsx(columns, rows), `${base}.xlsx`);
    return Promise.resolve();
  }

  const text = format === "json" ? toJson(columns, rows) : toCsv(columns, rows);
  const blob = new Blob([format === "csv" ? `\uFEFF${text}` : text], {
    type: FORMAT_MIME[format],
  });
  downloadBlob(blob, `${base}.${format}`);
  return Promise.resolve();
}
