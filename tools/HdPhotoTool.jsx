import React, { useRef, useState } from "react";

function applyUnsharpAndDetail(imageData, sharpPct = 40, contrastPct = 10) {
  const { width, height, data } = imageData;
  const copy = new Uint8ClampedArray(data);

  const blurred = new Uint8ClampedArray(data.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const sum =
          copy[idx + c - width * 4 - 4] +
          copy[idx + c - width * 4] * 2 +
          copy[idx + c - width * 4 + 4] +
          copy[idx + c - 4] * 2 +
          copy[idx + c] * 4 +
          copy[idx + c + 4] * 2 +
          copy[idx + c + width * 4 - 4] +
          copy[idx + c + width * 4] * 2 +
          copy[idx + c + width * 4 + 4];
        blurred[idx + c] = sum / 16;
      }
    }
  }

  const amount = Math.max(0, Math.min(1.4, sharpPct / 45));
  const contrastFactor =
    (259 * (contrastPct * 1.4 + 255)) / (255 * (259 - contrastPct * 1.4));

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const origVal = copy[idx + c];
        const detail = origVal - blurred[idx + c];
        let val = origVal + detail * amount;

        if (contrastPct > 0) {
          val = contrastFactor * (val - 128) + 128;
        }

        data[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }

  return imageData;
}

