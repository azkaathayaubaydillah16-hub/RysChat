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
  Info,
  Image as ImageIcon
} from 'lucide-react';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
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
  {
    id: 'mono-dark',
    label: 'Hitam Transparan',
    mine: 'bg-white/15 text-white border border-white/25 backdrop-blur-md',
    theirs: 'bg-zinc-900/80 text-zinc-100 border border-white/10 backdrop-blur-md'
  },
  {
    id: 'mono-light',
    label: 'Putih Bersih',
    mine: 'bg-white text-black border border-white',
    theirs: 'bg-zinc-900/80 text-white border border-white/10 backdrop-blur-md'
  },
  {
    id: 'red',
    label: 'Merah',
    mine: 'bg-red-600/85 text-white border border-red-400/40 backdrop-blur-md',
    theirs: 'bg-zinc-900/80 text-zinc-100 border border-red-500/20 backdrop-blur-md'
  },
  {
    id: 'blue',
    label: 'Biru',
    mine: 'bg-blue-600/85 text-white border border-blue-400/40 backdrop-blur-md',
    theirs: 'bg-zinc-900/80 text-zinc-100 border border-blue-500/20 backdrop-blur-md'
  },
  {
    id: 'emerald',
    label: 'Hijau',
    mine: 'bg-emerald-600/85 text-white border border-emerald-400/40 backdrop-blur-md',
    theirs: 'bg-zinc-900/80 text-zinc-100 border border-emerald-500/20 backdrop-blur-md'
  },
  {
    id: 'violet',
    label: 'Ungu',
    mine: 'bg-purple-600/85 text-white border border-purple-400/40 backdrop-blur-md',
    theirs: 'bg-zinc-900/80 text-zinc-100 border border-purple-500/20 backdrop-blur-md'
  },
  {
    id: 'amber',
    label: 'Kuning / Amber',
    mine: 'bg-amber-500/90 text-black border border-amber-300/50',
    theirs: 'bg-zinc-900/80 text-white border border-amber-500/20 backdrop-blur-md'
  },
  {
    id: 'slate',
    label: 'Abu Slate',
    mine: 'bg-zinc-700/80 text-white border border-white/20 backdrop-blur-md',
    theirs: 'bg-zinc-950/85 text-zinc-200 border border-white/10 backdrop-blur-md'
  }
];

const TIMER_OPTIONS = [
  { id: 'none', label: 'Tidak ada' },
  { id: '24h', label: '24 jam' },
  { id: '7d', label: '7 hari' },
  { id: '30d', label: '1 bulan' }
];

const LANGUAGES = [
  { id: 'id', label: 'Indonesia' },
  { id: 'en', label: 'English' },
  { id: 'ms', label: 'Malaysia' },
  { id: 'fil', label: 'Philipine' },
  { id: 'th', label: 'Thailand' }
];

