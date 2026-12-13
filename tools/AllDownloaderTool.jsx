import React, { useState } from "react";

export default function AllDownloaderTool({ neu }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState(null);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        setErrorMsg("");
      }
    } catch (_) {
      setErrorMsg("Clipboard diblokir browser, tempel manual aja link-nya.");
    }
  };

  const handleFetchMedia = async (e) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl || loading) return;

    setLoading(true);
    setErrorMsg("");
    setResult(null);

    try {
      const isTiktok = /tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com/i.test(
        cleanUrl
      );

      if (isTiktok) {
        const res = await fetch(
          `https://www.tikwm.com/api/?url=${encodeURIComponent(cleanUrl)}&hd=1`
        );
        const json = await res.json();
        const d = json?.data;
        if (!res.ok || (!d?.play && !d?.hdplay)) {
          throw new Error(
            json?.msg || "Gagal ngambil video TikTok. Cek lagi link-nya."
          );
        }
        setResult({
          platform: "TikTok",
          title: d?.title || "Video TikTok",
          author: d?.author?.unique_id || "creator",
          videoUrl: d?.hdplay || d?.play || "",
          noWmUrl: d?.play || "",
          audioUrl: d?.music || "",
        });
      } else {
        throw new Error(
          "Endpoint publik bawaan baru aktif untuk TikTok. Sambungkan API/endpoint multi-platform lo di sini buat platform lain."
        );
      }
    } catch (err) {
      setErrorMsg(err?.message || "Gagal memproses tautan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">All Downloader</h2>
        <p className={`text-xs ${neu.muted}`}>
          Tempel tautan video (TikTok & platform yang lo hubungkan) buat ambil
          file tanpa watermark.
        </p>
      </div>

      <form onSubmit={handleFetchMedia} className="space-y-2.5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Tempel link video di sini..."
            className={`h-11 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
          />
          <button
            type="button"
            onClick={handlePaste}
            className={`h-11 shrink-0 rounded-xl px-3.5 text-xs font-semibold ${neu.btnSubtle}`}
          >
            Tempel
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`h-11 w-full rounded-xl text-sm font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
        >
          {loading ? "Ngambil data video..." : "Ambil Video"}
        </button>
      </form>

      {errorMsg && (
        <div className={`rounded-2xl p-3.5 text-xs ${neu.neuInset}`}>
          {errorMsg}
        </div>
      )}

      {result && (
        <div className={`space-y-3 rounded-2xl p-4 ${neu.neuInset}`}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold">{result.platform}</span>
            <span className={neu.muted}>@{result.author}</span>
          </div>

          {result.videoUrl && (
            <video
              src={result.videoUrl}
              controls
              playsInline
              className="max-h-64 w-full rounded-2xl bg-black object-contain"
            />
          )}

          <p className="text-xs leading-relaxed">{result.title}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {result.noWmUrl && (
              <a
                href={result.noWmUrl}
                target="_blank"
                rel="noreferrer"
                download
                className={`flex-1 rounded-xl py-2.5 text-center text-xs font-semibold ${neu.btnPrimary}`}
              >
                Simpan Video (No WM)
              </a>
            )}
            {result.audioUrl && (
              <a
                href={result.audioUrl}
                target="_blank"
                rel="noreferrer"
                download
                className={`rounded-xl px-4 py-2.5 text-center text-xs font-semibold ${neu.btnSubtle}`}
              >
                Audio
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
