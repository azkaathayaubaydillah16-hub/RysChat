import React, { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";
import { db } from "./firebase";

gsap.registerPlugin(ScrollTrigger);

const WHATSAPP_CONTACTS = [
  {
    label: "Whatsapp Bussines",
    number: "0851-7736-1099",
    raw: "6285177361099",
  },
  {
    label: "Whatsapp",
    number: "0851-4331-0582",
    raw: "6285143310582",
  },
];

const INITIAL_USERS_DB = [
  {
    uid: "ryschat_user",
    username: "ryschat_user",
    email: "user@ryschat.app",
    password: "RysChatSecret#2026",
    bio: "Ngobrol santai bareng circle RysChat • Neumorphism UI",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    followers: 128,
    following: 94,
  },
];

const DIRECTORY_USERS = [
  {
    id: "u1",
    name: "ZkaaDev",
    username: "@zkaadev",
    bio: "Solo Developer RysChat • UI & Realtime Chat",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
    online: true,
  },
  {
    id: "u2",
    name: "Nadia Putri",
    username: "@nadiaptr",
    bio: "Sunset hunter & photography",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
    online: true,
  },
  {
    id: "u3",
    name: "Raka Pratama",
    username: "@rakaprtm",
    bio: "Frontend & mobile tinkerer",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
    online: false,
  },
  {
    id: "u4",
    name: "Salsa Kirana",
    username: "@salsakir",
    bio: "Ngopi & cerita malam",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
    online: true,
  },
];

const INITIAL_STORIES = [
  {
    id: "s1",
    author: "Kamu (ryschat_user)",
    isMine: true,
    type: "text",
    content: "RysChat pakai Neumorphism + Login Panda interaktif!",
    bg: "from-[#2c1f44] via-[#4c2a6a] to-[#7c3aed]",
    time: "Baru saja",
  },
  {
    id: "s2",
    author: "Nadia Putri",
    isMine: false,
    type: "image",
    mediaUrl:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=800&auto=format&fit=crop&q=80",
    content: "Golden hour hari ini ✨",
    time: "25 menit lalu",
  },
  {
    id: "s3",
    author: "ZkaaDev",
    isMine: false,
    type: "video",
    mediaUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    content: "Cuplikan test kirim video di RysChat",
    time: "1 jam lalu",
  },
];

const NEU_THEMES = {
  light: {
    pageBg: "bg-[#e4e8ef] text-slate-800",
    neuRaised:
      "bg-[#e4e8ef]/90 shadow-[8px_8px_16px_#c5cad3,-8px_-8px_16px_#ffffff] border border-white/60",
    neuInset:
      "bg-[#e4e8ef] shadow-[inset_5px_5px_10px_#c5cad3,inset_-5px_-5px_10px_#ffffff] border border-white/40",
    neuBtn:
      "bg-[#e4e8ef] shadow-[5px_5px_10px_#c5cad3,-5px_-5px_10px_#ffffff] active:shadow-[inset_4px_4px_8px_#c5cad3,inset_-4px_-4px_8px_#ffffff] border border-white/60",
    muted: "text-slate-500",
    bubbleThem:
      "bg-[#edf0f5] text-slate-800 shadow-[5px_5px_10px_#c5cad3,-5px_-5px_10px_#ffffff]",
    bubbleMe:
      "bg-gradient-to-r from-[#5b3df5] to-[#7c3aed] text-white shadow-[5px_5px_12px_rgba(91,61,245,0.3)]",
  },
  sunset: {
    pageBg:
      "bg-gradient-to-br from-[#2d1836] via-[#4a2040] to-[#6e2c36] text-amber-50",
    neuRaised:
      "bg-[#2b1734]/90 shadow-[8px_8px_18px_rgba(18,7,24,0.65),-6px_-6px_14px_rgba(122,56,98,0.22)] border border-amber-200/15",
    neuInset:
      "bg-[#211128]/95 shadow-[inset_5px_5px_10px_rgba(15,6,20,0.75),inset_-4px_-4px_9px_rgba(130,62,104,0.18)] border border-amber-200/10",
    neuBtn:
      "bg-[#321b3c] shadow-[5px_5px_10px_rgba(16,6,21,0.65),-4px_-4px_9px_rgba(135,65,108,0.22)] active:shadow-[inset_4px_4px_8px_rgba(15,6,20,0.75)] border border-amber-200/15",
    muted: "text-amber-100/70",
    bubbleThem:
      "bg-[#341c3e] text-amber-50 shadow-[5px_5px_10px_rgba(16,6,21,0.6),-3px_-3px_8px_rgba(135,65,108,0.18)]",
    bubbleMe:
      "bg-gradient-to-r from-orange-500 via-rose-500 to-purple-600 text-white shadow-[5px_5px_12px_rgba(244,63,94,0.3)]",
  },
  dark: {
    pageBg: "bg-[#191a1f] text-zinc-100",
    neuRaised:
      "bg-[#191a1f]/90 shadow-[8px_8px_16px_#101114,-8px_-8px_16px_#22232a] border border-white/[0.04]",
    neuInset:
      "bg-[#191a1f] shadow-[inset_5px_5px_10px_#101114,inset_-5px_-5px_10px_#22232a] border border-white/[0.03]",
    neuBtn:
      "bg-[#191a1f] shadow-[5px_5px_10px_#101114,-5px_-5px_10px_#22232a] active:shadow-[inset_4px_4px_8px_#101114,inset_-4px_-4px_8px_#22232a] border border-white/[0.04]",
    muted: "text-zinc-400",
    bubbleThem:
      "bg-[#1e1f26] text-zinc-100 shadow-[5px_5px_10px_#101114,-4px_-4px_8px_#262830]",
    bubbleMe:
      "bg-gradient-to-r from-[#4f378b] to-[#6d4aff] text-white shadow-[5px_5px_12px_rgba(16,17,20,0.7)]",
  },
};

function makePairRoomId(a, b) {
  return [String(a || ""), String(b || "")]
    .map((s) => s.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_"))
    .sort()
    .join("__");
}

function InteractivePanda({ isPasswordFocused, lookOffset = 0 }) {
  return (
    <div className="relative mx-auto flex h-28 w-44 items-end justify-center select-none">
      <div
        aria-hidden="true"
        className="absolute top-2 left-5 h-12 w-12 rounded-full bg-[#2c1f44] transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-2 right-5 h-12 w-12 rounded-full bg-[#2c1f44] transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 left-9 h-7 w-8 rounded-full bg-[#2c1f44]"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 right-9 h-7 w-8 rounded-full bg-[#2c1f44]"
      />

      <div className="relative z-10 flex h-24 w-32 flex-col items-center justify-center rounded-[46px] bg-white shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
        <div
          style={{ transform: `translateX(${lookOffset}px)` }}
          className="flex items-center justify-center gap-4 transition-transform duration-200"
        >
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-[#2c1f44]">
            <span className="h-3.5 w-3.5 rounded-full bg-white translate-x-0.5 -translate-y-0.5" />
          </div>
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-[#2c1f44]">
            <span className="h-3.5 w-3.5 rounded-full bg-white -translate-x-0.5 -translate-y-0.5" />
          </div>
        </div>

        <div className="mt-1 flex w-full items-center justify-between px-3">
          <span className="h-2.5 w-4 rounded-full bg-[#f472b6]/80" />
          <div className="flex flex-col items-center">
            <span className="h-2.5 w-3.5 rounded-b-full bg-[#2c1f44]" />
            <div className="flex -mt-0.5">
              <span className="h-2 w-2.5 rounded-bl-full border-b-2 border-l-2 border-[#2c1f44]" />
              <span className="h-2 w-2.5 rounded-br-full border-b-2 border-r-2 border-[#2c1f44]" />
            </div>
          </div>
          <span className="h-2.5 w-4 rounded-full bg-[#f472b6]/80" />
        </div>

        <div
          aria-hidden="true"
          className={`absolute left-2 h-8 w-9 rounded-full bg-[#2c1f44] border-2 border-[#47336e] transition-all duration-300 ease-out ${
            isPasswordFocused
              ? "top-5 translate-x-4 rotate-12 scale-105"
              : "top-[74px] -translate-x-2 rotate-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute right-2 h-8 w-9 rounded-full bg-[#2c1f44] border-2 border-[#47336e] transition-all duration-300 ease-out ${
            isPasswordFocused
              ? "top-5 -translate-x-4 -rotate-12 scale-105"
              : "top-[74px] translate-x-2 rotate-0"
          }`}
        />
      </div>
    </div>
  );
}

function LoginScreen({ usersDb, onRegisterNewAccount, onLoginSuccess }) {
  const [mode, setMode] = useState("login");
  const [identifier, setIdentifier] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [lookOffset, setLookOffset] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".panda-login-card", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
      });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  const handlePointerParallax = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(".login-parallax-layer", {
      x: nx * -24,
      y: ny * -24,
      duration: 0.45,
      ease: "power2.out",
    });
  };

  const handleTextChange = (val, setter) => {
    setter(val);
    if (errorMsg) setErrorMsg("");
    const clamped = Math.max(-5, Math.min(5, (val.length % 11) - 5));
    setLookOffset(clamped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (mode === "login") {
      const cleanId = identifier.trim().toLowerCase();
      const cleanPass = password;

      if (!cleanId || !cleanPass.trim()) {
        setErrorMsg("Username/Email dan Password wajib diisi!");
        return;
      }

      setSubmitting(true);
      try {
        let matchedUser = usersDb.find(
          (u) =>
            (u.username || "").toLowerCase() === cleanId ||
            (u.email || "").toLowerCase() === cleanId
        );

        if (!matchedUser) {
          const docById = await getDoc(doc(db, "users", cleanId));
          if (docById.exists()) {
            matchedUser = { uid: docById.id, ...docById.data() };
          }
        }

        if (!matchedUser || matchedUser.password !== cleanPass) {
          setErrorMsg("Username/Email atau Password salah!");
          return;
        }

        onLoginSuccess(matchedUser);
      } catch (err) {
        setErrorMsg("Gagal memeriksa akun ke database. Coba lagi.");
      } finally {
        setSubmitting(false);
      }
    } else {
      const cleanUser = usernameInput.trim();
      const cleanEmail = emailInput.trim().toLowerCase();
      const cleanPass = password;

      if (!cleanUser || !cleanEmail || !cleanPass.trim()) {
        setErrorMsg("Username, Email, dan Password wajib diisi!");
        return;
      }
      if (!cleanEmail.includes("@")) {
        setErrorMsg("Format email tidak valid!");
        return;
      }
      if (cleanPass.length < 6) {
        setErrorMsg("Password minimal 6 karakter!");
        return;
      }

      const duplicate = usersDb.some(
        (u) =>
          (u.username || "").toLowerCase() === cleanUser.toLowerCase() ||
          (u.email || "").toLowerCase() === cleanEmail
      );
      if (duplicate) {
        setErrorMsg("Username atau Email sudah terdaftar!");
        return;
      }

      setSubmitting(true);
      try {
        const docId = cleanUser.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
        const newUser = {
          uid: docId,
          username: cleanUser,
          email: cleanEmail,
          password: cleanPass,
          bio: "Anggota baru di RysChat",
          avatar:
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
          followers: 0,
          following: 0,
        };

        await setDoc(
          doc(db, "users", docId),
          { ...newUser, createdAt: serverTimestamp() },
          { merge: true }
        );
        onRegisterNewAccount(newUser);
      } catch (err) {
        setErrorMsg("Gagal mendaftarkan akun baru.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handlePointerParallax}
      className="relative min-h-screen w-full overflow-hidden bg-[#0b0b0c] text-zinc-100 flex flex-col items-center justify-center px-4 py-8"
    >
      <div
        aria-hidden="true"
        className="login-parallax-layer pointer-events-none fixed -inset-8 bg-cover bg-center opacity-20 scale-110"
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />

      <div className="panda-login-card relative z-10 w-full max-w-md rounded-[28px] bg-[#161619]/95 backdrop-blur-xl border border-white/10 p-6 shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
        <div className="-mt-16 mb-2">
          <InteractivePanda
            isPasswordFocused={isPasswordFocused}
            lookOffset={lookOffset}
          />
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-wide text-white leading-snug">
            WELCOME
            <br />
            BACK!
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400">
            Masuk dengan Username/Email dan Password kamu.
          </p>
        </div>

        <div className="mt-6 rounded-2xl bg-[#1b1b1f] border border-white/[0.06] p-4">
          <h2 className="text-base font-bold text-white">
            {mode === "login" ? "Login Account" : "Create Account"}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            {mode === "login"
              ? "Default: ryschat_user / RysChatSecret#2026"
              : "Daftar akun baru — halaman chat akan dimulai kosong"}
          </p>

          {errorMsg && (
            <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {mode === "login" ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#242429] border border-white/10 px-3.5 py-2.5 focus-within:border-[#7c3aed]/60">
                <span className="text-sm text-zinc-400">👤</span>
                <input
                  type="text"
                  value={identifier}
                  onFocus={() => setIsPasswordFocused(false)}
                  onChange={(e) => handleTextChange(e.target.value, setIdentifier)}
                  placeholder="Username atau Email"
                  className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
                />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5 rounded-xl bg-[#242429] border border-white/10 px-3.5 py-2.5 focus-within:border-[#7c3aed]/60">
                  <span className="text-sm text-zinc-400">👤</span>
                  <input
                    type="text"
                    value={usernameInput}
                    onFocus={() => setIsPasswordFocused(false)}
                    onChange={(e) =>
                      handleTextChange(e.target.value, setUsernameInput)
                    }
                    placeholder="Username"
                    className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#242429] border border-white/10 px-3.5 py-2.5 focus-within:border-[#7c3aed]/60">
                  <span className="text-sm text-zinc-400">✉️</span>
                  <input
                    type="email"
                    value={emailInput}
                    onFocus={() => setIsPasswordFocused(false)}
                    onChange={(e) =>
                      handleTextChange(e.target.value, setEmailInput)
                    }
                    placeholder="Work Email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>
              </>
            )}

            <div className="flex items-center gap-2.5 rounded-xl bg-[#242429] border border-white/10 px-3.5 py-2.5 focus-within:border-[#7c3aed]">
              <span className="text-sm text-zinc-400">🔒</span>
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Password"
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((prev) => !prev)}
                className="text-xs text-zinc-400 hover:text-white"
                title={showPass ? "Sembunyikan password" : "Lihat password"}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full rounded-xl bg-[#2c2c33] hover:bg-[#36363f] disabled:opacity-50 border border-white/10 py-2.5 text-sm font-semibold text-white transition"
            >
              {submitting
                ? "Memproses..."
                : mode === "login"
                ? "Sign In"
                : "Sign Up"}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-zinc-400">
            {mode === "login" ? (
              <>
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setMode("signup");
                  }}
                  className="font-semibold text-white underline underline-offset-2"
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setMode("login");
                  }}
                  className="font-semibold text-white underline underline-offset-2"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2c1f44] border border-purple-300/20 text-white shadow">
            🐾
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2c1f44] border border-purple-300/20 text-white shadow">
            🐾
          </div>
        </div>

        <div className="mt-4 text-center text-[10px] font-semibold tracking-[0.22em] text-zinc-500 uppercase">
          FROM ZKAADEV
        </div>
      </div>
    </div>
  );
}

function ThreeWayThemeToggle({ theme, onChange, neu }) {
  const index = theme === "light" ? 0 : theme === "sunset" ? 1 : 2;

  return (
    <div className="w-full select-none">
      <div
        className={`relative flex items-center justify-between rounded-full p-1.5 ${neu.neuInset}`}
      >
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${index * 100}%)` }}
          className={`absolute top-1.5 left-1.5 h-10 w-[calc((100%-12px)/3)] rounded-full transition-transform duration-300 ease-out ${
            theme === "light"
              ? "bg-gradient-to-tr from-amber-200 to-white shadow-[3px_3px_8px_rgba(0,0,0,0.18)]"
              : theme === "sunset"
              ? "bg-gradient-to-tr from-orange-500 via-rose-500 to-purple-600 shadow-[3px_3px_10px_rgba(0,0,0,0.45)]"
              : "bg-gradient-to-tr from-[#2a2c35] to-[#4c378a] shadow-[3px_3px_10px_rgba(0,0,0,0.65)]"
          }`}
        />

        <button
          type="button"
          onClick={() => onChange("light")}
          title="Light Mode"
          className={`relative z-10 flex h-10 flex-1 items-center justify-center rounded-full transition-colors ${
            theme === "light" ? "text-amber-600" : "opacity-70 hover:opacity-100"
          }`}
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => onChange("sunset")}
          title="Sunset Mode"
          className={`relative z-10 flex h-10 flex-1 items-center justify-center rounded-full transition-colors ${
            theme === "sunset" ? "text-amber-100" : "opacity-70 hover:opacity-100"
          }`}
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 10V4M4.22 10.22l1.42 1.42M18.36 11.64l1.42-1.42" />
            <path d="M7 15a5 5 0 0 1 10 0" />
            <path d="M3 15h18M6 19h12" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => onChange("dark")}
          title="Dark Mode"
          className={`relative z-10 flex h-10 flex-1 items-center justify-center rounded-full transition-colors ${
            theme === "dark" ? "text-indigo-200" : "opacity-70 hover:opacity-100"
          }`}
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            <path d="M19 4v2M20 5h-2" />
          </svg>
        </button>
      </div>

      <div className="mt-1.5 flex justify-between px-2 text-[11px] opacity-80">
        <span className={theme === "light" ? "font-semibold" : ""}>Light</span>
        <span className={theme === "sunset" ? "font-semibold" : ""}>Sunset</span>
        <span className={theme === "dark" ? "font-semibold" : ""}>Dark</span>
      </div>
    </div>
  );
}

export default function App() {
  const [usersDb, setUsersDb] = useState(INITIAL_USERS_DB);
  const [account, setAccount] = useState(INITIAL_USERS_DB[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [accountOpen, setAccountOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [openGroups, setOpenGroups] = useState({
    ryschatMenu: true,
    settings: false,
    tools: false,
  });

  const [activeSection, setActiveSection] = useState("chat");

  const [remoteRooms, setRemoteRooms] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const [userSearchQuery, setUserSearchQuery] = useState("");

  const [messageText, setMessageText] = useState("");
  const [pendingMedia, setPendingMedia] = useState(null);
  const mediaInputRef = useRef(null);

  const [stories, setStories] = useState(INITIAL_STORIES);
  const [storyText, setStoryText] = useState("");
  const [storyMedia, setStoryMedia] = useState(null);
  const storyInputRef = useRef(null);

  const [privacy, setPrivacy] = useState({
    lastSeen: true,
    readReceipts: true,
    profilePublic: true,
  });
  const [language, setLanguage] = useState("Bahasa Indonesia");

  const [searchQuery, setSearchQuery] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [tiktokStatus, setTiktokStatus] = useState(null);

  const rootRef = useRef(null);
  const mainRef = useRef(null);

  const neu = NEU_THEMES[theme];

  // Realtime listener: koleksi `users` di Firestore
  useEffect(() => {
    const qUsers = query(collection(db, "users"));
    const unsubUsers = onSnapshot(qUsers, (snap) => {
      const loaded = [];
      snap.forEach((d) => {
        loaded.push({ uid: d.id, ...d.data() });
      });
      if (loaded.length > 0) {
        setUsersDb((prev) => {
          const map = new Map(prev.map((u) => [u.username.toLowerCase(), u]));
          for (const item of loaded) {
            if (item.username) {
              map.set(item.username.toLowerCase(), item);
            }
          }
          return Array.from(map.values());
        });
      }
    });
    return () => unsubUsers();
  }, []);

  // Realtime listener: koleksi `chats` di Firestore
  useEffect(() => {
    const qChats = query(collection(db, "chats"));
    const unsubChats = onSnapshot(qChats, (snap) => {
      const rooms = [];
      snap.forEach((d) => {
        rooms.push({ roomDocId: d.id, ...d.data() });
      });
      setRemoteRooms(rooms);
    });
    return () => unsubChats();
  }, []);

  // Realtime listener: koleksi `stories` di Firestore
  useEffect(() => {
    const qStories = query(collection(db, "stories"));
    const unsubStories = onSnapshot(qStories, (snap) => {
      if (snap.empty) return;
      const items = [];
      snap.forEach((d) => {
        items.push({ id: d.id, ...d.data() });
      });
      setStories(items);
    });
    return () => unsubStories();
  }, []);

  // Lenis smooth scroll + GSAP ScrollTrigger parallax scrolling
  useEffect(() => {
    if (!isAuthenticated) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.to(".parallax-bg-layer", {
        yPercent: 18,
        scale: 1.16,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".parallax-orb-left", {
        y: -70,
        x: 24,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".parallax-orb-right", {
        y: 80,
        x: -28,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      lenis.destroy();
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".section-animate",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, mainRef);
    return () => ctx.revert();
  }, [activeSection, activeChatId, isAuthenticated]);

  const handleMouseMoveParallax = (e) => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(".parallax-pointer-deep", {
      x: normX * -28,
      y: normY * -28,
      duration: 0.5,
      ease: "power2.out",
    });

    gsap.to(".parallax-pointer-mid", {
      x: normX * 18,
      y: normY * 18,
      duration: 0.45,
      ease: "power2.out",
    });
  };

  // Gabungkan direktori user + user terdaftar di Firestore dan cocokkan pesan realtime
  const allUsers = useMemo(() => {
    const map = new Map();
    for (const u of DIRECTORY_USERS) {
      map.set(u.id, {
        id: u.id,
        name: u.name,
        username: u.username,
        bio: u.bio,
        avatar: u.avatar,
        online: u.online,
      });
    }
    for (const u of usersDb) {
      if (u.username && u.username.toLowerCase() !== account.username.toLowerCase()) {
        const cleanHandle = u.username.startsWith("@") ? u.username : `@${u.username}`;
        const idKey = u.uid || cleanHandle;
        map.set(idKey, {
          id: idKey,
          name: u.username,
          username: cleanHandle,
          bio: u.bio || "Anggota RysChat",
          avatar:
            u.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
          online: true,
        });
      }
    }
    return Array.from(map.values());
  }, [usersDb, account.username]);

  const chatThreads = useMemo(() => {
    return allUsers.map((user) => {
      const roomId = makePairRoomId(account.username, user.username);
      const roomDoc = remoteRooms.find(
        (r) =>
          r.roomDocId === roomId ||
          (Array.isArray(r.participants) &&
            r.participants.includes(account.username.toLowerCase()) &&
            r.participants.includes(user.username.toLowerCase()))
      );

      const rawMsgs = Array.isArray(roomDoc?.messages) ? roomDoc.messages : [];
      const normalizedMsgs = rawMsgs.map((m, idx) => ({
        id: m.id || `msg-${idx}`,
        sender:
          (m.senderUsername || "").toLowerCase() ===
          account.username.toLowerCase()
            ? "me"
            : "them",
        type: m.type || "text",
        text: m.text || "",
        caption: m.caption || "",
        mediaUrl: m.mediaUrl || "",
        time: m.time || "",
      }));

      return {
        ...user,
        roomId,
        messages: normalizedMsgs,
      };
    });
  }, [allUsers, remoteRooms, account.username]);

  // Kosong jika belum ada pesan; muncul otomatis saat ada chat masuk atau dikirim walau belum dibalas
  const visibleChats = useMemo(
    () => chatThreads.filter((c) => c.messages.length > 0),
    [chatThreads]
  );

  const activeChat = useMemo(
    () => chatThreads.find((c) => c.id === activeChatId) || null,
    [chatThreads, activeChatId]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearchQuery.trim().toLowerCase();
    if (!q) return allUsers;
    return allUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.bio || "").toLowerCase().includes(q)
    );
  }, [allUsers, userSearchQuery]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const chat of visibleChats) {
      for (const msg of chat.messages) {
        const hay = `${msg.text || ""} ${msg.caption || ""}`.toLowerCase();
        if (hay.includes(q)) {
          results.push({
            chatId: chat.id,
            chatName: chat.name,
            message: msg,
          });
        }
      }
    }
    return results;
  }, [visibleChats, searchQuery]);

  const handleRegisterNewAccount = async (newUser) => {
    setAccount(newUser);
    setActiveChatId(null);
    setActiveSection("chat");
    setIsAuthenticated(true);
  };

  const handleLoginSuccess = async (matchedUser) => {
    setAccount(matchedUser);
    setActiveChatId(null);
    setActiveSection("chat");
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return (
      <LoginScreen
        usersDb={usersDb}
        onRegisterNewAccount={handleRegisterNewAccount}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectSection = (sec) => {
    setActiveSection(sec);
    if (sec !== "chat") {
      setActiveChatId(null);
    }
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const openChatWithUser = async (user) => {
    const roomId = makePairRoomId(account.username, user.username);
    try {
      await setDoc(
        doc(db, "chats", roomId),
        {
          participants: [
            account.username.toLowerCase(),
            user.username.toLowerCase(),
          ],
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (_) {}
    setActiveChatId(user.id);
    setActiveSection("chat");
  };

  const receiveIncomingMessage = async (targetUser, text) => {
    if (!targetUser) return;
    const roomId = makePairRoomId(account.username, targetUser.username);
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const incomingMsg = {
      id: `m-${Date.now()}`,
      senderUsername: targetUser.username,
      type: "text",
      text,
      time: now,
    };

    try {
      const roomRef = doc(db, "chats", roomId);
      const snap = await getDoc(roomRef);
      if (snap.exists()) {
        await updateDoc(roomRef, {
          messages: arrayUnion(incomingMsg),
          lastMessage: text,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(roomRef, {
          participants: [
            account.username.toLowerCase(),
            targetUser.username.toLowerCase(),
          ],
          messages: [incomingMsg],
          lastMessage: text,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (_) {}
  };

  const handlePickMedia = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;

    setPendingMedia({
      type: isVideo ? "video" : "image",
      url: URL.createObjectURL(file),
      name: file.name,
    });
    e.target.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeChat) return;
    const trimmed = messageText.trim();
    if (!trimmed && !pendingMedia) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMessages = [];
    if (pendingMedia) {
      newMessages.push({
        id: `m-${Date.now()}-media`,
        senderUsername: account.username,
        type: pendingMedia.type,
        mediaUrl: pendingMedia.url,
        caption: trimmed || pendingMedia.name,
        time: now,
      });
    } else if (trimmed) {
      newMessages.push({
        id: `m-${Date.now()}-text`,
        senderUsername: account.username,
        type: "text",
        text: trimmed,
        time: now,
      });
    }

    const roomId = makePairRoomId(account.username, activeChat.username);
    const previewLabel =
      pendingMedia?.caption || trimmed || pendingMedia?.name || "[Media]";

    try {
      const roomRef = doc(db, "chats", roomId);
      const snap = await getDoc(roomRef);
      if (snap.exists()) {
        await updateDoc(roomRef, {
          messages: arrayUnion(...newMessages),
          lastMessage: previewLabel,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(roomRef, {
          participants: [
            account.username.toLowerCase(),
            activeChat.username.toLowerCase(),
          ],
          messages: newMessages,
          lastMessage: previewLabel,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (_) {}

    setMessageText("");
    setPendingMedia(null);
  };

  const handlePickStoryMedia = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;

    setStoryMedia({
      type: isVideo ? "video" : "image",
      url: URL.createObjectURL(file),
    });
    e.target.value = "";
  };

  const handlePostStory = async (e) => {
    e.preventDefault();
    if (!storyText.trim() && !storyMedia) return;

    const storyId = `s-${Date.now()}`;
    const created = {
      id: storyId,
      author: `Kamu (${account.username})`,
      isMine: true,
      type: storyMedia ? storyMedia.type : "text",
      mediaUrl: storyMedia?.url || "",
      content: storyText.trim() || "Cerita baru",
      bg: "from-[#2c1f44] via-[#4c2a6a] to-[#7c3aed]",
      time: "Baru saja",
    };

    try {
      await setDoc(doc(db, "stories", storyId), {
        ...created,
        createdAt: serverTimestamp(),
      });
    } catch (_) {
      setStories((prev) => [created, ...prev]);
    }

    setStoryText("");
    setStoryMedia(null);
  };

  const handleTiktokSubmit = (e) => {
    e.preventDefault();
    if (!tiktokUrl.trim()) return;
    setTiktokStatus({
      url: tiktokUrl.trim(),
      note: "Tautan siap diproses. Hubungkan ke endpoint API TikTok downloader kamu untuk mengunduh file MP4/MP3 secara langsung.",
    });
  };

  return (
    <div
      ref={rootRef}
      onMouseMove={handleMouseMoveParallax}
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${neu.pageBg}`}
    >
      <div
        aria-hidden="true"
        className="parallax-bg-layer parallax-pointer-deep pointer-events-none fixed -inset-12 bg-cover bg-center opacity-20 scale-110 will-change-transform"
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="parallax-orb-left parallax-pointer-mid pointer-events-none fixed -top-24 -left-24 h-72 w-72 rounded-full bg-[#7c3aed]/20 blur-3xl will-change-transform"
      />
      <div
        aria-hidden="true"
        className="parallax-orb-right parallax-pointer-mid pointer-events-none fixed bottom-10 -right-24 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl will-change-transform"
      />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[2px]"
        />
      )}

      {/* SIDEBAR NEUMORPHISM (KIRI) */}
      <aside
        className={`fixed top-3 bottom-3 left-3 z-40 flex w-[310px] max-w-[88vw] flex-col justify-between rounded-3xl p-3.5 transition-all duration-300 ease-out ${
          neu.neuRaised
        } ${
          sidebarOpen
            ? "translate-x-0 opacity-100"
            : "-translate-x-[115%] opacity-0 pointer-events-none"
        }`}
      >
        <div className="space-y-3 overflow-y-auto pr-0.5">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 text-left"
              title="Tutup Sidebar"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-2xl bg-[#2c1f44] text-sm font-black text-white ${neu.neuBtn}`}
              >
                R
              </span>
              <div>
                <div className="text-sm font-bold tracking-tight">RysChat</div>
                <div className={`text-[10px] ${neu.muted}`}>
                  Neumorphism + GSAP
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className={`h-8 w-8 rounded-xl text-xs font-bold ${neu.neuBtn}`}
              aria-label="Tutup sidebar"
            >
              ✕
            </button>
          </div>

          <div className={`rounded-2xl p-2.5 ${neu.neuInset}`}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={account.avatar}
                  alt={account.username}
                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#7c3aed]/40"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {account.username}
                  </div>
                  <div className={`truncate text-[11px] ${neu.muted}`}>
                    Klik untuk detail akun
                  </div>
                </div>
              </div>
              <span className="text-xs opacity-75">
                {accountOpen ? "▲" : "▼"}
              </span>
            </button>

            {accountOpen && (
              <div className="mt-2.5 space-y-2 border-t border-current/10 pt-2.5 text-xs">
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${neu.muted}`}
                  >
                    Username
                  </span>
                  <span className="font-medium">{account.username}</span>
                </div>
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${neu.muted}`}
                  >
                    Email
                  </span>
                  <span className="font-medium break-all">{account.email}</span>
                </div>
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${neu.muted}`}
                  >
                    Password
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-medium">
                      {showPassword ? account.password : "••••••••••••"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className={`rounded-lg px-2 py-0.5 text-[11px] ${neu.neuBtn}`}
                    >
                      {showPassword ? "Sembunyi" : "Lihat"}
                    </button>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      setIsAuthenticated(false);
                    }}
                    className={`w-full rounded-xl py-1.5 text-xs font-semibold ${neu.neuBtn}`}
                  >
                    Keluar Akun
                  </button>
                </div>
              </div>
            )}
          </div>

          <nav className="space-y-1.5 text-sm">
            <div>
              <button
                type="button"
                onClick={() => toggleGroup("ryschatMenu")}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.neuBtn}`}
              >
                <span className="font-medium">Ryschat Menu</span>
                <span className="text-xs opacity-70">
                  {openGroups.ryschatMenu ? "▾" : "▸"}
                </span>
              </button>

              {openGroups.ryschatMenu && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  {[
                    { id: "chat", label: "Chat" },
                    { id: "search-user", label: "Search user" },
                    { id: "pembaruan", label: "Pembaruan" },
                    { id: "panggilan", label: "Panggilan" },
                    { id: "you", label: "You" },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSection(sub.id)}
                      className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                        activeSection === sub.id ? neu.neuInset : neu.neuBtn
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => toggleGroup("settings")}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.neuBtn}`}
              >
                <span className="font-medium">Settings</span>
                <span className="text-xs opacity-70">
                  {openGroups.settings ? "▾" : "▸"}
                </span>
              </button>

              {openGroups.settings && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  {[
                    { id: "settings-privasi", label: "Privasi" },
                    { id: "settings-bahasa", label: "Bahasa" },
                    { id: "settings-tampilan", label: "Tampilan" },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSection(sub.id)}
                      className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                        activeSection === sub.id ? neu.neuInset : neu.neuBtn
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => toggleGroup("tools")}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.neuBtn}`}
              >
                <span className="font-medium">Tools</span>
                <span className="text-xs opacity-70">
                  {openGroups.tools ? "▾" : "▸"}
                </span>
              </button>

              {openGroups.tools && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  <button
                    type="button"
                    onClick={() => selectSection("tools-tiktok")}
                    className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                      activeSection === "tools-tiktok"
                        ? neu.neuInset
                        : neu.neuBtn
                    }`}
                  >
                    Tiktok Downloader
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => selectSection("about")}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-medium transition ${
                activeSection === "about" ? neu.neuInset : neu.neuBtn
              }`}
            >
              About Ryschat
            </button>

            <button
              type="button"
              onClick={() => selectSection("search")}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-medium transition ${
                activeSection === "search" ? neu.neuInset : neu.neuBtn
              }`}
            >
              Search messeage
            </button>
          </nav>
        </div>

        <div className="pt-3">
          <ThreeWayThemeToggle theme={theme} onChange={setTheme} neu={neu} />
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col p-3 md:p-5">
        <header
          className={`mb-4 flex items-center justify-between rounded-2xl px-4 py-2.5 ${neu.neuRaised}`}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition"
            title="Klik Logo RysChat untuk buka/tutup Sidebar"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl bg-[#2c1f44] text-base font-black text-white ${neu.neuBtn}`}
            >
              R
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">RysChat</div>
              <div className={`text-[11px] leading-tight ${neu.muted}`}>
                Klik logo untuk buka sidebar
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectSection("search-user")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${neu.neuBtn}`}
            >
              🔍 Search user
            </button>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${neu.neuInset}`}
            >
              Mode: {theme}
            </span>
          </div>
        </header>

        <main ref={mainRef} className="flex-1">
          {/* CHAT */}
          {activeSection === "chat" && (
            <div className="section-animate min-h-[520px]">
              {!activeChat ? (
                <section className={`rounded-3xl p-4 ${neu.neuRaised}`}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-2 pt-1">
                    <div>
                      <h2 className="text-base font-bold">Chat</h2>
                      <p className={`text-xs ${neu.muted}`}>
                        Kosong saat akun baru; muncul otomatis saat ada chat masuk atau dikirim
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectSection("search-user")}
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium ${neu.neuBtn}`}
                      >
                        + Cari User
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          receiveIncomingMessage(
                            allUsers[0],
                            "Halo! Ini pesan masuk realtime walau belum kamu balas."
                          )
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium ${neu.neuBtn}`}
                      >
                        + Simulasi Chat Masuk
                      </button>
                    </div>
                  </div>

                  {visibleChats.length === 0 ? (
                    <div
                      className={`flex min-h-[340px] flex-col items-center justify-center rounded-2xl p-6 text-center ${neu.neuInset}`}
                    >
                      <div className="mb-2 text-3xl">💬</div>
                      <div className="text-sm font-semibold">
                        Belum ada percakapan
                      </div>
                      <p className={`mt-1 max-w-sm text-xs ${neu.muted}`}>
                        Halaman chat masih kosong. Gunakan fitur Search user untuk mulai mengirim pesan atau tunggu pesan masuk dari user lain.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 p-1">
                      {visibleChats.map((chat) => {
                        const lastMsg = chat.messages[chat.messages.length - 1];
                        const hasReplied = chat.messages.some(
                          (m) => m.sender === "me"
                        );
                        return (
                          <button
                            key={chat.id}
                            type="button"
                            onClick={() => setActiveChatId(chat.id)}
                            className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${neu.neuBtn}`}
                          >
                            <img
                              src={chat.avatar}
                              alt={chat.name}
                              className="h-12 w-12 shrink-0 rounded-full object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="truncate text-sm font-semibold">
                                    {chat.name}
                                  </span>
                                  {!hasReplied && (
                                    <span className="rounded-full bg-[#7c3aed] px-2 py-0.5 text-[10px] font-semibold text-white">
                                      Belum dibalas
                                    </span>
                                  )}
                                </div>
                                <span className={`text-[11px] ${neu.muted}`}>
                                  {lastMsg?.time}
                                </span>
                              </div>
                              <p className={`truncate text-xs ${neu.muted}`}>
                                {lastMsg?.type === "image"
                                  ? `📷 ${lastMsg.caption || "Foto"}`
                                  : lastMsg?.type === "video"
                                  ? `🎬 ${lastMsg.caption || "Video"}`
                                  : lastMsg?.text}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : (
                <section
                  className={`flex h-[calc(100vh-118px)] min-h-[520px] flex-col rounded-3xl ${neu.neuRaised}`}
                >
                  <div className="flex items-center justify-between border-b border-current/10 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveChatId(null)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.neuBtn}`}
                      >
                        ← Kembali
                      </button>
                      <img
                        src={activeChat.avatar}
                        alt={activeChat.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-bold">{activeChat.name}</div>
                        <div className={`text-xs ${neu.muted}`}>
                          {activeChat.username} •{" "}
                          {activeChat.online ? "Online" : "Offline"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {activeChat.messages.map((msg) => {
                      const isMe = msg.sender === "me";
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isMe ? "items-end" : "items-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
                              isMe ? neu.bubbleMe : neu.bubbleThem
                            }`}
                          >
                            {msg.type === "image" && msg.mediaUrl && (
                              <img
                                src={msg.mediaUrl}
                                alt={msg.caption || "Foto"}
                                className="mb-1.5 max-h-64 w-full rounded-xl object-cover"
                              />
                            )}
                            {msg.type === "video" && msg.mediaUrl && (
                              <video
                                src={msg.mediaUrl}
                                controls
                                className="mb-1.5 max-h-64 w-full rounded-xl bg-black"
                              />
                            )}
                            {msg.text && (
                              <p className="whitespace-pre-wrap">{msg.text}</p>
                            )}
                            {msg.caption && msg.type !== "text" && (
                              <p className="mt-1 text-xs opacity-90">
                                {msg.caption}
                              </p>
                            )}
                          </div>
                          <span className={`mt-1 px-1 text-[10px] ${neu.muted}`}>
                            {msg.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {pendingMedia && (
                    <div
                      className={`mx-4 mb-2 flex items-center justify-between gap-3 rounded-2xl p-2.5 ${neu.neuInset}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {pendingMedia.type === "image" ? (
                          <img
                            src={pendingMedia.url}
                            alt="Preview"
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <video
                            src={pendingMedia.url}
                            className="h-14 w-14 rounded-xl object-cover bg-black"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase">
                            {pendingMedia.type === "image"
                              ? "Foto siap kirim"
                              : "Video siap kirim"}
                          </div>
                          <div className={`truncate text-xs ${neu.muted}`}>
                            {pendingMedia.name}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingMedia(null)}
                        className={`rounded-lg px-2.5 py-1 text-xs ${neu.neuBtn}`}
                      >
                        Batal
                      </button>
                    </div>
                  )}

                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 border-t border-current/10 p-3"
                  >
                    <input
                      ref={mediaInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handlePickMedia}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => mediaInputRef.current?.click()}
                      title="Kirim Foto atau Video"
                      className={`flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium ${neu.neuBtn}`}
                    >
                      <span>📷/🎬</span>
                      <span className="hidden sm:inline">Media</span>
                    </button>

                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={
                        pendingMedia
                          ? "Tambah caption (opsional)..."
                          : "Tulis pesan..."
                      }
                      className={`h-10 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
                    />

                    <button
                      type="submit"
                      className={`h-10 shrink-0 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7c3aed] px-4 text-sm font-semibold text-white ${neu.neuBtn}`}
                    >
                      Kirim
                    </button>
                  </form>
                </section>
              )}
            </div>
          )}

          {/* SEARCH USER */}
          {activeSection === "search-user" && (
            <section className={`section-animate space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}>
              <div>
                <h2 className="text-lg font-bold">Search user</h2>
                <p className={`text-xs ${neu.muted}`}>
                  Cari pengguna berdasarkan nama atau @username lalu mulai ngobrol
                </p>
              </div>

              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Cari nama atau @username (contoh: zkaadev, nadia)..."
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
              />

              <div className="space-y-2.5">
                {filteredUsers.length === 0 ? (
                  <p className={`text-xs ${neu.muted}`}>
                    User tidak ditemukan.
                  </p>
                ) : (
                  filteredUsers.map((u) => (
                    <div
                      key={u.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl p-3 ${neu.neuInset}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {u.name}
                          </div>
                          <div className={`truncate text-xs ${neu.muted}`}>
                            {u.username} • {u.bio}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openChatWithUser(u)}
                        className={`shrink-0 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7c3aed] px-3.5 py-2 text-xs font-semibold text-white ${neu.neuBtn}`}
                      >
                        Chat
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* PEMBARUAN */}
          {activeSection === "pembaruan" && (
            <section className={`section-animate rounded-3xl p-5 ${neu.neuRaised}`}>
              <h2 className="mb-1 text-lg font-bold">Pembaruan</h2>
              <p className={`mb-4 text-xs ${neu.muted}`}>
                Cerita foto, video, atau teks dari kamu dan pengguna lain
              </p>

              <form
                onSubmit={handlePostStory}
                className={`mb-6 space-y-3 rounded-2xl p-4 ${neu.neuInset}`}
              >
                <div className="text-sm font-semibold">Buat Cerita Baru</div>
                <textarea
                  rows={2}
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder="Tulis cerita teks atau caption..."
                  className={`w-full rounded-xl p-3 text-sm outline-none ${neu.neuRaised}`}
                />
                {storyMedia && (
                  <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs">
                    <span>
                      {storyMedia.type === "video"
                        ? "Video terpilih"
                        : "Foto terpilih"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStoryMedia(null)}
                      className="underline"
                    >
                      Hapus media
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    ref={storyInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handlePickStoryMedia}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => storyInputRef.current?.click()}
                    className={`rounded-xl px-3 py-2 text-xs font-medium ${neu.neuBtn}`}
                  >
                    + Pilih Foto / Video
                  </button>
                  <button
                    type="submit"
                    className={`rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7c3aed] px-4 py-2 text-xs font-semibold text-white ${neu.neuBtn}`}
                  >
                    Posting Cerita
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stories.map((st) => (
                  <div
                    key={st.id}
                    className={`overflow-hidden rounded-2xl ${neu.neuRaised}`}
                  >
                    <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                      <span className="font-semibold">{st.author}</span>
                      <span className={neu.muted}>{st.time}</span>
                    </div>

                    {st.type === "image" && st.mediaUrl && (
                      <img
                        src={st.mediaUrl}
                        alt={st.content}
                        className="h-52 w-full object-cover"
                      />
                    )}
                    {st.type === "video" && st.mediaUrl && (
                      <video
                        src={st.mediaUrl}
                        controls
                        className="h-52 w-full bg-black object-cover"
                      />
                    )}
                    {st.type === "text" && (
                      <div
                        className={`flex h-52 items-center justify-center bg-gradient-to-br p-5 text-center text-base font-bold text-white ${
                          st.bg || "from-[#2c1f44] to-[#7c3aed]"
                        }`}
                      >
                        {st.content}
                      </div>
                    )}

                    {st.type !== "text" && (
                      <div className="p-3.5 text-sm">{st.content}</div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PANGGILAN */}
          {activeSection === "panggilan" && (
            <section
              className={`section-animate flex min-h-[360px] flex-col items-center justify-center rounded-3xl p-6 text-center ${neu.neuRaised}`}
            >
              <div
                className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${neu.neuInset}`}
              >
                ⏳
              </div>
              <h2 className="mb-2 text-lg font-bold">Panggilan</h2>
              <p className="max-w-lg text-sm leading-relaxed">
                Fitur Ini akan segera tersedia jadi mohon bersabar dan gunakan
                seadanya dulu,Salam hangat dari ZkaaDev
              </p>
            </section>
          )}

          {/* YOU */}
          {activeSection === "you" && (
            <section className={`section-animate rounded-3xl p-6 ${neu.neuRaised}`}>
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <img
                  src={account.avatar}
                  alt={account.username}
                  className={`h-24 w-24 rounded-full object-cover p-1 ${neu.neuRaised}`}
                />
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl font-bold">{account.username}</h2>
                  <p className={`mt-1 text-sm ${neu.muted}`}>{account.bio}</p>

                  <div className="mt-4 flex justify-center gap-4 sm:justify-start">
                    <div className={`rounded-2xl px-4 py-2 ${neu.neuInset}`}>
                      <div className="text-lg font-bold">{account.following}</div>
                      <div className={`text-xs ${neu.muted}`}>Following</div>
                    </div>
                    <div className={`rounded-2xl px-4 py-2 ${neu.neuInset}`}>
                      <div className="text-lg font-bold">{account.followers}</div>
                      <div className={`text-xs ${neu.muted}`}>Follower</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {activeSection === "settings-privasi" && (
            <section className={`section-animate space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}>
              <h2 className="text-lg font-bold">Settings • Privasi</h2>
              {[
                { key: "lastSeen", label: "Tampilkan status terakhir dilihat" },
                { key: "readReceipts", label: "Tampilkan centang baca pesan" },
                {
                  key: "profilePublic",
                  label: "Izinkan orang lain melihat foto profil & bio",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className={`flex items-center justify-between rounded-2xl p-3.5 text-sm cursor-pointer ${neu.neuInset}`}
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={privacy[item.key]}
                    onChange={(e) =>
                      setPrivacy((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#7c3aed]"
                  />
                </label>
              ))}
            </section>
          )}

          {activeSection === "settings-bahasa" && (
            <section className={`section-animate space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}>
              <h2 className="text-lg font-bold">Settings • Bahasa</h2>
              <div className="grid max-w-sm grid-cols-1 gap-3">
                {["Bahasa Indonesia", "English", "Jawa"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-2xl px-4 py-3 text-left text-sm transition ${
                      language === lang ? neu.neuInset : neu.neuBtn
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </section>
          )}

          {activeSection === "settings-tampilan" && (
            <section
              className={`section-animate max-w-md space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-lg font-bold">Settings • Tampilan</h2>
              <p className={`text-xs ${neu.muted}`}>
                Pilih tema Neumorphism (Light, Sunset, atau Dark):
              </p>
              <ThreeWayThemeToggle theme={theme} onChange={setTheme} neu={neu} />
            </section>
          )}

          {/* TOOLS: TIKTOK DOWNLOADER */}
          {activeSection === "tools-tiktok" && (
            <section
              className={`section-animate max-w-xl space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-lg font-bold">Tools • Tiktok Downloader</h2>
              <p className={`text-xs ${neu.muted}`}>
                Tempel tautan video TikTok untuk memproses unduhan.
              </p>
              <form
                onSubmit={handleTiktokSubmit}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="url"
                  required
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="https://www.tiktok.com/@user/video/..."
                  className={`h-11 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
                />
                <button
                  type="submit"
                  className={`h-11 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7c3aed] px-5 text-sm font-semibold text-white ${neu.neuBtn}`}
                >
                  Proses Link
                </button>
              </form>
              {tiktokStatus && (
                <div
                  className={`rounded-2xl p-3.5 text-xs space-y-1 ${neu.neuInset}`}
                >
                  <div className="font-semibold break-all">
                    Link: {tiktokStatus.url}
                  </div>
                  <div className={neu.muted}>{tiktokStatus.note}</div>
                </div>
              )}
            </section>
          )}

          {/* ABOUT RYSCHAT */}
          {activeSection === "about" && (
            <section
              className={`section-animate max-w-2xl space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-xl font-bold">RysChat Dev</h2>

              <div className="space-y-2.5 text-sm leading-relaxed">
                <p>Halo semuanya!</p>
                <p>
                  Perkenalkan, saya Zkaaa, seorang Solo Developer yang sedang
                  mengembangkan sebuah aplikasi chat bernama RysChat.
                </p>
                <p>
                  Saya membangun RysChat dengan tujuan menciptakan aplikasi
                  komunikasi yang nyaman, praktis, dan memiliki berbagai fitur
                  menarik, sehingga ke depannya mampu bersaing dengan aplikasi
                  chat lainnya.
                </p>
              </div>

              <div className={`space-y-2.5 rounded-2xl p-4 text-sm ${neu.neuInset}`}>
                <h3 className="font-bold">Bantu Kembangkan RysChat!</h3>
                <p className="leading-relaxed">
                  Jika kalian menemukan bug, error, atau masalah saat menggunakan
                  RysChat, silakan hubungi saya melalui nomor yang tersedia di
                  bawah.
                </p>
                <div className="pt-1 space-y-1">
                  <div className="font-semibold">Kontak Developer:</div>
                  {WHATSAPP_CONTACTS.map((wa) => (
                    <div
                      key={wa.raw}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>
                        {wa.number}[{wa.label}]
                      </span>
                      <a
                        href={`https://wa.me/${wa.raw}`}
                        target="_blank"
                        rel="noreferrer"
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${neu.neuBtn}`}
                      >
                        Chat WA
                      </a>
                    </div>
                  ))}
                  <div className={`pt-0.5 text-xs ${neu.muted}`}>
                    Customer Sevice Online 14.00-23.00
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-sm leading-relaxed">
                <h3 className="font-bold">Punya Ide atau Saran?</h3>
                <p>
                  Jangan ragu untuk memberikan saran fitur apa saja yang menurut
                  kalian perlu ditambahkan ke RysChat. Setiap masukan dari kalian
                  sangat berarti untuk perkembangan aplikasi ini.
                </p>

                <h3 className="font-bold pt-1">Dukungan Kalian Berarti!</h3>
                <p>
                  Jangan lupa untuk selalu mendukung saya agar semakin semangat
                  dalam mengembangkan RysChat dan menghadirkan update serta
                  fitur-fitur baru ke depannya.
                </p>

                <p className="pt-1">
                  Terima kasih sudah menjadi bagian dari perjalanan RysChat!
                </p>
                <p className="font-semibold">Zkaaa | RysChat Developer</p>
              </div>
            </section>
          )}

          {/* SEARCH MESSEAGE */}
          {activeSection === "search" && (
            <section className={`section-animate space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}>
              <h2 className="text-lg font-bold">Search messeage</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kata kunci di dalam pesan..."
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
              />

              {searchQuery.trim() && (
                <div className="space-y-2.5">
                  {searchResults.length === 0 ? (
                    <p className={`text-xs ${neu.muted}`}>
                      Tidak ada pesan yang cocok.
                    </p>
                  ) : (
                    searchResults.map((item, idx) => (
                      <button
                        key={`${item.chatId}-${item.message.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveChatId(item.chatId);
                          setActiveSection("chat");
                        }}
                        className={`block w-full rounded-2xl p-3 text-left transition ${neu.neuBtn}`}
                      >
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{item.chatName}</span>
                          <span className={neu.muted}>{item.message.time}</span>
                        </div>
                        <p className="mt-1 text-sm">
                          {item.message.text || item.message.caption || "[Media]"}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
