"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Download, Upload } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  generateConfigSnippetTs,
  generateJsonBackup,
  generateProductsTs,
} from "@/lib/exportCode";

export function PublishBackupTab() {
  const { lang, products, settings, orders, replaceProducts, updateSettings } =
    useApp();

  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState("");

  const productsTs = useMemo(() => generateProductsTs(products), [products]);
  const configTs = useMemo(() => generateConfigSnippetTs(settings), [settings]);

  const handleCopy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(label);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopiedTarget(label);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    }
  };

  const handleDownloadBackup = () => {
    const json = generateJsonBackup(products, settings, orders);
    const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const day = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `anas-bake-backup-${day}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (Array.isArray(parsed.products) && parsed.products.length > 0) {
          replaceProducts(parsed.products);
        }
        if (parsed.settings && typeof parsed.settings === "object") {
          updateSettings(parsed.settings);
        }
        setImportStatus(
          lang === "bn"
            ? "ব্যাকআপ সফলভাবে লোড হয়েছে!"
            : "Backup restored into local preview!"
        );
      } catch {
        setImportStatus(
          lang === "bn"
            ? "ভুল JSON ফাইল! আবার চেষ্টা করুন।"
            : "Invalid JSON backup file."
        );
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-600/25 bg-emerald-50 p-5 text-xs leading-relaxed text-emerald-900">
        <p className="text-sm font-bold">
          {lang === "bn"
            ? "০-কোটা পাবলিশিং পদ্ধতি (চিরকাল ফ্রি)"
            : "Zero-Quota Publishing Workflow (Free Forever)"}
        </p>
        <p className="mt-1">
          {lang === "bn"
            ? "১) পণ্য বা সেটিংস এডিট করুন → ২) নিচের বাটন দিয়ে products.ts বা config.ts কপি করুন → ৩) GitHub-এ data/products.ts ও data/config.ts আপডেট করে পুশ করুন। Cloudflare Pages সাথে সাথে সবার জন্য লাইভ করে দেবে (০ ডেটাবেস রিড কোটা)।"
            : "1) Edit products or settings in Tabs 1 & 2 → 2) Copy products.ts / config.ts below → 3) Paste into data/products.ts & data/config.ts and push to GitHub. Cloudflare Pages deploys globally with 0 database reads."}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => handleCopy("products", productsTs)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cocoa px-4 py-3 text-xs font-bold text-cream transition hover:bg-cocoa-dark"
        >
          {copiedTarget === "products" ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
          <span>
            {copiedTarget === "products"
              ? lang === "bn"
                ? "কপি হয়েছে!"
                : "Copied!"
              : "Copy products.ts"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCopy("config", configTs)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rosebrand px-4 py-3 text-xs font-bold text-white transition hover:bg-rosebrand-hover"
        >
          {copiedTarget === "config" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>
            {copiedTarget === "config"
              ? lang === "bn"
                ? "কপি হয়েছে!"
                : "Copied!"
              : "Copy config.ts"}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            handleCopy(
              "both",
              `// === data/products.ts ===\n${productsTs}\n// === data/config.ts ===\n${configTs}`
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-goldbrand/40 bg-goldbrand-light px-4 py-3 text-xs font-bold text-goldbrand-dark transition hover:bg-goldbrand hover:text-white"
        >
          {copiedTarget === "both" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>
            {copiedTarget === "both"
              ? lang === "bn"
                ? "দুটিই কপি হয়েছে!"
                : "Both Copied!"
              : lang === "bn"
                ? "products.ts + config.ts"
                : "Copy Both Files"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDownloadBackup}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          <span>{lang === "bn" ? "JSON ব্যাকআপ ডাউনলোড" : "Download JSON Backup"}</span>
        </button>
      </div>

      {/* Restore Backup */}
      <div className="rounded-2xl border border-cocoa/10 bg-white p-4 shadow-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cocoa/20 bg-cream-warm px-4 py-2 text-xs font-bold text-cocoa hover:border-rosebrand">
          <Upload className="h-3.5 w-3.5" />
          <span>{lang === "bn" ? "JSON ব্যাকআপ রিস্টোর করুন" : "Import JSON Backup"}</span>
          <input
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
        </label>
        {importStatus && (
          <p className="mt-2 text-xs font-semibold text-emerald-700">{importStatus}</p>
        )}
      </div>

      {/* Code Previews */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-cocoa/10 bg-cocoa-dark p-4 text-cream">
          <p className="mb-2 text-xs font-bold text-goldbrand-light">data/products.ts</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-black/25 p-3 font-mono text-[11px] leading-relaxed">
            {productsTs}
          </pre>
        </div>
        <div className="rounded-2xl border border-cocoa/10 bg-cocoa-dark p-4 text-cream">
          <p className="mb-2 text-xs font-bold text-goldbrand-light">data/config.ts</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-black/25 p-3 font-mono text-[11px] leading-relaxed">
            {configTs}
          </pre>
        </div>
      </div>
    </div>
  );
}
