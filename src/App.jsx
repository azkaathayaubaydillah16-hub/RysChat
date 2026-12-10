```javascript
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Compass,
  Phone,
  Settings,
  Camera,
  Mic,
  Search,
  PhoneCall,
  Video,
  PhoneOff,
  MicOff,
  Volume2,
  Pause,
  Grid,
  Send,
  Sparkles,
  LogOut,
  ArrowLeft,
  ChevronRight,
  CheckCheck,
  Smile,
  Users,
  X,
  Clock,
  Shield,
  Palette,
  RotateCw,
  User,
  Info
} from 'lucide-react';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import gsap from 'gsap';
import Lenis from 'lenis';
import { db } from './firebase';

const IOS_EMOJI_LIST = [
  '🤍', '🖤', '✨', '📸', '🎥', '🔥', '🫶', '🫡', '🌙', '⚡',
  '🥹', '😭', '😂', '🥰', '😍', '🤩', '🥳', '😎', '🙄', '😴',
  '🤯', '🫶🏻', '👍🏻', '🙏🏻', '👏🏻', '💯', '❤️', '🦋', '🌸',
  '☕️', '🎧', '📱', '💻', '🌟', '🎉', '✅', '💬', '📞', '🔒'
];

const SCATTER_EMOJI_POSITIONS = [
  { top: '16%', left: '12%', rot: -14, size: 'text-base' },
  { top: '22%', left: '78%', rot: 18, size: 'text-lg' },
  { top: '36%', left: '24%', rot: -9, size: 'text-sm' },
  { top: '44%', left: '84%', rot: 12, size: 'text-base' },
  { top: '58%', left: '14%', rot: 22, size: 'text-lg' },
  { top: '68%', left: '74%', rot: -16, size: 'text-sm' },
  { top: '79%', left: '28%', rot: 10, size: 'text-base' },
  { top: '84%', left: '66%', rot: -12, size: 'text-lg' }
];

const BUBBLE_COLORS = [
  { id: 'mono-dark', label: 'Hitam Transparan', mine: 'bg-white/15 text-white border border-white/25 backdrop-blur-md', theirs: 'bg-zinc-900/80 text-zinc-100 border border-white/10 backdrop-blur-md' },
  { id: 'mono-light', label: 'Putih Bersih', mine: 'bg-white text-black border border-white', theirs: 'bg-zinc-900/80 text-white border border-white/10 backdrop-blur-md' },
  { id: 'red', label: 'Merah', mine: 'bg-red-600/85 text-white border border-red-400/40 backdrop-blur-md', theirs: 'bg-zinc-900/80 text-zinc-100 border border-red-500/20 backdrop-blur-md' },
  { id: 'blue', label: 'Biru', mine: 'bg-blue-600/85 text-white border border-blue-400/40 backdrop-blur-md', theirs: 'bg-zinc-900/80 text-zinc-100 border border-blue-500/20 backdrop-blur-md' },
  { id: 'emerald', label: 'Hijau', mine: 'bg-emerald-600/85 text-white border border-emerald-400/40 backdrop-blur-md', theirs: 'bg-zinc-900/80 text-zinc-100 border border-emerald-500/20 backdrop-blur-md' },
  { id: 'violet', label: 'Ungu', mine: 'bg-purple-600/85 text-white border border-purple-400/40 backdrop-blur-md', theirs: 'bg-zinc-900/80 text-zinc-100 border border-purple-500/20 backdrop-blur-md' },
  { id: 'amber', label: 'Kuning / Amber', mine: 'bg-amber-500/90 text-black border border-amber-300/50', theirs: 'bg-zinc-900/80 text-white border border-amber-500/20 backdrop-blur-md' },
  { id: 'slate', label: 'Abu Slate', mine: 'bg-zinc-700/80 text-white border border-white/20 backdrop-blur-md', theirs: 'bg-zinc-950/85 text-zinc-200 border border-white/10 backdrop-blur-md' }
];

const TIMER_OPTIONS = [
  { id: 'none', label: 'Tidak ada' },
  { id: '24h', label: '24 jam' },
  { id: '7d', label: '7 hari' },
  { id: '30d', label: '1 bulan' }
];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: (error && error.message) || 'Terjadi kesalahan tampilan'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center space-y-3">
          <p className="text-sm font-bold">Pemulihan Tampilan RysChat</p>
          <p className="text-xs text-zinc-400 max-w-sm">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function getChatRoomId(userA, userB) {
  const cleanA = String(userA || '').replace(/^@/, '').toLowerCase();
  const cleanB = String(userB || '').replace(/^@/, '').toLowerCase();
  return [cleanA, cleanB].sort().join('__');
}

function ParallaxWireframeBackground({
  offset,
  scrollY = 0,
  brightnessMode = 'dark',
  emojiScatter = false,
  emojis = [],
  bgRef
}) {
  const safeX = Number.isFinite(offset?.x) ? offset.x : 0;
  const safeY = Number.isFinite(offset?.y) ? offset.y : 0;

  const rings = [
    { left: '43%', top: '34.5%', scale: 0.9, tilt: -14, opacity: 0.28, depth: 0.55 },
    { left: '44%', top: '39.5%', scale: 0.93, tilt: -13, opacity: 0.36, depth: 0.75 },
    { left: '45%', top: '44.5%', scale: 0.96, tilt: -12, opacity: 0.44, depth: 0.95 },
    { left: '46.5%', top: '49.5%', scale: 0.99, tilt: -11, opacity: 0.54, depth: 1.15 },
    { left: '48.5%', top: '54.5%', scale: 1.02, tilt: -10, opacity: 0.66, depth: 1.35 },
    { left: '51%', top: '59.5%', scale: 1.05, tilt: -9, opacity: 0.78, depth: 1.55 },
    { left: '53.5%', top: '64.5%', scale: 1.08, tilt: -8, opacity: 0.92, depth: 1.75 }
  ];

  const isLight = brightnessMode === 'light';

  return (
    <div
      ref={bgRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none transition-colors duration-300 ${
        isLight ? 'bg-zinc-950/85' : 'bg-black'
      }`}
    >
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.06) 0%, rgba(9,9,11,0.72) 75%)'
            : 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.84) 80%)'
        }}
      />

      {emojiScatter && emojis.length > 0 && (
        <div className="absolute inset-0">
          {SCATTER_EMOJI_POSITIONS.map((pos, idx) => {
            const em = emojis[idx % emojis.length];
            const ox = safeX * (0.5 + (idx % 3) * 0.3);
            const oy = safeY * (0.5 + (idx % 3) * 0.3) - scrollY * 0.03;
            return (
              <span
                key={idx}
                style={{
                  top: pos.top,
                  left: pos.left,
                  opacity: 0.24,
                  transform: `translate3d(${ox}px, ${oy}px, 0) rotate(${pos.rot + safeX * 0.2}deg)`
                }}
                className={`absolute ${pos.size} ios-emoji will-change-transform`}
              >
                {em}
              </span>
            );
          })}
        </div>
      )}

      <div className="relative w-full h-full">
        {rings.map((ring, idx) => {
          const offsetX = safeX * ring.depth;
          const offsetY = safeY * ring.depth - scrollY * 0.05 * ring.depth;
          const dynamicTilt = ring.tilt + safeX * 0.22 * ring.depth;

          return (
            <div
              key={idx}
              style={{
                left: ring.left,
                top: ring.top,
                opacity: ring.opacity,
                transform: `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), 0) scale(${ring.scale}) rotate(${dynamicTilt}deg)`
              }}
              className="absolute w-[240px] sm:w-[290px] h-[92px] sm:h-[110px] will-change-transform"
            >
              <svg viewBox="0 0 320 120" className="w-full h-full overflow-visible">
                <ellipse
                  cx="160"
                  cy="60"
                  rx="144"
                  ry="40"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.25"
                />
                {Array.from({ length: 32 }).map((_, lineIdx) => {
                  const angle = (lineIdx / 32) * Math.PI * 2;
                  const x2 = 160 + Math.cos(angle) * 144;
                  const y2 = 60 + Math.sin(angle) * 40;
                  return (
                    <line
                      key={lineIdx}
                      x1="160"
                      y1="60"
                      x2={x2}
                      y2={y2}
                      stroke="#ffffff"
                      strokeWidth="0.65"
                      strokeOpacity="0.65"
                    />
                  );
                })}
                <ellipse cx="160" cy="60" rx="18" ry="5.5" fill="#ffffff" fillOpacity="0.62" />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RysChatApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [loginMethod, setLoginMethod] = useState('password');
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [verifiedTargetUser, setVerifiedTargetUser] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('chats');
  const [settingsSection, setSettingsSection] = useState(null);
  const [bubbleColorId, setBubbleColorId] = useState('mono-dark');
  const [timerSetting, setTimerSetting] = useState('none');
  const [silenceUnknown, setSilenceUnknown] = useState(false);
  const [emojiStyle, setEmojiStyle] = useState('ios');
  const [emojiScatter, setEmojiScatter] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraTarget, setCameraTarget] = useState('chat');
  const [cameraFacing, setCameraFacing] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState('');

  const [stories, setStories] = useState([]);
  const [viewingUserStories, setViewingUserStories] = useState(null);
  const [activeMessageMenuId, setActiveMessageMenuId] = useState(null);

  const [activeCall, setActiveCall] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [ringCountdown, setRingCountdown] = useState(60);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isOnHold, setIsOnHold] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);

  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [toast, setToast] = useState('');

  const bottomRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const toastTimerRef = useRef(null);
  const lastTouchRef = useRef(null);
  const viewContainerRef = useRef(null);
  const bgRef = useRef(null);
  const targetParallaxRef = useRef({ x: 0, y: 0 });
  const currentParallaxRef = useRef({ x: 0, y: 0 });
  const lenisRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.35
    });
    lenisRef.current = lenis;

    const handleLenisScroll = ({ scroll }) => {
      setScrollY(scroll || window.scrollY || 0);
    };
    lenis.on('scroll', handleLenisScroll);

    let rafId = 0;
    const tick = (time) => {
      lenis.raf(time);

      const cur = currentParallaxRef.current;
      const tgt = targetParallaxRef.current;
      const nextX = cur.x + (tgt.x - cur.x) * 0.1;
      const nextY = cur.y + (tgt.y - cur.y) * 0.1;

      currentParallaxRef.current = { x: nextX, y: nextY };
      setParallaxOffset((prev) =>
        Math.abs(prev.x - nextX) > 0.05 || Math.abs(prev.y - nextY) > 0.05
          ? { x: nextX, y: nextY }
          : prev
      );

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const onPointerMove = (e) => {
      if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
        const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 48;
        const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 44;
        targetParallaxRef.current = { x: nx, y: ny };
      }
    };
    const onTouchStart = (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        lastTouchRef.current = { x: t.clientX, y: t.clientY };
        const nx = (t.clientX / Math.max(window.innerWidth, 1) - 0.5) * 44;
        const ny = (t.clientY / Math.max(window.innerHeight, 1) - 0.5) * 40;
        targetParallaxRef.current = { x: nx, y: ny };
      }
    };
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        const prev = lastTouchRef.current;
        if (prev) {
          const dx = (t.clientX - prev.x) * 0.72;
          const dy = (t.clientY - prev.y) * 0.65;
          targetParallaxRef.current = {
            x: Math.max(-52, Math.min(52, targetParallaxRef.current.x + dx)),
            y: Math.max(-48, Math.min(48, targetParallaxRef.current.y + dy))
          };
        }
        lastTouchRef.current = { x: t.clientX, y: t.clientY };
      }
    };
    const onTouchEnd = () => {
      lastTouchRef.current = null;
      targetParallaxRef.current = {
        x: targetParallaxRef.current.x * 0.55,
        y: targetParallaxRef.current.y * 0.55
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    if (!viewContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        viewContainerRef.current,
        { opacity: 0.75, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }, viewContainerRef);
    return () => ctx.revert();
  }, [currentUser, activePeer, activeTab, settingsSection, authMode]);

  useEffect(() => {
    const saved = window.localStorage.getItem('ryschat_session_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.username) {
          setCurrentUser(parsed);
        }
      } catch (_) {}
    }
  }, []);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      setContacts(list);
    });
    const unsubGroups = onSnapshot(collection(db, 'groups'), (snap) => {
      const gList = [];
      snap.forEach((d) => gList.push({ id: d.id, ...d.data() }));
      setGroups(gList);
    });
    const qStories = query(collection(db, 'stories'), orderBy('createdAt', 'desc'));
    const unsubStories = onSnapshot(qStories, (snap) => {
      const sList = [];
      snap.forEach((d) => sList.push({ id: d.id, ...d.data() }));
      setStories(sList);
    });
    return () => {
      unsubUsers();
      unsubGroups();
      unsubStories();
    };
  }, []);

  useEffect(() => {
    if (!currentUser || !activePeer) {
      setMessages([]);
      return;
    }
    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    const qMsgs = query(collection(db, 'chats', roomId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(qMsgs, (snap) => {
      const items = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
      setMessages(items);
    });
    return () => unsub();
  }, [currentUser, activePeer]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  useEffect(() => {
    if (!currentUser) return;
    const myHandle = currentUser.username.toLowerCase();
    const unsub = onSnapshot(collection(db, 'calls'), (snap) => {
      snap.forEach((d) => {
        const data = d.data();
        if (
          data.receiverUsername &&
          data.receiverUsername.toLowerCase() === myHandle &&
          data.status === 'memanggil'
        ) {
          if (silenceUnknown) {
            setDoc(doc(db, 'calls', d.id), { status: 'diheningkan' }, { merge: true }).catch(() => {});
            return;
          }
          setIncomingCall({ id: d.id, ...data });
          setDoc(doc(db, 'calls', d.id), { status: 'berdering' }, { merge: true }).catch(() => {});
        }
      });
    });
    return () => unsub();
  }, [currentUser, silenceUnknown]);

  useEffect(() => {
    if (!activeCall || !activeCall.id) return;
    const unsub = onSnapshot(doc(db, 'calls', activeCall.id), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      setActiveCall((prev) => (prev ? { ...prev, status: data.status || prev.status } : null));
    });
    return () => unsub();
  }, [activeCall?.id]);

  useEffect(() => {
    if (!activeCall || activeCall.status === 'terhubung' || activeCall.status === 'selesai') {
      setRingCountdown(60);
      return;
    }
    setRingCountdown(60);
    const interval = setInterval(() => {
      setRingCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (activeCall.id) {
            setDoc(doc(db, 'calls', activeCall.id), { status: 'tidak_dijawab' }, { merge: true }).catch(
              () => {}
            );
          }
          setActiveCall(null);
          notify('Panggilan berakhir otomatis setelah 1 menit');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCall, notify]);

  useEffect(() => {
    if (!showCameraModal) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    const openCam = async () => {
      setCameraError('');
      setCapturedPhoto('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Kamera tidak didukung di browser ini.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: cameraFacing } },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (_) {
        if (!cancelled) {
          setCameraError('Izin kamera belum diberikan atau tidak tersedia.');
        }
      }
    };
    openCam();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [showCameraModal, cameraFacing]);

  const handleRegister = async (e) => {
    e.preventDefault();
    const name = regName.trim();
    const rawUser = regUsername.trim();
    const phone = regPhone.trim();
    const password = regPassword.trim();

    if (!name || !rawUser || !phone || !password) {
      setAuthMessage('Semua kolom wajib diisi.');
      return;
    }

    const username = rawUser.startsWith('@')
      ? rawUser.toLowerCase()
      : `@${rawUser.toLowerCase().replace(/\s+/g, '')}`;
    const docId = username.replace(/^@/, '');

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const snap = await getDocs(collection(db, 'users'));
      let exists = false;
      snap.forEach((item) => {
        const u = item.data();
        if (u.username === username || u.phone === phone) {
          exists = true;
        }
      });
      if (exists) {
        setAuthMessage('Username atau nomor telepon sudah terdaftar. Silakan login.');
        setAuthBusy(false);
        return;
      }

      const userData = { name, username, phone, password, updatedAt: Date.now() };
      await setDoc(doc(db, 'users', docId), userData);
      setAuthMode('login');
      setLoginMethod('otp');
      setLoginId(username);
      setLoginPassword('');
      setAuthMessage('Pendaftaran berhasil! Silakan verifikasi kode via WhatsApp atau SMS untuk login.');
    } catch (_) {
      setAuthMessage('Gagal mendaftar: pastikan Firestore sudah diaktifkan.');
    }
    setAuthBusy(false);
  };

  const handleSendVerificationCode = async (channel = 'whatsapp') => {
    const rawId = loginId.trim();
    if (!rawId) {
      setAuthMessage('Masukkan username atau nomor telepon untuk mengirim kode verifikasi.');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const norm = rawId.toLowerCase();
      const withAt = norm.startsWith('@') ? norm : `@${norm}`;
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        if (u.username === norm || u.username === withAt || u.phone === rawId) {
          found = u;
        }
      });

      if (!found) {
        setAuthMessage('Akun belum terdaftar. Silakan daftar terlebih dahulu.');
        setAuthBusy(false);
        return;
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(code);
      setInputOtp('');
      setVerifiedTargetUser(found);

      const cleanPhone = String(found.phone || '').replace(/[^0-9]/g, '');
      const waPhone = cleanPhone.startsWith('0')
        ? `62${cleanPhone.slice(1)}`
        : cleanPhone;
      const otpText = encodeURIComponent(`Kode verifikasi RysChat Anda: ${code}`);

      if (waPhone) {
        const targetUrl =
          channel === 'sms'
            ? `sms:${waPhone}?body=${otpText}`
            : `https://wa.me/${waPhone}?text=${otpText}`;
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }

      setAuthMessage(
        `Kode verifikasi (${code}) dikirim lewat ${
          channel === 'sms' ? 'SMS' : 'WhatsApp'
        } ke ${found.phone || found.username}.`
      );
    } catch (_) {
      setAuthMessage('Gagal mengirim kode verifikasi: periksa koneksi & Firestore.');
    }
    setAuthBusy(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const rawId = loginId.trim();
    const password = loginPassword.trim();
    if (!rawId) {
      setAuthMessage('Masukkan username atau nomor HP.');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const norm = rawId.toLowerCase();
      const withAt = norm.startsWith('@') ? norm : `@${norm}`;
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        const matchesUser = u.username === norm || u.username === withAt || u.phone === rawId;
        if (loginMethod === 'otp') {
          if (matchesUser) {
            found = u;
          }
        } else if (matchesUser && u.password === password) {
          found = u;
        }
      });

      if (loginMethod === 'otp') {
        if (!generatedOtp) {
          setAuthMessage('Kirim kode verifikasi lewat WhatsApp atau SMS terlebih dahulu.');
          setAuthBusy(false);
          return;
        }
        if (inputOtp.trim() !== generatedOtp) {
          setAuthMessage('Kode verifikasi tidak sesuai.');
          setAuthBusy(false);
          return;
        }
        if (
          verifiedTargetUser &&
          found &&
          verifiedTargetUser.username.toLowerCase() !== found.username.toLowerCase()
        ) {
          setAuthMessage('Kode verifikasi tidak cocok dengan akun yang dimasukkan.');
          setAuthBusy(false);
          return;
        }
      } else if (!password) {
        setAuthMessage('Masukkan sandi.');
        setAuthBusy(false);
        return;
      }

      if (!found) {
        setAuthMessage(
          loginMethod === 'otp'
            ? 'Akun belum terdaftar.'
            : 'Akun belum terdaftar atau sandi salah.'
        );
        setAuthBusy(false);
        return;
      }

      window.localStorage.setItem('ryschat_session_user', JSON.stringify(found));
      setGeneratedOtp('');
      setInputOtp('');
      setVerifiedTargetUser(null);
      setCurrentUser(found);
      notify(`Masuk sebagai ${found.username}`);
    } catch (_) {
      setAuthMessage('Gagal login: periksa koneksi & Firestore.');
    }
    setAuthBusy(false);
  };

  const handleSearchUsers = async (val) => {
    setSearchQuery(val);
    const qText = val.trim().toLowerCase();
    if (!qText) {
      setSearchResults([]);
      return;
    }
    setSearchingUsers(true);
    try {
      const snap = await getDocs(collection(db, 'users'));
      const matches = [];
      snap.forEach((item) => {
        const u = item.data();
        if (currentUser && u.username === currentUser.username) return;
        const matchName = (u.name || '').toLowerCase().includes(qText);
        const matchUser = (u.username || '').toLowerCase().includes(qText);
        const matchPhone = (u.phone || '').toLowerCase().includes(qText);
        if (matchName || matchUser || matchPhone) {
          matches.push(u);
        }
      });
      setSearchResults(matches);
    } catch (_) {
      setSearchResults([]);
    }
    setSearchingUsers(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!currentUser || !activePeer || !messageText.trim()) return;
    const text = messageText.trim();
    setMessageText('');
    setShowEmojiPicker(false);

    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    await setDoc(doc(db, 'chats', roomId, 'messages', msgId), {
      senderUsername: currentUser.username,
      senderName: currentUser.name,
      receiverUsername: activePeer.username || activePeer.id,
      text,
      time: timeStr,
      timerSetting,
      deleted: false,
      createdAt: Date.now(),
      serverTime: serverTimestamp()
    });
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    const clean = newGroupName.trim();
    if (!clean || !currentUser) return;
    const groupId = `grp_${Date.now()}`;
    await setDoc(doc(db, 'groups', groupId), {
      id: groupId,
      name: clean,
      username: `@${clean.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      createdBy: currentUser.username,
      isGroup: true,
      createdAt: Date.now()
    });
    setNewGroupName('');
    setShowCreateGroup(false);
    notify(`Grup "${clean}" dibuat`);
  };

  const handleSnapPhoto = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);
      setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.88));
    }
  };

  const handleSendPhotoToChat = async () => {
    if (!capturedPhoto || !currentUser) {
      setShowCameraModal(false);
      return;
    }

    if (cameraTarget === 'story') {
      const storyId = `story_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      await setDoc(doc(db, 'stories', storyId), {
        authorUsername: currentUser.username,
        authorName: currentUser.name,
        imageData: capturedPhoto,
        caption: `Story ${currentUser.username}`,
        time: timeStr,
        createdAt: Date.now()
      });
      setCapturedPhoto('');
      setShowCameraModal(false);
      notify(`Story ${currentUser.username} diposting`);
      return;
    }

    if (!activePeer) {
      setShowCameraModal(false);
      return;
    }

    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    const msgId = `msg_${Date.now()}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    await setDoc(doc(db, 'chats', roomId, 'messages', msgId), {
      senderUsername: currentUser.username,
      senderName: currentUser.name,
      receiverUsername: activePeer.username || activePeer.id,
      text: '📸 Foto dari kamera',
      imageData: capturedPhoto,
      time: timeStr,
      deleted: false,
      createdAt: Date.now()
    });
    setCapturedPhoto('');
    setShowCameraModal(false);
    notify('Foto terkirim');
  };

  const handleDeleteMessage = async (msgId) => {
    if (!currentUser || !activePeer || !msgId) return;
    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    try {
      await updateDoc(doc(db, 'chats', roomId, 'messages', msgId), {
        deleted: true,
        text: 'Pesan ini telah dihapus',
        imageData: null,
        deletedBy: currentUser.username,
        deletedAt: Date.now()
      });
      setActiveMessageMenuId(null);
      notify('Pesan dihapus untuk kedua perangkat');
    } catch (_) {
      notify('Gagal menghapus pesan');
    }
  };

  const handleStartCall = async (peer, callType = 'voice') => {
    if (!currentUser || !peer) return;
    const callId = `call_${Date.now()}`;
    const payload = {
      id: callId,
      callerUsername: currentUser.username,
      callerName: currentUser.name,
      receiverUsername: peer.username,
      receiverName: peer.name,
      type: callType,
      status: 'memanggil',
      createdAt: Date.now()
    };
    setActiveCall(payload);
    await setDoc(doc(db, 'calls', callId), payload).catch(() => {});
  };

  const handleAcceptCall = async () => {
    if (!incomingCall) return;
    await setDoc(doc(db, 'calls', incomingCall.id), { status: 'terhubung' }, { merge: true }).catch(
      () => {}
    );
    setActiveCall({ ...incomingCall, status: 'terhubung' });
    setIncomingCall(null);
  };

  const handleEndCall = async () => {
    if (activeCall && activeCall.id) {
      await setDoc(doc(db, 'calls', activeCall.id), { status: 'selesai' }, { merge: true }).catch(
        () => {}
      );
    }
    setActiveCall(null);
    setIncomingCall(null);
    setShowKeypad(false);
  };

  const handleLogout = () => {
    window.localStorage.removeItem('ryschat_session_user');
    setCurrentUser(null);
    setActivePeer(null);
    setSettingsSection(null);
    setAuthMessage('');
  };

  const activeBubble = BUBBLE_COLORS.find((b) => b.id === bubbleColorId) || BUBBLE_COLORS[0];

  const groupedStoriesByUser = Object.values(
    stories.reduce((acc, item) => {
      const key = (item.authorUsername || 'unknown').toLowerCase();
      if (!acc[key]) {
        acc[key] = {
          username: item.authorUsername || '@user',
          name: item.authorName || item.authorUsername || 'Pengguna',
          items: []
        };
      }
      acc[key].items.push(item);
      return acc;
    }, {})
  );

  if (!currentUser) {
    return (
      <div
        ref={viewContainerRef}
        className="relative min-h-screen w-full bg-black text-white flex items-center justify-center p-4 sm:p-6"
      >
        <ParallaxWireframeBackground
          offset={parallaxOffset}
          scrollY={scrollY}
          brightnessMode="dark"
          emojiScatter={emojiScatter}
          emojis={IOS_EMOJI_LIST}
          bgRef={bgRef}
        />
        <div className="relative z-10 w-full max-w-sm sm:max-w-md rounded-3xl bg-zinc-950/75 backdrop-blur-xl border border-white/15 p-6 sm:p-7 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold">RysChat</h1>
              <p className="text-[11px] sm:text-xs text-zinc-400">
                {authMode === 'login' ? 'Masuk ke akun RysChat' : 'Daftar akun baru'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-zinc-900/80 border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthMessage('');
              }}
              className={`py-2 rounded-xl font-semibold transition ${
                authMode === 'login' ? 'bg-white text-black' : 'text-zinc-400'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthMessage('');
              }}
              className={`py-2 rounded-xl font-semibold transition ${
                authMode === 'register' ? 'bg-white text-black' : 'text-zinc-400'
              }`}
            >
              Daftar
            </button>
          </div>

          {authMode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-3 text-xs sm:text-sm">
              <input
                type="text"
                placeholder="Nama lengkap"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />
              <input
                type="text"
                placeholder="Username (contoh: @ryschat_user)"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />
              <input
                type="text"
                placeholder="Nomor telepon (contoh: +62812...)"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />
              <input
                type="password"
                placeholder="Sandi"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />
              {authMessage && <p className="text-zinc-300 text-xs">{authMessage}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-2xl bg-white text-black font-bold hover:bg-zinc-200 disabled:opacity-50"
              >
                {authBusy ? 'Menyimpan...' : 'Daftar Akun'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-3 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-zinc-900/70 border border-white/10 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setAuthMessage('');
                  }}
                  className={`py-1.5 rounded-xl font-semibold transition ${
                    loginMethod === 'password' ? 'bg-white text-black' : 'text-zinc-400'
                  }`}
                >
                  Pakai Sandi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setAuthMessage('');
                  }}
                  className={`py-1.5 rounded-xl font-semibold transition ${
                    loginMethod === 'otp' ? 'bg-white text-black' : 'text-zinc-400'
                  }`}
                >
                  Kode Verifikasi
                </button>
              </div>

              <input
                type="text"
                placeholder="Username atau nomor telepon"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />

              {loginMethod === 'otp' ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Masukkan kode verifikasi 6 digit"
                    value={inputOtp}
                    onChange={(e) => setInputOtp(e.target.value)}
                    className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => handleSendVerificationCode('whatsapp')}
                      className="py-2 px-3 rounded-2xl bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition"
                    >
                      Verifikasi WhatsApp
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => handleSendVerificationCode('sms')}
                      className="py-2 px-3 rounded-2xl bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition"
                    >
                      Verifikasi SMS
                    </button>
                  </div>
                </div>
              ) : (
                <input
                  type="password"
                  placeholder="Sandi"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
                />
              )}

              {authMessage && <p className="text-zinc-300 text-xs">{authMessage}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-2xl bg-white text-black font-bold hover:bg-zinc-200 disabled:opacity-50"
              >
                {authBusy ? 'Memeriksa...' : 'Login'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (activePeer) {
    return (
      <div
        ref={viewContainerRef}
        className="relative min-h-screen w-full bg-black text-white flex flex-col"
      >
        <ParallaxWireframeBackground
          offset={parallaxOffset}
          scrollY={scrollY}
          brightnessMode="dark"
          emojiScatter={emojiScatter}
          emojis={IOS_EMOJI_LIST}
          bgRef={bgRef}
        />
        <header className="relative z-20 sticky top-0 flex items-center justify-between px-4 py-3 bg-zinc-950/75 backdrop-blur-xl border-b border-white/10">
          <div className="w-full max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActivePeer(null);
                  setShowEmojiPicker(false);
                }}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <p className="text-sm sm:text-base font-bold">{activePeer.name}</p>
                <p className="text-[11px] text-zinc-400">{activePeer.username || 'Grup'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('chat');
                  setShowCameraModal(true);
                }}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20"
              >
                <Camera className="w-4 h-4" />
              </button>
              {!activePeer.isGroup && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStartCall(activePeer, 'voice')}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/20"
                  >
                    <PhoneCall className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartCall(activePeer, 'video')}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/20"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 w-full max-w-3xl mx-auto overflow-y-auto p-4 sm:p-6 space-y-2.5">
          {messages.map((m) => {
            const isMine = m.senderUsername === currentUser.username;
            const isDeleted = Boolean(m.deleted);
            const isMenuOpen = activeMessageMenuId === m.id && !isDeleted;
            return (
              <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div
                  onClick={() => {
                    if (isMine && !isDeleted) {
                      setActiveMessageMenuId((prev) => (prev === m.id ? null : m.id));
                    }
                  }}
                  className={`max-w-[82%] sm:max-w-[68%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm transition ${
                    isDeleted
                      ? 'bg-zinc-900/60 text-zinc-400 border border-white/10 italic'
                      : `${isMine ? 'cursor-pointer' : ''} ${
                          isMine ? activeBubble.mine : activeBubble.theirs
                        }`
                  }`}
                >
                  {!isDeleted && m.imageData && (
                    <img
                      src={m.imageData}
                      alt="Kiriman"
                      className="w-44 sm:w-56 h-44 sm:h-56 object-cover rounded-xl mb-1.5"
                    />
                  )}
                  <p className="break-words ios-emoji">
                    {isDeleted ? 'Pesan ini telah dihapus' : m.text}
                  </p>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                      !isDeleted &&
                      (bubbleColorId === 'mono-light' || bubbleColorId === 'amber') &&
                      isMine
                        ? 'text-zinc-700'
                        : 'text-zinc-400'
                    }`}
                  >
                    <span>{m.time || ''}</span>
                    {isMine && !isDeleted && <CheckCheck className="w-3 h-3" />}
                  </div>
                </div>
                {isMine && isMenuOpen && (
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(m.id)}
                    className="mt-1 px-3 py-1 rounded-full bg-zinc-900/90 border border-white/15 text-[11px] text-zinc-200 hover:bg-zinc-800"
                  >
                    Hapus pesan
                  </button>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </main>

        {showEmojiPicker && (
          <div className="relative z-20 w-full max-w-3xl mx-auto px-3 py-2.5 bg-zinc-950/90 backdrop-blur-xl border-t border-white/10 grid grid-cols-8 sm:grid-cols-10 gap-2">
            {IOS_EMOJI_LIST.map((em, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMessageText((prev) => prev + em)}
                className="text-lg ios-emoji py-1 rounded-lg hover:bg-white/10"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSendMessage}
          className="relative z-20 sticky bottom-0 w-full bg-zinc-950/80 backdrop-blur-xl border-t border-white/10"
        >
          <div className="max-w-3xl mx-auto flex items-center gap-2 p-3">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((v) => !v)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200"
            >
              <Smile className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Ketik pesan..."
              className="flex-1 bg-zinc-900/80 border border-white/15 rounded-full px-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none ios-emoji"
            />
            <button
              type="submit"
              className="p-2.5 rounded-full bg-white text-black hover:bg-zinc-200"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      ref={viewContainerRef}
      className="relative min-h-screen w-full bg-black text-white flex flex-col pb-20"
    >
      <ParallaxWireframeBackground
        offset={parallaxOffset}
        scrollY={scrollY}
        brightnessMode="dark"
        emojiScatter={emojiScatter}
        emojis={IOS_EMOJI_LIST}
        bgRef={bgRef}
      />

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold shadow-lg ios-emoji">
          {toast}
        </div>
      )}

      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGroup}
            className="w-full max-w-xs sm:max-w-sm rounded-3xl bg-zinc-950/90 border border-white/15 p-5 space-y-3 text-xs sm:text-sm"
          >
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm">Buat Grup Baru</p>
              <button type="button" onClick={() => setShowCreateGroup(false)}>
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Nama grup..."
              className="w-full bg-zinc-900 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-white text-black font-bold"
            >
              Simpan Grup
            </button>
          </form>
        </div>
      )}

      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-4">
          <div className="flex items-center justify-between max-w-2xl w-full mx-auto">
            <button
              type="button"
              onClick={() => {
                setShowCameraModal(false);
                setCameraTarget('chat');
              }}
              className="p-2.5 rounded-full bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setCameraFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))
              }
              className="p-2.5 rounded-full bg-white/10"
            >
              <RotateCw className="w-5 h-5" />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center justify-center">
            {capturedPhoto ? (
              <img
                src={capturedPhoto}
                alt="Hasil Jepretan"
                className="w-full max-w-sm sm:max-w-md h-80 object-cover rounded-3xl border border-white/15"
              />
            ) : cameraError ? (
              <p className="text-xs text-zinc-400 text-center max-w-xs">{cameraError}</p>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-w-sm sm:max-w-md h-80 object-cover rounded-3xl border border-white/15"
              />
            )}
          </div>

          <div className="flex items-center justify-center gap-4 pb-4">
            {capturedPhoto ? (
              <>
                <button
                  type="button"
                  onClick={() => setCapturedPhoto('')}
                  className="px-4 py-2.5 rounded-full bg-white/10 text-xs font-semibold"
                >
                  Ulangi
                </button>
                <button
                  type="button"
                  onClick={handleSendPhotoToChat}
                  className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold"
                >
                  Kirim Foto
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSnapPhoto}
                  className="w-16 h-16 rounded-full border-4 border-white bg-white/20"
                />
                <button
                  type="button"
                  onClick={handleSendPhotoToChat}
                  className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold"
                >
                  {cameraTarget === 'story' ? 'Posting Story' : 'Kirim Foto'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {viewingUserStories && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-5">
          <div className="flex items-center justify-between max-w-2xl w-full mx-auto">
            <div>
              <p className="text-sm font-bold">{viewingUserStories.name}</p>
              <p className="text-[11px] text-zinc-400">
                {viewingUserStories.username} • {viewingUserStories.items.length} story
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewingUserStories(null)}
              className="p-2.5 rounded-full bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center gap-3 overflow-y-auto max-h-[72vh] py-2 w-full max-w-md mx-auto">
            {viewingUserStories.items.map((st) => (
              <div
                key={st.id}
                className="w-full rounded-3xl bg-zinc-950/90 border border-white/15 p-3 space-y-2"
              >
                {st.imageData && (
                  <img
                    src={st.imageData}
                    alt={st.caption || 'Story'}
                    className="w-full h-72 object-cover rounded-2xl"
                  />
                )}
                <div className="flex items-center justify-between text-[11px] text-zinc-300 px-1">
                  <span>{st.caption || 'Story'}</span>
                  <span className="text-zinc-400">{st.time || ''}</span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setViewingUserStories(null)}
            className="w-full max-w-md mx-auto py-3 rounded-2xl bg-white text-black text-xs font-bold"
          >
            Tutup Story {viewingUserStories.username}
          </button>
        </div>
      )}

      {incomingCall && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-xs rounded-3xl bg-zinc-950 border border-white/15 p-6 text-center space-y-4">
            <p className="text-[11px] uppercase tracking-wider text-zinc-400">Panggilan Masuk</p>
            <h3 className="text-lg font-bold">{incomingCall.callerName}</h3>
            <p className="text-xs text-zinc-400">{incomingCall.callerUsername}</p>
            <div className="flex justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleEndCall}
                className="px-5 py-2.5 rounded-full bg-zinc-800 text-white text-xs font-semibold"
              >
                Tolak
              </button>
              <button
                type="button"
                onClick={handleAcceptCall}
                className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold"
              >
                Terima
              </button>
            </div>
          </div>
        </div>
      )}

      {activeCall && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-6 text-center">
          <div className="pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-widest text-zinc-400">
              {activeCall.type === 'video' ? 'Panggilan Video' : 'Panggilan Suara'}
            </p>
            <h2 className="text-2xl font-bold">{activeCall.receiverName || activeCall.callerName}</h2>
            <p className="text-xs text-zinc-300">
              Status:{' '}
              {activeCall.status === 'berdering'
                ? 'Berdering'
                : activeCall.status === 'terhubung'
                ? 'Terhubung'
                : 'Memanggil'}{' '}
              ({ringCountdown}d)
            </p>
          </div>

          <div className="my-auto flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold">
              {(activeCall.receiverName || activeCall.callerName || 'R').charAt(0).toUpperCase()}
            </div>
            {showKeypad && (
              <div className="grid grid-cols-3 gap-2 w-48">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                  <button key={k} type="button" className="py-2 rounded-xl bg-white/10 text-xs font-bold">
                    {k}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 pb-4">
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={() => setIsMuted((v) => !v)}
                className={`p-3 rounded-full border ${
                  isMuted ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsSpeakerOn((v) => !v)}
                className={`p-3 rounded-full border ${
                  isSpeakerOn ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOnHold((v) => !v)}
                className={`p-3 rounded-full border ${
                  isOnHold ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                <Pause className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setShowKeypad((v) => !v)}
                className={`p-3 rounded-full border ${
                  showKeypad ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleEndCall}
              className="mx-auto w-14 h-14 rounded-full bg-white text-black flex items-center justify-center"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      <header className="relative z-10 sticky top-0 px-4 sm:px-6 py-3 bg-zinc-950/75 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base sm:text-lg font-bold">RysChat</h1>
            <p className="text-[11px] text-zinc-400">{currentUser.username}</p>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === 'chats' && (
              <button
                type="button"
                onClick={() => setShowCreateGroup(true)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200"
                title="Buat Grup"
              >
                <Users className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-3xl mx-auto p-4 sm:p-6 space-y-4">
        {activeTab === 'chats' && (
          <>
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchUsers(e.target.value)}
                placeholder="Cari username atau nomor telepon..."
                className="w-full bg-zinc-900/75 backdrop-blur-md border border-white/15 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            {groups.length > 0 && !searchQuery.trim() && (
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">Grup</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {groups.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActivePeer(g)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 text-left hover:bg-zinc-900/90"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold">{g.name}</p>
                        <p className="text-[11px] text-zinc-400">Grup RysChat</p>
                      </div>
                      <Users className="w-4 h-4 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchQuery.trim().length > 0 ? (
              <div className="space-y-2">
                {searchingUsers ? (
                  <p className="text-xs text-zinc-400">Mencari pengguna...</p>
                ) : searchResults.length > 0 ? (
                  searchResults.map((u) => (
                    <button
                      key={u.username}
                      type="button"
                      onClick={() => setActivePeer(u)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 text-left hover:bg-zinc-900/90"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold">{u.name}</p>
                        <p className="text-[11px] text-zinc-400">
                          {u.username} • {u.phone}
                        </p>
                      </div>
                      <span className="text-[11px] px-3 py-1 rounded-full bg-white text-black font-semibold">
                        Chat
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-zinc-400 py-4 text-center">User tidak ditemukan</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {contacts
                  .filter((c) => c.username !== currentUser.username)
                  .map((c) => (
                    <button
                      key={c.username}
                      type="button"
                      onClick={() => setActivePeer(c)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 text-left hover:bg-zinc-900/90"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold">{c.name}</p>
                        <p className="text-[11px] text-zinc-400">{c.username}</p>
                      </div>
                      <MessageSquare className="w-4 h-4 text-zinc-400" />
                    </button>
                  ))}
                {contacts.filter((c) => c.username !== currentUser.username).length === 0 && (
                  <p className="col-span-full text-xs text-zinc-400 text-center py-6">
                    Belum ada pengguna lain. Cari username atau nomor HP di atas.
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'updates' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-bold">Story & Kamera ({currentUser.username})</p>
                <p className="text-[11px] text-zinc-400">
                  Setiap username punya tempat story terpisah
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('story');
                  setShowCameraModal(true);
                }}
                className="px-3.5 py-2 rounded-full bg-white text-black text-xs font-bold flex items-center gap-1.5"
              >
                <Camera className="w-4 h-4" />
                <span>Buat Story</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                Tempat Story per Username
              </p>
              {groupedStoriesByUser.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {groupedStoriesByUser.map((group) => {
                    const latest = group.items[0];
                    return (
                      <button
                        key={group.username}
                        type="button"
                        onClick={() => setViewingUserStories(group)}
                        className="p-3 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/15 text-left space-y-2 hover:bg-zinc-900/90"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold truncate">{group.username}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-200">
                            {group.items.length}
                          </span>
                        </div>
                        {latest && latest.imageData ? (
                          <img
                            src={latest.imageData}
                            alt={group.username}
                            className="w-full h-24 object-cover rounded-xl border border-white/10"
                          />
                        ) : (
                          <div className="w-full h-24 rounded-xl bg-zinc-950 border border-white/10 flex items-center justify-center text-[11px] text-zinc-400">
                            Lihat Story
                          </div>
                        )}
                        <p className="text-[10px] text-zinc-400 truncate">
                          {latest?.time || 'Terbaru'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-400 text-center py-6 rounded-2xl bg-zinc-900/50 backdrop-blur-md border border-white/10">
                  Belum ada story dari username mana pun. Ketuk "Buat Story" untuk mulai.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'calls' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {contacts
              .filter((c) => c.username !== currentUser.username)
              .map((c) => (
                <div
                  key={c.username}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10"
                >
                  <div>
                    <p className="text-xs sm:text-sm font-bold">{c.name}</p>
                    <p className="text-[11px] text-zinc-400">{c.username}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartCall(c, 'voice')}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <PhoneCall className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartCall(c, 'video')}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-3 text-xs sm:text-sm">
            {!settingsSection ? (
              <>
                <div className="p-4 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm sm:text-base">{currentUser.name}</p>
                    <p className="text-[11px] text-zinc-400">
                      {currentUser.username} • {currentUser.phone}
                    </p>
                  </div>
                  <span className="text-[11px] px-3 py-1 rounded-full bg-white/10 border border-white/15 text-zinc-200">
                    Setelan
                  </span>
                </div>

                <div className="rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 divide-y divide-white/10 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSettingsSection('privacy')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">Privasi</p>
                        <p className="text-[11px] text-zinc-400">
                          Timer pesan & heningkan panggilan tak dikenal
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsSection('account')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">Akun</p>
                        <p className="text-[11px] text-zinc-400">
                          Info profil, username, nomor HP & keluar sesi
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsSection('appearance')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Palette className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">Tampilan</p>
                        <p className="text-[11px] text-zinc-400">
                          Warna bubble chat & latar belakang parallax
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsSection('speech')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Smile className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">Ucapan</p>
                        <p className="text-[11px] text-zinc-400">
                          Gaya emoji iOS/Android & taburan emoji latar
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsSection('about')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Info className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">Tentang RysChat</p>
                        <p className="text-[11px] text-zinc-400">
                          Versi aplikasi, fitur & info pengembang
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setSettingsSection(null)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-zinc-900/80 border border-white/15 text-xs font-semibold hover:bg-zinc-900"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Setelan</span>
                </button>

                {settingsSection === 'privacy' && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                      <p className="font-bold flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Timer Pesan
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {TIMER_OPTIONS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setTimerSetting(t.id);
                              notify(`Timer pesan: ${t.label}`);
                            }}
                            className={`py-2 px-3 rounded-xl border text-left ${
                              timerSetting === t.id
                                ? 'bg-white text-black border-white font-semibold'
                                : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSilenceUnknown((v) => !v);
                        notify(
                          !silenceUnknown
                            ? 'Panggilan tak dikenal diheningkan'
                            : 'Panggilan tak dikenal aktif'
                        );
                      }}
                      className="w-full p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 flex items-center justify-between"
                    >
                      <span className="font-bold flex items-center gap-2">
                        <Shield className="w-4 h-4" /> Heningkan Panggilan Tak Dikenal
                      </span>
                      <span className="text-zinc-300">{silenceUnknown ? 'Aktif' : 'Nonaktif'}</span>
                    </button>
                  </div>
                )}

                {settingsSection === 'account' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-3">
                    <div className="space-y-1">
                      <p className="text-[11px] text-zinc-400">Nama Tampilan</p>
                      <p className="font-bold text-sm">{currentUser.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] text-zinc-400">Username</p>
                      <p className="font-semibold">{currentUser.username}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] text-zinc-400">Nomor Telepon</p>
                      <p className="font-semibold">{currentUser.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full mt-2 py-2.5 rounded-2xl bg-white text-black font-bold hover:bg-zinc-200 transition"
                    >
                      Keluar dari Akun
                    </button>
                  </div>
                )}

                {settingsSection === 'appearance' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                    <p className="font-bold flex items-center gap-2">
                      <Palette className="w-4 h-4" /> Warna Bubble Chat
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {BUBBLE_COLORS.map((bc) => (
                        <button
                          key={bc.id}
                          type="button"
                          onClick={() => {
                            setBubbleColorId(bc.id);
                            notify(`Warna bubble: ${bc.label}`);
                          }}
                          className={`py-2 px-3 rounded-xl border text-left ${
                            bubbleColorId === bc.id
                              ? 'bg-white text-black border-white font-semibold'
                              : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                          }`}
                        >
                          {bc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {settingsSection === 'speech' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-3">
                    <p className="font-bold flex items-center gap-2">
                      <Smile className="w-4 h-4" /> Gaya Emoji & Ucapan
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEmojiStyle('ios');
                          notify('Gaya emoji iOS aktif');
                        }}
                        className={`py-2 px-3 rounded-xl border text-left ${
                          emojiStyle === 'ios'
                            ? 'bg-white text-black border-white font-semibold'
                            : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                        }`}
                      >
                        Emoji iOS
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmojiStyle('android');
                          notify('Gaya emoji Android aktif');
                        }}
                        className={`py-2 px-3 rounded-xl border text-left ${
                          emojiStyle === 'android'
                            ? 'bg-white text-black border-white font-semibold'
                            : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                        }`}
                      >
                        Emoji Android
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEmojiScatter((v) => !v);
                        notify(!emojiScatter ? 'Taburan emoji latar aktif' : 'Taburan emoji latar nonaktif');
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-zinc-950/80 border border-white/10 flex items-center justify-between"
                    >
                      <span>Taburan Emoji Latar</span>
                      <span className="text-zinc-300">{emojiScatter ? 'Aktif' : 'Nonaktif'}</span>
                    </button>
                  </div>
                )}

                {settingsSection === 'about' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                    <p className="font-bold text-sm">Tentang RysChat</p>
                    <p className="text-zinc-300">
                      RysChat adalah aplikasi pesan instan monokrom dengan efek parallax wireframe, chat realtime Firestore, story terpisah per username, dan panggilan.
                    </p>
                    <p className="text-[11px] text-zinc-400">Versi 1.0 • ZkaaTeam Monokrom</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-20 bg-zinc-950/80 backdrop-blur-xl border-t border-white/10 py-2 text-[11px]">
        <div className="max-w-3xl mx-auto grid grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setSettingsSection(null);
              setActiveTab('chats');
            }}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === 'chats' ? 'text-white font-semibold' : 'text-zinc-400'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Obrolan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsSection(null);
              setActiveTab('updates');
            }}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === 'updates' ? 'text-white font-semibold' : 'text-zinc-400'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Pembaruan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsSection(null);
              setActiveTab('calls');
            }}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === 'calls' ? 'text-white font-semibold' : 'text-zinc-400'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Panggilan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsSection(null);
              setActiveTab('settings');
            }}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === 'settings' ? 'text-white font-semibold' : 'text-zinc-400'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Setelan</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RysChatApp />
    </ErrorBoundary>
  );
}
```