const TRANSLATIONS = {
  id: {
    chats: 'Obrolan',
    updates: 'Pembaruan',
    calls: 'Panggilan',
    settings: 'Setelan',
    searchPlaceholder: 'Cari username atau nomor telepon...',
    noUsers: 'Belum ada pengguna lain. Cari username atau nomor HP di atas.',
    userNotFound: 'User tidak ditemukan',
    groups: 'Grup',
    createGroup: 'Buat Grup Baru',
    groupNamePlaceholder: 'Nama grup...',
    saveGroup: 'Simpan Grup',
    storyHeader: 'Status & Story',
    storySub: 'Ambil dari kamera atau galeri lalu tambahkan caption',
    createStory: 'Buat Story',
    storyByUser: 'Story per Username',
    noStories: 'Belum ada story. Ketuk "Buat Story" untuk membuat story baru.',
    captionPlaceholder: 'Tulis caption...',
    fromGallery: 'Galeri',
    postStory: 'Kirim Story',
    backToSettings: 'Kembali ke Setelan',
    privacy: 'Privasi',
    privacySub: 'Timer pesan & heningkan panggilan tak dikenal',
    account: 'Akun',
    accountSub: 'Profil, username, nomor HP & keluar sesi',
    appearance: 'Tampilan',
    appearanceSub: 'Warna bubble chat & efek parallax',
    speech: 'Ucapan',
    speechSub: 'Gaya emoji iOS/Android & taburan emoji latar',
    language: 'Bahasa',
    languageSub: 'Indonesia, English, Malaysia, Philipine, Thailand',
    about: 'Tentang RysChat',
    aboutSub: 'Versi aplikasi, fitur & pengembang',
    logout: 'Keluar dari Akun',
    typeMessage: 'Ketik pesan...',
    deletedMsg: 'Pesan ini telah dihapus',
    deleteMsg: 'Hapus pesan'
  },
  en: {
    chats: 'Chats',
    updates: 'Updates',
    calls: 'Calls',
    settings: 'Settings',
    searchPlaceholder: 'Search username or phone number...',
    noUsers: 'No other users yet. Search a username or phone number above.',
    userNotFound: 'User not found',
    groups: 'Groups',
    createGroup: 'Create New Group',
    groupNamePlaceholder: 'Group name...',
    saveGroup: 'Save Group',
    storyHeader: 'Status & Story',
    storySub: 'Capture from camera or pick from gallery with caption',
    createStory: 'New Story',
    storyByUser: 'Stories per Username',
    noStories: 'No stories yet. Tap "New Story" to share one.',
    captionPlaceholder: 'Write a caption...',
    fromGallery: 'Gallery',
    postStory: 'Post Story',
    backToSettings: 'Back to Settings',
    privacy: 'Privacy',
    privacySub: 'Message timer & silence unknown callers',
    account: 'Account',
    accountSub: 'Profile, username, phone & sign out',
    appearance: 'Appearance',
    appearanceSub: 'Bubble color & parallax effect',
    speech: 'Speech',
    speechSub: 'iOS/Android emoji style & background emojis',
    language: 'Language',
    languageSub: 'Indonesia, English, Malaysia, Philipine, Thailand',
    about: 'About RysChat',
    aboutSub: 'App version, features & developer',
    logout: 'Sign Out',
    typeMessage: 'Type a message...',
    deletedMsg: 'This message was deleted',
    deleteMsg: 'Delete message'
  },
  ms: {
    chats: 'Perbualan',
    updates: 'Kemas Kini',
    calls: 'Panggilan',
    settings: 'Tetapan',
    searchPlaceholder: 'Cari nama pengguna atau nombor telefon...',
    noUsers: 'Belum ada pengguna lain. Cari nama pengguna atau nombor di atas.',
    userNotFound: 'Pengguna tidak ditemui',
    groups: 'Kumpulan',
    createGroup: 'Bina Kumpulan Baru',
    groupNamePlaceholder: 'Nama kumpulan...',
    saveGroup: 'Simpan Kumpulan',
    storyHeader: 'Status & Cerita',
    storySub: 'Ambil dari kamera atau galeri serta tambah kapsyen',
    createStory: 'Bina Cerita',
    storyByUser: 'Cerita Ikut Nama Pengguna',
    noStories: 'Belum ada cerita. Tekan "Bina Cerita" untuk bermula.',
    captionPlaceholder: 'Tulis kapsyen...',
    fromGallery: 'Galeri',
    postStory: 'Hantar Cerita',
    backToSettings: 'Kembali ke Tetapan',
    privacy: 'Privasi',
    privacySub: 'Pemasa mesej & senyapkan pemanggil tidak dikenali',
    account: 'Akaun',
    accountSub: 'Profil, nama pengguna, telefon & log keluar',
    appearance: 'Paparan',
    appearanceSub: 'Warna gelembung & kesan paraks',
    speech: 'Pertuturan',
    speechSub: 'Gaya emoji iOS/Android & taburan emoji latar',
    language: 'Bahasa',
    languageSub: 'Indonesia, English, Malaysia, Philipine, Thailand',
    about: 'Tentang RysChat',
    aboutSub: 'Versi aplikasi, ciri & pembangun',
    logout: 'Log Keluar',
    typeMessage: 'Taip mesej...',
    deletedMsg: 'Mesej ini telah dipadamkan',
    deleteMsg: 'Padam mesej'
  },
  fil: {
    chats: 'Mga Chat',
    updates: 'Mga Update',
    calls: 'Mga Tawag',
    settings: 'Mga Setting',
    searchPlaceholder: 'Maghanap ng username o numero ng telepono...',
    noUsers: 'Wala pang ibang user. Maghanap ng username o numero sa itaas.',
    userNotFound: 'Hindi nahanap ang user',
    groups: 'Mga Grupo',
    createGroup: 'Gumawa ng Bagong Grupo',
    groupNamePlaceholder: 'Pangalan ng grupo...',
    saveGroup: 'I-save ang Grupo',
    storyHeader: 'Status at Story',
    storySub: 'Kumuha sa camera o gallery at lagyan ng caption',
    createStory: 'Gumawa ng Story',
    storyByUser: 'Story Bawat Username',
    noStories: 'Wala pang story. Pindutin ang "Gumawa ng Story" para magsimula.',
    captionPlaceholder: 'Sumulat ng caption...',
    fromGallery: 'Gallery',
    postStory: 'I-post ang Story',
    backToSettings: 'Bumalik sa Mga Setting',
    privacy: 'Privacy',
    privacySub: 'Message timer & patahimikin ang hindi kilalang tumatawag',
    account: 'Account',
    accountSub: 'Profile, username, numero & mag-logout',
    appearance: 'Hitsura',
    appearanceSub: 'Kulay ng bubble & parallax effect',
    speech: 'Pananalita',
    speechSub: 'Istilo ng iOS/Android emoji & nagkalat na emoji',
    language: 'Wika',
    languageSub: 'Indonesia, English, Malaysia, Philipine, Thailand',
    about: 'Tungkol sa RysChat',
    aboutSub: 'Bersyon ng app, features & developer',
    logout: 'Mag-logout',
    typeMessage: 'Mag-type ng mensahe...',
    deletedMsg: 'Nabura na ang mensaheng ito',
    deleteMsg: 'Burahin ang mensahe'
  },
  th: {
    chats: 'แชท',
    updates: 'อัปเดต',
    calls: 'การโทร',
    settings: 'การตั้งค่า',
    searchPlaceholder: 'ค้นหาชื่อผู้ใช้หรือเบอร์โทรศัพท์...',
    noUsers: 'ยังไม่มีผู้ใช้อื่น ค้นหาชื่อผู้ใช้หรือเบอร์โทรด้านบน',
    userNotFound: 'ไม่พบผู้ใช้',
    groups: 'กลุ่ม',
    createGroup: 'สร้างกลุ่มใหม่',
    groupNamePlaceholder: 'ชื่อกลุ่ม...',
    saveGroup: 'บันทึกกลุ่ม',
    storyHeader: 'สถานะและสตอรี่',
    storySub: 'ถ่ายจากกล้องหรือเลือกจากแกลเลอรีพร้อมแคปชัน',
    createStory: 'สร้างสตอรี่',
    storyByUser: 'สตอรี่แยกตามชื่อผู้ใช้',
    noStories: 'ยังไม่มีสตอรี่ แตะ "สร้างสตอรี่" เพื่อเริ่มต้น',
    captionPlaceholder: 'เขียนแคปชัน...',
    fromGallery: 'แกลเลอรี',
    postStory: 'โพสต์สตอรี่',
    backToSettings: 'กลับไปที่การตั้งค่า',
    privacy: 'ความเป็นส่วนตัว',
    privacySub: 'ตัวจับเวลาข้อความ & ปิดเสียงสายที่ไม่รู้จัก',
    account: 'บัญชี',
    accountSub: 'โปรไฟล์ ชื่อผู้ใช้ เบอร์โทร & ออกจากระบบ',
    appearance: 'รูปลักษณ์',
    appearanceSub: 'สีกรอบข้อความ & เอฟเฟกต์พารัลแลกซ์',
    speech: 'การออกเสียง',
    speechSub: 'สไตล์อิโมจิ iOS/Android & อิโมจิพื้นหลัง',
    language: 'ภาษา',
    languageSub: 'Indonesia, English, Malaysia, Philipine, Thailand',
    about: 'เกี่ยวกับ RysChat',
    aboutSub: 'เวอร์ชันแอป ฟีเจอร์ และผู้พัฒนา',
    logout: 'ออกจากระบบ',
    typeMessage: 'พิมพ์ข้อความ...',
    deletedMsg: 'ข้อความนี้ถูกลบแล้ว',
    deleteMsg: 'ลบข้อความ'
  }
};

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

