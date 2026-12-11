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
  updateDoc,
  arrayUnion,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  where
} from 'firebase/firestore';
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from 'firebase/auth';
import { db, auth, googleProvider } from './firebase';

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
    searchPlaceholder: 'Cari username atau email...',
    noUsers: 'Belum ada pengguna lain. Cari username atau email di atas.',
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
    accountSub: 'Profil, username, multi-akun & keluar sesi',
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
    searchPlaceholder: 'Search username or email...',
    noUsers: 'No other users yet. Search a username or email above.',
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
    accountSub: 'Profile, username, multi-account & sign out',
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
    searchPlaceholder: 'Cari nama pengguna atau e-mel...',
    noUsers: 'Belum ada pengguna lain. Cari nama pengguna atau e-mel di atas.',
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
    accountSub: 'Profil, nama pengguna, multi-akaun & log keluar',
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
    searchPlaceholder: 'Maghanap ng username o email...',
    noUsers: 'Wala pang ibang user. Maghanap ng username o email sa itaas.',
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
    accountSub: 'Profile, username, multi-account & mag-logout',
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
    searchPlaceholder: 'ค้นหาชื่อผู้ใช้หรืออีเมล...',
    noUsers: 'ยังไม่มีผู้ใช้อื่น ค้นหาชื่อผู้ใช้หรืออีเมลด้านบน',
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
    accountSub: 'โปรไฟล์ ชื่อผู้ใช้ หลายบัญชี & ออกจากระบบ',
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

function buildHandleFromEmail(email, fallbackName = 'user') {
  const prefix = String(email || fallbackName)
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '');
  const safeBase = prefix || 'user';
  return `@${safeBase.slice(0, 18)}`;
}

function normalizeUsername(rawUsername, fallbackEmail = '', fallbackName = 'user') {
  const cleaned = String(rawUsername || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '');
  if (cleaned) {
    return `@${cleaned.slice(0, 20)}`;
  }
  return buildHandleFromEmail(fallbackEmail, fallbackName);
}

function generateUniqueUsername(baseHandle, takenHandles, uidSuffix = 'user') {
  const normalizedBase = normalizeUsername(baseHandle);
  if (!takenHandles.has(normalizedBase.toLowerCase())) {
    return normalizedBase;
  }

  const rawCore = normalizedBase.replace(/^@/, '').slice(0, 12) || 'user';
  const cleanSuffix =
    String(uidSuffix || 'user')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 5) || 'id';

  const firstCandidate = `@${rawCore}_${cleanSuffix}`.slice(0, 21);
  if (!takenHandles.has(firstCandidate.toLowerCase())) {
    return firstCandidate;
  }

  let counter = 2;
  while (counter < 1000) {
    const numSuffix = `_${cleanSuffix}${counter}`;
    const trimmedCore = rawCore.slice(0, Math.max(1, 21 - numSuffix.length));
    const candidate = `@${trimmedCore}${numSuffix}`;
    if (!takenHandles.has(candidate.toLowerCase())) {
      return candidate;
    }
    counter += 1;
  }

  return `@user_${Date.now().toString(36)}`;
}

function formatAuthError(err, fallback = 'Terjadi kesalahan autentikasi.') {
  const code = err?.code || '';
  if (!code) return err?.message || fallback;
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Jendela Google ditutup sebelum selesai.';
    case 'auth/cancelled-popup-request':
      return 'Permintaan popup dibatalkan.';
    case 'auth/popup-blocked':
      return 'Popup diblokir browser. Mencoba mode redirect...';
    case 'auth/unauthorized-domain':
      return 'Domain belum diotorisasi di Firebase (auth/unauthorized-domain).';
    case 'auth/operation-not-allowed':
      return 'Login Google belum diaktifkan di Firebase (auth/operation-not-allowed).';
    case 'auth/account-exists-with-different-credential':
      return 'Email sudah terdaftar dengan metode login berbeda.';
    case 'auth/network-request-failed':
      return 'Koneksi jaringan bermasalah (auth/network-request-failed).';
    default:
      return `${fallback} (${code})`;
  }
}