export default function HdPhotoTool({ neu }) {
  const [srcUrl, setSrcUrl] = useState("");
  const [origSize, setOrigSize] = useState({ w: 0, h: 0 });
  const [scaleFactor, setScaleFactor] = useState(2);
  const [sharpness, setSharpness] = useState(40);
  const [contrastBoost, setContrastBoost] = useState(10);
  const [resultUrl, setResultUrl] = useState("");
  const [resultInfo, setResultInfo] = useState("");
  const [processing, setProcessing] = useState(false);
  const [fileError, setFileError] = useState("");

  // splitPct: 0 = full HD (geser kanan), 100 = full foto normal (geser kiri)
  const [splitPct, setSplitPct] = useState(50);
  const compareBoxRef = useRef(null);
  const draggingRef = useRef(false);
  const fileInputRef = useRef(null);
  const imgRef = useRef(null);

  const handlePick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type || !file.type.startsWith("image/")) {
      setFileError("Hanya bisa upload file foto (JPG, PNG, WEBP). Video tidak didukung.");
      return;
    }

    setFileError("");
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        setOrigSize({ w: img.width, h: img.height });
        setSrcUrl(url);
        setResultUrl("");
        setResultInfo("");
        setSplitPct(50);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = () => {
    const img = imgRef.current;
    if (!img || processing) return;

    setProcessing(true);
    setTimeout(() => {
      const maxDim = 2400;
      const rawW = img.width * scaleFactor;
      const rawH = img.height * scaleFactor;
      const ratio = Math.min(1, maxDim / Math.max(rawW, rawH));

      const targetW = Math.max(1, Math.round(rawW * ratio));
      const targetH = Math.max(1, Math.round(rawH * ratio));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const frame = ctx.getImageData(0, 0, targetW, targetH);
        ctx.putImageData(
          applyUnsharpAndDetail(frame, sharpness, contrastBoost),
          0,
          0
        );

        setResultUrl(canvas.toDataURL("image/png"));
        setResultInfo(`${targetW}×${targetH}px`);
        setSplitPct(50);
      }
      setProcessing(false);
    }, 30);
  };

  const updateSplitFromClientX = (clientX) => {
    const box = compareBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    setSplitPct(clamped);
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleSaveToGallery = () => {
    if (!resultUrl) return;
    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = `ryschat-hd-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">HD Photo</h2>
        <p className={`text-xs ${neu.muted}`}>
          Pertajam dan perbesar resolusi foto langsung di perangkat.
        </p>
      </div>

      {/* Petunjuk cara pemakaian tepat di atas tempat upload foto */}
      <div className={`space-y-1.5 rounded-2xl p-3.5 text-xs ${neu.neuInset}`}>
        <div className="font-bold">Cara Pemakaian:</div>
        <ol className={`list-decimal space-y-1 pl-4 ${neu.muted}`}>
          <li>Pilih file foto saja (tidak bisa video) lewat tombol upload di bawah.</li>
          <li>Atur skala HD dan tingkat pertajaman, lalu klik <strong>Proses HD Photo</strong>.</li>
          <li>Pada preview, geser garis ke <strong>kanan</strong> untuk melihat hasil HD atau ke <strong>kiri</strong> untuk foto normal seperti sebelumnya.</li>
          <li>Klik tombol <strong>Simpan</strong> untuk mengunduh foto ke perangkat/galeri.</li>
        </ol>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handlePick}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className={`h-10 w-full rounded-xl text-xs font-semibold ${neu.btnSubtle}`}
      >
        {srcUrl ? "Ganti Foto" : "+ Upload Foto"}
      </button>

      {fileError && (
        <div className={`rounded-xl px-3.5 py-2 text-xs font-medium ${neu.neuInset}`}>
          {fileError}
        </div>
      )}

      {srcUrl && (
        <div className={`space-y-3.5 rounded-2xl p-3.5 ${neu.neuInset}`}>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium">Skala Resolusi</span>
            <span className={neu.muted}>
              Normal: {origSize.w}×{origSize.h}px
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[2, 3].map((fac) => (
              <button
                key={fac}
                type="button"
                onClick={() => setScaleFactor(fac)}
                className={`rounded-xl py-2 text-xs font-semibold ${
                  scaleFactor === fac ? neu.btnPrimary : neu.btnSubtle
                }`}
              >
                {fac}x HD
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>Pertajam Detail</span>
              <span>{sharpness}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sharpness}
              onChange={(e) => setSharpness(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>Kejernihan Kontras</span>
              <span>{contrastBoost}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={35}
              value={contrastBoost}
              onChange={(e) => setContrastBoost(Number(e.target.value))}
              className="w-full"
            />
          </div>

          {!resultUrl && (
            <img
              src={srcUrl}
              alt="Foto normal"
              className="max-h-56 w-full rounded-xl object-contain"
            />
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handleEnhance}
            className={`h-10 w-full rounded-xl text-xs font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
          >
            {processing ? "Memproses HD..." : "Proses HD Photo"}
          </button>
        </div>
      )}

      {resultUrl && srcUrl && (
        <div className={`space-y-3 rounded-2xl p-3.5 ${neu.neuInset}`}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold">Mode Preview</span>
            <span className={neu.muted}>{resultInfo}</span>
          </div>

          <div
            ref={compareBoxRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative h-64 w-full select-none overflow-hidden rounded-2xl bg-black/40 touch-none cursor-ew-resize"
          >
            {/* Lapisan penuh: Hasil HD */}
            <img
              src={resultUrl}
              alt="Hasil HD"
              draggable={false}
              className="h-full w-full object-contain pointer-events-none"
            />

            {/* Lapisan kiri: Foto Normal sebelumnya */}
            <div
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              className="absolute inset-0 pointer-events-none"
            >
              <img
                src={srcUrl}
                alt="Foto Normal"
                draggable={false}
                className="h-full w-full object-contain"
              />
            </div>

            <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
              Normal
            </span>
            <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-lg bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
              HD
            </span>

            {/* Garis geser */}
            <div
              style={{ left: `${splitPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 z-10 -translate-x-1/2 flex items-center justify-center"
            >
              <div className="h-full w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.75)]" />
              <div className="absolute flex h-8 w-8 items-center justify-center rounded-full bg-white text-[11px] font-black text-neutral-950 shadow-md border border-neutral-300">
                ↔
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>Geser Kiri (Normal) ↔ Geser Kanan (HD)</span>
              <span>{100 - splitPct}% HD</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveToGallery}
            className={`h-10 w-full rounded-xl text-xs font-semibold ${neu.btnPrimary}`}
          >
            Simpan
          </button>
        </div>
      )}
    </div>
  );
}