function formatToE164Phone(rawPhone) {
  const trimmed = String(rawPhone || '').trim();
  const digits = trimmed.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (trimmed.startsWith('+')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  if (digits.startsWith('62')) return `+${digits}`;
  return `+${digits}`;
}

function createOtpDocKey(rawPhone) {
  const normalized = formatToE164Phone(rawPhone).replace(/[^0-9]/g, '');
  return normalized || '';
}

function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-black"
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.88) 82%)'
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
          const dynamicTilt = ring.tilt + safeX * 0.24 * ring.depth;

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
  const [regInputOtp, setRegInputOtp] = useState('');
  const [regVerifiedPhone, setRegVerifiedPhone] = useState('');
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [verifiedTargetUser, setVerifiedTargetUser] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('chats');
  const [settingsSection, setSettingsSection] = useState(null);
  const [language, setLanguage] = useState('id');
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
  const [cameraTarget, setCameraTarget] = useState('story');
  const [cameraFacing, setCameraFacing] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');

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
  const galleryInputRef = useRef(null);
  const toastTimerRef = useRef(null);
  const lastTouchRef = useRef(null);
  const swipeStartRef = useRef({ x: 0, y: 0 });
  const viewContainerRef = useRef(null);
  const targetParallaxRef = useRef({ x: 0, y: 0 });
  const currentParallaxRef = useRef({ x: 0, y: 0 });

  const tText = TRANSLATIONS[language] || TRANSLATIONS.id;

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
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.35
    });

    const handleLenisScroll = ({ scroll }) => {
      setScrollY(scroll || window.scrollY || 0);
    };
    lenis.on('scroll', handleLenisScroll);

    let rafId = 0;
    const tick = (time) => {
      lenis.raf(time);

      const cur = currentParallaxRef.current;
      const tgt = targetParallaxRef.current;
      const nextX = cur.x + (tgt.x - cur.x) * 0.11;
      const nextY = cur.y + (tgt.y - cur.y) * 0.11;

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
        } else {
          const nx = (t.clientX / Math.max(window.innerWidth, 1) - 0.5) * 44;
          const ny = (t.clientY / Math.max(window.innerHeight, 1) - 0.5) * 40;
          targetParallaxRef.current = { x: nx, y: ny };
        }
        lastTouchRef.current = { x: t.clientX, y: t.clientY };
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  useEffect(() => {
    if (!viewContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        viewContainerRef.current,
        { opacity: 0.78, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' }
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
    const savedLang = window.localStorage.getItem(`ryschat_lang_${currentUser.username}`);
    if (savedLang && TRANSLATIONS[savedLang]) {
      setLanguage(savedLang);
    }
  }, [currentUser]);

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
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Kamera tidak tersedia di perangkat ini.');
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
          setCameraError('Akses kamera belum diizinkan. Silakan pilih foto dari galeri.');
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

  const handleSelectLanguage = (langId) => {
    setLanguage(langId);
    if (currentUser?.username) {
      window.localStorage.setItem(`ryschat_lang_${currentUser.username}`, langId);
    }
    const label = (LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0]).label;
    notify(`${TRANSLATIONS[langId]?.language || 'Bahasa'}: ${label}`);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const name = regName.trim();
    const rawUser = regUsername.trim();
    const phone = regPhone.trim();
    const password = regPassword.trim();
    const e164Phone = formatToE164Phone(phone);
    const otpKey = createOtpDocKey(e164Phone);

    if (!name || !rawUser || !phone || !password) {
      setAuthMessage('Semua kolom wajib diisi.');
      return;
    }

    if (e164Phone.length < 10 || e164Phone.length > 16 || !otpKey) {
      setAuthMessage('Masukkan nomor telepon yang valid (contoh: 0812... atau +62812...).');
      return;
    }

    if (!regOtpSent) {
      setAuthMessage('Ketuk "Kirim Kode Verifikasi" terlebih dahulu.');
      return;
    }

    if (regVerifiedPhone !== e164Phone) {
      setAuthMessage('Nomor telepon berubah. Kirim ulang kode ke nomor baru.');
      return;
    }

    if (regInputOtp.trim().length !== 6) {
      setAuthMessage('Masukkan 6 digit kode verifikasi.');
      return;
    }

    const username = rawUser.startsWith('@')
      ? rawUser.toLowerCase()
      : `@${rawUser.toLowerCase().replace(/\s+/g, '')}`;
    const docId = username.replace(/^@/, '');

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const otpSnap = await getDoc(doc(db, 'otp_codes', otpKey));
      if (!otpSnap.exists()) {
        setAuthMessage('Kode verifikasi tidak ditemukan. Kirim ulang kode.');
        setAuthBusy(false);
        return;
      }

      const otpRecord = otpSnap.data();
      if (Date.now() > Number(otpRecord.expiresAt || 0)) {
        await deleteDoc(doc(db, 'otp_codes', otpKey)).catch(() => {});
        setAuthMessage('Kode verifikasi sudah kedaluwarsa. Kirim ulang kode.');
        setAuthBusy(false);
        return;
      }

      if (String(otpRecord.code || '') !== regInputOtp.trim()) {
        setAuthMessage('Kode verifikasi salah. Periksa kembali kode 6 digit.');
        setAuthBusy(false);
        return;
      }

      const snap = await getDocs(collection(db, 'users'));
      let exists = false;
      snap.forEach((item) => {
        const u = item.data();
        if (u.username === username || formatToE164Phone(u.phone) === e164Phone) {
          exists = true;
        }
      });
      if (exists) {
        setAuthMessage('Username atau nomor telepon sudah terdaftar. Silakan login.');
        setAuthBusy(false);
        return;
      }

      const userData = {
        name,
        username,
        phone: e164Phone,
        password,
        verified: true,
        updatedAt: Date.now()
      };
      await setDoc(doc(db, 'users', docId), userData);
      await deleteDoc(doc(db, 'otp_codes', otpKey)).catch(() => {});

      setRegOtpSent(false);
      setRegInputOtp('');
      setRegVerifiedPhone('');
      setAuthMode('login');
      setLoginMethod('password');
      setLoginId(username);
      setLoginPassword('');
      setAuthMessage('Kode terverifikasi & akun dibuat. Silakan login.');
    } catch (err) {
      setAuthMessage(
        err?.code === 'permission-denied'
          ? 'Akses Firestore ditolak. Periksa Rules koleksi users & otp_codes di Firebase Console.'
          : 'Verifikasi atau pendaftaran gagal. Coba lagi.'
      );
    }
    setAuthBusy(false);
  };

  const handleSendRegisterOtp = async () => {
    const e164Phone = formatToE164Phone(regPhone);
    const otpKey = createOtpDocKey(e164Phone);
    if (e164Phone.length < 10 || e164Phone.length > 16 || !otpKey) {
      setAuthMessage('Masukkan nomor telepon valid (contoh: 0812... atau +62812...).');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const snap = await getDocs(collection(db, 'users'));
      let phoneUsed = false;
      snap.forEach((item) => {
        const u = item.data();
        if (formatToE164Phone(u.phone) === e164Phone) {
          phoneUsed = true;
        }
      });

      if (phoneUsed) {
        setAuthMessage('Nomor telepon ini sudah terdaftar. Silakan langsung login.');
        setAuthBusy(false);
        return;
      }

      const code = generateSixDigitOtp();
      await setDoc(doc(db, 'otp_codes', otpKey), {
        phone: e164Phone,
        code,
        purpose: 'register',
        expiresAt: Date.now() + 5 * 60 * 1000,
        createdAt: Date.now()
      });

      setRegOtpSent(true);
      setRegInputOtp('');
      setRegVerifiedPhone(e164Phone);
      setAuthMessage(`Kode verifikasi dibuat untuk ${e164Phone}: ${code} (berlaku 5 menit).`);
    } catch (err) {
      setAuthMessage(
        err?.code === 'permission-denied'
          ? 'Akses Firestore ditolak. Izinkan baca/tulis koleksi otp_codes di Firestore Rules.'
          : 'Gagal membuat kode verifikasi. Periksa koneksi Firestore.'
      );
    }
    setAuthBusy(false);
  };

  const handleSendVerificationCode = async () => {
    const rawId = loginId.trim();
    if (!rawId) {
      setAuthMessage('Masukkan username atau nomor telepon terlebih dahulu.');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const norm = rawId.toLowerCase();
      const withAt = norm.startsWith('@') ? norm : `@${norm}`;
      const normalizedInputPhone = formatToE164Phone(rawId);
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        if (
          u.username === norm ||
          u.username === withAt ||
          u.phone === rawId ||
          (normalizedInputPhone && formatToE164Phone(u.phone) === normalizedInputPhone)
        ) {
          found = u;
        }
      });

      if (!found) {
        setAuthMessage('Akun belum terdaftar. Silakan daftar terlebih dahulu.');
        setAuthBusy(false);
        return;
      }

      const targetPhone = formatToE164Phone(found.phone);
      const otpKey = createOtpDocKey(targetPhone);
      if (!targetPhone || !otpKey) {
        setAuthMessage('Nomor telepon akun tidak valid.');
        setAuthBusy(false);
        return;
      }

      const code = generateSixDigitOtp();
      await setDoc(doc(db, 'otp_codes', otpKey), {
        phone: targetPhone,
        username: found.username,
        code,
        purpose: 'login',
        expiresAt: Date.now() + 5 * 60 * 1000,
        createdAt: Date.now()
      });

      setLoginOtpSent(true);
      setInputOtp('');
      setVerifiedTargetUser(found);
      setAuthMessage(`Kode login untuk ${found.username}: ${code} (berlaku 5 menit).`);
    } catch (err) {
      setAuthMessage(
        err?.code === 'permission-denied'
          ? 'Akses Firestore ditolak. Izinkan baca/tulis koleksi otp_codes di Firestore Rules.'
          : 'Gagal membuat kode verifikasi.'
      );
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
      const normalizedInputPhone = formatToE164Phone(rawId);
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        const matchesUser =
          u.username === norm ||
          u.username === withAt ||
          u.phone === rawId ||
          (normalizedInputPhone && formatToE164Phone(u.phone) === normalizedInputPhone);
        if (loginMethod === 'otp') {
          if (matchesUser) {
            found = u;
          }
        } else if (matchesUser && u.password === password) {
          found = u;
        }
      });

      if (loginMethod === 'otp') {
        if (!loginOtpSent || !verifiedTargetUser) {
          setAuthMessage('Ketuk "Kirim Kode Verifikasi" terlebih dahulu.');
          setAuthBusy(false);
          return;
        }
        if (inputOtp.trim().length !== 6) {
          setAuthMessage('Masukkan 6 digit kode verifikasi.');
          setAuthBusy(false);
          return;
        }

        const otpKey = createOtpDocKey(verifiedTargetUser.phone);
        const otpSnap = await getDoc(doc(db, 'otp_codes', otpKey));
        if (!otpSnap.exists()) {
          setAuthMessage('Kode verifikasi tidak ditemukan. Kirim ulang kode.');
          setAuthBusy(false);
          return;
        }

        const otpRecord = otpSnap.data();
        if (Date.now() > Number(otpRecord.expiresAt || 0)) {
          await deleteDoc(doc(db, 'otp_codes', otpKey)).catch(() => {});
          setAuthMessage('Kode verifikasi kedaluwarsa. Kirim ulang kode.');
          setAuthBusy(false);
          return;
        }

        if (String(otpRecord.code || '') !== inputOtp.trim()) {
          setAuthMessage('Kode verifikasi salah.');
          setAuthBusy(false);
          return;
        }

        if (
          found &&
          verifiedTargetUser.username.toLowerCase() !== found.username.toLowerCase()
        ) {
          setAuthMessage('Kode verifikasi tidak cocok dengan akun.');
          setAuthBusy(false);
          return;
        }

        found = verifiedTargetUser;
        await deleteDoc(doc(db, 'otp_codes', otpKey)).catch(() => {});
      } else if (!password) {
        setAuthMessage('Masukkan sandi.');
        setAuthBusy(false);
        return;
      }

      if (!found) {
        setAuthMessage('Akun belum terdaftar atau sandi salah.');
        setAuthBusy(false);
        return;
      }

      window.localStorage.setItem('ryschat_session_user', JSON.stringify(found));
      setLoginOtpSent(false);
      setInputOtp('');
      setVerifiedTargetUser(null);
      setCurrentUser(found);
      notify(`Masuk sebagai ${found.username}`);
    } catch (_) {
      setAuthMessage('Gagal login: periksa koneksi & kode verifikasi.');
    }
    setAuthBusy(false);
  };

  const handleSendRegisterOtp = async () => {
    const e164Phone = formatToE164Phone(regPhone);
    if (e164Phone.length < 10 || e164Phone.length > 16) {
      setAuthMessage('Masukkan nomor telepon valid (contoh: 0812... atau +62812...).');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const snap = await getDocs(collection(db, 'users'));
      let phoneUsed = false;
      snap.forEach((item) => {
        const u = item.data();
        if (formatToE164Phone(u.phone) === e164Phone) {
          phoneUsed = true;
        }
      });

      if (phoneUsed) {
        setAuthMessage('Nomor telepon ini sudah terdaftar. Silakan langsung login.');
        setAuthBusy(false);
        return;
      }

      const appVerifier = getOrCreateRecaptcha();
      const confirmation = await signInWithPhoneNumber(auth, e164Phone, appVerifier);
      setRegConfirmation(confirmation);
      setRegInputOtp('');
      setRegVerifiedPhone(e164Phone);
      setAuthMessage(`SMS OTP 6 digit otomatis dikirim ke ${e164Phone}.`);
    } catch (err) {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch (_) {}
        recaptchaVerifierRef.current = null;
      }
      setAuthMessage(
        err?.code === 'auth/billing-not-enabled' || err?.code === 'auth/operation-not-allowed'
          ? 'Aktifkan Phone Auth di Firebase Console (Authentication → Sign-in method → Phone).'
          : `Gagal mengirim SMS OTP (${err?.code || 'periksa nomor & domain Vercel'}).`
      );
    }
    setAuthBusy(false);
  };

  const handleSendVerificationCode = async () => {
    const rawId = loginId.trim();
    if (!rawId) {
      setAuthMessage('Masukkan username atau nomor telepon terlebih dahulu.');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      const norm = rawId.toLowerCase();
      const withAt = norm.startsWith('@') ? norm : `@${norm}`;
      const normalizedInputPhone = formatToE164Phone(rawId);
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        if (
          u.username === norm ||
          u.username === withAt ||
          u.phone === rawId ||
          (normalizedInputPhone && formatToE164Phone(u.phone) === normalizedInputPhone)
        ) {
          found = u;
        }
      });

      if (!found) {
        setAuthMessage('Akun belum terdaftar. Silakan daftar terlebih dahulu.');
        setAuthBusy(false);
        return;
      }

      const targetPhone = formatToE164Phone(found.phone);
      if (!targetPhone) {
        setAuthMessage('Nomor telepon akun tidak valid.');
        setAuthBusy(false);
        return;
      }

      const appVerifier = getOrCreateRecaptcha();
      const confirmation = await signInWithPhoneNumber(auth, targetPhone, appVerifier);
      setLoginConfirmation(confirmation);
      setInputOtp('');
      setVerifiedTargetUser(found);
      setAuthMessage(`SMS OTP 6 digit otomatis dikirim ke ${targetPhone}.`);
    } catch (err) {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch (_) {}
        recaptchaVerifierRef.current = null;
      }
      setAuthMessage(
        err?.code === 'auth/billing-not-enabled' || err?.code === 'auth/operation-not-allowed'
          ? 'Aktifkan Phone Auth di Firebase Console (Authentication → Sign-in method → Phone).'
          : `Gagal mengirim SMS OTP (${err?.code || 'periksa nomor & domain Vercel'}).`
      );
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
      const normalizedInputPhone = formatToE164Phone(rawId);
      const snap = await getDocs(collection(db, 'users'));
      let found = null;
      snap.forEach((item) => {
        const u = item.data();
        const matchesUser =
          u.username === norm ||
          u.username === withAt ||
          u.phone === rawId ||
          (normalizedInputPhone && formatToE164Phone(u.phone) === normalizedInputPhone);
        if (loginMethod === 'otp') {
          if (matchesUser) {
            found = u;
          }
        } else if (matchesUser && u.password === password) {
          found = u;
        }
      });

      if (loginMethod === 'otp') {
        if (!loginConfirmation) {
          setAuthMessage('Ketuk "Kirim SMS OTP" terlebih dahulu.');
          setAuthBusy(false);
          return;
        }
        if (inputOtp.trim().length < 6) {
          setAuthMessage('Masukkan 6 digit kode SMS OTP.');
          setAuthBusy(false);
          return;
        }
        await loginConfirmation.confirm(inputOtp.trim());
        if (
          verifiedTargetUser &&
          found &&
          verifiedTargetUser.username.toLowerCase() !== found.username.toLowerCase()
        ) {
          setAuthMessage('Kode SMS OTP tidak cocok dengan akun.');
          setAuthBusy(false);
          return;
        }
      } else if (!password) {
        setAuthMessage('Masukkan sandi.');
        setAuthBusy(false);
        return;
      }

      if (!found) {
        setAuthMessage('Akun belum terdaftar atau sandi salah.');
        setAuthBusy(false);
        return;
      }

      window.localStorage.setItem('ryschat_session_user', JSON.stringify(found));
      setLoginConfirmation(null);
      setInputOtp('');
      setVerifiedTargetUser(null);
      setCurrentUser(found);
      notify(`Masuk sebagai ${found.username}`);
    } catch (err) {
      setAuthMessage(
        err?.code === 'auth/invalid-verification-code'
          ? 'Kode SMS OTP salah.'
          : 'Gagal login: periksa koneksi & kode verifikasi.'
      );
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
      notify(tText.deletedMsg);
    } catch (_) {
      notify('Gagal menghapus pesan');
    }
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
    notify(`${tText.groups}: ${clean}`);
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

  const handleGalleryFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishMedia = async () => {
    if (!capturedPhoto || !currentUser) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const cleanCaption = mediaCaption.trim();

    if (cameraTarget === 'story') {
      const storyId = `story_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'stories', storyId), {
        authorUsername: currentUser.username,
        authorName: currentUser.name,
        imageData: capturedPhoto,
        caption: cleanCaption || currentUser.username,
        time: timeStr,
        createdAt: Date.now()
      });
      setCapturedPhoto('');
      setMediaCaption('');
      setShowCameraModal(false);
      notify(`${tText.postStory} (${currentUser.username})`);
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
    await setDoc(doc(db, 'chats', roomId, 'messages', msgId), {
      senderUsername: currentUser.username,
      senderName: currentUser.name,
      receiverUsername: activePeer.username || activePeer.id,
      text: cleanCaption || '📸',
      imageData: capturedPhoto,
      time: timeStr,
      deleted: false,
      createdAt: Date.now()
    });
    setCapturedPhoto('');
    setMediaCaption('');
    setShowCameraModal(false);
  };

  const tabOrder = ['chats', 'updates', 'calls', 'settings'];
  const handleTouchStart = (e) => {
    if (e.touches && e.touches[0]) {
      const t = e.touches[0];
      swipeStartRef.current = { x: t.clientX, y: t.clientY };
      lastTouchRef.current = { x: t.clientX, y: t.clientY };
      const nx = (t.clientX / Math.max(window.innerWidth, 1) - 0.5) * 44;
      const ny = (t.clientY / Math.max(window.innerHeight, 1) - 0.5) * 40;
      targetParallaxRef.current = { x: nx, y: ny };
    }
  };

  const handleTouchEnd = (e) => {
    lastTouchRef.current = null;
    targetParallaxRef.current = {
      x: targetParallaxRef.current.x * 0.55,
      y: targetParallaxRef.current.y * 0.55
    };

    if (
      !currentUser ||
      activePeer ||
      settingsSection ||
      showCameraModal ||
      viewingUserStories ||
      activeCall ||
      incomingCall
    ) {
      return;
    }

    const changed = e.changedTouches && e.changedTouches[0];
    if (!changed) return;
    const dx = changed.clientX - swipeStartRef.current.x;
    const dy = changed.clientY - swipeStartRef.current.y;
    if (Math.abs(dx) > 72 && Math.abs(dy) < 55) {
      const idx = tabOrder.indexOf(activeTab);
      if (dx < 0 && idx < tabOrder.length - 1) {
        setSettingsSection(null);
        setActiveTab(tabOrder[idx + 1]);
      } else if (dx > 0 && idx > 0) {
        setSettingsSection(null);
        setActiveTab(tabOrder[idx - 1]);
      }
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
  const activeTabIndex = Math.max(0, tabOrder.indexOf(activeTab));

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
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative min-h-screen w-full bg-black text-white flex items-center justify-center p-4 sm:p-6"
      >
        <ParallaxWireframeBackground
          offset={parallaxOffset}
          scrollY={scrollY}
          emojiScatter={emojiScatter}
          emojis={IOS_EMOJI_LIST}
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
                setRegOtpSent(false);
                setRegInputOtp('');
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
                type="tel"
                placeholder="Nomor HP aktif (contoh: 0812... atau +62812...)"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSendRegisterOtp}
                className="w-full py-2.5 px-3 rounded-2xl bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition disabled:opacity-50"
              >
                {authBusy ? 'Membuat Kode...' : 'Kirim Kode Verifikasi'}
              </button>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Masukkan 6 digit kode verifikasi"
                value={regInputOtp}
                onChange={(e) => setRegInputOtp(e.target.value)}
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
                {authBusy ? 'Memverifikasi...' : 'Verifikasi & Daftar'}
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
                placeholder="Username atau nomor HP"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
              />

              {loginMethod === 'otp' ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSendVerificationCode}
                    className="w-full py-2.5 px-3 rounded-2xl bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition disabled:opacity-50"
                  >
                    {authBusy ? 'Membuat Kode...' : 'Kirim Kode Verifikasi'}
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Masukkan 6 digit kode verifikasi"
                    value={inputOtp}
                    onChange={(e) => setInputOtp(e.target.value)}
                    className="w-full bg-zinc-900/85 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
                  />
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
          emojiScatter={emojiScatter}
          emojis={IOS_EMOJI_LIST}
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
                <p className="text-[11px] text-zinc-400">{activePeer.username || tText.groups}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('chat');
                  setCapturedPhoto('');
                  setMediaCaption('');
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
                  <p className="break-words ios-emoji">{isDeleted ? tText.deletedMsg : m.text}</p>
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
                    {tText.deleteMsg}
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
              placeholder={tText.typeMessage}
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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-screen w-full bg-black text-white flex flex-col pb-24"
    >
      <ParallaxWireframeBackground
        offset={parallaxOffset}
        scrollY={scrollY}
        emojiScatter={emojiScatter}
        emojis={IOS_EMOJI_LIST}
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryFileChange}
        className="hidden"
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
              <p className="font-bold text-sm">{tText.createGroup}</p>
              <button type="button" onClick={() => setShowCreateGroup(false)}>
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={tText.groupNamePlaceholder}
              className="w-full bg-zinc-900 border border-white/15 rounded-2xl px-3.5 py-2.5 text-white focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-white text-black font-bold"
            >
              {tText.saveGroup}
            </button>
          </form>
        </div>
      )}

      {viewingUserStories && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6">
          <div className="w-full max-w-lg mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">{viewingUserStories.username}</p>
              <p className="text-[11px] text-zinc-400">{viewingUserStories.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setViewingUserStories(null)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="w-full max-w-lg mx-auto my-auto space-y-4 overflow-y-auto max-h-[75vh] pr-1">
            {viewingUserStories.items.map((st) => (
              <div
                key={st.id}
                className="rounded-3xl bg-zinc-950/90 border border-white/15 overflow-hidden p-3 space-y-2.5"
              >
                {st.imageData && (
                  <img
                    src={st.imageData}
                    alt={st.caption || st.authorUsername}
                    className="w-full max-h-96 object-cover rounded-2xl"
                  />
                )}
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs sm:text-sm text-white ios-emoji">{st.caption || ''}</p>
                  <span className="text-[11px] text-zinc-400">{st.time || ''}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full max-w-lg mx-auto text-center">
            <button
              type="button"
              onClick={() => setViewingUserStories(null)}
              className="px-5 py-2 rounded-full bg-white text-black text-xs font-bold"
            >
              {tText.updates}
            </button>
          </div>
        </div>
      )}

      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-3 sm:p-5">
          <div className="flex items-center justify-between max-w-2xl w-full mx-auto z-10">
            <button
              type="button"
              onClick={() => {
                setShowCameraModal(false);
                setCapturedPhoto('');
                setMediaCaption('');
              }}
              className="p-2.5 rounded-full bg-zinc-900/85 border border-white/15 backdrop-blur-md"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold text-zinc-200 px-3 py-1 rounded-full bg-zinc-900/75 border border-white/10 backdrop-blur-md">
              {cameraTarget === 'story' ? `${tText.createStory} (${currentUser.username})` : 'Kamera'}
            </span>
            <button
              type="button"
              onClick={() =>
                setCameraFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))
              }
              className="p-2.5 rounded-full bg-zinc-900/85 border border-white/15 backdrop-blur-md"
            >
              <RotateCw className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 my-3 flex flex-col items-center justify-center w-full max-w-md mx-auto min-h-0">
            {capturedPhoto ? (
              <img
                src={capturedPhoto}
                alt="Preview"
                className="w-full h-full max-h-[62vh] object-cover rounded-3xl border border-white/15"
              />
            ) : cameraError ? (
              <div className="w-full h-full max-h-[62vh] rounded-3xl bg-zinc-950/90 border border-white/15 flex flex-col items-center justify-center p-5 text-center space-y-3">
                <p className="text-xs text-zinc-400 max-w-xs">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current && galleryInputRef.current.click()}
                  className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{tText.fromGallery}</span>
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full max-h-[62vh] object-cover rounded-3xl border border-white/15 ${
                  cameraFacing === 'user' ? '-scale-x-100' : ''
                }`}
              />
            )}
          </div>

          <div className="w-full max-w-md mx-auto space-y-3 pb-2 z-10">
            <input
              type="text"
              value={mediaCaption}
              onChange={(e) => setMediaCaption(e.target.value)}
              placeholder={tText.captionPlaceholder}
              className="w-full bg-zinc-900/90 border border-white/15 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-white/35 ios-emoji"
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => galleryInputRef.current && galleryInputRef.current.click()}
                className="px-4 py-2.5 rounded-full bg-zinc-900/90 border border-white/15 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{tText.fromGallery}</span>
              </button>

              {capturedPhoto ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCapturedPhoto('')}
                    className="px-4 py-2.5 rounded-full bg-zinc-900/90 border border-white/15 text-xs font-semibold"
                  >
                    Ulang
                  </button>
                  <button
                    type="button"
                    onClick={handlePublishMedia}
                    className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold"
                  >
                    {cameraTarget === 'story' ? tText.postStory : 'Kirim'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSnapPhoto}
                  aria-label="Ambil foto"
                  className="w-16 h-16 rounded-full border-4 border-white bg-white/20 active:scale-95 transition"
                />
              )}

              <div className="w-20 hidden sm:block" />
            </div>
          </div>
        </div>
      )}

      {incomingCall && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center space-y-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-zinc-400">{tText.calls}</p>
            <h2 className="text-2xl font-bold">{incomingCall.callerName || incomingCall.callerUsername}</h2>
            <p className="text-xs text-zinc-400">{incomingCall.callerUsername}</p>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={handleEndCall}
              className="w-14 h-14 rounded-full bg-zinc-800 text-white flex items-center justify-center"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={handleAcceptCall}
              className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center"
            >
              <PhoneCall className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {activeCall && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-6 text-center">
          <div className="pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-widest text-zinc-400">{tText.calls}</p>
            <h2 className="text-2xl font-bold">{activeCall.receiverName || activeCall.callerName}</h2>
            <p className="text-xs text-zinc-300">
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
                title={tText.createGroup}
              >
                <Users className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300"
              title={tText.logout}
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
                placeholder={tText.searchPlaceholder}
                className="w-full bg-zinc-900/75 backdrop-blur-md border border-white/15 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            {groups.length > 0 && !searchQuery.trim() && (
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">{tText.groups}</p>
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
                        <p className="text-[11px] text-zinc-400">{tText.groups}</p>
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
                  <p className="text-xs text-zinc-400">{tText.searchPlaceholder}</p>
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
                        {tText.chats}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-zinc-400 py-4 text-center">{tText.userNotFound}</p>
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
                    {tText.noUsers}
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'updates' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm font-bold">
                  {tText.storyHeader} ({currentUser.username})
                </p>
                <p className="text-[11px] text-zinc-400">{tText.storySub}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('story');
                  setCapturedPhoto('');
                  setMediaCaption('');
                  setShowCameraModal(true);
                }}
                className="px-3.5 py-2 rounded-full bg-white text-black text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>{tText.createStory}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                {tText.storyByUser}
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
                            {tText.updates}
                          </div>
                        )}
                        <p className="text-[11px] text-zinc-200 truncate ios-emoji">
                          {latest?.caption || ''}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate">{latest?.time || ''}</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-400 text-center py-6 rounded-2xl bg-zinc-900/50 backdrop-blur-md border border-white/10">
                  {tText.noStories}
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
                    {tText.settings}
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
                        <p className="font-bold">{tText.privacy}</p>
                        <p className="text-[11px] text-zinc-400">{tText.privacySub}</p>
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
                        <p className="font-bold">{tText.account}</p>
                        <p className="text-[11px] text-zinc-400">{tText.accountSub}</p>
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
                        <p className="font-bold">{tText.appearance}</p>
                        <p className="text-[11px] text-zinc-400">{tText.appearanceSub}</p>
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
                        <p className="font-bold">{tText.speech}</p>
                        <p className="text-[11px] text-zinc-400">{tText.speechSub}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsSection('language')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-zinc-300" />
                      <div>
                        <p className="font-bold">{tText.language}</p>
                        <p className="text-[11px] text-zinc-400">{tText.languageSub}</p>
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
                        <p className="font-bold">{tText.about}</p>
                        <p className="text-[11px] text-zinc-400">{tText.aboutSub}</p>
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
                  <span>{tText.backToSettings}</span>
                </button>

                {settingsSection === 'privacy' && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                      <p className="font-bold flex items-center gap-2">
                        <Clock className="w-4 h-4" /> {tText.privacy}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {TIMER_OPTIONS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setTimerSetting(t.id);
                              notify(t.label);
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
                        notify(!silenceUnknown ? 'On' : 'Off');
                      }}
                      className="w-full p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 flex items-center justify-between"
                    >
                      <span className="font-bold flex items-center gap-2">
                        <Shield className="w-4 h-4" /> {tText.privacySub}
                      </span>
                      <span className="text-zinc-300">{silenceUnknown ? 'On' : 'Off'}</span>
                    </button>
                  </div>
                )}

                {settingsSection === 'account' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-3">
                    <div className="space-y-1">
                      <p className="font-bold text-sm">{currentUser.name}</p>
                      <p className="text-zinc-400">{currentUser.username}</p>
                      <p className="text-zinc-400">{currentUser.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full py-2.5 rounded-2xl bg-white text-black font-bold hover:bg-zinc-200 transition"
                    >
                      {tText.logout}
                    </button>
                  </div>
                )}

                {settingsSection === 'appearance' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                    <p className="font-bold flex items-center gap-2">
                      <Palette className="w-4 h-4" /> {tText.appearance}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {BUBBLE_COLORS.map((bc) => (
                        <button
                          key={bc.id}
                          type="button"
                          onClick={() => {
                            setBubbleColorId(bc.id);
                            notify(bc.label);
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
                      <Smile className="w-4 h-4" /> {tText.speech}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEmojiStyle('ios')}
                        className={`py-2 px-3 rounded-xl border text-left ${
                          emojiStyle === 'ios'
                            ? 'bg-white text-black border-white font-semibold'
                            : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                        }`}
                      >
                        iOS
                      </button>
                      <button
                        type="button"
                        onClick={() => setEmojiStyle('android')}
                        className={`py-2 px-3 rounded-xl border text-left ${
                          emojiStyle === 'android'
                            ? 'bg-white text-black border-white font-semibold'
                            : 'bg-zinc-950/80 text-zinc-300 border-white/10'
                        }`}
                      >
                        Android
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEmojiScatter((v) => !v)}
                      className="w-full py-2.5 px-3 rounded-xl bg-zinc-950/80 border border-white/10 flex items-center justify-between"
                    >
                      <span>{tText.speechSub}</span>
                      <span className="text-zinc-300">{emojiScatter ? 'On' : 'Off'}</span>
                    </button>
                  </div>
                )}

                {settingsSection === 'language' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                    <p className="font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> {tText.language}
                    </p>
                    <p className="text-[11px] text-zinc-400">{tText.languageSub}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => handleSelectLanguage(lang.id)}
                          className={`py-2.5 px-3.5 rounded-xl border text-left transition ${
                            language === lang.id
                              ? 'bg-white text-black border-white font-semibold'
                              : 'bg-zinc-950/80 text-zinc-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {settingsSection === 'about' && (
                  <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                    <p className="font-bold flex items-center gap-2">
                      <Info className="w-4 h-4" /> {tText.about}
                    </p>
                    <p className="text-zinc-300">
                      RysChat — Monochrome realtime messenger with parallax wireframe & liquid glass navigation.
                    </p>
                    <p className="text-[11px] text-zinc-400">Versi 1.0 • ZkaaTeam Monokrom</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-3 inset-x-0 z-20 px-4 pointer-events-none">
        <div
          style={{
            transform: `translate3d(${parallaxOffset.x * 0.16}px, ${parallaxOffset.y * 0.12}px, 0)`
          }}
          className="pointer-events-auto relative max-w-md mx-auto h-16 rounded-full bg-zinc-900/55 backdrop-blur-2xl border border-white/20 shadow-[0_14px_40px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.28)] overflow-hidden will-change-transform"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/15 via-transparent to-black/30"
          />

          <div
            aria-hidden="true"
            style={{
              width: 'calc(25% - 8px)',
              left: `calc(${activeTabIndex * 25}% + 4px)`,
              transform: `translate3d(${parallaxOffset.x * 0.24}px, ${parallaxOffset.y * 0.18}px, 0)`
            }}
            className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-white/15 backdrop-blur-xl border border-white/30 shadow-[0_6px_20px_rgba(255,255,255,0.14),inset_0_1px_2px_rgba(255,255,255,0.45)] transition-all duration-300 ease-out will-change-transform"
          />

          <div className="relative z-10 h-full grid grid-cols-4 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setSettingsSection(null);
                setActiveTab('chats');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition ${
                activeTab === 'chats' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{tText.chats}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSection(null);
                setActiveTab('updates');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition ${
                activeTab === 'updates' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>{tText.updates}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSection(null);
                setActiveTab('calls');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition ${
                activeTab === 'calls' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Phone className="w-4 h-4" />
              <span>{tText.calls}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSection(null);
                setActiveTab('settings');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition ${
                activeTab === 'settings' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>{tText.settings}</span>
            </button>
          </div>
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