function ParallaxWireframeBackground({ offset, scrollY, emojiScatter, emojis }) {
  const safeX = Number.isFinite(offset?.x) ? offset.x : 0;
  const safeY = Number.isFinite(offset?.y) ? offset.y : 0;
  const driftX = safeX * 0.34;
  const driftY = safeY * 0.34 - scrollY * 0.025;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-black"
    >
      <div
        className="absolute -inset-[5%] will-change-transform"
        style={{
          transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(1.08)`,
          transition: 'none'
        }}
      >
        <img
          src="/ryschat-parallax.jpg"
          alt=""
          draggable="false"
          className="w-full h-full object-cover opacity-75"
        />
      </div>
      <div className="absolute inset-0 bg-black/35" />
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
                  opacity: 0.18,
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
    </div>
  );
}

const CLOUDINARY_CLOUD_NAME = 'eeyvi5be';
const CLOUDINARY_UPLOAD_PRESET = 'ryschat_media';
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const TURN_URLS = String(import.meta.env.VITE_TURN_URLS || '').split(',').map((v) => v.trim()).filter(Boolean);
const CALL_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  ...(TURN_URLS.length ? [{ urls: TURN_URLS, username: import.meta.env.VITE_TURN_USERNAME || '', credential: import.meta.env.VITE_TURN_CREDENTIAL || '' }] : [])
];

async function uploadRysChatMedia(file) {
  if (!file) throw new Error('File media tidak ditemukan.');
  if (file.size > MAX_MEDIA_BYTES) throw new Error('Ukuran media maksimal 25 MB.');
  const allowed = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime)|audio\/(webm|ogg|mp4|mpeg|wav|x-wav|aac))$/i;
  if (!allowed.test(file.type || '')) {
    throw new Error('Format yang didukung: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, dan audio WEBM/OGG/MP3/WAV.');
  }
  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  body.append('folder', 'ryschat');
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
    { method: 'POST', body }
  );
  const result = await response.json();
  if (!response.ok || !result.secure_url) {
    throw new Error(result?.error?.message || 'Upload media ke Cloudinary gagal.');
  }
  return { url: result.secure_url, type: file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'image' };
}

function dataUrlToFile(dataUrl, filename = 'ryschat-photo.jpg') {
  const [meta, content] = dataUrl.split(',');
  const mime = (meta.match(/data:(.*?);base64/) || [])[1] || 'image/jpeg';
  const binary = atob(content);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}

function RysChatApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMethod, setAuthMethod] = useState('google');
  const [emailMode, setEmailMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [regUsernameInput, setRegUsernameInput] = useState('');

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
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const voiceChunksRef = useRef([]);
  const voiceTimerRef = useRef(null);

  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraTarget, setCameraTarget] = useState('story');
  const [cameraFacing, setCameraFacing] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState('');
  const [selectedMediaFile, setSelectedMediaFile] = useState(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [mediaCaption, setMediaCaption] = useState('');

  const [stories, setStories] = useState([]);
  const [viewingUserStories, setViewingUserStories] = useState(null);
  const [activeMessageMenuId, setActiveMessageMenuId] = useState(null);

  const [activeCall, setActiveCall] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [ringCountdown, setRingCountdown] = useState(60);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isOnHold, setIsOnHold] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const localVideoRef = useRef(null);
  const seenIceRef = useRef(new Set());

  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [toast, setToast] = useState('');
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [addAccountMessage, setAddAccountMessage] = useState('');
  const [addAccountBusy, setAddAccountBusy] = useState(false);
  const [addAccountMethod, setAddAccountMethod] = useState('google');
  const [addEmailMode, setAddEmailMode] = useState('login');
  const [addEmailInput, setAddEmailInput] = useState('');
  const [addPasswordInput, setAddPasswordInput] = useState('');
  const [addUsernameInput, setAddUsernameInput] = useState('');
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

  useEffect(() => () => { if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current); if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop(); }, []);

  const notify = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  const persistAccountToDevice = useCallback((account) => {
    if (!account || !account.username) return;
    setSavedAccounts((prev) => {
      const filtered = prev.filter(
        (item) => (item.username || '').toLowerCase() !== account.username.toLowerCase()
      );
      const next = [account, ...filtered].slice(0, 6);
      try {
        window.localStorage.setItem('ryschat_saved_accounts', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  }, []);

  const upsertUserProfile = useCallback(
    async ({
      uid = '',
      email = '',
      displayName = '',
      customUsername = '',
      provider = 'email'
    }) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const fallbackName = cleanEmail ? cleanEmail.split('@')[0] : 'Pengguna RysChat';
      const finalName = String(displayName || '').trim() || fallbackName;
      const uidSuffix = String(uid || finalName || 'user')
        .slice(0, 6)
        .toLowerCase();

      const snap = await getDocs(collection(db, 'users')).catch(() => null);
      let existingUser = null;
      const takenHandles = new Set();

      if (snap) {
        snap.forEach((item) => {
          const u = item.data();
          if (u.username) {
            takenHandles.add(String(u.username).trim().toLowerCase());
          }
          if (
            (uid && u.uid === uid) ||
            (cleanEmail && String(u.email || '').toLowerCase() === cleanEmail)
          ) {
            existingUser = u;
          }
        });
      }

      if (existingUser) {
        const currentHandle = normalizeUsername(
          customUsername.trim() || existingUser.username,
          cleanEmail || existingUser.email || '',
          existingUser.name || finalName
        );
        const otherTakenHandles = new Set(takenHandles);
        otherTakenHandles.delete(currentHandle.toLowerCase());

        const uniqueExistingHandle = generateUniqueUsername(
          currentHandle,
          otherTakenHandles,
          uidSuffix
        );

        const updatedUser = {
          ...existingUser,
          uid: uid || existingUser.uid,
          email: cleanEmail || existingUser.email || '',
          name: finalName || existingUser.name,
          username: uniqueExistingHandle,
          provider: provider || existingUser.provider || 'email',
          verified: true,
          updatedAt: Date.now()
        };
        const docId = uniqueExistingHandle.replace(/^@/, '') || uidSuffix;
        await setDoc(doc(db, 'users', docId), updatedUser, { merge: true }).catch(() => {});
        return updatedUser;
      }

      const baseHandle = customUsername.trim()
        ? normalizeUsername(customUsername, cleanEmail, finalName)
        : buildHandleFromEmail(cleanEmail, finalName);
      const uniqueHandle = generateUniqueUsername(baseHandle, takenHandles, uidSuffix);
      const docId = uniqueHandle.replace(/^@/, '') || uidSuffix;
      const newUser = {
        uid: uid || `user_${uidSuffix}_${Date.now().toString(36)}`,
        name: finalName,
        username: uniqueHandle,
        email: cleanEmail,
        provider,
        verified: true,
        updatedAt: Date.now()
      };
      await setDoc(doc(db, 'users', docId), newUser).catch(() => {});
      return newUser;
    },
    []
  );

  useEffect(() => {
    try {
      const rawAccounts = window.localStorage.getItem('ryschat_saved_accounts');
      if (rawAccounts) {
        const parsedList = JSON.parse(rawAccounts);
        if (Array.isArray(parsedList)) {
          setSavedAccounts(parsedList);
        }
      }
      const savedSession = window.localStorage.getItem('ryschat_session_user');
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession);
        if (parsedSession && parsedSession.username) {
          setCurrentUser(parsedSession);
        }
      }
    } catch (_) {}

    let isMounted = true;
    getRedirectResult(auth)
      .then(async (result) => {
        if (!isMounted || !result || !result.user) return;
        const gUser = result.user;
        const userObj = await upsertUserProfile({
          uid: gUser.uid,
          email: gUser.email || '',
          displayName: gUser.displayName || '',
          provider: 'google'
        });
        if (!isMounted) return;
        persistAccountToDevice(userObj);
        try {
          window.localStorage.setItem('ryschat_session_user', JSON.stringify(userObj));
        } catch (_) {}
        setCurrentUser(userObj);
        setShowAddAccountModal(false);
      })
      .catch((err) => {
        if (!isMounted || !err?.code) return;
        setAuthMessage(formatAuthError(err, 'Gagal memproses hasil login Google.'));
      });

    return () => {
      isMounted = false;
    };
  }, [persistAccountToDevice, upsertUserProfile]);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let rafId = null;
    const tick = () => {
      currentParallaxRef.current.x +=
        (targetParallaxRef.current.x - currentParallaxRef.current.x) * 0.12;
      currentParallaxRef.current.y +=
        (targetParallaxRef.current.y - currentParallaxRef.current.y) * 0.12;

      const nx = Number(currentParallaxRef.current.x.toFixed(2));
      const ny = Number(currentParallaxRef.current.y.toFixed(2));
      setParallaxOffset((prev) =>
        Math.abs(prev.x - nx) > 0.05 || Math.abs(prev.y - ny) > 0.05 ? { x: nx, y: ny } : prev
      );
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      targetParallaxRef.current = {
        x: (e.clientX / w - 0.5) * 44,
        y: (e.clientY / h - 0.5) * 40
      };
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  useEffect(() => {
    if (!currentUser && !showAddAccountModal) return;
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push(d.data()));
        setContacts(list);
      },
      () => {}
    );
    return () => unsub();
  }, [currentUser, showAddAccountModal]);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(
      collection(db, 'groups'),
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push(d.data()));
        setGroups(list);
      },
      () => {}
    );
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser?.uid) return;
    let ownStories = [];
    let sharedStories = [];
    const publish = () => {
      const now = Date.now();
      const merged = [...ownStories, ...sharedStories].filter((item) => now < Number(item.expiresAt || (Number(item.createdAt || 0) + 24 * 60 * 60 * 1000)));
      const unique = Array.from(new Map(merged.map((item) => [item.id, item])).values());
      unique.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
      setStories(unique);
    };
    const stopOwn = onSnapshot(query(collection(db, 'stories'), where('authorUid', '==', currentUser.uid)), (snap) => {
      ownStories = snap.docs.map((d) => ({ id: d.id, ...d.data() })); publish();
    }, () => {});
    const stopShared = onSnapshot(query(collection(db, 'stories'), where('allowedViewerUids', 'array-contains', currentUser.uid)), (snap) => {
      sharedStories = snap.docs.map((d) => ({ id: d.id, ...d.data() })); publish();
    }, () => {});
    return () => { stopOwn(); stopShared(); };
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!currentUser || !activePeer) {
      setMessages([]);
      return;
    }
    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    const qMsgs = query(collection(db, 'chats', roomId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(
      qMsgs,
      (snap) => {
        const items = [];
        snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
        setMessages(items);
      },
      () => {}
    );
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
    if (!currentUser?.uid) return;
    let placed = [];
    let received = [];
    const publish = () => {
      const merged = [...placed, ...received];
      const unique = Array.from(new Map(merged.map((item) => [item.id, item])).values());
      unique.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
      setCallHistory(unique.slice(0, 30));
    };
    const stopPlaced = onSnapshot(query(collection(db, 'calls'), where('callerUid', '==', currentUser.uid)), (snap) => {
      placed = snap.docs.map((d) => ({ id: d.id, ...d.data() })); publish();
    }, () => {});
    const stopReceived = onSnapshot(query(collection(db, 'calls'), where('receiverUid', '==', currentUser.uid)), (snap) => {
      received = snap.docs.map((d) => ({ id: d.id, ...d.data() })); publish();
    }, () => {});
    return () => { stopPlaced(); stopReceived(); };
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!currentUser) return;
    const myHandle = currentUser.username.toLowerCase();
    const unsub = onSnapshot(
      query(collection(db, 'calls'), where('receiverUid', '==', currentUser.uid)),
      (snap) => {
        snap.forEach((d) => {
          const data = d.data();
          if (
            data.receiverUsername &&
            data.receiverUsername.toLowerCase() === myHandle &&
            data.status === 'memanggil'
          ) {
            if (silenceUnknown) {
              setDoc(doc(db, 'calls', d.id), { status: 'diheningkan' }, { merge: true }).catch(
                () => {}
              );
              return;
            }
            setIncomingCall({ id: d.id, ...data });
            setDoc(doc(db, 'calls', d.id), { status: 'berdering' }, { merge: true }).catch(
              () => {}
            );
          }
        });
      },
      () => {}
    );
    return () => unsub();
  }, [currentUser, silenceUnknown]);

  useEffect(() => {
    if (!activeCall?.id) return;
    const unsub = onSnapshot(doc(db, 'calls', activeCall.id), async (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      if (['selesai', 'ditolak', 'tidak_dijawab', 'diheningkan'].includes(data.status)) {
        setActiveCall(null);
        peerConnectionRef.current?.close();
        peerConnectionRef.current = null;
        localStreamRef.current?.getTracks().forEach((track) => track.stop());
        remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
        remoteStreamRef.current = null;
        return;
      }
      setActiveCall((prev) => (prev ? { ...prev, ...data, id: activeCall.id } : null));
      const pc = peerConnectionRef.current;
      if (!pc) return;
      try {
        if (activeCall.isCaller && data.answer && !pc.currentRemoteDescription) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        }
        const remoteCandidates = activeCall.isCaller ? (data.receiverCandidates || []) : (data.callerCandidates || []);
        for (const candidate of remoteCandidates) {
          const key = JSON.stringify(candidate);
          if (!seenIceRef.current.has(key) && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
            seenIceRef.current.add(key);
          }
        }
      } catch (err) { console.warn('WebRTC signaling:', err); }
    }, () => {});
    return () => unsub();
  }, [activeCall?.id, activeCall?.isCaller]);

  useEffect(() => {
    const remoteEl = remoteVideoRef.current;
    if (remoteEl && remoteStreamRef.current) remoteEl.srcObject = remoteStreamRef.current;
    if (remoteAudioRef.current && remoteStreamRef.current) remoteAudioRef.current.srcObject = remoteStreamRef.current;
    const localEl = localVideoRef.current;
    if (localEl && localStreamRef.current) localEl.srcObject = localStreamRef.current;
  }, [activeCall?.id, activeCall?.status]);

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
            setDoc(
              doc(db, 'calls', activeCall.id),
              { status: 'tidak_dijawab' },
              { merge: true }
            ).catch(() => {});
          }
          setActiveCall(null);
          peerConnectionRef.current?.close();
          peerConnectionRef.current = null;
          localStreamRef.current?.getTracks().forEach((track) => track.stop());
          remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
          localStreamRef.current = null;
          remoteStreamRef.current = null;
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
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    setCameraError('');
    setCapturedPhoto('');
    setSelectedMediaFile(null);

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (!cancelled) {
            setCameraError('Kamera browser tidak didukung. Pilih foto dari galeri.');
          }
          return;
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((tr) => tr.stop());
          streamRef.current = null;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: cameraFacing },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (_) {
        if (!cancelled) {
          setCameraError('Izin kamera belum aktif. Kamu tetap bisa unggah foto dari galeri.');
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, [showCameraModal, cameraFacing]);

  const authenticateWithGoogle = async () => {
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const gUser = result.user;
      const userObj = await upsertUserProfile({
        uid: gUser.uid,
        email: gUser.email || '',
        displayName: gUser.displayName || '',
        provider: 'google'
      });
      return { user: userObj };
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
        return { redirected: true };
      }
      throw err;
    }
  };

  const authenticateWithEmail = async ({
    mode = 'login',
    rawEmail = '',
    rawPassword = '',
    rawUsername = ''
  }) => {
    const cleanEmail = String(rawEmail || '').trim().toLowerCase();
    const cleanPassword = String(rawPassword || '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { error: 'Masukkan alamat email yang valid.' };
    }
    if (cleanPassword.length < 6) {
      return { error: 'Sandi minimal 6 karakter.' };
    }

    if (mode === 'register' && rawUsername.trim()) {
      const snap = await getDocs(collection(db, 'users')).catch(() => null);
      const desiredHandle = normalizeUsername(rawUsername, cleanEmail);
      let handleTaken = false;
      if (snap) {
        snap.forEach((item) => {
          const u = item.data();
          if (
            String(u.username || '').toLowerCase() === desiredHandle.toLowerCase() &&
            String(u.email || '').toLowerCase() !== cleanEmail
          ) {
            handleTaken = true;
          }
        });
      }
      if (handleTaken) {
        return { error: `Username ${desiredHandle} sudah digunakan.` };
      }
    }

    try {
      const credential =
        mode === 'register'
          ? await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword)
          : await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);

      const authUser = credential.user;
      const fallbackHandle =
        mode === 'register' && rawUsername.trim()
          ? normalizeUsername(rawUsername, cleanEmail)
          : '';
      const displayLabel = fallbackHandle ? fallbackHandle.replace(/^@/, '') : '';

      if (mode === 'register' && displayLabel && authUser && !authUser.displayName) {
        await updateProfile(authUser, { displayName: displayLabel }).catch(() => {});
      }

      const userObj = await upsertUserProfile({
        uid: authUser?.uid || '',
        email: authUser?.email || cleanEmail,
        displayName: authUser?.displayName || displayLabel,
        customUsername: fallbackHandle,
        provider: 'email'
      });
      return { user: userObj };
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        return { error: 'Email sudah terdaftar. Silakan pilih tab Masuk.' };
      }
      if (
        err?.code === 'auth/invalid-credential' ||
        err?.code === 'auth/user-not-found' ||
        err?.code === 'auth/wrong-password'
      ) {
        return { error: 'Email atau sandi tidak sesuai.' };
      }
      if (err?.code === 'auth/weak-password') {
        return { error: 'Sandi terlalu lemah, gunakan minimal 6 karakter.' };
      }
      return { error: formatAuthError(err, 'Gagal memproses email dan sandi.') };
    }
  };

  const handleGoogleLogin = async () => {
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const outcome = await authenticateWithGoogle();
      if (outcome?.redirected) return;
      const userObj = outcome?.user;
      if (userObj) {
        persistAccountToDevice(userObj);
        window.localStorage.setItem('ryschat_session_user', JSON.stringify(userObj));
        setCurrentUser(userObj);
      }
    } catch (err) {
      setAuthMessage(formatAuthError(err, 'Gagal login dengan Google.'));
    }
    setAuthBusy(false);
  };

  const handleEmailAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMessage('');
    const result = await authenticateWithEmail({
      mode: emailMode,
      rawEmail: emailInput,
      rawPassword: passwordInput,
      rawUsername: regUsernameInput
    });
    setAuthBusy(false);
    if (result.error) {
      setAuthMessage(result.error);
      return;
    }
    persistAccountToDevice(result.user);
    window.localStorage.setItem('ryschat_session_user', JSON.stringify(result.user));
    setCurrentUser(result.user);
    setPasswordInput('');
    setAuthMessage('');
  };

  const handleAddAccountWithGoogle = async () => {
    setAddAccountBusy(true);
    setAddAccountMessage('');
    try {
      const outcome = await authenticateWithGoogle();
      if (outcome?.redirected) return;
      const userObj = outcome?.user;
      if (userObj) {
        persistAccountToDevice(userObj);
        window.localStorage.setItem('ryschat_session_user', JSON.stringify(userObj));
        setCurrentUser(userObj);
        setShowAddAccountModal(false);
        notify(`Akun ${userObj.username} ditambahkan`);
      }
    } catch (err) {
      setAddAccountMessage(formatAuthError(err, 'Gagal menambahkan akun Google.'));
    }
    setAddAccountBusy(false);
  };

  const handleAddAccountWithEmail = async (e) => {
    e.preventDefault();
    setAddAccountBusy(true);
    setAddAccountMessage('');
    const result = await authenticateWithEmail({
      mode: addEmailMode,
      rawEmail: addEmailInput,
      rawPassword: addPasswordInput,
      rawUsername: addUsernameInput
    });
    setAddAccountBusy(false);
    if (result.error) {
      setAddAccountMessage(result.error);
      return;
    }
    persistAccountToDevice(result.user);
    window.localStorage.setItem('ryschat_session_user', JSON.stringify(result.user));
    setCurrentUser(result.user);
    setShowAddAccountModal(false);
    setAddEmailInput('');
    setAddPasswordInput('');
    setAddUsernameInput('');
    notify(`Akun ${result.user.username} ditambahkan`);
  };

  const handleSwitchAccount = (account) => {
    if (!account || !account.username) return;
    persistAccountToDevice(account);
    window.localStorage.setItem('ryschat_session_user', JSON.stringify(account));
    setCurrentUser(account);
    setActivePeer(null);
    setSettingsSection(null);
    notify(`Beralih ke ${account.username}`);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (_) {}
    try {
      window.localStorage.removeItem('ryschat_session_user');
    } catch (_) {}
    setCurrentUser(null);
    setActivePeer(null);
    setSettingsSection(null);
    setPasswordInput('');
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSelectLanguage = (langId) => {
    if (!TRANSLATIONS[langId]) return;
    setLanguage(langId);
    if (currentUser?.username) {
      window.localStorage.setItem(`ryschat_lang_${currentUser.username}`, langId);
    }
    const chosen = LANGUAGES.find((l) => l.id === langId);
    notify(chosen ? chosen.label : langId);
  };

  const handleSearchUsers = async (val) => {
    setSearchQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) {
      setSearchResults([]);
      return;
    }
    setSearchingUsers(true);
    const snap = await getDocs(collection(db, 'users')).catch(() => null);
    const list = [];
    if (snap) {
      snap.forEach((d) => {
        const u = d.data();
        const uname = (u.username || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        const name = (u.name || '').toLowerCase();
        if (
          uname !== currentUser?.username?.toLowerCase() &&
          (uname.includes(q) || email.includes(q) || name.includes(q))
        ) {
          list.push(u);
        }
      });
    }
    setSearchResults(list);
    setSearchingUsers(false);
  };

  const getProfileDocId = (username) => String(username || '').replace(/^@/, '').toLowerCase();

  const handleSaveContact = async (peer) => {
    if (!currentUser || !peer?.username || peer.isGroup) return;
    const myId = getProfileDocId(currentUser.username);
    const mySaved = currentUser.savedContacts || [];
    try {
      const nextSaved = [...new Set([...mySaved, peer.username])];
      await setDoc(doc(db, 'users', myId), { savedContacts: nextSaved }, { merge: true });
      const updated = { ...currentUser, savedContacts: nextSaved };
      setCurrentUser(updated);
      window.localStorage.setItem('ryschat_session_user', JSON.stringify(updated));
      const peerHasSavedMe = (peer.savedContacts || []).map((v) => String(v).toLowerCase()).includes(String(currentUser.username).toLowerCase());
      if (peerHasSavedMe && peer.uid && currentUser.uid) {
        const [myStories, peerStories] = await Promise.all([
          getDocs(query(collection(db, 'stories'), where('authorUid', '==', currentUser.uid))),
          getDocs(query(collection(db, 'stories'), where('authorUid', '==', peer.uid)))
        ]);
        await Promise.all([
          ...myStories.docs.map((story) => updateDoc(story.ref, { allowedViewerUids: arrayUnion(peer.uid) })),
          ...peerStories.docs.map((story) => updateDoc(story.ref, { allowedViewerUids: arrayUnion(currentUser.uid) }))
        ]);
      }
      notify(peerHasSavedMe ? 'Kontak saling tersimpan. Story sekarang bisa terlihat.' : 'Kontak lu tersimpan. Story baru terlihat setelah dia juga menyimpan lu.');
    } catch (err) { notify(err?.message || 'Gagal menyimpan kontak.'); }
  };

  const startVoiceRecording = async () => {
    if (!activePeer || activePeer.isGroup && !activePeer.id) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { notify('Perekam suara tidak didukung browser ini.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t));
      const recorder = new MediaRecorder(stream, preferred ? { mimeType: preferred } : undefined);
      voiceChunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data?.size) voiceChunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        try {
          const blob = new Blob(voiceChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          if (!blob.size) return;
          const ext = blob.type.includes('ogg') ? 'ogg' : 'webm';
          const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: blob.type || 'audio/webm' });
          const uploaded = await uploadRysChatMedia(file);
          const roomId = activePeer.isGroup ? `group_${activePeer.id}` : getChatRoomId(currentUser.username, activePeer.username);
          const now = new Date();
          await setDoc(doc(db, 'chats', roomId, 'messages', `voice_${Date.now()}`), {
            senderUsername: currentUser.username, senderName: currentUser.name,
            receiverUsername: activePeer.username || activePeer.id,
            text: 'Voice note', mediaUrl: uploaded.url, mediaType: 'audio',
            time: `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`,
            createdAt: Date.now(), deleted: false
          });
          await rememberChatPeer(activePeer);
          notify('Voice note terkirim.');
        } catch (err) { notify(err?.message || 'Voice note gagal dikirim.'); }
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setVoiceSeconds(0);
      setIsRecordingVoice(true);
      voiceTimerRef.current = window.setInterval(() => setVoiceSeconds((v) => v + 1), 1000);
    } catch (err) { notify('Izin mikrofon ditolak atau tidak tersedia.'); }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
    if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
    setIsRecordingVoice(false);
    setVoiceSeconds(0);
  };

  const rememberChatPeer = async (peer) => {
    if (!currentUser || !peer?.username || peer.isGroup) return;
    const peers = [...new Set([...(currentUser.chatPeers || []), peer.username])];
    const updated = { ...currentUser, chatPeers: peers };
    setCurrentUser(updated);
    window.localStorage.setItem('ryschat_session_user', JSON.stringify(updated));
    await Promise.all([
      setDoc(doc(db, 'users', getProfileDocId(currentUser.username)), { chatPeers: arrayUnion(peer.username) }, { merge: true }),
      setDoc(doc(db, 'users', getProfileDocId(peer.username)), { chatPeers: arrayUnion(currentUser.username) }, { merge: true })
    ]).catch(() => {});
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const clean = messageText.trim();
    if (!clean || !currentUser || !activePeer) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    const msgId = `msg_${Date.now()}`;
    await setDoc(doc(db, 'chats', roomId, 'messages', msgId), {
      senderUsername: currentUser.username,
      senderName: currentUser.name,
      receiverUsername: activePeer.username || activePeer.id,
      text: clean,
      time: timeStr,
      deleted: false,
      createdAt: Date.now()
    });
    await rememberChatPeer(activePeer);
    setMessageText('');
    setShowEmojiPicker(false);
  };

  const handleDeleteMessage = async (msgId) => {
    if (!currentUser || !activePeer || !msgId) return;
    const roomId = activePeer.isGroup
      ? `group_${activePeer.id}`
      : getChatRoomId(currentUser.username, activePeer.username);
    await deleteDoc(doc(db, 'chats', roomId, 'messages', msgId)).catch(() => {});
    setActiveMessageMenuId(null);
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
      setSelectedMediaFile(null);
    }
  };

  const handleGalleryFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const allowed = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/i;
    if (!allowed.test(file.type || '')) {
      notify('Format file tidak didukung.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_MEDIA_BYTES) {
      notify('Ukuran media maksimal 25 MB.');
      e.target.value = '';
      return;
    }
    setSelectedMediaFile(file);
    setCapturedPhoto(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handlePublishMedia = async () => {
    if (!capturedPhoto || !currentUser || isUploadingMedia) return;
    setIsUploadingMedia(true);
    try {
      const file = selectedMediaFile || dataUrlToFile(capturedPhoto);
      const uploaded = await uploadRysChatMedia(file);
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const cleanCaption = mediaCaption.trim();
      const mediaPayload = {
        mediaUrl: uploaded.url,
        mediaType: uploaded.type,
        caption: cleanCaption,
      };

      if (cameraTarget === 'story') {
        const storyId = `story_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'stories', storyId), {
          authorUsername: currentUser.username,
          authorName: currentUser.name,
          authorUid: currentUser.uid,
          allowedViewerUids: contacts.filter((u) => (currentUser.savedContacts || []).map((v) => String(v).toLowerCase()).includes(String(u.username || '').toLowerCase()) && (u.savedContacts || []).map((v) => String(v).toLowerCase()).includes(String(currentUser.username || '').toLowerCase())).map((u) => u.uid).filter(Boolean),
          ...mediaPayload,
          caption: cleanCaption || currentUser.username,
          time: timeStr,
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
          createdAt: Date.now()
        });
        setCapturedPhoto('');
        setSelectedMediaFile(null);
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
        text: cleanCaption || (uploaded.type === 'video' ? '🎥 Video' : '📷 Foto'),
        ...mediaPayload,
        time: timeStr,
        deleted: false,
        createdAt: Date.now()
      });
      await rememberChatPeer(activePeer);
      setCapturedPhoto('');
      setSelectedMediaFile(null);
      setMediaCaption('');
      setShowCameraModal(false);
    } catch (error) {
      notify(error?.message || 'Gagal mengunggah media.');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const createCallPeerConnection = (callId, side) => {
    const pc = new RTCPeerConnection({ iceServers: CALL_ICE_SERVERS });
    peerConnectionRef.current = pc;
    remoteStreamRef.current = new MediaStream();
    pc.ontrack = (event) => {
      event.streams[0]?.getTracks().forEach((track) => remoteStreamRef.current.addTrack(track));
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStreamRef.current;
    };
    pc.onicecandidate = (event) => {
      if (event.candidate) updateDoc(doc(db, 'calls', callId), {
        [side === 'caller' ? 'callerCandidates' : 'receiverCandidates']: arrayUnion(event.candidate.toJSON())
      }).catch(() => {});
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setActiveCall((prev) => prev ? { ...prev, status: 'terhubung' } : prev);
    };
    return pc;
  };

  const handleStartCall = async (peer, callType) => {
    if (!currentUser || !peer || peer.isGroup) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: callType === 'video' });
      localStreamRef.current = stream;
      const callId = `call_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const pc = createCallPeerConnection(callId, 'caller');
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      const offer = await pc.createOffer();
      const payload = {
        id: callId, callerUsername: currentUser.username, callerName: currentUser.name,
        receiverUsername: peer.username, receiverName: peer.name, callerUid: auth.currentUser?.uid || currentUser.uid, receiverUid: contacts.find((u) => u.username === peer.username)?.uid || '', callType,
        status: 'memanggil', offer: { type: offer.type, sdp: offer.sdp },
        callerCandidates: [], receiverCandidates: [], createdAt: Date.now()
      };
      await setDoc(doc(db, 'calls', callId), payload);
      await pc.setLocalDescription(offer);
      setActiveCall({ ...payload, isCaller: true });
    } catch (err) {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      notify(err?.message || 'Tidak bisa memulai panggilan. Periksa izin mikrofon/kamera dan gunakan HTTPS.');
    }
  };

  const handleAcceptCall = async () => {
    if (!incomingCall) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: incomingCall.callType === 'video' });
      localStreamRef.current = stream;
      const pc = createCallPeerConnection(incomingCall.id, 'receiver');
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      if (!incomingCall.offer) throw new Error('Data panggilan tidak lengkap. Minta penelepon menghubungi ulang.');
      await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));
      for (const candidate of (incomingCall.callerCandidates || [])) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
        seenIceRef.current.add(JSON.stringify(candidate));
      }
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await updateDoc(doc(db, 'calls', incomingCall.id), {
        answer: { type: answer.type, sdp: answer.sdp }, status: 'terhubung'
      });
      setActiveCall({ ...incomingCall, status: 'terhubung', isCaller: false });
      setIncomingCall(null);
    } catch (err) {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      notify(err?.message || 'Gagal menerima panggilan.');
    }
  };

  const handleEndCall = async () => {
    if (incomingCall?.id) {
      await setDoc(doc(db, 'calls', incomingCall.id), { status: 'ditolak' }, { merge: true }).catch(() => {});
      setIncomingCall(null);
    }
    if (activeCall?.id) {
      await setDoc(doc(db, 'calls', activeCall.id), { status: 'selesai', endedAt: Date.now() }, { merge: true }).catch(() => {});
      setActiveCall(null);
    }
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    remoteStreamRef.current = null;
    seenIceRef.current.clear();
    setShowKeypad(false);
    setIsOnHold(false);
    setIsMuted(false);
    setIsSpeakerOn(true);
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
      showCreateGroup ||
      showAddAccountModal ||
      viewingUserStories ||
      activeCall ||
      incomingCall
    ) {
      return;
    }

    if (e.changedTouches && e.changedTouches[0]) {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const dx = endX - swipeStartRef.current.x;
      const dy = endY - swipeStartRef.current.y;

      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.45) {
        const currentIdx = tabOrder.indexOf(activeTab);
        if (dx < 0 && currentIdx < tabOrder.length - 1) {
          setActiveTab(tabOrder[currentIdx + 1]);
        } else if (dx > 0 && currentIdx > 0) {
          setActiveTab(tabOrder[currentIdx - 1]);
        }
      }
    }
  };

  const activeBubble = BUBBLE_COLORS.find((b) => b.id === bubbleColorId) || BUBBLE_COLORS[0];
  const activeTabIndex = Math.max(0, tabOrder.indexOf(activeTab));

  const mySavedContacts = (currentUser?.savedContacts || []).map((v) => String(v).toLowerCase());
  const groupedStoriesByUser = Object.values(
    stories.reduce((acc, item) => {
      const author = String(item.authorUsername || '').toLowerCase();
      const isMine = author === String(currentUser?.username || '').toLowerCase();
      const authorProfile = contacts.find((c) => String(c.username || '').toLowerCase() === author);
      const authorSaved = (authorProfile?.savedContacts || []).map((v) => String(v).toLowerCase());
      const mutual = mySavedContacts.includes(author) && authorSaved.includes(String(currentUser?.username || '').toLowerCase());
      if (!isMine && !mutual) return acc;
      const key = author || 'unknown';
      if (!acc[key]) acc[key] = { username: item.authorUsername || '@user', name: item.authorName || item.authorUsername || 'Pengguna', items: [] };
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
        <div className="relative z-10 w-full max-w-sm sm:max-w-md rounded-3xl bg-zinc-950/75 backdrop-blur-xl border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight">RysChat</h1>
              <p className="text-[11px] sm:text-xs text-zinc-400">
                Masuk pakai Google atau email
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-zinc-900/80 border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('google');
                setAuthMessage('');
              }}
              className={`py-2 rounded-xl font-medium transition ${
                authMethod === 'google'
                  ? 'bg-white text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setAuthMessage('');
              }}
              className={`py-2 rounded-xl font-medium transition ${
                authMethod === 'email'
                  ? 'bg-white text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Email
            </button>
          </div>

          {authMethod === 'google' ? (
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleLogin}
                className="w-full py-3 px-4 rounded-2xl bg-white text-black text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 hover:bg-zinc-200 transition disabled:opacity-50"
              >
                <span className="w-5 h-5 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                  G
                </span>
                <span>{authBusy ? 'Memproses...' : 'Lanjutkan dengan Google'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailAuthSubmit} className="space-y-2.5 pt-1 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-1.5 pb-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('login');
                    setAuthMessage('');
                  }}
                  className={`py-1.5 rounded-xl border transition ${
                    emailMode === 'login'
                      ? 'bg-white/15 border-white/30 text-white font-semibold'
                      : 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('register');
                    setAuthMessage('');
                  }}
                  className={`py-1.5 rounded-xl border transition ${
                    emailMode === 'register'
                      ? 'bg-white/15 border-white/30 text-white font-semibold'
                      : 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  Daftar
                </button>
              </div>

              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Email"
                className="w-full bg-zinc-900/75 border border-white/10 rounded-2xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
              />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Sandi"
                className="w-full bg-zinc-900/75 border border-white/10 rounded-2xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
              />
              {emailMode === 'register' && (
                <input
                  type="text"
                  value={regUsernameInput}
                  onChange={(e) => setRegUsernameInput(e.target.value)}
                  placeholder="Username (opsional)"
                  className="w-full bg-zinc-900/75 border border-white/10 rounded-2xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
                />
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 px-6 rounded-2xl bg-white text-black font-semibold hover:bg-zinc-200 transition disabled:opacity-50"
              >
                {authBusy
                  ? 'Memproses...'
                  : emailMode === 'register'
                  ? 'Daftar dengan Email'
                  : 'Masuk dengan Email'}
              </button>
            </form>
          )}

          {authMessage && <p className="text-zinc-300 text-xs text-center">{authMessage}</p>}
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
              {!activePeer.isGroup && (
                <button type="button" onClick={() => handleSaveContact(activePeer)} className="px-3 py-2 rounded-full bg-white/10 text-[10px] border border-white/10">
                  {(currentUser.savedContacts || []).map((v) => String(v).toLowerCase()).includes(String(activePeer.username || '').toLowerCase()) ? 'Tersimpan' : 'Simpan kontak'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('chat');
                  setCapturedPhoto('');
                  setSelectedMediaFile(null);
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
                  {!isDeleted && m.mediaType === 'audio' && m.mediaUrl && (
                    <audio controls src={m.mediaUrl} className="w-56 max-w-full mb-2" />
                  )}
                  {!isDeleted && (m.mediaUrl || m.imageData) && m.mediaType !== 'audio' && (m.mediaType === 'video' ? (
                    <video
                      src={m.mediaUrl}
                      controls
                      playsInline
                      className="w-44 sm:w-56 max-h-64 object-contain rounded-xl mb-1.5 bg-black"
                    />
                  ) : (
                    <img
                      src={m.mediaUrl || m.imageData}
                      alt="Kiriman"
                      className="w-44 sm:w-56 h-44 sm:h-56 object-cover rounded-xl mb-1.5"
                    />
                  ))}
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
              type="button"
              onClick={isRecordingVoice ? stopVoiceRecording : startVoiceRecording}
              className={`p-2.5 rounded-full border ${isRecordingVoice ? 'bg-red-600 border-red-400' : 'bg-white/10 border-white/10'}`}
              title={isRecordingVoice ? 'Hentikan rekaman' : 'Rekam voice note'}
            >
              <Mic className="w-4 h-4" />
            </button>
            {isRecordingVoice && <span className="text-[10px] text-red-300 tabular-nums">REC {voiceSeconds}s</span>}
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
        accept="image/*,video/mp4,video/webm,video/quicktime"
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

      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xs sm:max-w-sm rounded-3xl bg-zinc-950/95 border border-white/15 p-5 space-y-4 text-xs sm:text-sm shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm">Tambahkan Akun</p>
              <button
                type="button"
                onClick={() => {
                  setShowAddAccountModal(false);
                  setAddAccountMessage('');
                }}
              >
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-zinc-900 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAddAccountMethod('google');
                  setAddAccountMessage('');
                }}
                className={`py-1.5 rounded-xl font-semibold transition ${
                  addAccountMethod === 'google'
                    ? 'bg-white text-black'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddAccountMethod('email');
                  setAddAccountMessage('');
                }}
                className={`py-1.5 rounded-xl font-semibold transition ${
                  addAccountMethod === 'email'
                    ? 'bg-white text-black'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Email
              </button>
            </div>

            {addAccountMethod === 'google' ? (
              <div className="space-y-3">
                <p className="text-[11px] text-zinc-400">
                  Pilih akun Google lain agar bisa berganti akun di perangkat ini.
                </p>
                <button
                  type="button"
                  disabled={addAccountBusy}
                  onClick={handleAddAccountWithGoogle}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white text-black font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition disabled:opacity-50"
                >
                  <span className="w-4 h-4 rounded-full bg-black text-white text-[11px] font-extrabold flex items-center justify-center">
                    G
                  </span>
                  <span>{addAccountBusy ? 'Menyimpan...' : 'Masuk dengan Google'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddAccountWithEmail} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAddEmailMode('login');
                      setAddAccountMessage('');
                    }}
                    className={`py-1.5 rounded-xl border ${
                      addEmailMode === 'login'
                        ? 'bg-white/15 border-white/30 text-white font-semibold'
                        : 'bg-zinc-900 border-white/10 text-zinc-400'
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddEmailMode('register');
                      setAddAccountMessage('');
                    }}
                    className={`py-1.5 rounded-xl border ${
                      addEmailMode === 'register'
                        ? 'bg-white/15 border-white/30 text-white font-semibold'
                        : 'bg-zinc-900 border-white/10 text-zinc-400'
                    }`}
                  >
                    Daftar
                  </button>
                </div>
                <input
                  type="email"
                  value={addEmailInput}
                  onChange={(e) => setAddEmailInput(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-zinc-900 border border-white/15 rounded-2xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
                />
                <input
                  type="password"
                  value={addPasswordInput}
                  onChange={(e) => setAddPasswordInput(e.target.value)}
                  placeholder="Sandi"
                  className="w-full bg-zinc-900 border border-white/15 rounded-2xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
                />
                {addEmailMode === 'register' && (
                  <input
                    type="text"
                    value={addUsernameInput}
                    onChange={(e) => setAddUsernameInput(e.target.value)}
                    placeholder="Username (opsional)"
                    className="w-full bg-zinc-900 border border-white/15 rounded-2xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
                  />
                )}
                <button
                  type="submit"
                  disabled={addAccountBusy}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white text-black text-xs font-bold hover:bg-zinc-200 transition disabled:opacity-50"
                >
                  {addAccountBusy
                    ? 'Menyimpan...'
                    : addEmailMode === 'register'
                    ? 'Daftar & Tambahkan Akun'
                    : 'Masuk & Tambahkan Akun'}
                </button>
              </form>
            )}

            {addAccountMessage && <p className="text-xs text-zinc-300">{addAccountMessage}</p>}
          </div>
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
                {(st.mediaUrl || st.imageData) && (st.mediaType === 'video' ? (
                  <video
                    src={st.mediaUrl}
                    controls
                    playsInline
                    className="w-full max-h-[70vh] object-contain rounded-2xl bg-black"
                  />
                ) : (
                  <img
                    src={st.mediaUrl || st.imageData}
                    alt={st.caption || st.authorUsername}
                    className="w-full max-h-96 object-cover rounded-2xl"
                  />
                ))}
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
                setSelectedMediaFile(null);
                setMediaCaption('');
              }}
              className="p-2.5 rounded-full bg-zinc-900/85 border border-white/15 backdrop-blur-md"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold text-zinc-200 px-3 py-1 rounded-full bg-zinc-900/75 border border-white/10 backdrop-blur-md">
              {cameraTarget === 'story'
                ? `${tText.createStory} (${currentUser.username})`
                : 'Kamera'}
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
              selectedMediaFile?.type?.startsWith('audio/') ? (
                <audio src={capturedPhoto} controls className="w-full max-w-sm" />
              ) : selectedMediaFile?.type?.startsWith('video/') ? (
                <video
                  src={capturedPhoto}
                  controls
                  playsInline
                  className="w-full h-full max-h-[62vh] object-contain rounded-3xl border border-white/15 bg-black"
                />
              ) : (
                <img
                  src={capturedPhoto}
                  alt="Preview"
                  className="w-full h-full max-h-[62vh] object-cover rounded-3xl border border-white/15"
                />
              )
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
                    onClick={() => { setCapturedPhoto(''); setSelectedMediaFile(null); }}
                    className="px-4 py-2.5 rounded-full bg-zinc-900/90 border border-white/15 text-xs font-semibold"
                  >
                    Ulang
                  </button>
                  <button
                    type="button"
                    disabled={isUploadingMedia}
                    onClick={handlePublishMedia}
                    className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold disabled:opacity-50"
                  >
                    {isUploadingMedia ? 'Mengunggah...' : cameraTarget === 'story' ? tText.postStory : 'Kirim'}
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
            <h2 className="text-2xl font-bold">
              {incomingCall.callerName || incomingCall.callerUsername}
            </h2>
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
            <h2 className="text-2xl font-bold">
              {activeCall.isCaller ? (activeCall.receiverName || activeCall.receiverUsername) : (activeCall.callerName || activeCall.callerUsername)}
            </h2>
            <p className="text-xs text-zinc-300">
              {activeCall.status === 'berdering'
                ? 'Berdering'
                : activeCall.status === 'terhubung'
                ? 'Terhubung'
                : 'Memanggil'}{' '}
              ({ringCountdown}d)
            </p>
          </div>

          <div className="my-auto flex flex-col items-center gap-4 w-full">
            {activeCall.callType === 'video' && (
              <div className="relative w-full max-w-md aspect-video rounded-2xl overflow-hidden bg-zinc-900 border border-white/15">
                <video ref={remoteVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                <video ref={localVideoRef} autoPlay muted playsInline className="absolute bottom-3 right-3 w-24 aspect-video object-cover rounded-lg border border-white/30" />
              </div>
            )}
            <audio ref={remoteAudioRef} autoPlay />
            <div className="w-24 h-24 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold">
              {(activeCall.receiverName || activeCall.callerName || 'R').charAt(0).toUpperCase()}
            </div>
            {showKeypad && (
              <div className="grid grid-cols-3 gap-2 w-48">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="py-2 rounded-xl bg-white/10 text-xs font-bold"
                  >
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
                onClick={() => { const next = !isMuted; setIsMuted(next); localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !next; }); }}
                className={`p-3 rounded-full border ${
                  isMuted ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => { const next = !isSpeakerOn; setIsSpeakerOn(next); if (remoteAudioRef.current) remoteAudioRef.current.muted = !next; if (remoteVideoRef.current) remoteVideoRef.current.muted = !next; }}
                className={`p-3 rounded-full border ${
                  isSpeakerOn ? 'bg-white text-black' : 'bg-white/10 border-white/15'
                }`}
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => { const next = !isOnHold; setIsOnHold(next); localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !(next || isMuted); }); if (remoteAudioRef.current) remoteAudioRef.current.muted = next || !isSpeakerOn; }}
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
                          {u.username}
                          {u.email ? ` • ${u.email}` : ''}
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
                  .filter((c) => c.username !== currentUser.username && (currentUser.chatPeers || []).map((v) => String(v).toLowerCase()).includes(String(c.username || '').toLowerCase()))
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
                {contacts.filter((c) => c.username !== currentUser.username && (currentUser.chatPeers || []).map((v) => String(v).toLowerCase()).includes(String(c.username || '').toLowerCase())).length === 0 && (
                  <p className="col-span-full text-xs text-zinc-400 text-center py-6">
                    Belum ada percakapan. Cari username untuk mulai chat.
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
                <p className="text-[11px] text-zinc-400">Story 24 jam. Hanya terlihat oleh kontak yang saling menyimpan.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCameraTarget('story');
                  setCapturedPhoto('');
                  setSelectedMediaFile(null);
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
                        {latest && (latest.mediaUrl || latest.imageData) ? (
                          latest.mediaType === 'video' ? (
                            <div className="relative w-full h-24 rounded-xl overflow-hidden border border-white/10 bg-black">
                              <video src={latest.mediaUrl} muted playsInline className="w-full h-full object-cover" />
                              <Video className="absolute bottom-2 right-2 w-4 h-4" />
                            </div>
                          ) : (
                            <img
                              src={latest.mediaUrl || latest.imageData}
                              alt={group.username}
                              className="w-full h-24 object-cover rounded-xl border border-white/10"
                            />
                          )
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
          <div className="space-y-4">
            {callHistory.length > 0 && (
              <section className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">Riwayat panggilan</p>
                {callHistory.map((item) => {
                  const isOutgoing = item.callerUid === currentUser.uid;
                  const peerName = isOutgoing ? (item.receiverName || item.receiverUsername) : (item.callerName || item.callerUsername);
                  return <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/70 border border-white/10">
                    <div><p className="text-xs font-semibold">{peerName}</p><p className="text-[10px] text-zinc-400">{isOutgoing ? 'Keluar' : 'Masuk'} · {item.callType === 'video' ? 'Video' : 'Suara'} · {item.status || 'Selesai'}</p></div>
                    <span className="text-[10px] text-zinc-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                  </div>;
                })}
              </section>
            )}
            <p className="text-[11px] uppercase tracking-wider text-zinc-400">Mulai panggilan</p>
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
                      {currentUser.username}
                      {currentUser.email ? ` • ${currentUser.email}` : ''}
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
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-3">
                      <div className="space-y-1">
                        <p className="font-bold text-sm">{currentUser.name}</p>
                        <p className="text-zinc-400">{currentUser.username}</p>
                        {currentUser.email && <p className="text-zinc-400">{currentUser.email}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAddAccountMessage('');
                          setShowAddAccountModal(true);
                        }}
                        className="w-full py-2.5 rounded-2xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 transition"
                      >
                        + Tambahkan Akun (Google / Email)
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full py-2.5 rounded-2xl bg-white text-black font-bold hover:bg-zinc-200 transition"
                      >
                        {tText.logout}
                      </button>
                    </div>

                    {savedAccounts.length > 0 && (
                      <div className="p-4 rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-white/10 space-y-2">
                        <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                          Akun di Perangkat Ini ({savedAccounts.length})
                        </p>
                        <div className="space-y-2">
                          {savedAccounts.map((acc) => {
                            const isActive =
                              (acc.username || '').toLowerCase() ===
                              (currentUser.username || '').toLowerCase();
                            return (
                              <button
                                key={acc.username}
                                type="button"
                                onClick={() => handleSwitchAccount(acc)}
                                className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition ${
                                  isActive
                                    ? 'bg-white/15 border-white/30 text-white'
                                    : 'bg-zinc-950/80 border-white/10 text-zinc-300 hover:bg-zinc-900'
                                }`}
                              >
                                <div>
                                  <p className="text-xs font-bold">{acc.name || acc.username}</p>
                                  <p className="text-[11px] text-zinc-400">
                                    {acc.username}
                                    {acc.email ? ` • ${acc.email}` : ''}
                                  </p>
                                </div>
                                <span
                                  className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${
                                    isActive ? 'bg-white text-black' : 'bg-white/10 text-zinc-200'
                                  }`}
                                >
                                  {isActive ? 'Aktif' : 'Ganti'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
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
                      RysChat — Monochrome realtime messenger with parallax wireframe & liquid glass
                      navigation.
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
              transform: `translate3d(${parallaxOffset.x * 0.24}px, ${
                parallaxOffset.y * 0.18
              }px, 0)`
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
                activeTab === 'chats'
                  ? 'text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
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
                activeTab === 'updates'
                  ? 'text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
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
                activeTab === 'calls'
                  ? 'text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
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
                activeTab === 'settings'
                  ? 'text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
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
