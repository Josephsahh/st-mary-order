import { fmt12h, type Order } from "./store";
import { translations } from "./i18n";

/** Get a translation for a receipt label based on current language */
function receiptText(key: string): string {
  const lang = (typeof window !== "undefined" ? localStorage.getItem("meat-pos-lang") : null) || "en";
  const dict = (translations as any)[lang] || translations.en;
  return dict[key] || (translations.en as any)[key] || key;
}

/** Get translated food item name */
function receiptFoodName(order: Order): string {
  const lang = (typeof window !== "undefined" ? localStorage.getItem("meat-pos-lang") : null) || "en";
  const dict = (translations as any)[lang] || translations.en;
  const foodKey = `food_${order.itemId}`;
  return dict[foodKey] || order.itemName;
}

const PRINTER_KEY = "meat-pos-printer-v1";

let device: any = null;
let characteristic: any = null;
let useWriteWithoutResponse = false;
const listeners = new Set<(connected: boolean, name: string | null) => void>();
let connectedName: string | null =
  typeof window !== "undefined" ? localStorage.getItem(PRINTER_KEY) : null;

export function getPrinterStatus() {
  return { connected: !!characteristic, name: connectedName };
}

export function onPrinterChange(cb: (connected: boolean, name: string | null) => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notify() {
  const { connected, name } = getPrinterStatus();
  listeners.forEach((cb) => cb(connected, name));
}

export function isBluetoothSupported() {
  return typeof navigator !== "undefined" && !!(navigator as any).bluetooth;
}

const ESC = 0x1b;
const GS = 0x1d;

// ESC/POS Command Constants
const CMD = {
  RESET: [ESC, 0x40],
  ALIGN_LEFT: [ESC, 0x61, 0x00],
  ALIGN_CENTER: [ESC, 0x61, 0x01],
  ALIGN_RIGHT: [ESC, 0x61, 0x02],
  FONT_NORMAL: [ESC, 0x21, 0x00],
  FONT_BOLD: [ESC, 0x21, 0x08],
  FONT_LARGE: [ESC, 0x21, 0x30],
  FONT_BOLD_LARGE: [ESC, 0x21, 0x38],
  // Smaller line spacing for compact receipts
  LINE_SPACING_TIGHT: [ESC, 0x33, 0x16], // 22 dots
  LINE_SPACING_DEFAULT: [ESC, 0x32],
  CUT: [GS, 0x56, 0x00],
  FEED_2: [0x0a, 0x0a],
};

type ReceiptLine = { text: string; align?: "left" | "center" | "right"; font?: "normal" | "bold" | "large" | "bold_large" };

function encodeReceipt(lines: (string | ReceiptLine)[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: number[] = [];
  
  parts.push(...CMD.RESET);
  parts.push(...CMD.LINE_SPACING_TIGHT);

  for (const line of lines) {
    const l: ReceiptLine = typeof line === "string" ? { text: line } : line;
    
    // Set Alignment
    if (l.align === "center") parts.push(...CMD.ALIGN_CENTER);
    else if (l.align === "right") parts.push(...CMD.ALIGN_RIGHT);
    else parts.push(...CMD.ALIGN_LEFT);

    // Set Font
    if (l.font === "bold") parts.push(...CMD.FONT_BOLD);
    else if (l.font === "large") parts.push(...CMD.FONT_LARGE);
    else if (l.font === "bold_large") parts.push(...CMD.FONT_BOLD_LARGE);
    else parts.push(...CMD.FONT_NORMAL);

    const bytes = enc.encode(l.text + "\n");
    parts.push(...bytes);
  }

  parts.push(...CMD.FEED_2);
  parts.push(...CMD.LINE_SPACING_DEFAULT);
  return new Uint8Array(parts);
}

export async function connectPrinter(): Promise<string> {
  if (!isBluetoothSupported()) throw new Error("Web Bluetooth not supported");
  const bt = (navigator as any).bluetooth;
  device = await bt.requestDevice({
    acceptAllDevices: true,
    optionalServices: [
      "000018f0-0000-1000-8000-00805f9b34fb",
      "0000ff00-0000-1000-8000-00805f9b34fb",
      "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
    ],
  });
  const server = await device.gatt.connect();
  const services = await server.getPrimaryServices();
  for (const s of services) {
    const chars = await s.getCharacteristics();
    for (const c of chars) {
      console.log("Characteristic:", c.uuid, "props:", JSON.stringify(c.properties));
      // Prefer writeWithoutResponse (used by most thermal printers)
      if (c.properties.writeWithoutResponse) {
        characteristic = c;
        useWriteWithoutResponse = true;
        break;
      }
      if (c.properties.write) {
        characteristic = c;
        useWriteWithoutResponse = false;
        break;
      }
    }
    if (characteristic) break;
  }
  console.log("Using characteristic:", characteristic?.uuid, "writeWithoutResponse:", useWriteWithoutResponse);
  if (!characteristic) throw new Error("No writable characteristic found");
  const name: string = device.name || "Bluetooth Printer";
  connectedName = name;
  if (typeof window !== "undefined") localStorage.setItem(PRINTER_KEY, name);
  device.addEventListener("gattserverdisconnected", () => {
    characteristic = null;
    notify();
  });
  notify();
  return name;
}

export function disconnectPrinter() {
  try { device?.gatt?.disconnect(); } catch {}
  device = null;
  characteristic = null;
  useWriteWithoutResponse = false;
  connectedName = null;
  if (typeof window !== "undefined") localStorage.removeItem(PRINTER_KEY);
  notify();
}

async function sendBytes(bytes: Uint8Array) {
  if (!characteristic) throw new Error("Printer not connected");
  
  // 100-byte chunks with delay — reliable for most BT thermal printers
  const chunkSize = 100;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.slice(i, i + chunkSize);
    try {
      if (useWriteWithoutResponse && characteristic.writeValueWithoutResponse) {
        await characteristic.writeValueWithoutResponse(chunk);
      } else {
        await characteristic.writeValue(chunk);
      }
      // Small delay so the printer buffer doesn't overflow
      await new Promise(r => setTimeout(r, 50));
    } catch (e) {
      console.error("Chunk send failed at byte", i, e);
      throw e;
    }
  }
}

const WIDTH = 32;
// Large font is ~16 chars wide on 58mm paper
const WIDTH_LARGE = 16;
function dash() { return "-".repeat(WIDTH); }
function doubleDash() { return "=".repeat(WIDTH); }

// Pad a line so `right` text sits at the far right edge
function padLine(left: string, right: string, width: number) {
  const gap = width - left.length - right.length;
  return left + " ".repeat(Math.max(gap, 1)) + right;
}

// Format order number with leading zero: 1 → 01, 15 → 15
function fmtNum(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

// ─── Bluetooth Thermal Printer Lines (ENGLISH ONLY — printer can't render Amharic) ───

export function buildKitchenLines(order: Order, waiterName: string): (string | ReceiptLine)[] {
  const wName = order.waiterId ? waiterName : "UNASSIGNED";
  const paidStatus = order.paid ? "[PAID]" : "[UNPAID]";
  return [
    { text: "KITCHEN TICKET", align: "center", font: "bold" },
    doubleDash(),
    { text: `ORDER #${fmtNum(order.id)}`, align: "center", font: "bold_large" },
    doubleDash(),
    { text: order.itemName.toUpperCase(), font: "bold_large" },
    "",
    { text: `TIME: ${fmt12h(order.createdAt)}`, font: "bold" },
    { text: `WAITER: ${wName}`, font: "bold" },
    { text: paidStatus, align: "center", font: "bold" },
    dash(),
    { text: ">> SEND TO KITCHEN <<", align: "center", font: "bold" },
    dash(),
  ];
}

export function buildWaiterLines(order: Order, waiterName: string): (string | ReceiptLine)[] {
  const wName = order.waiterId ? waiterName : "UNASSIGNED";
  const paidStatus = order.paid ? "[PAID]" : "[UNPAID]";
  return [
    { text: "ST. MARY ORDER", align: "center", font: "bold" },
    { text: "WAITER TICKET", align: "center", font: "normal" },
    doubleDash(),
    { text: `ORDER #${fmtNum(order.id)}`, align: "center", font: "bold_large" },
    doubleDash(),
    { text: order.itemName.toUpperCase(), font: "bold_large" },
    "",
    { text: `TIME: ${fmt12h(order.createdAt)}`, font: "bold" },
    { text: `WAITER: ${wName}`, font: "bold" },
    { text: paidStatus, align: "center", font: "bold" },
    dash(),
    { text: "--- CUT HERE ---", align: "center", font: "normal" },
    dash(),
  ];
}

// ─── Fallback (browser) print lines — these CAN use Amharic ───

function buildKitchenLinesFallback(order: Order, waiterName: string): (string | ReceiptLine)[] {
  const wName = order.waiterId ? waiterName : receiptText("unassigned").toUpperCase();
  const itemName = receiptFoodName(order);
  const paidLabel = order.paid ? receiptText("paid") : receiptText("unpaid");
  return [
    { text: receiptText("kitchenTickets").toUpperCase(), align: "center", font: "bold" },
    doubleDash(),
    { text: `#${fmtNum(order.id)}`, align: "center", font: "bold_large" },
    doubleDash(),
    { text: itemName, font: "bold_large" },
    "",
    { text: `${receiptText("time")}: ${fmt12h(order.createdAt)}`, font: "bold" },
    { text: `${receiptText("waiter")}: ${wName}`, font: "bold" },
    { text: `[${paidLabel}]`, align: "center", font: "bold" },
    dash(),
    { text: receiptText("sendToKitchen").toUpperCase(), align: "center", font: "bold" },
    dash(),
  ];
}

function buildWaiterLinesFallback(order: Order, waiterName: string): (string | ReceiptLine)[] {
  const wName = order.waiterId ? waiterName : receiptText("unassigned").toUpperCase();
  const itemName = receiptFoodName(order);
  const paidLabel = order.paid ? receiptText("paid") : receiptText("unpaid");
  return [
    { text: "ST. MARY ORDER", align: "center", font: "bold" },
    { text: receiptText("waiterTickets").toUpperCase(), align: "center", font: "normal" },
    doubleDash(),
    { text: `#${fmtNum(order.id)}`, align: "center", font: "bold_large" },
    doubleDash(),
    { text: itemName, font: "bold_large" },
    "",
    { text: `${receiptText("time")}: ${fmt12h(order.createdAt)}`, font: "bold" },
    { text: `${receiptText("waiter")}: ${wName}`, font: "bold" },
    { text: `[${paidLabel}]`, align: "center", font: "bold" },
    dash(),
    { text: receiptText("cutHere").toUpperCase(), align: "center", font: "normal" },
    dash(),
  ];
}

export async function printReceipts(order: Order, waiterName: string) {
  // Bluetooth thermal: always English (printer can't render Amharic)
  const waiter = encodeReceipt(buildWaiterLines(order, waiterName));
  const kitchen = encodeReceipt(buildKitchenLines(order, waiterName));
  
  if (characteristic) {
    try {
      // Print Waiter ticket FIRST
      await sendBytes(waiter);
      // Wait exactly 2 seconds
      await new Promise((r) => setTimeout(r, 2000));
      // Print Kitchen ticket SECOND
      await sendBytes(kitchen);
    } catch (e) {
      console.error("BT Print failed, falling back", e);
      fallbackPrint(order, waiterName);
    }
  } else {
    fallbackPrint(order, waiterName);
  }
}

export async function testPrint() {
  const bytes = encodeReceipt([
    { text: "TEST PRINT", align: "center", font: "bold_large" },
    doubleDash(),
    { text: "St. Mary Order POS", align: "center", font: "bold" },
    { text: new Date().toLocaleString(), align: "center", font: "normal" },
    { text: "Connection OK", align: "center", font: "bold" },
    doubleDash(),
  ]);
  await sendBytes(bytes);
}

export function fallbackPrint(order: Order, waiterName: string) {
  // Fallback uses translated text (Amharic works in browser)
  const kitchenLines = buildKitchenLinesFallback(order, waiterName);
  const waiterLines = buildWaiterLinesFallback(order, waiterName);
  
  const renderLines = (lines: (string | ReceiptLine)[]) => {
    return lines.map(l => {
      const line = typeof l === "string" ? { text: l } : l;
      if (!line.text.trim()) return '<div style="height:2px;"></div>';
      
      let style = "display:block;width:100%;white-space:pre-wrap;margin:0;padding:0;line-height:1.3;";
      if (line.align === "center") style += "text-align:center;";
      if (line.align === "right") style += "text-align:right;";
      if (line.font?.includes("bold")) style += "font-weight:900;";
      if (line.font?.includes("large")) style += "font-size:20px;";
      else style += "font-size:12px;";
      
      return `<div style="${style}">${escapeHtml(line.text)}</div>`;
    }).join("");
  };

  const win = window.open("", "_blank", "width=320,height=500");
  if (!win) {
    alert("Please allow popups for automatic printing.");
    return;
  }
  
  win.document.write(`<html><head><title>Order #${order.id}</title>
    <style>
      @page { margin: 0; size: 58mm auto; }
      body { 
        font-family: 'Courier New', Courier, monospace; 
        padding: 4px 6px; 
        color: #000; 
        background: #fff;
        width: 210px;
        margin: 0 auto;
        -webkit-print-color-adjust: exact;
      }
      .ticket { padding-bottom: 4px; margin-bottom: 4px; }
      .cut-line { text-align:center; font-size:10px; font-weight:bold; color:#000; margin:2px 0; border-top:1px dashed #000; padding-top:2px; }
    </style></head><body>
    <div class="ticket">${renderLines(waiterLines)}</div>
    <div class="cut-line">------ CUT HERE ------</div>
    <div class="ticket">${renderLines(kitchenLines)}</div>
    <script>
      window.onload = () => {
        setTimeout(() => {
          window.print();
          window.onafterprint = () => window.close();
          setTimeout(() => {
            if (!window.closed) window.close();
          }, 1000);
        }, 300);
      };
    </script>
    </body></html>`);
  win.document.close();
}

function escapeHtml(s: string) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
}
