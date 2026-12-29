"use client";
import { Download } from "lucide-react";
export const PrintButton = () => <button type="button" className="btn print:hidden" onClick={() => window.print()}><Download size={18} aria-hidden />Print or save as PDF</button>;
