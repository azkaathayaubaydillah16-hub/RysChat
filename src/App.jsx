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
    bio: "RysChat member • Liquid Glass",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    followers: 0,
    following: 0,
  },
];

const THEMES = {
  light: {
    pageBg: "bg-[#f4f5f7] text-neutral-950",
    glassPanel:
      "bg-white/85 backdrop-blur-xl border border-neutral-950/10 shadow-[0_12px_36px_rgba(0,0,0,0.06)]",
    glassCard:
      "bg-white/95 backdrop-blur-xl border border-neutral-950/15 shadow-[0_6px_20px_rgba(0,0,0,0.04)]",
    glassInset:
      "bg-neutral-100/90 backdrop-blur-md border border-neutral-950/10 shadow-inner",
    solidFill: "bg-[#f4f5f7] border border-neutral-950/10",
    btnSubtle:
      "bg-white/90 hover:bg-neutral-100 text-neutral-900 border border-neutral-950/15 transition",
    btnPrimary:
      "bg-neutral-950 hover:bg-neutral-800 text-white border border-neutral-950 transition",
    muted: "text-neutral-500",
    bubbleThem:
      "bg-neutral-200/85 backdrop-blur-md text-neutral-950 border border-neutral-950/10",
    bubbleMe:
      "bg-neutral-950 text-white border border-neutral-950",
  },
  sunset: {
    pageBg: "bg-[#111111] text-white",
    glassPanel:
      "bg-neutral-900/75 backdrop-blur-2xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.45)]",
    glassCard:
      "bg-white/[0.06] backdrop-blur-xl border border-white/15 hover:bg-white/[0.1] transition",
    glassInset:
      "bg-black/55 backdrop-blur-md border border-white/10",
    solidFill: "bg-[#121214] border border-white/10",
    btnSubtle:
      "bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/15 transition",
    btnPrimary:
      "bg-white hover:bg-neutral-200 text-neutral-950 border border-white transition",
    muted: "text-neutral-400",
    bubbleThem:
      "bg-white/[0.08] backdrop-blur-md text-white border border-white/15",
    bubbleMe:
      "bg-white text-neutral-950 border border-white",
  },
  dark: {
    pageBg: "bg-[#09090b] text-white",
    glassPanel:
      "bg-[#111113]/85 backdrop-blur-2xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.65)]",
    glassCard:
      "bg-white/[0.05] backdrop-blur-xl border border-white/10 hover:bg-white/[0.09] transition",
    glassInset:
      "bg-[#09090b]/90 backdrop-blur-md border border-white/10",
    solidFill: "bg-[#0e0e11] border border-white/10",
    btnSubtle:
      "bg-white/[0.07] hover:bg-white/[0.14] text-white border border-white/15 transition",
    btnPrimary:
      "bg-white hover:bg-neutral-200 text-neutral-950 border border-white transition",
    muted: "text-neutral-400",
    bubbleThem:
      "bg-white/[0.07] backdrop-blur-md text-white border border-white/15",
    bubbleMe:
      "bg-white text-neutral-950 border border-white",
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
      {/* Kuping menyatu ke kepala */}
      <div
        aria-hidden="true"
        className="absolute top-2 left-5 h-12 w-12 rounded-full bg-neutral-950 border border-white/15 transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-2 right-5 h-12 w-12 rounded-full bg-neutral-950 border border-white/15 transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 left-9 h-7 w-8 rounded-full bg-neutral-950"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 right-9 h-7 w-8 rounded-full bg-neutral-950"
      />

      {/* Kepala Panda */}
      <div className="relative z-10 flex h-24 w-32 flex-col items-center justify-center rounded-[46px] bg-white border border-neutral-200 shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
        <div
          style={{ transform: `translateX(${lookOffset}px)` }}
          className="flex items-center justify-center gap-4 transition-transform duration-200"
        >
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-neutral-950">
            <span className="h-3.5 w-3.5 rounded-full bg-white translate-x-0.5 -translate-y-0.5" />
          </div>
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-neutral-950">
            <span className="h-3.5 w-3.5 rounded-full bg-white -translate-x-0.5 -translate-y-0.5" />
          </div>
        </div>

        <div className="mt-1 flex w-full items-center justify-between px-4">
          <span className="h-2 w-3.5 rounded-full bg-neutral-300" />
          <div className="flex flex-col items-center">
            <span className="h-2.5 w-3.5 rounded-b-full bg-neutral-950" />
            <div className="flex -mt-0.5">
              <span className="h-2 w-2.5 rounded-bl-full border-b-2 border-l-2 border-neutral-950" />
              <span className="h-2 w-2.5 rounded-br-full border-b-2 border-r-2 border-neutral-950" />
            </div>
          </div>
          <span className="h-2 w-3.5 rounded-full bg-neutral-300" />
        </div>

        {/* Tangan panda naik menutup mata saat fokus ke password */}
        <div
          aria-hidden="true"
          className={`absolute left-2 h-8 w-9 rounded-full bg-neutral-950 border border-white/25 transition-all duration-300 ease-out ${
            isPasswordFocused
              ? "top-5 translate-x-4 rotate-12 scale-105"
              : "top-[74px] -translate-x-2 rotate-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute right-2 h-8 w-9 rounded-full bg-neutral-950 border border-white/25 transition-all duration-300 ease-out ${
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
        setErrorMsg("Username/Email dan Password wajib diisi.");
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
          setErrorMsg("Username/Email atau Password salah.");
          return;
        }

        onLoginSuccess(matchedUser);
      } catch (_) {
        setErrorMsg("Gagal memeriksa akun ke database.");
      } finally {
        setSubmitting(false);
      }
    } else {
      const cleanUser = usernameInput.trim();
      const cleanEmail = emailInput.trim().toLowerCase();
      const cleanPass = password;

      if (!cleanUser || !cleanEmail || !cleanPass.trim()) {
        setErrorMsg("Username, Email, dan Password wajib diisi.");
        return;
      }
      if (!cleanEmail.includes("@")) {
        setErrorMsg("Format email tidak valid.");
        return;
      }
      if (cleanPass.length < 6) {
        setErrorMsg("Password minimal 6 karakter.");
        return;
      }

      const duplicate = usersDb.some(
        (u) =>
          (u.username || "").toLowerCase() === cleanUser.toLowerCase() ||
          (u.email || "").toLowerCase() === cleanEmail
      );
      if (duplicate) {
        setErrorMsg("Username atau Email sudah terdaftar.");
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
          bio: "RysChat member • Liquid Glass",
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
      } catch (_) {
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
      className="relative min-h-screen w-full overflow-hidden bg-[#09090b] text-white flex flex-col items-center justify-center px-4 py-8"
    >
      <div
        aria-hidden="true"
        className="login-parallax-layer pointer-events-none fixed -inset-8 bg-cover bg-center opacity-15 grayscale contrast-125 scale-110"
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />

      <div className="panda-login-card relative z-10 w-full max-w-md rounded-[28px] bg-white/[0.06] backdrop-blur-2xl border border-white/15 p-6 shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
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
            BACK
          </h1>
          <p className="mt-1.5 text-xs text-neutral-400">
            Masuk dengan Username/Email dan Password.
          </p>
        </div>

        <div className="mt-6 rounded-2xl bg-black/55 backdrop-blur-md border border-white/10 p-4">
          <h2 className="text-base font-bold text-white">
            {mode === "login" ? "Login Account" : "Create Account"}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            {mode === "login"
              ? "Default: ryschat_user / RysChatSecret#2026"
              : "Daftar akun baru — halaman chat dimulai kosong"}
          </p>

          {errorMsg && (
            <div className="mt-3 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-medium text-white">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {mode === "login" ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 focus-within:border-white/50">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  ID
                </span>
                <input
                  type="text"
                  value={identifier}
                  onFocus={() => setIsPasswordFocused(false)}
                  onChange={(e) => handleTextChange(e.target.value, setIdentifier)}
                  placeholder="Username atau Email"
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
                />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 focus-within:border-white/50">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    USER
                  </span>
                  <input
                    type="text"
                    value={usernameInput}
                    onFocus={() => setIsPasswordFocused(false)}
                    onChange={(e) =>
                      handleTextChange(e.target.value, setUsernameInput)
                    }
                    placeholder="Username"
                    className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 focus-within:border-white/50">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    MAIL
                  </span>
                  <input
                    type="email"
                    value={emailInput}
                    onFocus={() => setIsPasswordFocused(false)}
                    onChange={(e) =>
                      handleTextChange(e.target.value, setEmailInput)
                    }
                    placeholder="Work Email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
                  />
                </div>
              </>
            )}

            <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 focus-within:border-white/50">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                PW
              </span>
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
                className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((prev) => !prev)}
                className="text-[11px] font-medium text-neutral-300 hover:text-white"
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full rounded-xl bg-white hover:bg-neutral-200 disabled:opacity-50 py-2.5 text-sm font-semibold text-neutral-950 transition"
            >
              {submitting
                ? "Memproses..."
                : mode === "login"
                ? "Sign In"
                : "Sign Up"}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-neutral-400">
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

        <div className="mt-4 text-center text-[10px] font-semibold tracking-[0.22em] text-neutral-500 uppercase">
          RYSCHAT • LIQUID GLASS
        </div>
      </div>
    </div>
  );
}

function ThreeWayThemeToggle({ theme, onChange, glass }) {
  const index = theme === "light" ? 0 : theme === "sunset" ? 1 : 2;

  return (
    <div className="w-full select-none">
      <div
        className={`relative flex items-center justify-between rounded-full p-1 ${glass.glassInset}`}
      >
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${index * 100}%)` }}
          className={`absolute top-1 left-1 h-9 w-[calc((100%-8px)/3)] rounded-full transition-transform duration-300 ease-out ${
            theme === "light"
              ? "bg-neutral-950 shadow-sm"
              : "bg-white shadow-sm"
          }`}
        />

        {[
          { id: "light", label: "Light" },
          { id: "sunset", label: "Glass" },
          { id: "dark", label: "Dark" },
        ].map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative z-10 flex h-9 flex-1 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                active
                  ? theme === "light"
                    ? "text-white"
                    : "text-neutral-950"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              {item.label}
            </button>
          );
        })}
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

  const [stories, setStories] = useState([]);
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

  const glass = THEMES[theme];

  // Realtime listener: koleksi `users` di Firestore
  useEffect(() => {
    const qUsers = query(collection(db, "users"));
    const unsubUsers = onSnapshot(qUsers, (snap) => {
      const loaded = [];
      snap.forEach((d) => {
        loaded.push({ uid: d.id, ...d.data() });
      });
      if (loaded.length > 0) {
        setUsersDb(loaded);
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

  // Realtime listener: koleksi `stories` di Firestore (kosong jika belum ada story di DB)
  useEffect(() => {
    const qStories = query(collection(db, "stories"));
    const unsubStories = onSnapshot(qStories, (snap) => {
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

  // Hanya user asli di Firestore (kecuali akun sendiri)
  const realUsers = useMemo(() => {
    return usersDb
      .filter(
        (u) =>
          u.username &&
          u.username.toLowerCase() !== account.username.toLowerCase()
      )
      .map((u) => {
        const cleanHandle = u.username.startsWith("@")
          ? u.username
          : `@${u.username}`;
        return {
          id: u.uid || cleanHandle,
          name: u.username,
          username: cleanHandle,
          bio: u.bio || "RysChat member",
          avatar:
            u.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
          online: true,
        };
      });
  }, [usersDb, account.username]);

  const chatThreads = useMemo(() => {
    return realUsers.map((user) => {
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
  }, [realUsers, remoteRooms, account.username]);

  // Kosong jika belum ada pesan; muncul otomatis saat ada chat masuk atau dikirim walau belum dibalas
  const visibleChats = useMemo(
    () => chatThreads.filter((c) => c.messages.length > 0),
    [chatThreads]
  );

  const activeChat = useMemo(
    () => chatThreads.find((c) => c.id === activeChatId) || null,
    [chatThreads, activeChatId]
  );

  // Search User: kosong jika input kosong atau tidak ada yang cocok
  const filteredUsers = useMemo(() => {
    const q = userSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return realUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    );
  }, [realUsers, userSearchQuery]);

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
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const created = {
      id: storyId,
      author: account.username,
      isMine: true,
      type: storyMedia ? storyMedia.type : "text",
      mediaUrl: storyMedia?.url || "",
      content: storyText.trim() || "Cerita baru",
      time: timeStr,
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
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${glass.pageBg}`}
    >
      <div
        aria-hidden="true"
        className="parallax-bg-layer parallax-pointer-deep pointer-events-none fixed -inset-12 bg-cover bg-center opacity-15 grayscale contrast-125 scale-110 will-change-transform"
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="parallax-orb-left parallax-pointer-mid pointer-events-none fixed -top-24 -left-24 h-72 w-72 rounded-full bg-white/[0.05] blur-3xl will-change-transform"
      />
      <div
        aria-hidden="true"
        className="parallax-orb-right parallax-pointer-mid pointer-events-none fixed bottom-10 -right-24 h-80 w-80 rounded-full bg-white/[0.04] blur-3xl will-change-transform"
      />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
        />
      )}

      {/* SIDEBAR LIQUID GLASS (KIRI) */}
      <aside
        className={`fixed top-3 bottom-3 left-3 z-40 flex w-[310px] max-w-[88vw] flex-col justify-between rounded-3xl p-3.5 transition-all duration-300 ease-out ${
          glass.glassPanel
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
                className={`flex h-9 w-9 items-center justify-center rounded-2xl text-sm font-black ${glass.btnPrimary}`}
              >
                R
              </span>
              <div>
                <div className="text-sm font-bold tracking-tight">RysChat</div>
                <div className={`text-[10px] ${glass.muted}`}>
                  Liquid Glass
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className={`h-8 w-8 rounded-xl text-xs font-bold ${glass.btnSubtle}`}
              aria-label="Tutup sidebar"
            >
              X
            </button>
          </div>

          <div className={`rounded-2xl p-2.5 ${glass.glassInset}`}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={account.avatar}
                  alt={account.username}
                  className="h-10 w-10 shrink-0 rounded-full object-cover grayscale border border-current/20"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {account.username}
                  </div>
                  <div className={`truncate text-[11px] ${glass.muted}`}>
                    Detail akun
                  </div>
                </div>
              </div>
              <span className="text-xs opacity-75">
                {accountOpen ? "^" : "v"}
              </span>
            </button>

            {accountOpen && (
              <div className="mt-2.5 space-y-2 border-t border-current/10 pt-2.5 text-xs">
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${glass.muted}`}
                  >
                    Username
                  </span>
                  <span className="font-medium">{account.username}</span>
                </div>
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${glass.muted}`}
                  >
                    Email
                  </span>
                  <span className="font-medium break-all">{account.email}</span>
                </div>
                <div>
                  <span
                    className={`block text-[10px] uppercase tracking-wider ${glass.muted}`}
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
                      className={`rounded-lg px-2 py-0.5 text-[11px] ${glass.btnSubtle}`}
                    >
                      {showPassword ? "Hide" : "Show"}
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
                    className={`w-full rounded-xl py-1.5 text-xs font-semibold ${glass.btnSubtle}`}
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${glass.btnSubtle}`}
              >
                <span className="font-medium">Ryschat Menu</span>
                <span className="text-xs opacity-70">
                  {openGroups.ryschatMenu ? "v" : ">"}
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
                        activeSection === sub.id
                          ? glass.btnPrimary
                          : glass.btnSubtle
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${glass.btnSubtle}`}
              >
                <span className="font-medium">Settings</span>
                <span className="text-xs opacity-70">
                  {openGroups.settings ? "v" : ">"}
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
                        activeSection === sub.id
                          ? glass.btnPrimary
                          : glass.btnSubtle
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${glass.btnSubtle}`}
              >
                <span className="font-medium">Tools</span>
                <span className="text-xs opacity-70">
                  {openGroups.tools ? "v" : ">"}
                </span>
              </button>

              {openGroups.tools && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  <button
                    type="button"
                    onClick={() => selectSection("tools-tiktok")}
                    className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                      activeSection === "tools-tiktok"
                        ? glass.btnPrimary
                        : glass.btnSubtle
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
                activeSection === "about" ? glass.btnPrimary : glass.btnSubtle
              }`}
            >
              About Ryschat
            </button>

            <button
              type="button"
              onClick={() => selectSection("search")}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-medium transition ${
                activeSection === "search" ? glass.btnPrimary : glass.btnSubtle
              }`}
            >
              Search messeage
            </button>
          </nav>
        </div>

        <div className="pt-3">
          <ThreeWayThemeToggle theme={theme} onChange={setTheme} glass={glass} />
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col p-3 md:p-5">
        <header
          className={`mb-4 flex items-center justify-between rounded-2xl px-4 py-2.5 ${glass.glassPanel}`}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition"
            title="Klik Logo RysChat untuk buka/tutup Sidebar"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-base font-black ${glass.btnPrimary}`}
            >
              R
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">RysChat</div>
              <div className={`text-[11px] leading-tight ${glass.muted}`}>
                Klik logo untuk buka sidebar
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectSection("search-user")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${glass.btnSubtle}`}
            >
              Search user
            </button>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${glass.glassInset}`}
            >
              Mode: {theme}
            </span>
          </div>
        </header>

        <main ref={mainRef} className="flex flex-1 flex-col">
          {/* CHAT */}
          {activeSection === "chat" && (
            <div className="section-animate flex flex-1 flex-col">
              {!activeChat ? (
                <section
                  className={`flex flex-1 flex-col rounded-3xl p-4 ${glass.glassPanel}`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-2 pt-1">
                    <div>
                      <h2 className="text-base font-bold">Chat</h2>
                      <p className={`text-xs ${glass.muted}`}>
                        Kosong saat akun baru; muncul saat ada chat masuk atau dikirim
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => selectSection("search-user")}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium ${glass.btnSubtle}`}
                    >
                      + Cari User
                    </button>
                  </div>

                  {visibleChats.length === 0 ? (
                    <div
                      className={`flex min-h-[calc(100vh-200px)] flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center ${glass.solidFill}`}
                    >
                      <div className="text-sm font-semibold">
                        Belum ada percakapan
                      </div>
                      <p className={`mt-1 max-w-sm text-xs ${glass.muted}`}>
                        Halaman chat masih kosong. Gunakan Search user untuk mulai mengirim pesan atau tunggu pesan masuk dari pengguna lain.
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
                            className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${glass.glassCard}`}
                          >
                            <img
                              src={chat.avatar}
                              alt={chat.name}
                              className="h-12 w-12 shrink-0 rounded-full object-cover grayscale"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="truncate text-sm font-semibold">
                                    {chat.name}
                                  </span>
                                  {!hasReplied && (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${glass.btnPrimary}`}
                                    >
                                      Belum dibalas
                                    </span>
                                  )}
                                </div>
                                <span className={`text-[11px] ${glass.muted}`}>
                                  {lastMsg?.time}
                                </span>
                              </div>
                              <p className={`truncate text-xs ${glass.muted}`}>
                                {lastMsg?.type === "image"
                                  ? `Foto: ${lastMsg.caption || ""}`
                                  : lastMsg?.type === "video"
                                  ? `Video: ${lastMsg.caption || ""}`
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
                  className={`flex h-[calc(100vh-118px)] min-h-[520px] flex-col rounded-3xl ${glass.glassPanel}`}
                >
                  <div className="flex items-center justify-between border-b border-current/10 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveChatId(null)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${glass.btnSubtle}`}
                      >
                        Kembali
                      </button>
                      <img
                        src={activeChat.avatar}
                        alt={activeChat.name}
                        className="h-10 w-10 rounded-full object-cover grayscale"
                      />
                      <div>
                        <div className="text-sm font-bold">{activeChat.name}</div>
                        <div className={`text-xs ${glass.muted}`}>
                          {activeChat.username}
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
                              isMe ? glass.bubbleMe : glass.bubbleThem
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
                          <span className={`mt-1 px-1 text-[10px] ${glass.muted}`}>
                            {msg.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {pendingMedia && (
                    <div
                      className={`mx-4 mb-2 flex items-center justify-between gap-3 rounded-2xl p-2.5 ${glass.glassInset}`}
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
                          <div className={`truncate text-xs ${glass.muted}`}>
                            {pendingMedia.name}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingMedia(null)}
                        className={`rounded-lg px-2.5 py-1 text-xs ${glass.btnSubtle}`}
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
                      className={`flex h-10 shrink-0 items-center rounded-xl px-3 text-xs font-medium ${glass.btnSubtle}`}
                    >
                      Media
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
                      className={`h-10 flex-1 rounded-xl px-3.5 text-sm outline-none ${glass.glassInset}`}
                    />

                    <button
                      type="submit"
                      className={`h-10 shrink-0 rounded-xl px-4 text-sm font-semibold ${glass.btnPrimary}`}
                    >
                      Kirim
                    </button>
                  </form>
                </section>
              )}
            </div>
          )}

          {/* SEARCH USER: Kosong jika tidak ada username yang cocok */}
          {activeSection === "search-user" && (
            <section
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <div>
                <h2 className="text-lg font-bold">Search user</h2>
                <p className={`text-xs ${glass.muted}`}>
                  Ketik nama atau username yang terdaftar untuk mencari pengguna
                </p>
              </div>

              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Ketik username..."
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${glass.glassInset}`}
              />

              {filteredUsers.length > 0 && (
                <div className="space-y-2.5">
                  {filteredUsers.map((u) => (
                    <div
                      key={u.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl p-3 ${glass.glassCard}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover grayscale"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {u.name}
                          </div>
                          <div className={`truncate text-xs ${glass.muted}`}>
                            {u.username}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openChatWithUser(u)}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${glass.btnPrimary}`}
                      >
                        Chat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* PEMBARUAN */}
          {activeSection === "pembaruan" && (
            <section
              className={`section-animate flex-1 rounded-3xl p-5 ${glass.glassPanel}`}
            >
              <h2 className="mb-1 text-lg font-bold">Pembaruan</h2>
              <p className={`mb-4 text-xs ${glass.muted}`}>
                Cerita foto, video, atau teks
              </p>

              <form
                onSubmit={handlePostStory}
                className={`mb-6 space-y-3 rounded-2xl p-4 ${glass.glassInset}`}
              >
                <div className="text-sm font-semibold">Buat Cerita Baru</div>
                <textarea
                  rows={2}
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder="Tulis cerita teks atau caption..."
                  className={`w-full rounded-xl p-3 text-sm outline-none ${glass.glassCard}`}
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
                    className={`rounded-xl px-3 py-2 text-xs font-medium ${glass.btnSubtle}`}
                  >
                    + Pilih Foto / Video
                  </button>
                  <button
                    type="submit"
                    className={`rounded-xl px-4 py-2 text-xs font-semibold ${glass.btnPrimary}`}
                  >
                    Posting Cerita
                  </button>
                </div>
              </form>

              {stories.length === 0 ? (
                <div
                  className={`flex min-h-[240px] flex-col items-center justify-center rounded-2xl p-6 text-center ${glass.solidFill}`}
                >
                  <div className="text-sm font-semibold">Belum ada cerita</div>
                  <p className={`mt-1 text-xs ${glass.muted}`}>
                    Belum ada pembaruan yang diposting.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {stories.map((st) => (
                    <div
                      key={st.id}
                      className={`overflow-hidden rounded-2xl ${glass.glassCard}`}
                    >
                      <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                        <span className="font-semibold">{st.author}</span>
                        {st.time && (
                          <span className={glass.muted}>{st.time}</span>
                        )}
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
                          className={`flex h-52 items-center justify-center p-5 text-center text-base font-bold ${glass.glassInset}`}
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
              )}
            </section>
          )}

          {/* PANGGILAN */}
          {activeSection === "panggilan" && (
            <section
              className={`section-animate flex min-h-[360px] flex-1 flex-col items-center justify-center rounded-3xl p-6 text-center ${glass.glassPanel}`}
            >
              <h2 className="mb-2 text-lg font-bold">Panggilan</h2>
              <p className="max-w-lg text-sm leading-relaxed">
                Fitur Ini akan segera tersedia jadi mohon bersabar dan gunakan
                seadanya dulu,Salam hangat dari ZkaaDev
              </p>
            </section>
          )}

          {/* YOU */}
          {activeSection === "you" && (
            <section
              className={`section-animate flex-1 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <img
                  src={account.avatar}
                  alt={account.username}
                  className={`h-24 w-24 rounded-full object-cover grayscale p-1 ${glass.glassCard}`}
                />
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl font-bold">{account.username}</h2>
                  <p className={`mt-1 text-sm ${glass.muted}`}>
                    {account.bio}
                  </p>

                  <div className="mt-4 flex justify-center gap-4 sm:justify-start">
                    <div className={`rounded-2xl px-4 py-2 ${glass.glassInset}`}>
                      <div className="text-lg font-bold">
                        {account.following}
                      </div>
                      <div className={`text-xs ${glass.muted}`}>Following</div>
                    </div>
                    <div className={`rounded-2xl px-4 py-2 ${glass.glassInset}`}>
                      <div className="text-lg font-bold">
                        {account.followers}
                      </div>
                      <div className={`text-xs ${glass.muted}`}>Follower</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {activeSection === "settings-privasi" && (
            <section
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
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
                  className={`flex items-center justify-between rounded-2xl p-3.5 text-sm cursor-pointer ${glass.glassInset}`}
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
                    className="h-4 w-4 accent-neutral-950"
                  />
                </label>
              ))}
            </section>
          )}

          {activeSection === "settings-bahasa" && (
            <section
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <h2 className="text-lg font-bold">Settings • Bahasa</h2>
              <div className="grid max-w-sm grid-cols-1 gap-3">
                {["Bahasa Indonesia", "English", "Jawa"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-2xl px-4 py-3 text-left text-sm transition ${
                      language === lang ? glass.btnPrimary : glass.btnSubtle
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
              className={`section-animate max-w-md flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <h2 className="text-lg font-bold">Settings • Tampilan</h2>
              <p className={`text-xs ${glass.muted}`}>
                Pilih tampilan Hitam Putih / Liquid Glass:
              </p>
              <ThreeWayThemeToggle theme={theme} onChange={setTheme} glass={glass} />
            </section>
          )}

          {/* TOOLS: TIKTOK DOWNLOADER */}
          {activeSection === "tools-tiktok" && (
            <section
              className={`section-animate max-w-xl flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <h2 className="text-lg font-bold">Tools • Tiktok Downloader</h2>
              <p className={`text-xs ${glass.muted}`}>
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
                  className={`h-11 flex-1 rounded-xl px-3.5 text-sm outline-none ${glass.glassInset}`}
                />
                <button
                  type="submit"
                  className={`h-11 rounded-xl px-5 text-sm font-semibold ${glass.btnPrimary}`}
                >
                  Proses Link
                </button>
              </form>
              {tiktokStatus && (
                <div
                  className={`rounded-2xl p-3.5 text-xs space-y-1 ${glass.glassInset}`}
                >
                  <div className="font-semibold break-all">
                    Link: {tiktokStatus.url}
                  </div>
                  <div className={glass.muted}>{tiktokStatus.note}</div>
                </div>
              )}
            </section>
          )}

          {/* ABOUT RYSCHAT */}
          {activeSection === "about" && (
            <section
              className={`section-animate max-w-2xl flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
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

              <div
                className={`space-y-2.5 rounded-2xl p-4 text-sm ${glass.glassInset}`}
              >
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
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${glass.btnSubtle}`}
                      >
                        Chat WA
                      </a>
                    </div>
                  ))}
                  <div className={`pt-0.5 text-xs ${glass.muted}`}>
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
            <section
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${glass.glassPanel}`}
            >
              <h2 className="text-lg font-bold">Search messeage</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kata kunci di dalam pesan..."
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${glass.glassInset}`}
              />

              {searchQuery.trim() && (
                <div className="space-y-2.5">
                  {searchResults.length === 0 ? (
                    <p className={`text-xs ${glass.muted}`}>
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
                        className={`block w-full rounded-2xl p-3 text-left transition ${glass.glassCard}`}
                      >
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{item.chatName}</span>
                          <span className={glass.muted}>
                            {item.message.time}
                          </span>
                        </div>
                        <p className="mt-1 text-sm">
                          {item.message.text ||
                            item.message.caption ||
                            "[Media]"}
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
