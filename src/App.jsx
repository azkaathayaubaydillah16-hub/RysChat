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
import HdPhotoTool from "../tools/HdPhotoTool";

gsap.registerPlugin(ScrollTrigger);

const SESSION_STORAGE_KEY = "ryschat_session_v1";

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
    bio: "RysChat member",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    followers: 0,
    following: 0,
  },
];

function stripDiacritics(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const RAW_UI_TEXT = {
  "Bahasa Indonesia": {
    openSidebarHint: "Klik logo untuk buka sidebar",
    modeLabel: "Mode",
    accountDetail: "Detail akun",
    logoutBtn: "Keluar Akun",
    menuGroup: "Ryschat Menu",
    chat: "Chat",
    searchUser: "Search user",
    updates: "Pembaruan",
    calls: "Panggilan",
    you: "You",
    settingsGroup: "Settings",
    privacy: "Privasi",
    language: "Bahasa",
    appearance: "Tampilan",
    toolsGroup: "Tools",
    tiktok: "Tiktok Downloader",
    hdPhoto: "HD Photo",
    about: "About Ryschat",
    searchMessage: "Search messeage",
    chatSubtitle:
      "Kosong saat akun baru; muncul saat ada chat masuk atau dikirim atau grup dibuat",
    noChatTitle: "Belum ada percakapan",
    noChatDesc:
      "Halaman chat masih kosong. Gunakan Search user untuk mulai mengirim pesan atau buat grup baru.",
    unrepliedBadge: "Belum dibalas",
    backBtn: "Kembali",
    mediaBtn: "Media",
    sendBtn: "Kirim",
    messagePlaceholder: "Tulis pesan...",
    captionPlaceholder: "Tambah caption (opsional)...",
    searchUserDesc:
      "Ketik username yang terdaftar untuk mencari pengguna",
    searchUserPlaceholder: "Ketik username...",
    updatesDesc: "Cerita foto, video, atau teks (1 tempat per user)",
    createStoryTitle: "Buat / Perbarui Cerita",
    storyPlaceholder: "Tulis cerita teks atau caption...",
    pickMediaBtn: "+ Pilih Foto / Video",
    postStoryBtn: "Posting Cerita",
    noStoryTitle: "Belum ada cerita",
    noStoryDesc: "Belum ada pembaruan yang diposting.",
    callsComingSoon:
      "Fitur Ini akan segera tersedia jadi mohon bersabar dan gunakan seadanya dulu,Salam hangat dari ZkaaDev",
    privacyTitle: "Settings • Privasi",
    privLastSeen: "Tampilkan status terakhir dilihat",
    privReadReceipts: "Tampilkan centang baca pesan",
    privPublicProfile: "Izinkan orang lain melihat foto profil & bio",
    languageTitle: "Settings • Bahasa",
    appearanceTitle: "Settings • Tampilan",
    appearanceDesc: "Atur suasana warna dan gaya permukaan UI:",
    colorModeLabel: "Mode Warna",
    surfaceStyleLabel: "Gaya Permukaan UI",
    ariseUiTitle: "Arise Ui",
    ariseUiDesc: "Permukaan timbul dan cekung lembut",
    liquidGlassUiTitle: "Liquid Glass Ui",
    liquidGlassUiDesc: "Permukaan kaca transparan dengan blur halus",
    clayUiTitle: "Clay Ui",
    clayUiDesc: "Gaya Claymorphism membulat empuk dengan bayangan lembut",
    createGroupBtn: "+ Buat Grup",
    createGroupTitle: "Buat Grup Baru",
    groupAvatarBtn: "Foto Profil Grup",
    groupNamePlaceholder: "Nama grup...",
    groupBioPlaceholder: "Bio / deskripsi grup...",
    selectMembersLabel: "Pilih Anggota",
    selectedCountSuffix: "dipilih",
    noOtherUsersMsg: "Belum ada pengguna lain terdaftar.",
    creatingGroupBtn: "Membuat grup...",
    submitCreateGroupBtn: "Buat Grup",
    groupBadge: "Grup",
    groupReadyMsg: "Grup siap digunakan",
    groupInfoBtn: "Info Grup",
    groupMembersSuffix: "anggota",
    noGroupBioMsg: "Tidak ada bio grup.",
    addMemberPlaceholder: "Username anggota baru...",
    addMemberBtn: "Tambah Anggota",
    groupMembersTitle: "Anggota Grup",
    youSuffix: "(Anda)",
    groupAdminBadge: "Admin grup",
    revokeAdminBtn: "Cabut Admin",
    makeAdminBtn: "Jadi Admin",
    kickMemberBtn: "Keluarkan",
    emptyGroupChatMsg:
      "Belum ada pesan di grup ini. Mulai kirim pesan atau video.",
    storyInfoBtn: "Info Perbaikan",
    storyNoticeTitle: "Informasi kepada pengguna Ryschat",
    storyNoticeBody:
      "Fitur Story/Cerita sedang Diperbaiki karena ada kesalahan/Bug pada saat mengupload ,Untuk sementara hanya bisa akses chat saja,Mohon maaf sebesar besarnya",
    storyNoticeAck: "Mengerti",
    searchMsgPlaceholder: "Cari kata kunci di dalam pesan...",
    noMsgMatch: "Tidak ada pesan yang cocok.",
    changeAvatarBtn: "Pilih Foto dari Galeri",
    savingAvatarBtn: "Menyimpan foto...",
    avatarUpdatedMsg: "Foto profil berhasil diperbarui.",
    avatarFailedMsg:
      "Foto profil tampil di perangkat ini, tapi gagal tersimpan ke database.",
  },
  English: {
    openSidebarHint: "Click logo to open sidebar",
    modeLabel: "Mode",
    accountDetail: "Account details",
    logoutBtn: "Sign Out",
    menuGroup: "Ryschat Menu",
    chat: "Chat",
    searchUser: "Search user",
    updates: "Updates",
    calls: "Calls",
    you: "You",
    settingsGroup: "Settings",
    privacy: "Privacy",
    language: "Language",
    appearance: "Appearance",
    toolsGroup: "Tools",
    tiktok: "Tiktok Downloader",
    hdPhoto: "HD Photo",
    about: "About Ryschat",
    searchMessage: "Search message",
    chatSubtitle:
      "Empty on a new account; appears when a chat arrives/is sent or a group is created",
    noChatTitle: "No conversations yet",
    noChatDesc:
      "Your chat list is still empty. Use Search user to message someone or create a new group.",
    unrepliedBadge: "Unreplied",
    backBtn: "Back",
    mediaBtn: "Media",
    sendBtn: "Send",
    messagePlaceholder: "Write a message...",
    captionPlaceholder: "Add caption (optional)...",
    searchUserDesc: "Type a registered username to find a user",
    searchUserPlaceholder: "Type username...",
    updatesDesc: "Photo, video, or text stories (1 card per user)",
    createStoryTitle: "Create / Update Story",
    storyPlaceholder: "Write a text story or caption...",
    pickMediaBtn: "+ Choose Photo / Video",
    postStoryBtn: "Post Story",
    noStoryTitle: "No stories yet",
    noStoryDesc: "No updates have been posted yet.",
    callsComingSoon:
      "This feature will be available soon, thank you for your patience. Warm regards from ZkaaDev",
    privacyTitle: "Settings • Privacy",
    privLastSeen: "Show last seen status",
    privReadReceipts: "Show read receipts",
    privPublicProfile: "Allow others to view profile photo & bio",
    languageTitle: "Settings • Language",
    appearanceTitle: "Settings • Appearance",
    appearanceDesc: "Adjust color mode and UI surface style:",
    colorModeLabel: "Color Mode",
    surfaceStyleLabel: "UI Surface Style",
    ariseUiTitle: "Arise Ui",
    ariseUiDesc: "Soft raised and recessed surfaces",
    liquidGlassUiTitle: "Liquid Glass Ui",
    liquidGlassUiDesc: "Translucent glass surfaces with smooth blur",
    clayUiTitle: "Clay Ui",
    clayUiDesc: "Soft rounded Claymorphism style with gentle shadows",
    createGroupBtn: "+ Create Group",
    createGroupTitle: "Create New Group",
    groupAvatarBtn: "Group Avatar",
    groupNamePlaceholder: "Group name...",
    groupBioPlaceholder: "Group bio / description...",
    selectMembersLabel: "Select Members",
    selectedCountSuffix: "selected",
    noOtherUsersMsg: "No other registered users yet.",
    creatingGroupBtn: "Creating group...",
    submitCreateGroupBtn: "Create Group",
    groupBadge: "Group",
    groupReadyMsg: "Group is ready",
    groupInfoBtn: "Group Info",
    groupMembersSuffix: "members",
    noGroupBioMsg: "No group bio.",
    addMemberPlaceholder: "New member username...",
    addMemberBtn: "Add Member",
    groupMembersTitle: "Group Members",
    youSuffix: "(You)",
    groupAdminBadge: "Group admin",
    revokeAdminBtn: "Remove Admin",
    makeAdminBtn: "Make Admin",
    kickMemberBtn: "Remove",
    emptyGroupChatMsg:
      "No messages in this group yet. Start sending a message or video.",
    storyInfoBtn: "Fix Info",
    storyNoticeTitle: "Notice to Ryschat Users",
    storyNoticeBody:
      "The Story feature is currently under repair due to an upload bug. For now only chat access is available. We sincerely apologize.",
    storyNoticeAck: "Got it",
    searchMsgPlaceholder: "Search keywords inside messages...",
    noMsgMatch: "No matching messages found.",
    changeAvatarBtn: "Choose Photo from Gallery",
    savingAvatarBtn: "Saving photo...",
    avatarUpdatedMsg: "Profile photo updated.",
    avatarFailedMsg:
      "Profile photo shown on this device, but failed to save to database.",
  },
  Jawa: {
    openSidebarHint: "Klik logo kanggo mbukak sidebar",
    modeLabel: "Mode",
    accountDetail: "Rincian akun",
    logoutBtn: "Metu Akun",
    menuGroup: "Menu Ryschat",
    chat: "Obrolan",
    searchUser: "Search user",
    updates: "Kabar Anyar",
    calls: "Telpon",
    you: "Awakmu",
    settingsGroup: "Setelan",
    privacy: "Privasi",
    language: "Basa",
    appearance: "Tampilan",
    toolsGroup: "Piranti",
    tiktok: "Tiktok Downloader",
    hdPhoto: "HD Photo",
    about: "Babagan Ryschat",
    searchMessage: "Golek pesen",
    chatSubtitle:
      "Kosong nalika akun anyar; katon yen ana pesen mlebu/dikirim utawa grup anyar",
    noChatTitle: "Durung ana obrolan",
    noChatDesc:
      "Kaca obrolan isih kosong. Gunakna Search user kanggo ngirim pesen utawa gawe grup anyar.",
    unrepliedBadge: "Durung diwales",
    backBtn: "Bali",
    mediaBtn: "Media",
    sendBtn: "Kirim",
    messagePlaceholder: "Tulis pesen...",
    captionPlaceholder: "Tambah caption (opsional)...",
    searchUserDesc:
      "Ketik username sing kadhaptar kanggo nggoleki panganggo",
    searchUserPlaceholder: "Ketik username...",
    updatesDesc: "Crita foto, video, utawa teks (1 panggonan saben user)",
    createStoryTitle: "Gawe / Anyari Crita",
    storyPlaceholder: "Tulis crita teks utawa caption...",
    pickMediaBtn: "+ Pilih Foto / Video",
    postStoryBtn: "Kirim Crita",
    noStoryTitle: "Durung ana crita",
    noStoryDesc: "Durung ana kabar anyar sing dikirim.",
    callsComingSoon:
      "Fitur iki bakal enggal kasedhiya, mangga sabar lan gunakna sing ana dhisik. Salam anget saka ZkaaDev",
    privacyTitle: "Setelan • Privasi",
    privLastSeen: "Tampilna status pungkasan katon",
    privReadReceipts: "Tampilna tandha pesen diwaca",
    privPublicProfile: "Idini wong liya ndeleng foto profil & bio",
    languageTitle: "Setelan • Basa",
    appearanceTitle: "Setelan • Tampilan",
    appearanceDesc: "Atur mode warna lan gaya permukaan UI:",
    colorModeLabel: "Mode Warna",
    surfaceStyleLabel: "Gaya Permukaan UI",
    ariseUiTitle: "Arise Ui",
    ariseUiDesc: "Permukaan timbul lan cekung alus",
    liquidGlassUiTitle: "Liquid Glass Ui",
    liquidGlassUiDesc: "Permukaan kaca bening kanthi blur alus",
    clayUiTitle: "Clay Ui",
    clayUiDesc: "Gaya Claymorphism bunder empuk kanthi bayangan alus",
    createGroupBtn: "+ Gawe Grup",
    createGroupTitle: "Gawe Grup Anyar",
    groupAvatarBtn: "Foto Profil Grup",
    groupNamePlaceholder: "Jeneng grup...",
    groupBioPlaceholder: "Bio / katrangan grup...",
    selectMembersLabel: "Pilih Anggota",
    selectedCountSuffix: "kapilih",
    noOtherUsersMsg: "Durung ana panganggo liya sing kadhaptar.",
    creatingGroupBtn: "Nggawe grup...",
    submitCreateGroupBtn: "Gawe Grup",
    groupBadge: "Grup",
    groupReadyMsg: "Grup wis siap digunakake",
    groupInfoBtn: "Info Grup",
    groupMembersSuffix: "anggota",
    noGroupBioMsg: "Ora ana bio grup.",
    addMemberPlaceholder: "Username anggota anyar...",
    addMemberBtn: "Tambah Anggota",
    groupMembersTitle: "Anggota Grup",
    youSuffix: "(Sampeyan)",
    groupAdminBadge: "Admin grup",
    revokeAdminBtn: "Cabut Admin",
    makeAdminBtn: "Dadekna Admin",
    kickMemberBtn: "Tokna",
    emptyGroupChatMsg:
      "Durung ana pesen ing grup iki. Wiwiti ngirim pesen utawa video.",
    storyInfoBtn: "Info Ndandani",
    storyNoticeTitle: "Kabar kanggo panganggo Ryschat",
    storyNoticeBody:
      "Fitur Story/Crita lagi didandani amarga ana kesalahan/Bug nalika ngunggah. Kanggo sauntara mung bisa mbukak chat wae, nyuwun pangapunten sing gedhe.",
    storyNoticeAck: "Ngerti",
    searchMsgPlaceholder: "Golek tembung ing njero pesen...",
    noMsgMatch: "Ora ana pesen sing cocog.",
    changeAvatarBtn: "Pilih Foto saka Galeri",
    savingAvatarBtn: "Nyimpen foto...",
    avatarUpdatedMsg: "Foto profil kasil dianyari.",
    avatarFailedMsg:
      "Foto profil katon ing piranti iki, nanging gagal kesimpen menyang database.",
  },
  Sunda: {
    openSidebarHint: "Klik logo pikeun muka sidebar",
    modeLabel: "Mode",
    accountDetail: "Rincian akun",
    logoutBtn: "Kaluar Akun",
    menuGroup: "Menu Ryschat",
    chat: "Obrolan",
    searchUser: "Search user",
    updates: "Pangeling / Carita",
    calls: "Telepon",
    you: "Anjeun",
    settingsGroup: "Setelan",
    privacy: "Privasi",
    language: "Basa",
    appearance: "Tampilan",
    toolsGroup: "Parabot",
    tiktok: "Tiktok Downloader",
    hdPhoto: "HD Photo",
    about: "Ngeunaan Ryschat",
    searchMessage: "Teangan pesen",
    chatSubtitle:
      "Kosong mun akun anyar; bakal muncul mun aya pesen asup/dikirim atawa grup anyar",
    noChatTitle: "Tacan aya obrolan",
    noChatDesc:
      "Halaman obrolan masih kosong. Anggo Search user pikeun ngirim pesen atawa jieun grup anyar.",
    unrepliedBadge: "Tacan dibales",
    backBtn: "Balik",
    mediaBtn: "Media",
    sendBtn: "Kirim",
    messagePlaceholder: "Tulis pesen...",
    captionPlaceholder: "Tambahkeun caption (opsional)...",
    searchUserDesc:
      "Ketik username nu kadaptar pikeun neangan pamake",
    searchUserPlaceholder: "Ketik username...",
    updatesDesc: "Carita poto, video, atawa teks (1 tempat per user)",
    createStoryTitle: "Jieun / Apdet Carita",
    storyPlaceholder: "Tulis carita teks atawa caption...",
    pickMediaBtn: "+ Pilih Poto / Video",
    postStoryBtn: "Kirim Carita",
    noStoryTitle: "Tacan aya carita",
    noStoryDesc: "Tacan aya pangeling nu diposting.",
    callsComingSoon:
      "Fitur ieu bakal enggal sayogi, mangga sabar sareng anggo heula nu aya. Salam haneut ti ZkaaDev",
    privacyTitle: "Setelan • Privasi",
    privLastSeen: "Tampilkeun status panungtung katingali",
    privReadReceipts: "Tampilkeun tanda pesen dibaca",
    privPublicProfile: "Idinan batur ningali poto profil & bio",
    languageTitle: "Setelan • Basa",
    appearanceTitle: "Setelan • Tampilan",
    appearanceDesc: "Atur mode warna jeung gaya permukaan UI:",
    colorModeLabel: "Mode Warna",
    surfaceStyleLabel: "Gaya Permukaan UI",
    ariseUiTitle: "Arise Ui",
    ariseUiDesc: "Permukaan nonjol jeung legok lemes",
    liquidGlassUiTitle: "Liquid Glass Ui",
    liquidGlassUiDesc: "Permukaan kaca herang kalayan blur lemes",
    clayUiTitle: "Clay Ui",
    clayUiDesc: "Gaya Claymorphism buleud hipu kalayan kalangkang lemes",
    createGroupBtn: "+ Jieun Grup",
    createGroupTitle: "Jieun Grup Anyar",
    groupAvatarBtn: "Poto Profil Grup",
    groupNamePlaceholder: "Ngaran grup...",
    groupBioPlaceholder: "Bio / pedaran grup...",
    selectMembersLabel: "Pilih Anggota",
    selectedCountSuffix: "kapilih",
    noOtherUsersMsg: "Tacan aya pamake sejen nu kadaptar.",
    creatingGroupBtn: "Ngadamel grup...",
    submitCreateGroupBtn: "Jieun Grup",
    groupBadge: "Grup",
    groupReadyMsg: "Grup siap dipake",
    groupInfoBtn: "Info Grup",
    groupMembersSuffix: "anggota",
    noGroupBioMsg: "Euweuh bio grup.",
    addMemberPlaceholder: "Username anggota anyar...",
    addMemberBtn: "Tambah Anggota",
    groupMembersTitle: "Anggota Grup",
    youSuffix: "(Anjeun)",
    groupAdminBadge: "Admin grup",
    revokeAdminBtn: "Cabut Admin",
    makeAdminBtn: "Jadikeun Admin",
    kickMemberBtn: "Kaluarkeun",
    emptyGroupChatMsg:
      "Tacan aya pesen di grup ieu. Mimitian ngirim pesen atawa video.",
    storyInfoBtn: "Info Ngalereskeun",
    storyNoticeTitle: "Inpormasi ka pamake Ryschat",
    storyNoticeBody:
      "Fitur Story/Carita keur dilereskeun kusabab aya kasalahan/Bug waktos ngunggah. Pikeun samentara ngan bisa ngakses chat wae, hapunten anu kasuhun.",
    storyNoticeAck: "Kaharti",
    searchMsgPlaceholder: "Teangan kecap dina jero pesen...",
    noMsgMatch: "Euweuh pesen nu cocog.",
    changeAvatarBtn: "Pilih Poto ti Galeri",
    savingAvatarBtn: "Nyimpen poto...",
    avatarUpdatedMsg: "Poto profil hasil diropea.",
    avatarFailedMsg:
      "Poto profil katingali dina alat ieu, tapi gagal kasimpen ka database.",
  },
};

const UI_TEXT = Object.fromEntries(
  Object.entries(RAW_UI_TEXT).map(([lang, dict]) => {
    if (lang !== "Jawa" && lang !== "Sunda") return [lang, dict];
    const cleanEntries = Object.entries(dict).map(([k, v]) => [
      k,
      stripDiacritics(v),
    ]);
    return [lang, Object.fromEntries(cleanEntries)];
  })
);

function RysChatLogoMark({ className = "h-7 w-7" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 9H48C52.4183 9 56 12.5817 56 17V39C56 43.4183 52.4183 47 48 47H29L18 56V47H16C11.5817 47 8 43.4183 8 39V17C8 12.5817 11.5817 9 16 9Z"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M23 40V16H36.5C41.7467 16 45 19.1 45 23.8C45 27.9 42.3 30.8 38.1 31.5L46 40H38.5L31.4 32H29V40H23ZM29 27H35.8C38.1 27 39.4 25.8 39.4 23.9C39.4 22 38.1 20.9 35.8 20.9H29V27Z"
        fill="currentColor"
      />
    </svg>
  );
}

function buildUiTheme(themeMode, styleMode) {
  const isLight = themeMode === "light";
  const isSunset = themeMode === "sunset";

  const pageBg = isLight
    ? "bg-[#e5e7eb] text-neutral-900"
    : isSunset
    ? "bg-[#1c1d21] text-neutral-100"
    : "bg-[#131417] text-neutral-100";

  const backdropFill = isLight
    ? "bg-[#e5e7eb]"
    : isSunset
    ? "bg-[#1c1d21]"
    : "bg-[#131417]";

  const muted = isLight ? "text-neutral-500" : "text-neutral-400";

  if (styleMode === "claymorphism") {
    if (isLight) {
      return {
        pageBg,
        backdropFill,
        neuRaised:
          "bg-[#eef1f6] rounded-3xl shadow-[0_14px_28px_rgba(15,23,42,0.12),inset_0_3px_6px_rgba(255,255,255,0.95),inset_0_-4px_8px_rgba(148,163,184,0.35)] border border-white/80",
        neuCard:
          "bg-[#f2f4f8] hover:bg-[#f7f9fc] rounded-3xl shadow-[0_10px_20px_rgba(15,23,42,0.1),inset_0_3px_5px_rgba(255,255,255,0.95),inset_0_-3px_6px_rgba(148,163,184,0.32)] border border-white/80 active:scale-[0.99] transition-all",
        neuInset:
          "bg-[#e2e7f0] rounded-2xl shadow-[inset_0_4px_9px_rgba(15,23,42,0.12),inset_0_-2px_4px_rgba(255,255,255,0.85)] border border-white/70",
        neuSolidEmpty:
          "bg-[#e7ecf4] rounded-3xl shadow-[inset_0_5px_12px_rgba(15,23,42,0.1),inset_0_-3px_6px_rgba(255,255,255,0.9)] border border-white/75",
        btnSubtle:
          "bg-[#f1f3f7] hover:bg-white text-neutral-900 rounded-2xl shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_2px_4px_rgba(255,255,255,0.95),inset_0_-3px_5px_rgba(148,163,184,0.3)] active:scale-[0.98] border border-white/80 transition-all",
        btnPrimary:
          "bg-neutral-900 hover:bg-neutral-800 text-white rounded-2xl shadow-[0_8px_18px_rgba(15,23,42,0.24),inset_0_2px_4px_rgba(255,255,255,0.22),inset_0_-3px_6px_rgba(0,0,0,0.45)] active:scale-[0.98] border border-neutral-800 transition-all",
        muted,
        bubbleThem:
          "bg-[#f3f5f9] text-neutral-900 rounded-3xl shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_3px_5px_rgba(255,255,255,0.95),inset_0_-3px_6px_rgba(148,163,184,0.3)] border border-white/80",
        bubbleMe:
          "bg-neutral-900 text-white rounded-3xl shadow-[0_8px_18px_rgba(15,23,42,0.24),inset_0_2px_4px_rgba(255,255,255,0.22),inset_0_-3px_6px_rgba(0,0,0,0.45)] border border-neutral-800",
      };
    }

    if (isSunset) {
      return {
        pageBg,
        backdropFill,
        neuRaised:
          "bg-[#25272d] rounded-3xl shadow-[0_14px_30px_rgba(0,0,0,0.42),inset_0_3px_6px_rgba(255,255,255,0.14),inset_0_-4px_8px_rgba(0,0,0,0.45)] border border-white/[0.08]",
        neuCard:
          "bg-[#282a31] hover:bg-[#2d2f37] rounded-3xl shadow-[0_10px_22px_rgba(0,0,0,0.36),inset_0_3px_5px_rgba(255,255,255,0.13),inset_0_-3px_7px_rgba(0,0,0,0.42)] border border-white/[0.08] active:scale-[0.99] transition-all",
        neuInset:
          "bg-[#17181c] rounded-2xl shadow-[inset_0_4px_10px_rgba(0,0,0,0.55),inset_0_-2px_4px_rgba(255,255,255,0.08)] border border-white/[0.06]",
        neuSolidEmpty:
          "bg-[#191a1f] rounded-3xl shadow-[inset_0_5px_12px_rgba(0,0,0,0.5),inset_0_-2px_5px_rgba(255,255,255,0.07)] border border-white/[0.06]",
        btnSubtle:
          "bg-[#292b32] hover:bg-[#30323a] text-neutral-100 rounded-2xl shadow-[0_7px_16px_rgba(0,0,0,0.34),inset_0_2px_4px_rgba(255,255,255,0.14),inset_0_-3px_6px_rgba(0,0,0,0.42)] active:scale-[0.98] border border-white/[0.09] transition-all",
        btnPrimary:
          "bg-white hover:bg-neutral-100 text-neutral-950 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.42),inset_0_2px_5px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(15,23,42,0.22)] active:scale-[0.98] border border-white transition-all",
        muted,
        bubbleThem:
          "bg-[#292b32] text-neutral-100 rounded-3xl shadow-[0_8px_18px_rgba(0,0,0,0.34),inset_0_3px_5px_rgba(255,255,255,0.13),inset_0_-3px_6px_rgba(0,0,0,0.42)] border border-white/[0.08]",
        bubbleMe:
          "bg-white text-neutral-950 rounded-3xl shadow-[0_8px_20px_rgba(0,0,0,0.4),inset_0_2px_5px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(15,23,42,0.22)] border border-white",
      };
    }

    return {
      pageBg,
      backdropFill,
      neuRaised:
        "bg-[#1b1d22] rounded-3xl shadow-[0_14px_30px_rgba(0,0,0,0.48),inset_0_3px_6px_rgba(255,255,255,0.13),inset_0_-4px_8px_rgba(0,0,0,0.5)] border border-white/[0.08]",
      neuCard:
        "bg-[#1e2026] hover:bg-[#23252c] rounded-3xl shadow-[0_10px_22px_rgba(0,0,0,0.42),inset_0_3px_5px_rgba(255,255,255,0.12),inset_0_-3px_7px_rgba(0,0,0,0.46)] border border-white/[0.08] active:scale-[0.99] transition-all",
      neuInset:
        "bg-[#101114] rounded-2xl shadow-[inset_0_4px_10px_rgba(0,0,0,0.62),inset_0_-2px_4px_rgba(255,255,255,0.07)] border border-white/[0.06]",
      neuSolidEmpty:
        "bg-[#121317] rounded-3xl shadow-[inset_0_5px_12px_rgba(0,0,0,0.56),inset_0_-2px_5px_rgba(255,255,255,0.06)] border border-white/[0.06]",
      btnSubtle:
        "bg-[#1f2127] hover:bg-[#262830] text-neutral-100 rounded-2xl shadow-[0_7px_16px_rgba(0,0,0,0.38),inset_0_2px_4px_rgba(255,255,255,0.13),inset_0_-3px_6px_rgba(0,0,0,0.45)] active:scale-[0.98] border border-white/[0.08] transition-all",
      btnPrimary:
        "bg-white hover:bg-neutral-100 text-neutral-950 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.45),inset_0_2px_5px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(15,23,42,0.22)] active:scale-[0.98] border border-white transition-all",
      muted,
      bubbleThem:
        "bg-[#1f2127] text-neutral-100 rounded-3xl shadow-[0_8px_18px_rgba(0,0,0,0.38),inset_0_3px_5px_rgba(255,255,255,0.12),inset_0_-3px_6px_rgba(0,0,0,0.45)] border border-white/[0.08]",
      bubbleMe:
        "bg-white text-neutral-950 rounded-3xl shadow-[0_8px_20px_rgba(0,0,0,0.45),inset_0_2px_5px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(15,23,42,0.22)] border border-white",
    };
  }

  if (styleMode === "liquidGlass") {
    const glassPanel = isLight
      ? "bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
      : "bg-white/[0.06] backdrop-blur-xl border border-white/[0.12] shadow-[0_10px_28px_rgba(0,0,0,0.28)]";

    const glassCard = isLight
      ? "bg-white/60 hover:bg-white/80 backdrop-blur-lg border border-white/80 shadow-[0_6px_18px_rgba(15,23,42,0.05)] transition-all"
      : "bg-white/[0.05] hover:bg-white/[0.09] backdrop-blur-lg border border-white/[0.11] shadow-[0_8px_20px_rgba(0,0,0,0.24)] transition-all";

    const glassInset = isLight
      ? "bg-neutral-900/[0.04] backdrop-blur-md border border-white/75"
      : "bg-black/25 backdrop-blur-md border border-white/[0.08]";

    const glassEmpty = isLight
      ? "bg-white/45 backdrop-blur-md border border-white/75"
      : "bg-black/20 backdrop-blur-md border border-white/[0.08]";

    const btnSubtle = isLight
      ? "bg-white/70 hover:bg-white/90 text-neutral-900 backdrop-blur-md border border-white/80 shadow-[0_4px_12px_rgba(15,23,42,0.05)] active:scale-[0.99] transition-all"
      : "bg-white/[0.07] hover:bg-white/[0.12] text-neutral-100 backdrop-blur-md border border-white/[0.12] shadow-[0_4px_14px_rgba(0,0,0,0.22)] active:scale-[0.99] transition-all";

    const btnPrimary = isLight
      ? "bg-neutral-900/90 hover:bg-neutral-900 text-white backdrop-blur-md border border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.14)] active:scale-[0.99] transition-all"
      : "bg-white/90 hover:bg-white text-neutral-950 backdrop-blur-md border border-white shadow-[0_6px_18px_rgba(0,0,0,0.32)] active:scale-[0.99] transition-all";

    const bubbleThem = isLight
      ? "bg-white/75 text-neutral-900 backdrop-blur-lg border border-white/85 shadow-[0_4px_14px_rgba(15,23,42,0.05)]"
      : "bg-white/[0.08] text-neutral-100 backdrop-blur-lg border border-white/[0.12] shadow-[0_6px_16px_rgba(0,0,0,0.22)]";

    const bubbleMe = isLight
      ? "bg-neutral-900/90 text-white backdrop-blur-md border border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.14)]"
      : "bg-white/90 text-neutral-950 backdrop-blur-md border border-white shadow-[0_6px_16px_rgba(0,0,0,0.3)]";

    return {
      pageBg,
      backdropFill,
      neuRaised: glassPanel,
      neuCard: glassCard,
      neuInset: glassInset,
      neuSolidEmpty: glassEmpty,
      btnSubtle,
      btnPrimary,
      muted,
      bubbleThem,
      bubbleMe,
    };
  }

  if (styleMode === "neumorphism") {
    if (isLight) {
      return {
        pageBg,
        backdropFill,
        neuRaised:
          "bg-[#e5e7eb] shadow-[8px_8px_16px_#c5c8ce,-8px_-8px_16px_#ffffff] border border-white/60",
        neuCard:
          "bg-[#e5e7eb] shadow-[6px_6px_12px_#c5c8ce,-6px_-6px_12px_#ffffff] hover:shadow-[inset_3px_3px_7px_#c5c8ce,inset_-3px_-3px_7px_#ffffff] border border-white/60 transition-all",
        neuInset:
          "bg-[#e5e7eb] shadow-[inset_5px_5px_10px_#c5c8ce,inset_-5px_-5px_10px_#ffffff] border border-neutral-900/5",
        neuSolidEmpty:
          "bg-[#e5e7eb] shadow-[inset_6px_6px_14px_#c2c5cb,inset_-6px_-6px_14px_#ffffff] border border-white/70",
        btnSubtle:
          "bg-[#e5e7eb] text-neutral-900 shadow-[5px_5px_10px_#c5c8ce,-5px_-5px_10px_#ffffff] active:shadow-[inset_4px_4px_8px_#c5c8ce,inset_-4px_-4px_8px_#ffffff] border border-white/60 transition-all",
        btnPrimary:
          "bg-neutral-900 text-white shadow-[5px_5px_12px_rgba(0,0,0,0.22),-3px_-3px_8px_#ffffff] active:shadow-[inset_3px_3px_7px_rgba(0,0,0,0.5)] border border-neutral-800 transition-all",
        muted,
        bubbleThem:
          "bg-[#eceef2] text-neutral-900 shadow-[5px_5px_10px_#c5c8ce,-5px_-5px_10px_#ffffff] border border-white/60",
        bubbleMe:
          "bg-neutral-900 text-white shadow-[5px_5px_12px_rgba(0,0,0,0.25)] border border-neutral-800",
      };
    }

    if (isSunset) {
      return {
        pageBg,
        backdropFill,
        neuRaised:
          "bg-[#1c1d21] shadow-[8px_8px_16px_#111215,-8px_-8px_16px_#27282d] border border-white/[0.05]",
        neuCard:
          "bg-[#1c1d21] shadow-[6px_6px_12px_#111215,-6px_-6px_12px_#27282d] active:shadow-[inset_4px_4px_8px_#111215,inset_-4px_-4px_8px_#27282d] border border-white/[0.05] transition-all",
        neuInset:
          "bg-[#1c1d21] shadow-[inset_5px_5px_10px_#111215,inset_-5px_-5px_10px_#27282d] border border-white/[0.04]",
        neuSolidEmpty:
          "bg-[#18191d] shadow-[inset_6px_6px_14px_#0e0f12,inset_-6px_-6px_14px_#222328] border border-white/[0.05]",
        btnSubtle:
          "bg-[#1c1d21] text-neutral-100 shadow-[5px_5px_10px_#111215,-5px_-5px_10px_#27282d] active:shadow-[inset_4px_4px_8px_#111215,inset_-4px_-4px_8px_#27282d] border border-white/[0.05] transition-all",
        btnPrimary:
          "bg-white text-neutral-950 shadow-[5px_5px_12px_#0e0f12,-3px_-3px_8px_#2b2c32] active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.3)] border border-white transition-all",
        muted,
        bubbleThem:
          "bg-[#212227] text-neutral-100 shadow-[5px_5px_10px_#111215,-4px_-4px_8px_#2b2c32] border border-white/[0.05]",
        bubbleMe:
          "bg-white text-neutral-950 shadow-[5px_5px_12px_#0e0f12] border border-white",
      };
    }

    return {
      pageBg,
      backdropFill,
      neuRaised:
        "bg-[#131417] shadow-[8px_8px_16px_#090a0c,-8px_-8px_16px_#1d1e22] border border-white/[0.04]",
      neuCard:
        "bg-[#131417] shadow-[6px_6px_12px_#090a0c,-6px_-6px_12px_#1d1e22] active:shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] transition-all",
      neuInset:
        "bg-[#131417] shadow-[inset_5px_5px_10px_#090a0c,inset_-5px_-5px_10px_#1d1e22] border border-white/[0.03]",
      neuSolidEmpty:
        "bg-[#101114] shadow-[inset_6px_6px_14px_#07080a,inset_-6px_-6px_14px_#191a1e] border border-white/[0.04]",
      btnSubtle:
        "bg-[#131417] text-neutral-100 shadow-[5px_5px_10px_#090a0c,-5px_-5px_10px_#1d1e22] active:shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] transition-all",
      btnPrimary:
        "bg-white text-neutral-950 shadow-[5px_5px_12px_#07080a,-3px_-3px_8px_#212227] active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.3)] border border-white transition-all",
      muted,
      bubbleThem:
        "bg-[#17181c] text-neutral-100 shadow-[5px_5px_10px_#090a0c,-4px_-4px_8px_#202126] border border-white/[0.04]",
      bubbleMe:
        "bg-white text-neutral-950 shadow-[5px_5px_12px_#07080a] border border-white",
    };
  }

  return {
    pageBg,
    backdropFill,
    neuRaised: isLight
      ? "bg-white border border-neutral-300/80"
      : "bg-white/[0.04] border border-white/[0.1]",
    neuCard: isLight
      ? "bg-white hover:bg-neutral-50 border border-neutral-300/80 transition-all"
      : "bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.1] transition-all",
    neuInset: isLight
      ? "bg-neutral-200/70 border border-neutral-300"
      : "bg-black/25 border border-white/[0.08]",
    neuSolidEmpty: isLight
      ? "bg-neutral-100 border border-neutral-300/80"
      : "bg-black/20 border border-white/[0.08]",
    btnSubtle: isLight
      ? "bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 transition-all"
      : "bg-white/[0.06] hover:bg-white/[0.11] text-neutral-100 border border-white/[0.12] transition-all",
    btnPrimary: isLight
      ? "bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-900 transition-all"
      : "bg-white hover:bg-neutral-200 text-neutral-950 border border-white transition-all",
    muted,
    bubbleThem: isLight
      ? "bg-white text-neutral-900 border border-neutral-300/80"
      : "bg-white/[0.07] text-neutral-100 border border-white/[0.12]",
    bubbleMe: isLight
      ? "bg-neutral-900 text-white border border-neutral-900"
      : "bg-white text-neutral-950 border border-white",
  };
}

function StyleOnOffSwitch({ checked, onToggle, isLight }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition-colors ${
        checked
          ? isLight
            ? "bg-neutral-900"
            : "bg-white"
          : isLight
          ? "bg-neutral-300"
          : "bg-white/20"
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full transition-transform ${
          checked
            ? isLight
              ? "translate-x-5 bg-white"
              : "translate-x-5 bg-neutral-950"
            : isLight
            ? "translate-x-0 bg-white"
            : "translate-x-0 bg-neutral-300"
        }`}
      />
    </button>
  );
}

function readSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.isAuthenticated && parsed.account?.username) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function cleanHandleValue(val) {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");
}

function makePairRoomId(a, b) {
  return [cleanHandleValue(a), cleanHandleValue(b)]
    .map((s) => s.replace(/[^a-z0-9_-]/g, "_"))
    .sort()
    .join("__");
}

function sanitizeDocId(val) {
  return cleanHandleValue(val).replace(/[^a-z0-9_-]/g, "_");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

function compressImageToDataUrl(file, maxSize = 640, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak valid"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function InteractivePanda({ isPasswordFocused, lookOffset = 0 }) {
  return (
    <div className="relative mx-auto flex h-28 w-44 items-end justify-center select-none">
      <div
        aria-hidden="true"
        className="absolute top-2 left-5 h-12 w-12 rounded-full bg-[#090a0c] border border-white/10 transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-2 right-5 h-12 w-12 rounded-full bg-[#090a0c] border border-white/10 transition-transform duration-300"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 left-9 h-7 w-8 rounded-full bg-[#090a0c]"
      />
      <div
        aria-hidden="true"
        className="absolute top-5 right-9 h-7 w-8 rounded-full bg-[#090a0c]"
      />

      <div className="relative z-10 flex h-24 w-32 flex-col items-center justify-center rounded-[46px] bg-white border border-neutral-200 shadow-[6px_6px_16px_#07080a,-3px_-3px_10px_#232429]">
        <div
          style={{ transform: `translateX(${lookOffset}px)` }}
          className="flex items-center justify-center gap-4 transition-transform duration-200"
        >
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-[#131417]">
            <span className="h-3.5 w-3.5 rounded-full bg-white translate-x-0.5 -translate-y-0.5" />
          </div>
          <div className="relative flex h-9 w-8 items-center justify-center rounded-full bg-[#131417]">
            <span className="h-3.5 w-3.5 rounded-full bg-white -translate-x-0.5 -translate-y-0.5" />
          </div>
        </div>

        <div className="mt-1 flex w-full items-center justify-between px-4">
          <span className="h-2 w-3.5 rounded-full bg-neutral-300" />
          <div className="flex flex-col items-center">
            <span className="h-2.5 w-3.5 rounded-b-full bg-[#131417]" />
            <div className="flex -mt-0.5">
              <span className="h-2 w-2.5 rounded-bl-full border-b-2 border-l-2 border-[#131417]" />
              <span className="h-2 w-2.5 rounded-br-full border-b-2 border-r-2 border-[#131417]" />
            </div>
          </div>
          <span className="h-2 w-3.5 rounded-full bg-neutral-300" />
        </div>

        <div
          aria-hidden="true"
          className={`absolute left-2 h-8 w-9 rounded-full bg-[#131417] border border-white/20 transition-all duration-300 ease-out ${
            isPasswordFocused
              ? "top-5 translate-x-4 rotate-12 scale-105"
              : "top-[74px] -translate-x-2 rotate-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute right-2 h-8 w-9 rounded-full bg-[#131417] border border-white/20 transition-all duration-300 ease-out ${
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
      } catch (err) {
        setErrorMsg(
          "Gagal memeriksa akun: " + (err?.message || "database error")
        );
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
        const docId = sanitizeDocId(cleanUser);
        const newUser = {
          uid: docId,
          username: cleanUser,
          email: cleanEmail,
          password: cleanPass,
          bio: "RysChat member",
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
        setErrorMsg("Gagal daftar: " + (err?.message || "database error"));
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handlePointerParallax}
      className="relative min-h-screen w-full overflow-hidden overscroll-none bg-[#131417] text-neutral-100 flex flex-col items-center justify-center px-4 py-8"
    >
      <div
        aria-hidden="true"
        className="login-parallax-layer pointer-events-none fixed -inset-8 bg-cover bg-center opacity-15 grayscale contrast-125 scale-110"
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />

      <div className="panda-login-card relative z-10 w-full max-w-md rounded-[28px] bg-[#131417] shadow-[10px_10px_24px_#08090b,-10px_-10px_24px_#1e1f24] border border-white/[0.05] p-6">
        <div className="-mt-16 mb-2">
          <InteractivePanda
            isPasswordFocused={isPasswordFocused}
            lookOffset={lookOffset}
          />
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-2xl bg-[#18191e] px-3.5 py-1.5 text-white shadow-[inset_3px_3px_7px_#0b0c0e,inset_-2px_-2px_5px_#25272e] border border-white/[0.06]">
            <RysChatLogoMark className="h-5 w-5" />
            <span className="text-xs font-extrabold tracking-[0.14em] uppercase">
              RysChat
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-wide text-white leading-snug">
            WELCOME
            <br />
            BACK
          </h1>
          <p className="mt-1.5 text-xs text-neutral-400">
            Masuk dengan Username/Email dan Password.
          </p>
        </div>

        <div className="mt-6 rounded-2xl bg-[#131417] shadow-[inset_5px_5px_10px_#090a0c,inset_-5px_-5px_10px_#1d1e22] border border-white/[0.04] p-4">
          <h2 className="text-base font-bold text-white">
            {mode === "login" ? "Login Account" : "Create Account"}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            {mode === "login"
              ? "Default: ryschat_user / RysChatSecret#2026"
              : "Daftar akun baru — halaman chat dimulai kosong"}
          </p>

          {errorMsg && (
            <div className="mt-3 rounded-xl border border-white/25 bg-[#1b1c20] px-3 py-2 text-xs font-medium text-white">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {mode === "login" ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#131417] shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] px-3.5 py-2.5 focus-within:border-white/30">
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
                <div className="flex items-center gap-2.5 rounded-xl bg-[#131417] shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] px-3.5 py-2.5 focus-within:border-white/30">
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

                <div className="flex items-center gap-2.5 rounded-xl bg-[#131417] shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] px-3.5 py-2.5 focus-within:border-white/30">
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

            <div className="flex items-center gap-2.5 rounded-xl bg-[#131417] shadow-[inset_4px_4px_8px_#090a0c,inset_-4px_-4px_8px_#1d1e22] border border-white/[0.04] px-3.5 py-2.5 focus-within:border-white/30">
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
              className="mt-1 w-full rounded-xl bg-white hover:bg-neutral-200 disabled:opacity-50 py-2.5 text-sm font-semibold text-neutral-950 shadow-[4px_4px_10px_#08090b] transition"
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

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-neutral-500 uppercase">
          <RysChatLogoMark className="h-3.5 w-3.5" />
          <span>RYSCHAT</span>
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
        className={`relative flex items-center justify-between rounded-full p-1 ${neu.neuInset}`}
      >
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${index * 100}%)` }}
          className={`absolute top-1 left-1 h-9 w-[calc((100%-8px)/3)] rounded-full transition-transform duration-300 ease-out ${
            theme === "light"
              ? "bg-neutral-900 shadow-sm"
              : "bg-white shadow-sm"
          }`}
        />

        {[
          { id: "light", label: "Light" },
          { id: "sunset", label: "Sunset" },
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
  const initialSession = useMemo(() => readSavedSession(), []);

  const [usersDb, setUsersDb] = useState(INITIAL_USERS_DB);
  const [account, setAccount] = useState(
    () => initialSession?.account || INITIAL_USERS_DB[0]
  );
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(initialSession?.isAuthenticated && initialSession?.account)
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [uiStyle, setUiStyle] = useState("neumorphism");
  const [accountOpen, setAccountOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [openGroups, setOpenGroups] = useState({
    ryschatMenu: true,
    settings: false,
    tools: false,
  });

  const [activeSection, setActiveSection] = useState("chat");
  const [showStoryNotice, setShowStoryNotice] = useState(false);

  const [remoteRooms, setRemoteRooms] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatFeedback, setChatFeedback] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const [remoteGroups, setRemoteGroups] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [groupInfoOpen, setGroupInfoOpen] = useState(false);
  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupBio, setNewGroupBio] = useState("");
  const [newGroupAvatar, setNewGroupAvatar] = useState("");
  const [newGroupSelectedMembers, setNewGroupSelectedMembers] = useState([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupMessageText, setGroupMessageText] = useState("");
  const [pendingGroupMedia, setPendingGroupMedia] = useState(null);
  const [sendingGroupMsg, setSendingGroupMsg] = useState(false);
  const [addMemberUsername, setAddMemberUsername] = useState("");
  const groupMediaInputRef = useRef(null);
  const groupAvatarInputRef = useRef(null);
  const groupMessagesEndRef = useRef(null);

  const [userSearchQuery, setUserSearchQuery] = useState("");

  const [messageText, setMessageText] = useState("");
  const [pendingMedia, setPendingMedia] = useState(null);
  const mediaInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const avatarInputRef = useRef(null);
  const [updatingAvatar, setUpdatingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState("");

  const [stories, setStories] = useState([]);
  const [storyText, setStoryText] = useState("");
  const [storyMedia, setStoryMedia] = useState(null);
  const [storyFeedback, setStoryFeedback] = useState("");
  const [postingStory, setPostingStory] = useState(false);
  const storyInputRef = useRef(null);

  const [privacy, setPrivacy] = useState({
    lastSeen: true,
    readReceipts: true,
    profilePublic: true,
  });
  const [language, setLanguage] = useState("Bahasa Indonesia");

  const [searchQuery, setSearchQuery] = useState("");

  const [tiktokUrl, setTiktokUrl] = useState("");
  const [tiktokLoading, setTiktokLoading] = useState(false);
  const [savingMediaKind, setSavingMediaKind] = useState("");
  const [tiktokError, setTiktokError] = useState("");
  const [tiktokResult, setTiktokResult] = useState(null);
  const [downloadHistory, setDownloadHistory] = useState([]);
  const [copiedId, setCopiedId] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const audioPlayerRef = useRef(null);

  const rootRef = useRef(null);
  const mainRef = useRef(null);

  const neu = useMemo(() => buildUiTheme(theme, uiStyle), [theme, uiStyle]);
  const t = UI_TEXT[language] || UI_TEXT["Bahasa Indonesia"];

  const myCleanUsername = cleanHandleValue(account?.username);
  const isChatLockedView = isAuthenticated && activeSection === "chat";

  useEffect(() => {
    if (isAuthenticated && activeSection === "pembaruan") {
      setShowStoryNotice(true);
    } else {
      setShowStoryNotice(false);
    }
  }, [activeSection, isAuthenticated]);

  useEffect(() => {
    try {
      if (isAuthenticated && account?.username) {
        localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ isAuthenticated: true, account })
        );
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {}
  }, [isAuthenticated, account]);

  useEffect(() => {
    const qUsers = query(collection(db, "users"));
    const unsubUsers = onSnapshot(
      qUsers,
      (snap) => {
        const loaded = [];
        snap.forEach((d) => {
          loaded.push({ uid: d.id, ...d.data() });
        });
        if (loaded.length > 0) {
          setUsersDb(loaded);
        }
      },
      (err) => {
        setChatFeedback(
          `Gagal sinkronisasi users [${err?.code || "error"}]: ${
            err?.message || "database error"
          }`
        );
      }
    );
    return () => unsubUsers();
  }, []);

  useEffect(() => {
    if (!myCleanUsername) return;
    const qChats = query(collection(db, "chats"));
    const unsubChats = onSnapshot(
      qChats,
      (snap) => {
        const rooms = [];
        snap.forEach((d) => {
          rooms.push({ roomDocId: d.id, ...d.data() });
        });
        setRemoteRooms(rooms);
      },
      (err) => {
        setChatFeedback(
          `Gagal sinkronisasi chats [${err?.code || "error"}]: ${
            err?.message || "database error"
          }`
        );
      }
    );
    return () => unsubChats();
  }, [myCleanUsername]);

  useEffect(() => {
    const qGroups = query(collection(db, "groups"));
    const unsubGroups = onSnapshot(
      qGroups,
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        setRemoteGroups(list);
      },
      (err) => {
        setChatFeedback(
          `Gagal sinkronisasi groups [${err?.code || "error"}]: ${
            err?.message || "database error"
          }`
        );
      }
    );
    return () => unsubGroups();
  }, []);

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

  useEffect(() => {
    if (!isAuthenticated || activeSection === "chat") return;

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
    }, rootRef);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      lenis.destroy();
    };
  }, [isAuthenticated, activeSection]);

  useEffect(() => {
    if (!isAuthenticated || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".section-animate",
        { xPercent: 24, opacity: 0 },
        {
          xPercent: 0,
          opacity: 1,
          duration: 0.34,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, mainRef);
    return () => ctx.revert();
  }, [activeSection, activeChatId, activeGroupId, groupInfoOpen, isAuthenticated]);

  const handleMouseMoveParallax = (e) => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(".parallax-pointer-deep", {
      x: normX * -24,
      y: normY * -24,
      duration: 0.5,
      ease: "power2.out",
    });
  };

  const userAvatarMap = useMemo(() => {
    const map = new Map();
    for (const u of usersDb) {
      if (u?.username) {
        map.set(
          cleanHandleValue(u.username),
          u.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80"
        );
      }
    }
    if (account?.username) {
      map.set(myCleanUsername, account.avatar || "");
    }
    return map;
  }, [usersDb, account, myCleanUsername]);

  const realUsers = useMemo(() => {
    return usersDb
      .filter(
        (u) =>
          u.username &&
          cleanHandleValue(u.username) !== myCleanUsername
      )
      .map((u) => {
        const rawHandle = cleanHandleValue(u.username);
        const cleanHandle = `@${rawHandle}`;
        return {
          id: u.uid || rawHandle,
          name: u.username,
          rawUsername: rawHandle,
          username: cleanHandle,
          bio: u.bio || "RysChat member",
          avatar:
            u.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
          online: true,
        };
      });
  }, [usersDb, myCleanUsername]);

  const myGroups = useMemo(() => {
    return remoteGroups
      .filter((g) => {
        const members = Array.isArray(g.members)
          ? g.members.map((m) => cleanHandleValue(m))
          : [];
        return members.includes(myCleanUsername);
      })
      .map((g) => {
        const members = Array.isArray(g.members) ? g.members : [];
        const admins = Array.isArray(g.admins)
          ? g.admins.map((a) => cleanHandleValue(a))
          : [];
        const rawMsgs = Array.isArray(g.messages) ? g.messages : [];
        return {
          ...g,
          members,
          admins,
          messages: rawMsgs,
          isAdmin: admins.includes(myCleanUsername),
        };
      });
  }, [remoteGroups, myCleanUsername]);

  const activeGroup = useMemo(
    () => myGroups.find((g) => g.id === activeGroupId) || null,
    [myGroups, activeGroupId]
  );

  const chatThreads = useMemo(() => {
    return realUsers.map((user) => {
      const otherClean = cleanHandleValue(
        user.rawUsername || user.name || user.username
      );
      const roomId = makePairRoomId(myCleanUsername, otherClean);

      const roomDoc = remoteRooms.find((r) => {
        const docClean = cleanHandleValue(r.roomDocId);
        const parts = Array.isArray(r.participants)
          ? r.participants.map((p) => cleanHandleValue(p))
          : [];
        const hasBoth =
          parts.includes(myCleanUsername) && parts.includes(otherClean);
        return (
          r.roomDocId === roomId ||
          docClean === roomId ||
          (parts.length > 0 && hasBoth)
        );
      });

      const rawMsgs = Array.isArray(roomDoc?.messages) ? roomDoc.messages : [];
      const normalizedMsgs = rawMsgs.map((m, idx) => ({
        id: m.id || `msg-${idx}`,
        sender:
          cleanHandleValue(m.senderUsername) === myCleanUsername ? "me" : "them",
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
  }, [realUsers, remoteRooms, myCleanUsername]);

  const visibleChats = useMemo(
    () => chatThreads.filter((c) => c.messages.length > 0),
    [chatThreads]
  );

  const activeChat = useMemo(
    () => chatThreads.find((c) => c.id === activeChatId) || null,
    [chatThreads, activeChatId]
  );

  const groupedStoriesByUser = useMemo(() => {
    const map = new Map();
    for (const st of stories) {
      const authorKey = sanitizeDocId(st.author || "unknown");
      if (!map.has(authorKey)) {
        map.set(authorKey, {
          author: st.author || "unknown",
          items: [],
        });
      }
      map.get(authorKey).items.push(st);
    }

    return Array.from(map.values()).map((group) => {
      const sortedItems = [...group.items].sort((a, b) => {
        const ta =
          a.updatedAtMs || Number(String(a.id || "").replace(/\D/g, "")) || 0;
        const tb =
          b.updatedAtMs || Number(String(b.id || "").replace(/\D/g, "")) || 0;
        return tb - ta;
      });
      return {
        author: group.author,
        latest: sortedItems[0],
        items: sortedItems,
      };
    });
  }, [stories]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages?.length, activeChatId]);

  useEffect(() => {
    groupMessagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeGroup?.messages?.length, activeGroupId]);

  useEffect(() => {
    if (!isChatLockedView) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [isChatLockedView, activeChatId, activeGroupId, groupInfoOpen]);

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

  const handleToggleUiStyle = (targetStyle) => {
    setUiStyle((prev) => (prev === targetStyle ? "flat" : targetStyle));
  };

  const handleRegisterNewAccount = async (newUser) => {
    setAccount(newUser);
    setActiveChatId(null);
    setActiveGroupId(null);
    setGroupInfoOpen(false);
    setActiveSection("chat");
    setIsAuthenticated(true);
  };

  const handleLoginSuccess = async (matchedUser) => {
    setAccount(matchedUser);
    setActiveChatId(null);
    setActiveGroupId(null);
    setGroupInfoOpen(false);
    setActiveSection("chat");
    setIsAuthenticated(true);
  };

  const handlePickAvatarFromGallery = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;

    setUpdatingAvatar(true);
    setAvatarFeedback("");

    try {
      const compressedDataUrl = await compressImageToDataUrl(file, 360, 0.78);
      const userDocId = sanitizeDocId(account.uid || account.username);

      setAccount((prev) => ({ ...prev, avatar: compressedDataUrl }));
      setUsersDb((prev) =>
        prev.map((u) =>
          u.uid === account.uid ||
          cleanHandleValue(u.username) === myCleanUsername
            ? { ...u, avatar: compressedDataUrl }
            : u
        )
      );

      if (userDocId) {
        await setDoc(
          doc(db, "users", userDocId),
          { avatar: compressedDataUrl, updatedAt: serverTimestamp() },
          { merge: true }
        );
      }

      setAvatarFeedback(t.avatarUpdatedMsg);
    } catch (_) {
      setAvatarFeedback(t.avatarFailedMsg);
    } finally {
      setUpdatingAvatar(false);
    }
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
    setChatFeedback("");
    setAvatarFeedback("");
    setStoryFeedback("");
    setGroupInfoOpen(false);
    if (sec !== "chat") {
      setActiveChatId(null);
      setActiveGroupId(null);
    }
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handlePickGroupAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const compressed = await compressImageToDataUrl(file, 360, 0.78);
    setNewGroupAvatar(compressed);
  };

  const toggleNewGroupMember = (uname) => {
    const clean = cleanHandleValue(uname);
    if (!clean || clean === myCleanUsername) return;
    setNewGroupSelectedMembers((prev) =>
      prev.includes(clean) ? prev.filter((x) => x !== clean) : [...prev, clean]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    const cleanName = newGroupName.trim();
    if (!cleanName || creatingGroup) return;

    setCreatingGroup(true);
    setChatFeedback("");

    const groupId = `grp_${Date.now()}_${sanitizeDocId(cleanName).slice(
      0,
      14
    )}`;
    const uniqueMembers = Array.from(
      new Set([myCleanUsername, ...newGroupSelectedMembers])
    );

    const groupDocData = {
      id: groupId,
      name: cleanName,
      bio: newGroupBio.trim() || t.groupBadge,
      avatar:
        newGroupAvatar ||
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&auto=format&fit=crop&q=80",
      creator: myCleanUsername,
      admins: [myCleanUsername],
      members: uniqueMembers,
      messages: [],
      lastMessage: t.groupReadyMsg,
      updatedAtMs: Date.now(),
    };

    setRemoteGroups((prev) => [groupDocData, ...prev]);
    setNewGroupName("");
    setNewGroupBio("");
    setNewGroupAvatar("");
    setNewGroupSelectedMembers([]);
    setCreateGroupModalOpen(false);
    setActiveChatId(null);
    setActiveGroupId(groupId);
    setGroupInfoOpen(false);

    try {
      await setDoc(doc(db, "groups", groupId), {
        ...groupDocData,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      setChatFeedback(
        `Grup tampil lokal, gagal simpan ke Firestore [${err?.code || "error"}]: ${
          err?.message || "cek rules"
        }`
      );
    } finally {
      setCreatingGroup(false);
    }
  };

  const handlePickGroupMedia = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;

    if (isImage) {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.65);
      setPendingGroupMedia({ type: "image", url: dataUrl, name: file.name });
    } else {
      if (file.size > 600 * 1024) {
        setChatFeedback(
          "Ukuran video terlalu besar untuk disimpan di Firestore (maks ~600 KB)."
        );
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      setPendingGroupMedia({ type: "video", url: dataUrl, name: file.name });
    }
  };

  const handleSendGroupMessage = async (e) => {
    e.preventDefault();
    if (!activeGroup || sendingGroupMsg) return;
    const trimmed = groupMessageText.trim();
    if (!trimmed && !pendingGroupMedia) return;

    setSendingGroupMsg(true);
    setChatFeedback("");

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMsg = {
      id: `gm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderUsername: account.username,
      senderAvatar: account.avatar || "",
      type: pendingGroupMedia ? pendingGroupMedia.type : "text",
      mediaUrl: pendingGroupMedia?.url || "",
      text: pendingGroupMedia ? "" : trimmed,
      caption: pendingGroupMedia
        ? trimmed || pendingGroupMedia.name || ""
        : "",
      time: now,
    };

    const previewLabel = `${account.username}: ${
      pendingGroupMedia ? `[${pendingGroupMedia.type}] ${trimmed || ""}` : trimmed
    }`;

    setRemoteGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              messages: [...(Array.isArray(g.messages) ? g.messages : []), newMsg],
              lastMessage: previewLabel,
              updatedAtMs: Date.now(),
            }
          : g
      )
    );

    setGroupMessageText("");
    setPendingGroupMedia(null);

    try {
      await setDoc(
        doc(db, "groups", activeGroup.id),
        {
          messages: arrayUnion(newMsg),
          lastMessage: previewLabel,
          updatedAtMs: Date.now(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      setChatFeedback(
        `Pesan grup tampil lokal, gagal simpan ke Firestore [${
          err?.code || "error"
        }]: ${err?.message || "cek rules / ukuran data"}`
      );
    } finally {
      setSendingGroupMsg(false);
    }
  };

  const handleKickMember = async (targetUsername) => {
    const cleanTarget = cleanHandleValue(targetUsername);
    if (!activeGroup || !activeGroup.isAdmin) return;
    if (!cleanTarget || cleanTarget === myCleanUsername) return;

    const updatedMembers = activeGroup.members.filter((m) => m !== cleanTarget);
    const updatedAdmins = activeGroup.admins.filter((a) => a !== cleanTarget);

    setRemoteGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroup.id
          ? { ...g, members: updatedMembers, admins: updatedAdmins }
          : g
      )
    );

    try {
      await updateDoc(doc(db, "groups", activeGroup.id), {
        members: updatedMembers,
        admins: updatedAdmins,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setChatFeedback(
        `Gagal mengeluarkan anggota [${err?.code || "error"}]: ${
          err?.message || "error"
        }`
      );
    }
  };

  const handleToggleAdminRole = async (targetUsername) => {
    const cleanTarget = cleanHandleValue(targetUsername);
    if (!activeGroup || !activeGroup.isAdmin) return;
    if (!cleanTarget || cleanTarget === myCleanUsername) return;

    const isTargetAdmin = activeGroup.admins.includes(cleanTarget);
    const updatedAdmins = isTargetAdmin
      ? activeGroup.admins.filter((a) => a !== cleanTarget)
      : [...activeGroup.admins, cleanTarget];

    setRemoteGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroup.id ? { ...g, admins: updatedAdmins } : g
      )
    );

    try {
      await updateDoc(doc(db, "groups", activeGroup.id), {
        admins: updatedAdmins,
        updatedAt: serverTimestamp(),
      });
    } catch (_) {}
  };

  const handleAddMemberToGroup = async (e) => {
    e.preventDefault();
    if (!activeGroup || !activeGroup.isAdmin) return;
    const cleanTarget = cleanHandleValue(addMemberUsername);
    if (!cleanTarget) return;

    const existsInDb = usersDb.some(
      (u) => cleanHandleValue(u.username) === cleanTarget
    );
    if (!existsInDb) {
      setChatFeedback(`Username "${cleanTarget}" tidak ditemukan.`);
      return;
    }

    if (activeGroup.members.includes(cleanTarget)) {
      setAddMemberUsername("");
      return;
    }

    const updatedMembers = [...activeGroup.members, cleanTarget];
    setAddMemberUsername("");
    setRemoteGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroup.id ? { ...g, members: updatedMembers } : g
      )
    );

    try {
      await updateDoc(doc(db, "groups", activeGroup.id), {
        members: updatedMembers,
        updatedAt: serverTimestamp(),
      });
    } catch (_) {}
  };

  const openChatWithUser = async (user) => {
    const otherClean = cleanHandleValue(
      user.rawUsername || user.name || user.username
    );
    const roomId = makePairRoomId(myCleanUsername, otherClean);
    setChatFeedback("");
    setActiveGroupId(null);
    setGroupInfoOpen(false);
    setActiveChatId(user.id);
    setActiveSection("chat");

    try {
      const roomRef = doc(db, "chats", roomId);
      const snap = await getDoc(roomRef);
      if (snap.exists()) {
        const latestData = { roomDocId: snap.id, ...snap.data() };
        setRemoteRooms((prev) => {
          const idx = prev.findIndex(
            (r) => r.roomDocId === snap.id || r.roomDocId === roomId
          );
          if (idx === -1) return [...prev, latestData];
          const next = [...prev];
          next[idx] = { ...next[idx], ...latestData };
          return next;
        });
      } else {
        await setDoc(
          roomRef,
          {
            participants: [myCleanUsername, otherClean],
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    } catch (err) {
      setChatFeedback(
        `Peringatan database saat buka room [${err?.code || "error"}]: ${
          err?.message || "akses ditolak"
        }`
      );
    }
  };

  const handlePickMedia = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;

    setChatFeedback("");

    if (isImage) {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.65);
      setPendingMedia({
        type: "image",
        url: dataUrl,
        name: file.name,
      });
    } else {
      if (file.size > 600 * 1024) {
        setChatFeedback(
          "Ukuran video terlalu besar untuk disimpan permanen di Firestore (maks ~600 KB)."
        );
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      setPendingMedia({
        type: "video",
        url: dataUrl,
        name: file.name,
      });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeChat || sendingMsg) return;
    const trimmed = messageText.trim();
    if (!trimmed && !pendingMedia) return;

    setChatFeedback("");
    setSendingMsg(true);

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

    const otherClean = cleanHandleValue(
      activeChat.rawUsername || activeChat.name || activeChat.username
    );
    const roomId = makePairRoomId(myCleanUsername, otherClean);
    const previewLabel =
      pendingMedia?.caption || trimmed || pendingMedia?.name || "[Media]";

    setRemoteRooms((prev) => {
      const exists = prev.some((r) => {
        const parts = Array.isArray(r.participants)
          ? r.participants.map((p) => cleanHandleValue(p))
          : [];
        return (
          r.roomDocId === roomId ||
          (parts.includes(myCleanUsername) && parts.includes(otherClean))
        );
      });
      if (exists) {
        return prev.map((r) => {
          const parts = Array.isArray(r.participants)
            ? r.participants.map((p) => cleanHandleValue(p))
            : [];
          const isMatch =
            r.roomDocId === roomId ||
            (parts.includes(myCleanUsername) && parts.includes(otherClean));
          if (!isMatch) return r;
          return {
            ...r,
            messages: [
              ...(Array.isArray(r.messages) ? r.messages : []),
              ...newMessages,
            ],
            lastMessage: previewLabel,
          };
        });
      }
      return [
        ...prev,
        {
          roomDocId: roomId,
          participants: [myCleanUsername, otherClean],
          messages: newMessages,
          lastMessage: previewLabel,
        },
      ];
    });

    setMessageText("");
    setPendingMedia(null);

    try {
      await setDoc(
        doc(db, "chats", roomId),
        {
          participants: [myCleanUsername, otherClean],
          messages: arrayUnion(...newMessages),
          lastMessage: previewLabel,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      setChatFeedback(
        `Gagal simpan ke Firestore [${err?.code || "unknown"}]: ${
          err?.message || "cek Firestore Rules / koneksi / ukuran data"
        }`
      );
    } finally {
      setSendingMsg(false);
    }
  };

  const handlePickStoryMedia = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;

    setStoryFeedback("");

    if (isImage) {
      const compressed = await compressImageToDataUrl(file, 480, 0.65);
      setStoryMedia({
        type: "image",
        url: compressed,
      });
    } else {
      if (file.size > 600 * 1024) {
        setStoryFeedback(
          "Video terlalu besar untuk tersimpan setelah refresh (maks ~600 KB). Pakai foto atau video pendek/kecil."
        );
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      setStoryMedia({
        type: "video",
        url: dataUrl,
      });
    }
  };

  const handlePostStory = async (e) => {
    e.preventDefault();
    if (postingStory) return;
    if (!storyText.trim() && !storyMedia) return;

    setPostingStory(true);
    setStoryFeedback("");

    const nowMs = Date.now();
    const userStoryDocId = `user_story_${sanitizeDocId(account.username)}`;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const created = {
      id: userStoryDocId,
      author: account.username,
      isMine: true,
      type: storyMedia ? storyMedia.type : "text",
      mediaUrl: storyMedia?.url || "",
      content: storyText.trim() || "Cerita baru",
      time: timeStr,
      updatedAtMs: nowMs,
    };

    setStories((prev) => {
      const filtered = prev.filter(
        (item) => sanitizeDocId(item.author) !== sanitizeDocId(account.username)
      );
      return [created, ...filtered];
    });

    try {
      await setDoc(
        doc(db, "stories", userStoryDocId),
        {
          ...created,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
      setStoryText("");
      setStoryMedia(null);
    } catch (err) {
      setStoryFeedback(
        `Cerita tampil lokal, gagal simpan ke Firestore [${
          err?.code || "error"
        }]: ${err?.message || "cek rules/ukuran"}`
      );
    } finally {
      setPostingStory(false);
    }
  };

  const handlePasteTiktokUrl = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTiktokUrl(text.trim());
        setTiktokError("");
      }
    } catch (_) {
      setTiktokError(
        "Akses clipboard diblokir browser. Tempel manual tautan TikTok di kolom input."
      );
    }
  };

  const handleCopyVideoId = async (idValue) => {
    if (!idValue) return;
    try {
      await navigator.clipboard.writeText(String(idValue));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch (_) {}
  };

  const handleToggleMusicAudio = () => {
    const el = audioPlayerRef.current;
    if (!el || !tiktokResult?.audioUrl) return;
    if (playingAudio) {
      el.pause();
      setPlayingAudio(false);
    } else {
      el.play().catch(() => {});
      setPlayingAudio(true);
    }
  };

  const handleRecordDownload = (label, fileUrl) => {
    if (!fileUrl) return;
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      title: tiktokResult?.title || "Video TikTok",
      author: tiktokResult?.author || "tiktok",
      url: fileUrl,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setDownloadHistory((prev) => [item, ...prev]);
  };

  const handleDownloadMedia = async (label, fileUrl, filename) => {
    if (!fileUrl || savingMediaKind) return;
    setSavingMediaKind(label);
    setTiktokError("");

    try {
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error("Gagal mengambil file media.");
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      handleRecordDownload(label, fileUrl);
    } catch (_) {
      window.open(fileUrl, "_blank", "noopener,noreferrer");
      handleRecordDownload(label, fileUrl);
    } finally {
      setSavingMediaKind("");
    }
  };

  const handleTiktokSubmit = async (e) => {
    e.preventDefault();
    const cleanUrl = tiktokUrl.trim();
    if (!cleanUrl || tiktokLoading) return;

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingAudio(false);
    }

    setTiktokLoading(true);
    setTiktokError("");
    setTiktokResult(null);

    try {
      const endpoint = `https://www.tikwm.com/api/?url=${encodeURIComponent(
        cleanUrl
      )}&hd=1`;
      const res = await fetch(endpoint);
      const json = await res.json();
      const d = json?.data;

      if (!res.ok || (!d?.play && !d?.hdplay)) {
        throw new Error(
          json?.msg ||
            "Gagal mengambil data video TikTok. Pastikan tautan valid atau coba lagi nanti."
        );
      }

      const cleanAuthor = String(
        d?.author?.unique_id || d?.author?.nickname || "tiktok_user"
      ).replace(/^@/, "");
      const extractedId =
        d?.id || cleanUrl.match(/video\/(\d+)/)?.[1] || "-";

      setTiktokResult({
        sourceUrl: cleanUrl,
        videoId: extractedId,
        author: cleanAuthor,
        nickname: d?.author?.nickname || cleanAuthor,
        title: d?.title || "Video TikTok",
        musicTitle: d?.music_info?.title || "Original sound",
        musicAuthor: d?.music_info?.author || cleanAuthor,
        likes: d?.digg_count ?? 0,
        comments: d?.comment_count ?? 0,
        shares: d?.share_count ?? 0,
        previewUrl: d?.play || d?.hdplay || "",
        noWatermarkUrl: d?.play || "",
        hdUrl: d?.hdplay || d?.play || "",
        audioUrl: d?.music || "",
      });
    } catch (err) {
      setTiktokError(
        err?.message ||
          "Gagal memproses tautan (bisa karena CORS, jaringan, atau limit API publik)."
      );
    } finally {
      setTiktokLoading(false);
    }
  };

  const isLightMode = theme === "light";

  const activeStyleLabel =
    uiStyle === "claymorphism"
      ? t.clayUiTitle
      : uiStyle === "liquidGlass"
      ? t.liquidGlassUiTitle
      : uiStyle === "neumorphism"
      ? t.ariseUiTitle
      : "Standard UI";

  return (
    <div
      ref={rootRef}
      onMouseMove={handleMouseMoveParallax}
      className={`relative w-full overscroll-none transition-colors duration-300 ${
        isChatLockedView
          ? "h-[100dvh] overflow-hidden"
          : "min-h-[100dvh] overflow-x-clip"
      } ${neu.pageBg}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 ${neu.backdropFill}`}
      />
      <div
        aria-hidden="true"
        className={`parallax-bg-layer parallax-pointer-deep pointer-events-none fixed -inset-12 z-0 bg-cover bg-center grayscale contrast-125 scale-110 will-change-transform ${
          isLightMode ? "opacity-0" : "opacity-[0.06]"
        }`}
        style={{ backgroundImage: "url('/ryschat-parallax.jpg')" }}
      />

      {showStoryNotice && activeSection === "pembaruan" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            className={`w-full max-w-md rounded-3xl p-5 ${neu.neuRaised}`}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold leading-snug">
                {t.storyNoticeTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowStoryNotice(false)}
                className={`h-8 w-8 shrink-0 rounded-xl text-xs font-bold ${neu.btnSubtle}`}
                aria-label="Tutup informasi"
              >
                X
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed">{t.storyNoticeBody}</p>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-sm font-bold italic">ZkaaDev</span>
              <button
                type="button"
                onClick={() => setShowStoryNotice(false)}
                className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${neu.btnPrimary}`}
              >
                {t.storyNoticeAck}
              </button>
            </div>
          </div>
        </div>
      )}

      {createGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            className={`max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl p-5 ${neu.neuRaised}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold">{t.createGroupTitle}</h3>
              <button
                type="button"
                onClick={() => setCreateGroupModalOpen(false)}
                className={`h-8 w-8 rounded-xl text-xs font-bold ${neu.btnSubtle}`}
              >
                X
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="mt-4 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={
                    newGroupAvatar ||
                    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&auto=format&fit=crop&q=80"
                  }
                  alt={t.groupAvatarBtn}
                  className="h-14 w-14 shrink-0 rounded-full object-cover grayscale border border-current/15"
                />
                <div className="flex-1">
                  <input
                    ref={groupAvatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePickGroupAvatar}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => groupAvatarInputRef.current?.click()}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                  >
                    {t.groupAvatarBtn}
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder={t.groupNamePlaceholder}
                className={`h-10 w-full rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
              />

              <textarea
                rows={2}
                value={newGroupBio}
                onChange={(e) => setNewGroupBio(e.target.value)}
                placeholder={t.groupBioPlaceholder}
                className={`w-full rounded-xl p-3 text-sm outline-none ${neu.neuInset}`}
              />

              <div className={`space-y-2 rounded-2xl p-3 ${neu.neuInset}`}>
                <div className="text-xs font-semibold">
                  {t.selectMembersLabel} ({newGroupSelectedMembers.length}{" "}
                  {t.selectedCountSuffix})
                </div>
                <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {realUsers.length === 0 ? (
                    <p className={`text-xs ${neu.muted}`}>
                      {t.noOtherUsersMsg}
                    </p>
                  ) : (
                    realUsers.map((u) => {
                      const cleanU = cleanHandleValue(u.name);
                      const checked = newGroupSelectedMembers.includes(cleanU);
                      return (
                        <label
                          key={u.id}
                          className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <img
                              src={u.avatar}
                              alt={u.name}
                              className="h-7 w-7 rounded-full object-cover grayscale"
                            />
                            <span className="truncate font-medium">
                              {u.name}
                            </span>
                          </span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleNewGroupMember(cleanU)}
                            className="h-4 w-4 accent-neutral-900"
                          />
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingGroup || !newGroupName.trim()}
                className={`h-10 w-full rounded-xl text-xs font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
              >
                {creatingGroup ? t.creatingGroupBtn : t.submitCreateGroupBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px]"
        />
      )}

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
              title={t.backBtn}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-2xl ${neu.btnPrimary}`}
              >
                <RysChatLogoMark className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-bold tracking-tight">RysChat</div>
                <div className={`text-[10px] ${neu.muted}`}>
                  {activeStyleLabel}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className={`h-8 w-8 rounded-xl text-xs font-bold ${neu.btnSubtle}`}
              aria-label={t.backBtn}
            >
              X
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
                  className="h-10 w-10 shrink-0 rounded-full object-cover grayscale border border-current/15"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {account.username}
                  </div>
                  <div className={`truncate text-[11px] ${neu.muted}`}>
                    {t.accountDetail}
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
                      className={`rounded-lg px-2 py-0.5 text-[11px] ${neu.btnSubtle}`}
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
                    className={`w-full rounded-xl py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                  >
                    {t.logoutBtn}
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.btnSubtle}`}
              >
                <span className="font-medium">{t.menuGroup}</span>
                <span className="text-xs opacity-70">
                  {openGroups.ryschatMenu ? "v" : ">"}
                </span>
              </button>

              {openGroups.ryschatMenu && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  {[
                    { id: "chat", label: t.chat },
                    { id: "search-user", label: t.searchUser },
                    { id: "pembaruan", label: t.updates },
                    { id: "panggilan", label: t.calls },
                    { id: "you", label: t.you },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSection(sub.id)}
                      className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                        activeSection === sub.id ? neu.neuInset : neu.btnSubtle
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.btnSubtle}`}
              >
                <span className="font-medium">{t.settingsGroup}</span>
                <span className="text-xs opacity-70">
                  {openGroups.settings ? "v" : ">"}
                </span>
              </button>

              {openGroups.settings && (
                <div className="mt-1.5 ml-2 space-y-1.5 pl-2 text-[13px]">
                  {[
                    { id: "settings-privasi", label: t.privacy },
                    { id: "settings-bahasa", label: t.language },
                    { id: "settings-tampilan", label: t.appearance },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSection(sub.id)}
                      className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                        activeSection === sub.id ? neu.neuInset : neu.btnSubtle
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${neu.btnSubtle}`}
              >
                <span className="font-medium">{t.toolsGroup}</span>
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
                        ? neu.neuInset
                        : neu.btnSubtle
                    }`}
                  >
                    {t.tiktok}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectSection("tools-hd-photo")}
                    className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left transition ${
                      activeSection === "tools-hd-photo"
                        ? neu.neuInset
                        : neu.btnSubtle
                    }`}
                  >
                    {t.hdPhoto}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => selectSection("about")}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-medium transition ${
                activeSection === "about" ? neu.neuInset : neu.btnSubtle
              }`}
            >
              {t.about}
            </button>

            <button
              type="button"
              onClick={() => selectSection("search")}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-medium transition ${
                activeSection === "search" ? neu.neuInset : neu.btnSubtle
              }`}
            >
              {t.searchMessage}
            </button>
          </nav>
        </div>

        <div className="pt-3">
          <ThreeWayThemeToggle theme={theme} onChange={setTheme} neu={neu} />
        </div>
      </aside>

      <div
        className={`relative z-10 mx-auto flex max-w-6xl flex-col gap-3 p-3 md:gap-4 md:p-5 ${
          isChatLockedView ? "h-[100dvh] overflow-hidden" : "min-h-[100dvh]"
        }`}
      >
        <header
          className={`sticky top-0 z-20 flex shrink-0 items-center justify-between rounded-2xl px-4 py-2.5 ${neu.neuRaised}`}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition"
            title={t.openSidebarHint}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${neu.btnPrimary}`}
            >
              <RysChatLogoMark className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">RysChat</div>
              <div className={`text-[11px] leading-tight ${neu.muted}`}>
                {t.openSidebarHint}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectSection("search-user")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${neu.btnSubtle}`}
            >
              {t.searchUser}
            </button>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${neu.neuInset}`}
            >
              {t.modeLabel}: {theme}
            </span>
          </div>
        </header>

        <main
          ref={mainRef}
          className={`flex flex-1 flex-col overflow-x-clip ${
            isChatLockedView ? "min-h-0 overflow-hidden" : ""
          }`}
        >
          {activeSection === "chat" && (
            <div
              key={
                activeGroup
                  ? `grp-${activeGroup.id}-${groupInfoOpen ? "info" : "room"}`
                  : activeChat
                  ? `dm-${activeChat.id}`
                  : "chat-list"
              }
              className="section-animate flex h-full min-h-0 flex-1 flex-col overflow-hidden"
            >
              {!activeChat && !activeGroup ? (
                <section
                  className={`flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-4 ${neu.neuRaised}`}
                >
                  <div className="mb-3 flex shrink-0 items-center justify-between gap-2 px-2 pt-1">
                    <div>
                      <h2 className="text-base font-bold">{t.chat}</h2>
                      <p className={`text-xs ${neu.muted}`}>{t.chatSubtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCreateGroupModalOpen(true)}
                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnPrimary}`}
                    >
                      {t.createGroupBtn}
                    </button>
                  </div>

                  {chatFeedback && (
                    <div
                      className={`mb-3 shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium ${neu.neuInset}`}
                    >
                      {chatFeedback}
                    </div>
                  )}

                  {myGroups.length === 0 && visibleChats.length === 0 ? (
                    <div
                      className={`flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center ${neu.neuSolidEmpty}`}
                    >
                      <div className="text-sm font-semibold">{t.noChatTitle}</div>
                      <p className={`mt-1 max-w-sm text-xs ${neu.muted}`}>
                        {t.noChatDesc}
                      </p>
                    </div>
                  ) : (
                    <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-1">
                      {myGroups.map((grp) => {
                        const lastGrpMsg =
                          grp.messages[grp.messages.length - 1] || null;
                        return (
                          <button
                            key={grp.id}
                            type="button"
                            onClick={() => {
                              setActiveGroupId(grp.id);
                              setGroupInfoOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${neu.neuCard}`}
                          >
                            <img
                              src={
                                grp.avatar ||
                                "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&auto=format&fit=crop&q=80"
                              }
                              alt={grp.name}
                              className="h-12 w-12 shrink-0 rounded-full object-cover grayscale"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="truncate text-sm font-semibold">
                                    {grp.name}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${neu.neuInset}`}
                                  >
                                    {t.groupBadge} • {grp.members.length}
                                  </span>
                                </div>
                                <span className={`text-[11px] ${neu.muted}`}>
                                  {lastGrpMsg?.time || ""}
                                </span>
                              </div>
                              <p className={`truncate text-xs ${neu.muted}`}>
                                {lastGrpMsg
                                  ? `${lastGrpMsg.senderUsername}: ${
                                      lastGrpMsg.type === "video"
                                        ? `${t.mediaBtn} ${lastGrpMsg.caption || ""}`
                                        : lastGrpMsg.type === "image"
                                        ? `${t.mediaBtn} ${lastGrpMsg.caption || ""}`
                                        : lastGrpMsg.text
                                    }`
                                  : grp.bio || t.groupReadyMsg}
                              </p>
                            </div>
                          </button>
                        );
                      })}

                      {visibleChats.map((chat) => {
                        const lastMsg = chat.messages[chat.messages.length - 1];
                        const hasReplied = chat.messages.some(
                          (m) => m.sender === "me"
                        );
                        return (
                          <button
                            key={chat.id}
                            type="button"
                            onClick={() => openChatWithUser(chat)}
                            className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${neu.neuCard}`}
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
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${neu.btnPrimary}`}
                                    >
                                      {t.unrepliedBadge}
                                    </span>
                                  )}
                                </div>
                                <span className={`text-[11px] ${neu.muted}`}>
                                  {lastMsg?.time}
                                </span>
                              </div>
                              <p className={`truncate text-xs ${neu.muted}`}>
                                {lastMsg?.type === "image" ||
                                lastMsg?.type === "video"
                                  ? `${t.mediaBtn}: ${lastMsg.caption || ""}`
                                  : lastMsg?.text}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : activeGroup ? (
                <section
                  className={`flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-3xl ${neu.neuRaised}`}
                >
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-current/10 px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (groupInfoOpen) {
                            setGroupInfoOpen(false);
                          } else {
                            setActiveGroupId(null);
                          }
                        }}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                      >
                        {t.backBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => setGroupInfoOpen((prev) => !prev)}
                        className="flex items-center gap-2.5 min-w-0 text-left"
                        title={t.groupInfoBtn}
                      >
                        <img
                          src={
                            activeGroup.avatar ||
                            "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&auto=format&fit=crop&q=80"
                          }
                          alt={activeGroup.name}
                          className="h-10 w-10 shrink-0 rounded-full object-cover grayscale"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate text-sm font-bold">
                              {activeGroup.name}
                            </span>
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg ${neu.neuInset}`}
                              title="RysChat Group"
                            >
                              <RysChatLogoMark className="h-3.5 w-3.5" />
                            </span>
                          </div>
                          <div className={`truncate text-[11px] ${neu.muted}`}>
                            {activeGroup.members.join(", ")}
                          </div>
                        </div>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGroupInfoOpen((prev) => !prev)}
                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        groupInfoOpen ? neu.neuInset : neu.btnSubtle
                      }`}
                    >
                      {groupInfoOpen ? t.chat : t.groupInfoBtn}
                    </button>
                  </div>

                  {chatFeedback && (
                    <div
                      className={`mx-4 mt-3 shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium ${neu.neuInset}`}
                    >
                      {chatFeedback}
                    </div>
                  )}

                  {groupInfoOpen ? (
                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
                      <div className="flex flex-col items-center text-center">
                        <img
                          src={
                            activeGroup.avatar ||
                            "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&auto=format&fit=crop&q=80"
                          }
                          alt={activeGroup.name}
                          className={`h-24 w-24 rounded-full object-cover grayscale p-1 ${neu.neuCard}`}
                        />
                        <h3 className="mt-3 text-lg font-bold">
                          {activeGroup.name}
                        </h3>
                        <p className={`text-xs ${neu.muted}`}>
                          {t.groupBadge} • {activeGroup.members.length}{" "}
                          {t.groupMembersSuffix}
                        </p>
                        <p className="mt-2 max-w-md text-xs leading-relaxed">
                          {activeGroup.bio || t.noGroupBioMsg}
                        </p>
                      </div>

                      {activeGroup.isAdmin && (
                        <form
                          onSubmit={handleAddMemberToGroup}
                          className={`flex items-center gap-2 rounded-2xl p-3 ${neu.neuInset}`}
                        >
                          <input
                            type="text"
                            value={addMemberUsername}
                            onChange={(e) => setAddMemberUsername(e.target.value)}
                            placeholder={t.addMemberPlaceholder}
                            className="h-9 flex-1 bg-transparent px-2 text-xs outline-none"
                          />
                          <button
                            type="submit"
                            className={`h-9 shrink-0 rounded-xl px-3 text-xs font-semibold ${neu.btnPrimary}`}
                          >
                            {t.addMemberBtn}
                          </button>
                        </form>
                      )}

                      <div className={`space-y-2 rounded-2xl p-3.5 ${neu.neuInset}`}>
                        <div className="text-xs font-bold">
                          {t.groupMembersTitle} ({activeGroup.members.length})
                        </div>

                        <div className="space-y-2">
                          {activeGroup.members.map((memberName) => {
                            const cleanM = cleanHandleValue(memberName);
                            const isMemberAdmin =
                              activeGroup.admins.includes(cleanM);
                            const isSelf = cleanM === myCleanUsername;
                            const memberAvatar =
                              userAvatarMap.get(cleanM) ||
                              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80";

                            return (
                              <div
                                key={cleanM}
                                className={`flex items-center justify-between gap-2 rounded-2xl p-2.5 ${neu.neuCard}`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={memberAvatar}
                                    alt={memberName}
                                    className="h-9 w-9 shrink-0 rounded-full object-cover grayscale"
                                  />
                                  <div className="min-w-0">
                                    <div className="truncate text-xs font-semibold">
                                      {isSelf
                                        ? `${memberName} ${t.youSuffix}`
                                        : memberName}
                                    </div>
                                    <div className={`text-[10px] ${neu.muted}`}>
                                      @{cleanM}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {isMemberAdmin && (
                                    <span
                                      className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${neu.neuInset}`}
                                    >
                                      {t.groupAdminBadge}
                                    </span>
                                  )}

                                  {activeGroup.isAdmin && !isSelf && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleAdminRole(cleanM)
                                        }
                                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${neu.btnSubtle}`}
                                      >
                                        {isMemberAdmin
                                          ? t.revokeAdminBtn
                                          : t.makeAdminBtn}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleKickMember(cleanM)}
                                        className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${neu.btnPrimary}`}
                                      >
                                        {t.kickMemberBtn}
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
                        {activeGroup.messages.length === 0 ? (
                          <div
                            className={`flex h-full min-h-[160px] items-center justify-center rounded-2xl p-4 text-center text-xs ${neu.neuSolidEmpty} ${neu.muted}`}
                          >
                            {t.emptyGroupChatMsg}
                          </div>
                        ) : (
                          activeGroup.messages.map((msg) => {
                            const senderClean = cleanHandleValue(
                              msg.senderUsername
                            );
                            const isMe = senderClean === myCleanUsername;
                            const senderAvatar =
                              msg.senderAvatar ||
                              userAvatarMap.get(senderClean) ||
                              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80";

                            return (
                              <div
                                key={msg.id}
                                className={`flex items-end gap-2 ${
                                  isMe ? "justify-end" : "justify-start"
                                }`}
                              >
                                {!isMe && (
                                  <img
                                    src={senderAvatar}
                                    alt={msg.senderUsername || "Pengguna"}
                                    className="h-8 w-8 shrink-0 rounded-full object-cover grayscale border border-current/15"
                                  />
                                )}

                                <div
                                  className={`flex max-w-[78%] flex-col ${
                                    isMe ? "items-end" : "items-start"
                                  }`}
                                >
                                  {!isMe && (
                                    <span
                                      className={`mb-1 px-1 text-[11px] font-semibold ${neu.muted}`}
                                    >
                                      {msg.senderUsername}
                                    </span>
                                  )}

                                  <div
                                    className={`rounded-2xl px-3.5 py-2.5 text-sm ${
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
                                        playsInline
                                        className="mb-1.5 max-h-64 w-full rounded-xl bg-black"
                                      />
                                    )}
                                    {msg.text && (
                                      <p className="whitespace-pre-wrap">
                                        {msg.text}
                                      </p>
                                    )}
                                    {msg.caption && msg.type !== "text" && (
                                      <p className="mt-1 text-xs opacity-90">
                                        {msg.caption}
                                      </p>
                                    )}
                                  </div>

                                  <span
                                    className={`mt-1 px-1 text-[10px] ${neu.muted}`}
                                  >
                                    {msg.time}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                        <div ref={groupMessagesEndRef} />
                      </div>

                      {pendingGroupMedia && (
                        <div
                          className={`mx-4 mb-2 flex shrink-0 items-center justify-between gap-3 rounded-2xl p-2.5 ${neu.neuInset}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {pendingGroupMedia.type === "image" ? (
                              <img
                                src={pendingGroupMedia.url}
                                alt="Preview"
                                className="h-14 w-14 rounded-xl object-cover"
                              />
                            ) : (
                              <video
                                src={pendingGroupMedia.url}
                                className="h-14 w-14 rounded-xl bg-black object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-semibold uppercase">
                                {pendingGroupMedia.type}
                              </div>
                              <div className={`truncate text-xs ${neu.muted}`}>
                                {pendingGroupMedia.name}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPendingGroupMedia(null)}
                            className={`rounded-lg px-2.5 py-1 text-xs ${neu.btnSubtle}`}
                          >
                            X
                          </button>
                        </div>
                      )}

                      <form
                        onSubmit={handleSendGroupMessage}
                        className="flex shrink-0 items-center gap-2 border-t border-current/10 p-3"
                      >
                        <input
                          ref={groupMediaInputRef}
                          type="file"
                          accept="image/*,video/*"
                          onChange={handlePickGroupMedia}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => groupMediaInputRef.current?.click()}
                          className={`flex h-10 shrink-0 items-center rounded-xl px-3 text-xs font-medium ${neu.btnSubtle}`}
                        >
                          {t.mediaBtn}
                        </button>

                        <input
                          type="text"
                          value={groupMessageText}
                          onChange={(e) => setGroupMessageText(e.target.value)}
                          placeholder={
                            pendingGroupMedia
                              ? t.captionPlaceholder
                              : t.messagePlaceholder
                          }
                          className={`h-10 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
                        />

                        <button
                          type="submit"
                          disabled={sendingGroupMsg}
                          className={`h-10 shrink-0 rounded-xl px-4 text-sm font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
                        >
                          {sendingGroupMsg ? "..." : t.sendBtn}
                        </button>
                      </form>
                    </>
                  )}
                </section>
              ) : (
                <section
                  className={`flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-3xl ${neu.neuRaised}`}
                >
                  <div className="flex shrink-0 items-center justify-between border-b border-current/10 px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setActiveChatId(null)}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                      >
                        {t.backBtn}
                      </button>
                      <img
                        src={activeChat.avatar}
                        alt={activeChat.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover grayscale"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="truncate text-sm font-bold">
                            {activeChat.name}
                          </span>
                          <span
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg ${neu.neuInset}`}
                            title="RysChat Direct"
                          >
                            <RysChatLogoMark className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className={`truncate text-xs ${neu.muted}`}>
                          {activeChat.username}
                        </div>
                      </div>
                    </div>
                  </div>

                  {chatFeedback && (
                    <div
                      className={`mx-4 mt-3 shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium ${neu.neuInset}`}
                    >
                      {chatFeedback}
                    </div>
                  )}

                  <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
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
                    <div ref={messagesEndRef} />
                  </div>

                  {pendingMedia && (
                    <div
                      className={`mx-4 mb-2 flex shrink-0 items-center justify-between gap-3 rounded-2xl p-2.5 ${neu.neuInset}`}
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
                            className="h-14 w-14 rounded-xl bg-black object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase">
                            {pendingMedia.type}
                          </div>
                          <div className={`truncate text-xs ${neu.muted}`}>
                            {pendingMedia.name}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingMedia(null)}
                        className={`rounded-lg px-2.5 py-1 text-xs ${neu.btnSubtle}`}
                      >
                        X
                      </button>
                    </div>
                  )}

                  <form
                    onSubmit={handleSendMessage}
                    className="flex shrink-0 items-center gap-2 border-t border-current/10 p-3"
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
                      className={`flex h-10 shrink-0 items-center rounded-xl px-3 text-xs font-medium ${neu.btnSubtle}`}
                    >
                      {t.mediaBtn}
                    </button>

                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={
                        pendingMedia
                          ? t.captionPlaceholder
                          : t.messagePlaceholder
                      }
                      className={`h-10 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
                    />

                    <button
                      type="submit"
                      disabled={sendingMsg}
                      className={`h-10 shrink-0 rounded-xl px-4 text-sm font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
                    >
                      {sendingMsg ? "..." : t.sendBtn}
                    </button>
                  </form>
                </section>
              )}
            </div>
          )}

          {activeSection === "search-user" && (
            <section
              key="sec-search-user"
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <div>
                <h2 className="text-lg font-bold">{t.searchUser}</h2>
                <p className={`text-xs ${neu.muted}`}>{t.searchUserDesc}</p>
              </div>

              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder={t.searchUserPlaceholder}
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
              />

              {filteredUsers.length > 0 && (
                <div className="space-y-2.5">
                  {filteredUsers.map((u) => (
                    <div
                      key={u.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl p-3 ${neu.neuCard}`}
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
                          <div className={`truncate text-xs ${neu.muted}`}>
                            {u.username}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openChatWithUser(u)}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${neu.btnPrimary}`}
                      >
                        {t.chat}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeSection === "pembaruan" && (
            <section
              key="sec-pembaruan"
              className={`section-animate flex-1 rounded-3xl p-5 ${neu.neuRaised}`}
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">{t.updates}</h2>
                  <p className={`text-xs ${neu.muted}`}>{t.updatesDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStoryNotice(true)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                >
                  {t.storyInfoBtn}
                </button>
              </div>

              <form
                onSubmit={handlePostStory}
                className={`mb-6 space-y-3 rounded-2xl p-4 ${neu.neuInset}`}
              >
                <div className="text-sm font-semibold">{t.createStoryTitle}</div>
                <textarea
                  rows={2}
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder={t.storyPlaceholder}
                  className={`w-full rounded-xl p-3 text-sm outline-none ${neu.neuRaised}`}
                />
                {storyMedia && (
                  <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {storyMedia.type === "image" ? (
                        <img
                          src={storyMedia.url}
                          alt="Story preview"
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <video
                          src={storyMedia.url}
                          className="h-12 w-12 rounded-lg bg-black object-cover"
                        />
                      )}
                      <span className="uppercase font-semibold">
                        {storyMedia.type}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStoryMedia(null)}
                      className={`rounded-lg px-2.5 py-1 ${neu.btnSubtle}`}
                    >
                      X
                    </button>
                  </div>
                )}

                {storyFeedback && (
                  <div className="text-xs font-medium opacity-85">
                    {storyFeedback}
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
                    className={`rounded-xl px-3 py-2 text-xs font-medium ${neu.btnSubtle}`}
                  >
                    {t.pickMediaBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={postingStory}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
                  >
                    {postingStory ? "..." : t.postStoryBtn}
                  </button>
                </div>
              </form>

              {groupedStoriesByUser.length === 0 ? (
                <div
                  className={`flex min-h-[240px] flex-col items-center justify-center rounded-2xl p-6 text-center ${neu.neuSolidEmpty}`}
                >
                  <div className="text-sm font-semibold">{t.noStoryTitle}</div>
                  <p className={`mt-1 text-xs ${neu.muted}`}>{t.noStoryDesc}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupedStoriesByUser.map((group) => {
                    const st = group.latest;
                    return (
                      <div
                        key={group.author}
                        className={`overflow-hidden rounded-2xl ${neu.neuCard}`}
                      >
                        <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                          <span className="font-semibold">{group.author}</span>
                          {st?.time && (
                            <span className={neu.muted}>{st.time}</span>
                          )}
                        </div>

                        {st?.type === "image" && st.mediaUrl && (
                          <img
                            src={st.mediaUrl}
                            alt={st.content || group.author}
                            className="h-52 w-full object-cover"
                          />
                        )}
                        {st?.type === "video" && st.mediaUrl && (
                          <video
                            src={st.mediaUrl}
                            controls
                            className="h-52 w-full bg-black object-cover"
                          />
                        )}
                        {st?.type === "text" && (
                          <div
                            className={`flex h-52 items-center justify-center p-5 text-center text-base font-bold ${neu.neuInset}`}
                          >
                            {st.content}
                          </div>
                        )}

                        {st?.type !== "text" && st?.content && (
                          <div className="p-3.5 text-sm">{st.content}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeSection === "panggilan" && (
            <section
              key="sec-panggilan"
              className={`section-animate flex min-h-[360px] flex-1 flex-col items-center justify-center rounded-3xl p-6 text-center ${neu.neuRaised}`}
            >
              <h2 className="mb-2 text-lg font-bold">{t.calls}</h2>
              <p className="max-w-lg text-sm leading-relaxed">
                {t.callsComingSoon}
              </p>
            </section>
          )}

          {activeSection === "you" && (
            <section
              key="sec-you"
              className={`section-animate flex-1 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <div className="flex flex-col items-center gap-2.5">
                  <img
                    src={account.avatar}
                    alt={account.username}
                    className={`h-24 w-24 rounded-full object-cover grayscale p-1 ${neu.neuCard}`}
                  />
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePickAvatarFromGallery}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={updatingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${neu.btnSubtle}`}
                  >
                    {updatingAvatar ? t.savingAvatarBtn : t.changeAvatarBtn}
                  </button>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl font-bold">{account.username}</h2>
                  <p className={`mt-1 text-sm ${neu.muted}`}>{account.bio}</p>

                  {avatarFeedback && (
                    <div
                      className={`mt-3 inline-block rounded-xl px-3 py-1.5 text-xs font-medium ${neu.neuInset}`}
                    >
                      {avatarFeedback}
                    </div>
                  )}

                  <div className="mt-4 flex justify-center gap-4 sm:justify-start">
                    <div className={`rounded-2xl px-4 py-2 ${neu.neuInset}`}>
                      <div className="text-lg font-bold">
                        {account.following}
                      </div>
                      <div className={`text-xs ${neu.muted}`}>Following</div>
                    </div>
                    <div className={`rounded-2xl px-4 py-2 ${neu.neuInset}`}>
                      <div className="text-lg font-bold">
                        {account.followers}
                      </div>
                      <div className={`text-xs ${neu.muted}`}>Follower</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === "settings-privasi" && (
            <section
              key="sec-privasi"
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-lg font-bold">{t.privacyTitle}</h2>
              {[
                { key: "lastSeen", label: t.privLastSeen },
                { key: "readReceipts", label: t.privReadReceipts },
                { key: "profilePublic", label: t.privPublicProfile },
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
                    className="h-4 w-4 accent-neutral-900"
                  />
                </label>
              ))}
            </section>
          )}

          {activeSection === "settings-bahasa" && (
            <section
              key="sec-bahasa"
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-lg font-bold">{t.languageTitle}</h2>
              <div className="grid max-w-sm grid-cols-1 gap-3">
                {["Bahasa Indonesia", "English", "Jawa", "Sunda"].map(
                  (lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`rounded-2xl px-4 py-3 text-left text-sm transition ${
                        language === lang ? neu.neuInset : neu.btnSubtle
                      }`}
                    >
                      {lang}
                    </button>
                  )
                )}
              </div>
            </section>
          )}

          {activeSection === "settings-tampilan" && (
            <section
              key="sec-tampilan"
              className={`section-animate max-w-md flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <div>
                <h2 className="text-lg font-bold">{t.appearanceTitle}</h2>
                <p className={`text-xs ${neu.muted}`}>{t.appearanceDesc}</p>
              </div>

              <div className="space-y-2">
                <div className={`text-xs font-semibold ${neu.muted}`}>
                  {t.colorModeLabel}
                </div>
                <ThreeWayThemeToggle
                  theme={theme}
                  onChange={setTheme}
                  neu={neu}
                />
              </div>

              <div className="space-y-3 pt-1">
                <div className={`text-xs font-semibold ${neu.muted}`}>
                  {t.surfaceStyleLabel}
                </div>

                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${neu.neuInset}`}
                >
                  <div>
                    <div className="text-sm font-semibold">{t.ariseUiTitle}</div>
                    <div className={`text-xs ${neu.muted}`}>{t.ariseUiDesc}</div>
                  </div>
                  <StyleOnOffSwitch
                    checked={uiStyle === "neumorphism"}
                    onToggle={() => handleToggleUiStyle("neumorphism")}
                    isLight={isLightMode}
                  />
                </div>

                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${neu.neuInset}`}
                >
                  <div>
                    <div className="text-sm font-semibold">
                      {t.liquidGlassUiTitle}
                    </div>
                    <div className={`text-xs ${neu.muted}`}>
                      {t.liquidGlassUiDesc}
                    </div>
                  </div>
                  <StyleOnOffSwitch
                    checked={uiStyle === "liquidGlass"}
                    onToggle={() => handleToggleUiStyle("liquidGlass")}
                    isLight={isLightMode}
                  />
                </div>

                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${neu.neuInset}`}
                >
                  <div>
                    <div className="text-sm font-semibold">{t.clayUiTitle}</div>
                    <div className={`text-xs ${neu.muted}`}>{t.clayUiDesc}</div>
                  </div>
                  <StyleOnOffSwitch
                    checked={uiStyle === "claymorphism"}
                    onToggle={() => handleToggleUiStyle("claymorphism")}
                    isLight={isLightMode}
                  />
                </div>
              </div>
            </section>
          )}

          {activeSection === "tools-tiktok" && (
            <section
              key="sec-tiktok"
              className={`section-animate mx-auto w-full max-w-xl flex-1 space-y-4 rounded-3xl p-5 ${neu.neuRaised}`}
            >
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-xs ${neu.neuInset}`}
              >
                <span className="font-bold uppercase tracking-wider">
                  INFO :
                </span>{" "}
                <span className={neu.muted}>
                  Tempel tautan video atau short link TikTok, lalu klik Download.
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold">Download Video TikTok</h2>
                <p className={`text-xs ${neu.muted}`}>
                  Bisa memakai link langsung maupun short link, misalnya{" "}
                  <span className="underline">https://vt.tiktok.com/...</span>
                </p>
              </div>

              <form onSubmit={handleTiktokSubmit} className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tiktokUrl}
                    onChange={(e) => setTiktokUrl(e.target.value)}
                    placeholder="Tempel tautan video di sini"
                    className={`h-11 flex-1 rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
                  />
                  <button
                    type="button"
                    onClick={handlePasteTiktokUrl}
                    className={`h-11 shrink-0 rounded-xl px-4 text-xs font-semibold ${neu.btnSubtle}`}
                  >
                    Tempel
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={tiktokLoading}
                  className={`h-11 w-full rounded-xl text-sm font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
                >
                  {tiktokLoading ? "Memproses tautan..." : "Download"}
                </button>
              </form>

              {tiktokError && (
                <div
                  className={`rounded-2xl p-3.5 text-xs font-medium ${neu.neuInset}`}
                >
                  {tiktokError}
                </div>
              )}

              {tiktokResult && (
                <div className={`space-y-3.5 rounded-2xl p-4 ${neu.neuInset}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Hasil pencarian</span>
                    <span className={neu.muted}>ID: {tiktokResult.videoId}</span>
                  </div>

                  {tiktokResult.previewUrl && (
                    <video
                      src={tiktokResult.previewUrl}
                      controls
                      playsInline
                      className="max-h-72 w-full rounded-2xl bg-black object-contain"
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold">@{tiktokResult.author}</div>
                      <div className={neu.muted}>{tiktokResult.nickname}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyVideoId(tiktokResult.videoId)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${neu.btnSubtle}`}
                    >
                      {copiedId ? "ID Tersalin" : "Salin ID"}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span>Likes: {tiktokResult.likes}</span>
                    <span>Komentar: {tiktokResult.comments}</span>
                    <span>Bagikan: {tiktokResult.shares}</span>
                  </div>

                  <p className="text-xs leading-relaxed whitespace-pre-wrap">
                    {tiktokResult.title}
                  </p>

                  <div
                    className={`flex items-center justify-between gap-3 rounded-xl p-3 text-xs ${neu.neuRaised}`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider opacity-70">
                        MUSIK
                      </div>
                      <div className="truncate font-semibold">
                        {tiktokResult.musicTitle}
                      </div>
                    </div>
                    {tiktokResult.audioUrl && (
                      <>
                        <audio
                          ref={audioPlayerRef}
                          src={tiktokResult.audioUrl}
                          onEnded={() => setPlayingAudio(false)}
                        />
                        <button
                          type="button"
                          onClick={handleToggleMusicAudio}
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${neu.btnSubtle}`}
                        >
                          {playingAudio ? "Jeda Audio" : "Putar Audio"}
                        </button>
                      </>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                    {tiktokResult.noWatermarkUrl && (
                      <button
                        type="button"
                        disabled={Boolean(savingMediaKind)}
                        onClick={() =>
                          handleDownloadMedia(
                            "Tanpa tanda air",
                            tiktokResult.noWatermarkUrl,
                            `tiktok-${tiktokResult.videoId}-nowm.mp4`
                          )
                        }
                        className={`flex h-11 w-full items-center justify-center rounded-xl text-xs font-semibold disabled:opacity-50 ${neu.btnPrimary}`}
                      >
                        {savingMediaKind === "Tanpa tanda air"
                          ? "Menyimpan..."
                          : "Tanpa tanda air"}
                      </button>
                    )}

                    {tiktokResult.hdUrl && (
                      <button
                        type="button"
                        disabled={Boolean(savingMediaKind)}
                        onClick={() =>
                          handleDownloadMedia(
                            "Versi HD",
                            tiktokResult.hdUrl,
                            `tiktok-${tiktokResult.videoId}-hd.mp4`
                          )
                        }
                        className={`flex h-11 w-full items-center justify-center rounded-xl text-xs font-semibold disabled:opacity-50 ${neu.btnSubtle}`}
                      >
                        {savingMediaKind === "Versi HD"
                          ? "Menyimpan..."
                          : "Versi HD"}
                      </button>
                    )}

                    {tiktokResult.audioUrl && (
                      <button
                        type="button"
                        disabled={Boolean(savingMediaKind)}
                        onClick={() =>
                          handleDownloadMedia(
                            "Audio MP3",
                            tiktokResult.audioUrl,
                            `tiktok-${tiktokResult.videoId}-audio.mp3`
                          )
                        }
                        className={`flex h-11 w-full items-center justify-center rounded-xl text-xs font-semibold disabled:opacity-50 ${neu.btnSubtle}`}
                      >
                        {savingMediaKind === "Audio MP3"
                          ? "Menyimpan..."
                          : "Audio MP3"}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className={`space-y-2.5 rounded-2xl p-4 ${neu.neuInset}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">Riwayat Unduhan</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${neu.neuRaised}`}
                    >
                      {downloadHistory.length} File
                    </span>
                  </div>
                  {downloadHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDownloadHistory([])}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${neu.btnSubtle}`}
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>

                {downloadHistory.length === 0 ? (
                  <p className={`text-xs ${neu.muted}`}>
                    Belum ada riwayat unduhan tersimpan di sesi ini.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {downloadHistory.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-xl p-2.5 text-xs ${neu.neuRaised}`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold">
                            {item.label} • @{item.author}
                          </div>
                          <div className={`truncate ${neu.muted}`}>
                            {item.title}
                          </div>
                        </div>
                        <span className={`shrink-0 text-[11px] ${neu.muted}`}>
                          {item.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {activeSection === "tools-hd-photo" && (
            <section
              key="sec-hd-photo"
              className={`section-animate mx-auto w-full max-w-xl flex-1 rounded-3xl p-5 ${neu.neuRaised}`}
            >
              <HdPhotoTool neu={neu} />
            </section>
          )}

          {activeSection === "about" && (
            <section
              key="sec-about"
              className={`section-animate max-w-2xl flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <div className={`flex items-center gap-3.5 rounded-2xl p-4 ${neu.neuInset}`}>
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${neu.btnPrimary}`}
                >
                  <RysChatLogoMark className="h-8 w-8" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">RysChat</h2>
                  <p className={`text-xs ${neu.muted}`}>
                    RysChat Dev • {activeStyleLabel}
                  </p>
                </div>
              </div>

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
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${neu.btnSubtle}`}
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

          {activeSection === "search" && (
            <section
              key="sec-search"
              className={`section-animate flex-1 space-y-4 rounded-3xl p-6 ${neu.neuRaised}`}
            >
              <h2 className="text-lg font-bold">{t.searchMessage}</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchMsgPlaceholder}
                className={`h-11 w-full rounded-xl px-3.5 text-sm outline-none ${neu.neuInset}`}
              />

              {searchQuery.trim() && (
                <div className="space-y-2.5">
                  {searchResults.length === 0 ? (
                    <p className={`text-xs ${neu.muted}`}>{t.noMsgMatch}</p>
                  ) : (
                    searchResults.map((item, idx) => (
                      <button
                        key={`${item.chatId}-${item.message.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveChatId(item.chatId);
                          setActiveSection("chat");
                        }}
                        className={`block w-full rounded-2xl p-3 text-left ${neu.neuCard}`}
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
