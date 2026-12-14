import type { Locale } from "./site";

export const translations = {
  en: {
    meta: {
      homeTitle: "Achell — Dynamic Island Notch & Native Dock for Windows",
      homeDescription:
        "A native .NET 10 Windows utility that turns your top bezel into a spring-animated Dynamic Notch and taskbar-grade Chell Dock—with live media, synced lyrics, quick controls, Pomodoro, Kanban, File Shelf, and local AI.",
      laptopTitle: "Interactive Windows 11 Demo — Experience Achell Live",
      laptopDescription:
        "Test Achell running live inside an interactive Windows 11 laptop. Explore all 10 Dynamic Island modules, Si Chell mascot, Dark/Light/Warm themes, Chell Dock, and Launcher.",
      privacyTitle: "Privacy Policy — Achell for Windows",
      privacyDescription:
        "How Achell handles Windows permissions, Google Calendar OAuth, notifications, and local storage. Local-first by design with zero tracking.",
      supportTitle: "Support & FAQ — Achell for Windows",
      supportDescription:
        "Setup guide, Windows permissions, keyboard shortcuts, Run alias commands, and troubleshooting for Achell on Windows 10 and Windows 11.",
      termsTitle: "Terms of Service — Achell for Windows",
      termsDescription:
        "Terms of Service and Microsoft Store End User License Agreement for Achell on Windows.",
    },
    nav: {
      skipToContent: "Skip to main content",
      experience: "Live Demo",
      pdfSuite: "PDF & Images",
      features: "Modules",
      dock: "Chell Dock",
      faq: "FAQ",
      support: "Support",
      privacy: "Privacy",
      cta: "Get on Microsoft Store",
      ctaShort: "Store",
      langLabel: "ID",
    },
    hero: {
      eyebrow: "Native .NET 10 WPF · Windows 10 & 11 · x64 & ARM64",
      titleLine1: "Your Windows top edge,",
      titleLine2: "alive with intent.",
      subtitle:
        "Achell docks a spring-driven Dynamic Notch and taskbar-grade Chell Dock onto Windows. Control music with synced lyrics, toggle Wi-Fi and Bluetooth, run 4-4-4-4 breathing, drag files onto a shelf, and launch apps—without breaking focus.",
      primaryCta: "Get Achell on Microsoft Store",
      secondaryCta: "Try live laptop demo",
      factStrip: [
        "10 built-in Notch modules",
        "Native ReadyToRun MSIX",
        "Dark, Paper & Warm themes",
        "Zero telemetry · Local-first",
      ],
      pillHint: "Click the live pill to cycle collapsed states",
    },
    story: {
      eyebrow: "Interactive Product Walkthrough",
      title: "Scroll to step inside Achell. Click anything live.",
      subtitle:
        "Every control below mirrors Achell's real WPF interface: concave top-edge ears, 10-module navigation rail, Si Chell mascot, and Chell Dock. Scroll through five chapters or take direct control at any moment.",
      takeControlBadge: "Interactive mode active",
      resumeTour: "Resume auto-tour",
      playTour: "Play guided tour",
      stopTour: "Stop tour",
      fullscreenCta: "Open dedicated demo page",
      toolbar: {
        theme: "App Theme",
        wallpaper: "Desktop",
        notch: "Notch",
        notchOpen: "Expanded",
        notchClosed: "Collapsed",
        dock: "Dock",
        dockBar: "Win11 Bar",
        dockFloat: "Floating",
        notify: "Send Alert",
        dropPdf: "Drop PDF",
      },
      wallpapers: {
        obsidian: "Navy Night",
        senja: "Senja Dusk",
        paper: "Bright Studio",
      },
      chapters: [
        {
          id: "now",
          num: "01",
          tab: "Now" as const,
          title: "Now Playing, Synced Lyrics & 7-Day Calendar",
          desc: "The concave-eared notch reads Windows SMTC live—complete with album-tinted glow, drag-scrubbing, LRCLIB synced lyrics, and a 7-day Google Calendar strip side by side.",
        },
        {
          id: "control",
          num: "02",
          tab: "Control" as const,
          title: "Wi-Fi, Bluetooth, Audio & Power in one reach",
          desc: "Six native quick-toggle tiles paired with live Volume and Brightness sliders, one-click Audio Output switching, and Windows Power Mode controls.",
        },
        {
          id: "focus",
          num: "03",
          tab: "Focus" as const,
          title: "Pomodoro, 4-4-4-4 Breathing & Kanban Board",
          desc: "Run Pomodoro, Timer, Stopwatch, or guided 4-4-4-4 Box Breathing with water intake and 20-20-20 eye care—or switch straight to your 3-column Trello-style Kanban board.",
        },
        {
          id: "shelf",
          num: "04",
          tab: "Shelf" as const,
          title: "File Shelf, Clipboard History, Local AI & PRs",
          desc: "Drop files into the notch across virtual desktops, bundle them into a .ZIP in one click, search pinned clipboard history, query Ollama/BYOK AI, and watch GitHub CI checks.",
        },
        {
          id: "dock",
          num: "05",
          tab: "Dashboard" as const,
          title: "Chell Dock & Instant Calculator Launcher",
          desc: "A true SHAppBarMessage Windows taskbar replacement in full Bar or Floating Capsule mode—with Si Chell Glance, active coral window indicators, and a Search + Calculator launcher.",
        },
      ],
    },
    pdfSuite: {
      eyebrow: "Offline PDF & Image Suite",
      title: "Drop a PDF or photo. Done in seconds, 100% offline.",
      subtitle:
        "Drag documents onto Achell's Notch or hold them to open the Radial Drawer. Merge, compress with three presets, convert images with EXIF orientation, watermark, lock, or run Windows native OCR—zero cloud uploads.",
      radialTitle: "Chell Radial Drawer",
      radialSub: "Hold any PDF or image to pop open quick actions around Si Chell.",
      panelTitle: "Quick PDF & Image Tools",
      presetLabel: "Compression Preset",
      presets: {
        lossless: "Lossless",
        balanced: "Balanced",
        strong: "Strong",
      },
      sampleLabel: "Test with sample files",
      samples: {
        multiPdf: "2 PDFs (Merge & Batch)",
        singlePdf: "1 PDF (Contract)",
        images: "3 Images (PNG · JPG · WebP)",
      },
      processing: "Processing locally on device…",
      doneTitle: "Completed offline",
      runAnother: "Try another tool",
      cancel: "Cancel",
      run: "Run",
      offlineBadge: "100% Offline · No file ever leaves your PC",
    },
    buddy: {
      panelTitle: "Chell is here to help",
      panelSub: "Personal desktop companion · Click or drag me",
      placeholder: "Ask Chell… e.g. merge pdf, focus, dock, themes",
      newsHeader: "UPDATES FROM CHELL",
      greetings: [
        "Hi! I'm Chell — click me anytime~",
        "Try dragging me or click for quick shortcuts!",
        "14 offline PDF & image tools ready inside Achell.",
      ],
      pokeQuotes: [
        "Hehe, ticklish!",
        "Boing!",
        "Click me to open the assistant panel~",
        "Want to play Hide & Seek? Open my menu!",
      ],
      sectionTips: {
        experience: "Try clicking all 10 tabs inside the laptop Notch!",
        pdfSuite: "Drop PDFs or photos here — Merge, Compress & OCR run 100% offline.",
        modules: "Move your cursor across cards to see the rim flashlight~",
        dock: "I love walking right along Chell Dock on Windows!",
        faq: "Got a question? Ask me directly in my panel!",
      },
      actions: {
        laptop: "Laptop Demo",
        pdf: "PDF & Images",
        dock: "Chell Dock",
        game: "Hide & Seek",
        stopGame: "Stop Game",
        sleep: "Nap",
        wake: "Wake Up",
        hide: "Hide Chell",
        summon: "Call Chell",
      },
      news: [
        {
          title: "14 Offline PDF & Image Tools",
          sub: "Merge, Compress, OCR & Images to PDF locally",
          href: "#pdf-suite",
        },
        {
          title: "10 Real Notch Modules",
          sub: "Live SMTC Lyrics, Kanban, Focus & GitHub PRs",
          href: "#experience",
        },
      ],
    },
    showcase: {
      eyebrow: "Built for Real Workdays",
      title: "Crafted down to the pixel and millisecond.",
      subtitle:
        "No generic dashboard filler. Each module solves a recurring desktop interruption with real native Windows APIs and critically-damped springs.",
      cards: {
        lyrics: {
          tag: "SMTC + LRCLIB",
          title: "Synced lyrics that glide in real time",
          desc: "Tap the quote button inside Now Playing to swap your calendar strip for time-synced lyrics without leaving your editor.",
        },
        chell: {
          tag: "Si Chell Companion",
          title: "A mascot that actually reads system state",
          desc: "Si Chell tracks your pointer, puts on headphones when Spotify plays, warns when GitHub CI fails, and rests quietly under Reduced Motion.",
        },
        breathe: {
          tag: "Focus & Wellness",
          title: "4-4-4-4 Box Breathing & hydration built in",
          desc: "Reset between deep-work sprints with an expandable breathing ring, water glass counter, and 20-20-20 eye rest reminders.",
        },
        kanban: {
          tag: "Tasks & Calendar",
          title: "Three-column Kanban right inside the bezel",
          desc: "Type natural schedules like 'Review 14:30', drag cards from To Do to Done, snooze reminders by 15 minutes, or launch meetings in one tap.",
        },
        glass: {
          tag: "Optical Material",
          title: "Refractive rim depth with strict legibility",
          desc: "Translucent surfaces adapt cleanly over dark or bright wallpapers and automatically solidify when Windows Reduced Transparency is enabled.",
        },
        devAi: {
          tag: "AI, MCP & GitHub",
          title: "Local Ollama, CLI, BYOK & live PR status",
          desc: "Translate clipboard text in one click, route prompts to Claude, ChatGPT, or Antigravity, and track pull-request reviews directly in the notch.",
        },
      },
    },
    architecture: {
      eyebrow: "Native Windows Engineering",
      title: "Quietly fast. Built on real Win32 & .NET 10.",
      subtitle:
        "No Electron wrapper, no Chromium memory tax. Achell talks directly to Windows shell hooks, AppBar geometry, and SMTC while keeping all three built-in palettes crisp.",
      stepsTitle: "From Store to daily flow in under a minute",
      steps: [
        {
          num: "01",
          title: "Install verified MSIX",
          desc: "One-click download from Microsoft Store with automatic updates, ReadyToRun startup, and spotless uninstall.",
        },
        {
          num: "02",
          title: "Choose your theme & modules",
          desc: "Pick Navy Night, Warm Paper, Warm Espresso, or Follow Windows—and enable only the Island tabs you actually use.",
        },
        {
          num: "03",
          title: "Hover top. Click bottom. Stay in flow.",
          desc: "Non-activating windows (WS_EX_NOACTIVATE) let you scrub audio, check PRs, or drop files without stealing focus from your active app.",
        },
      ],
      specs: [
        { label: "Runtime", value: ".NET 10 WPF · ReadyToRun" },
        { label: "Focus Safety", value: "WS_EX_NOACTIVATE zero focus steal" },
        { label: "Taskbar Hook", value: "Event-driven RegisterShellHookWindow" },
        { label: "Work Area", value: "SHAppBarMessage + Fullscreen auto-hide" },
        { label: "Motion Engine", value: "Custom SpringEase + Reduced Motion parity" },
        { label: "Privacy", value: "100% local config · Zero telemetry" },
      ],
      themesTitle: "Three authentic palettes, plus Follow Windows",
    },
    dockSection: {
      eyebrow: "Chell Dock Physics",
      title: "Spatial muscle memory first. Physics when you want it.",
      subtitle:
        "Following Windows taskbar discipline, Chell Dock keeps icon targets rock-steady by default—and lets you toggle optional spring magnification, Bar vs. Floating mode, and honest active/running/attention indicators.",
      modeBar: "Windows 11 Bar",
      modeFloat: "Floating Capsule",
      magnifyLabel: "Pointer Magnification",
      attentionBtn: "Flash Attention",
      hint: "Click an app to activate or minimize · Right-click indicator states match Windows 11",
      stateActive: "Active window",
      stateRunning: "Running in background",
      statePinned: "Pinned shortcut",
      stateAttention: "Requesting attention",
    },
    faq: {
      eyebrow: "Questions & Answers",
      title: "Clear answers before you install",
      items: [
        {
          q: "Which Windows versions and processors does Achell support?",
          a: "Achell runs natively on Windows 10 (build 19041 or later) and Windows 11 on both x64 and ARM64 devices.",
        },
        {
          q: "Does Achell steal focus or cover maximized windows and fullscreen games?",
          a: "No. Both the Dynamic Island and Chell Dock use WS_EX_NOACTIVATE so interactions never steal focus. Chell Dock registers as an official Windows AppBar (SHAppBarMessage) to reserve desktop space cleanly and automatically hides via ABN_FULLSCREENAPP during fullscreen games or videos.",
        },
        {
          q: "Why does Achell request Notification, Wi-Fi, Bluetooth, and Location permissions?",
          a: "Notification access renders Windows alerts inside the notch. Wi-Fi, Bluetooth, and Radios power Quick Controls. Windows networking APIs require the Location capability solely to read nearby Wi-Fi SSID names—Achell never records or uploads your location.",
        },
        {
          q: "How do Google Calendar, GitHub, and AI integrations protect my data?",
          a: "All optional integrations connect directly from your PC to the official API (Google OAuth 2.0, GitHub, Ollama, local CLI, or your own API key). Tokens and notes stay stored locally on your machine with zero Achell telemetry servers.",
        },
        {
          q: "Does Achell respect Windows Reduced Motion and accessibility settings?",
          a: "Yes. Achell checks SystemParameters.ClientAreaAnimation automatically and switches springs and mascot loops to fast, calm opacity transitions when Reduced Motion is turned on.",
        },
        {
          q: "How do I install and update Achell?",
          a: "Install via the Microsoft Store for verified MSIX packaging, automatic updates, official Windows StartupTask support, and one-click uninstallation. You can also launch or target modules via `achell --open=Control` from Terminal or Win+R.",
        },
      ],
    },
    cta: {
      eyebrow: "Achell v2.0 for Windows",
      title: "Give your Windows desktop the calm top edge it deserves.",
      subtitle:
        "Verified MSIX install via Microsoft Store. Native .NET 10 speed, three crafted themes, and zero tracking.",
      button: "Get Achell on Microsoft Store",
      secondary: "Read Support & Docs",
    },
    footer: {
      tagline: "Native Dynamic Notch, Si Chell & Chell Dock for Windows 10 & 11.",
      product: "Product",
      legal: "Microsoft Store & Legal",
      privacy: "Privacy Policy",
      support: "Support & FAQ",
      terms: "Terms of Service",
      rights: "All rights reserved.",
    },
    privacyPage: {
      badge: "Microsoft Store Compliance",
      title: "Privacy Policy",
      updated: "Last updated: December 14, 2026",
      intro:
        "Achell is engineered with a strict local-first architecture. We do not operate tracking servers, sell personal data, or collect background telemetry.",
      sections: [
        {
          heading: "1. Local-First Data Storage",
          body: "Your notes, flashcards, Kanban tasks, clipboard history, File Shelf items, hydration logs, and theme preferences stay on your Windows PC inside your local user profile.",
        },
        {
          heading: "2. Windows MSIX Capabilities Explained",
          body: "To power native notch and quick-control features, Achell declares specific Windows capabilities in its Microsoft Store manifest:",
          bullets: [
            "User Notification Listener: Reads Windows toast notifications strictly to render them inside the Dynamic Notch. Notification content never leaves your device.",
            "Wi-Fi Control, Radios & Bluetooth: Powers one-tap toggles and device pickers inside the Control module.",
            "Location: Required by Windows Wi-Fi APIs to read SSID network names. Achell never records, tracks, or transmits your physical location.",
            "Internet Client: Activated only when you explicitly connect optional services (Google Calendar, GitHub PR/CI, LRCLIB lyrics, Weather/Prayer times, or your chosen AI endpoint).",
          ],
        },
        {
          heading: "3. Optional Third-Party Integrations",
          body: "When you link Google Calendar, GitHub, or a BYOK AI key, Achell communicates directly from your machine to that provider's official API. OAuth tokens and keys are stored locally and can be revoked at any time from Achell Settings.",
        },
        {
          heading: "4. Retention & Deletion",
          body: "Uninstalling Achell cleanly removes the MSIX package. You can also clear clipboard history, File Shelf items, or local config files at any time directly from Settings.",
        },
        {
          heading: "5. Contact",
          body: "Questions about Achell privacy or Windows permissions can be sent to privacy@achell.app.",
        },
      ],
    },
    supportPage: {
      badge: "Help Center",
      title: "Support & Troubleshooting",
      subtitle:
        "Everything needed to configure Achell on Windows 10 or Windows 11, from permissions to Run aliases.",
      cards: [
        {
          title: "Email Support",
          desc: "Direct help for bug reports, Microsoft Store installation, or feature feedback.",
          action: "support@achell.app",
          href: "mailto:support@achell.app",
        },
        {
          title: "System Requirements",
          desc: "Windows 10 (build 19041+) or Windows 11, x64 & ARM64 native ReadyToRun.",
          action: "Jump to FAQ",
          href: "#faq",
        },
        {
          title: "Terminal & Run Alias",
          desc: "Run `achell` or `achell --open=Control` from Win+R or Windows Terminal to jump straight to any Island tab.",
          action: "Troubleshooting",
          href: "#troubleshooting",
        },
      ],
      troubleshootingTitle: "Common Troubleshooting",
      troubleshooting: [
        {
          q: "Notch notifications are not appearing",
          a: "Open Windows Settings → Privacy & security → Notifications, and confirm Notification access is enabled for Achell.",
        },
        {
          q: "How do I enable 'Start with Windows'?",
          a: "Toggle 'Run at Windows startup' inside Achell Settings, powered by the official Windows StartupTask API.",
        },
        {
          q: "Media controls or synced lyrics do not detect my player",
          a: "Achell listens to Windows Global System Media Transport Controls (SMTC). Ensure hardware media key support is active in Spotify, Chrome, Edge, or Apple Music.",
        },
      ],
    },
    termsPage: {
      badge: "Legal",
      title: "Terms of Service",
      updated: "Last updated: December 14, 2026",
      sections: [
        {
          heading: "1. Acceptance of Terms",
          body: "By downloading, installing, or using Achell from the Microsoft Store or official distribution channels, you agree to these Terms of Service.",
        },
        {
          heading: "2. License Grant",
          body: "We grant you a personal, non-exclusive, non-transferable license to install and use Achell on Windows devices you own or control under the Microsoft Store Standard Application License Terms.",
        },
        {
          heading: "3. Third-Party Services",
          body: "When connecting optional services such as Google Calendar, GitHub, LRCLIB, or external AI providers, you remain responsible for complying with their respective terms and securing your own API keys.",
        },
        {
          heading: "4. Disclaimer of Warranties",
          body: "Achell is provided 'as is' without warranties of any kind. To the maximum extent permitted by law, we are not liable for indirect or incidental damages arising from use of the software.",
        },
        {
          heading: "5. Contact",
          body: "Questions regarding these terms may be sent to support@achell.app.",
        },
      ],
    },
  },

  id: {
    meta: {
      homeTitle: "Achell — Dynamic Island Notch & Chell Dock Native untuk Windows",
      homeDescription:
        "Utilitas native .NET 10 untuk Windows 10 & 11 yang mengubah tepi atas layar menjadi Dynamic Notch berbasis pegas dan Chell Dock—lengkap dengan kontrol musik, lirik sinkron, kontrol cepat, Pomodoro, Kanban, Rak File, dan AI lokal.",
      laptopTitle: "Demo Laptop Windows 11 Interaktif — Coba Achell Langsung",
      laptopDescription:
        "Coba langsung Achell berjalan di dalam laptop Windows 11 interaktif. Jelajahi 10 modul Dynamic Island, maskot Si Chell, tema Gelap/Terang/Hangat, Chell Dock, dan Launcher.",
      privacyTitle: "Kebijakan Privasi — Achell untuk Windows",
      privacyDescription:
        "Bagaimana Achell mengelola izin Windows, Google Calendar OAuth, notifikasi, dan penyimpanan lokal. Local-first tanpa pelacakan.",
      supportTitle: "Bantuan & FAQ — Achell untuk Windows",
      supportDescription:
        "Panduan pemasangan, izin Windows, perintah Run alias, dan solusi kendala Achell di Windows 10 dan Windows 11.",
      termsTitle: "Ketentuan Layanan — Achell untuk Windows",
      termsDescription:
        "Ketentuan Layanan dan Lisensi Pengguna Akhir Microsoft Store untuk Achell di Windows.",
    },
    nav: {
      skipToContent: "Lompat ke konten utama",
      experience: "Demo Langsung",
      pdfSuite: "PDF & Gambar",
      features: "Modul",
      dock: "Chell Dock",
      faq: "FAQ",
      support: "Bantuan",
      privacy: "Privasi",
      cta: "Unduh di Microsoft Store",
      ctaShort: "Store",
      langLabel: "EN",
    },
    hero: {
      eyebrow: "Native .NET 10 WPF · Windows 10 & 11 · x64 & ARM64",
      titleLine1: "Tepi atas Windows,",
      titleLine2: "hidup tanpa mengganggu.",
      subtitle:
        "Achell menyematkan Dynamic Notch berfisika pegas dan Chell Dock setara taskbar asli di Windows. Kendalikan musik beserta lirik sinkron, atur Wi-Fi & Bluetooth, latihan napas 4-4-4-4, taruh file di Rak, dan jalankan aplikasi tanpa memutus fokus.",
      primaryCta: "Unduh Achell di Microsoft Store",
      secondaryCta: "Coba demo laptop langsung",
      factStrip: [
        "10 modul Notch bawaan",
        "Native ReadyToRun MSIX",
        "Tema Gelap, Kertas & Hangat",
        "Tanpa telemetri · Local-first",
      ],
      pillHint: "Klik pil di atas untuk mengganti status ringkas Achell",
    },
    story: {
      eyebrow: "Eksplorasi Produk Interaktif",
      title: "Scroll untuk masuk ke Achell. Klik semuanya secara langsung.",
      subtitle:
        "Setiap antarmuka di bawah mereplikasi UI WPF asli Achell: telinga cekung tepi layar, 10 tab navigasi Island, maskot Si Chell, dan Chell Dock. Scroll melewati lima babak atau langsung kendalikan sendiri.",
      takeControlBadge: "Mode kendali langsung aktif",
      resumeTour: "Lanjutkan tur otomatis",
      playTour: "Putar tur panduan",
      stopTour: "Hentikan tur",
      fullscreenCta: "Buka halaman demo penuh",
      toolbar: {
        theme: "Tema App",
        wallpaper: "Desktop",
        notch: "Notch",
        notchOpen: "Terbuka",
        notchClosed: "Ringkas",
        dock: "Dock",
        dockBar: "Bar Win11",
        dockFloat: "Melayang",
        notify: "Kirim Alert",
        dropPdf: "Uji PDF",
      },
      wallpapers: {
        obsidian: "Malam Navy",
        senja: "Langit Senja",
        paper: "Studio Terang",
      },
      chapters: [
        {
          id: "now",
          num: "01",
          tab: "Now" as const,
          title: "Putar Sekarang, Lirik Sinkron & Kalender 7 Hari",
          desc: "Notch bertelinga cekung membaca Windows SMTC secara langsung—lengkap dengan pendar warna sampul album, drag-scrub, lirik sinkron LRCLIB, dan kalender Google 7 hari berdampingan.",
        },
        {
          id: "control",
          num: "02",
          tab: "Control" as const,
          title: "Wi-Fi, Bluetooth, Audio & Mode Daya sekali jangkau",
          desc: "Enam ubin kontrol cepat native ditemani slider Volume dan Kecerahan halus, pemilih perangkat output audio sekali klik, serta pengatur mode daya Windows.",
        },
        {
          id: "focus",
          num: "03",
          tab: "Focus" as const,
          title: "Pomodoro, Napas 4-4-4-4 & Papan Kanban",
          desc: "Jalankan Pomodoro, Timer, Stopwatch, atau panduan Napas 4-4-4-4 lengkap dengan catat air minum dan istirahat mata 20-20-20—atau geser langsung ke papan Kanban 3 kolom.",
        },
        {
          id: "shelf",
          num: "04",
          tab: "Shelf" as const,
          title: "Rak File, Papan Klip, AI Lokal & PR GitHub",
          desc: "Tarik file ke notch lintas virtual desktop, kompres jadi .ZIP dalam satu klik, cari riwayat papan klip tersemat, tanya AI Ollama/BYOK, dan pantau status CI GitHub.",
        },
        {
          id: "dock",
          num: "05",
          tab: "Dashboard" as const,
          title: "Chell Dock & Launcher Kalkulator Instan",
          desc: "Pengganti taskbar Windows resmi berbasis SHAppBarMessage dalam mode Bar penuh atau Kapsul Melayang—dengan ringkasan Si Chell, indikator koral aktif, dan Launcher berkalkulator cepat.",
        },
      ],
    },
    pdfSuite: {
      eyebrow: "Alat Dokumen PDF & Gambar Offline",
      title: "Tarik PDF atau foto. Beres dalam hitungan detik, 100% offline.",
      subtitle:
        "Lepas dokumen ke Notch Achell atau tahan file untuk membuka Laci Bulat radial. Gabung, kompres dengan 3 preset, konversi gambar otomatis sesuai EXIF, watermark, kunci sandi, hingga OCR bawaan Windows—tanpa unggah ke cloud.",
      radialTitle: "Laci Bulat Si Chell",
      radialSub: "Tahan file PDF atau gambar untuk memunculkan cincin aksi cepat di sekitar Si Chell.",
      panelTitle: "Alat Cepat PDF & Gambar",
      presetLabel: "Preset Kompresi",
      presets: {
        lossless: "Lossless",
        balanced: "Seimbang",
        strong: "Kuat",
      },
      sampleLabel: "Coba dengan contoh berkas",
      samples: {
        multiPdf: "2 PDF (Gabung & Batch)",
        singlePdf: "1 PDF (Kontrak)",
        images: "3 Gambar (PNG · JPG · WebP)",
      },
      processing: "Memproses secara lokal di perangkat…",
      doneTitle: "Selesai diproses offline",
      runAnother: "Coba alat lain",
      cancel: "Batal",
      run: "Proses",
      offlineBadge: "100% Offline · File tidak pernah keluar dari PC",
    },
    buddy: {
      panelTitle: "Chell siap bantu",
      panelSub: "Asisten pribadi di halaman · Klik atau gendong aku",
      placeholder: "Suruh Chell… mis. gabung pdf, fokus, dock, tema",
      newsHeader: "KABAR DARI CHELL",
      greetings: [
        "Hai! Aku Si Chell — klik aku kapan saja ya~",
        "Coba gendong aku atau klik untuk buka panel asisten!",
        "14 alat PDF & gambar offline siap dipakai di Achell.",
      ],
      pokeQuotes: [
        "Hehe, geli!",
        "Boing!",
        "Klik aku buat buka panel asisten pribadi~",
        "Lagi bosan? Yuk main petak umpet di menuku!",
      ],
      sectionTips: {
        experience: "Coba klik 10 tab asli Achell di dalam laptop atas!",
        pdfSuite: "Bisa gabung PDF, kompres, gambar ke PDF & OCR 100% offline!",
        modules: "Geser kursor di celah kartu buat lihat kilau tepinya~",
        dock: "Aku paling suka jalan-jalan di atas Chell Dock~",
        faq: "Ada pertanyaan? Tanya langsung ke aku lewat panel ini!",
      },
      actions: {
        laptop: "Demo Laptop",
        pdf: "PDF & Gambar",
        dock: "Chell Dock",
        game: "Petak Umpet",
        stopGame: "Stop Main",
        sleep: "Tidur",
        wake: "Bangunkan",
        hide: "Sembunyikan",
        summon: "Panggil Chell",
      },
      news: [
        {
          title: "14 Alat PDF & Gambar Offline",
          sub: "Gabung, Kompres, OCR & Gambar ke PDF lokal",
          href: "#pdf-suite",
        },
        {
          title: "10 Modul Dynamic Island Asli",
          sub: "Lirik SMTC, Kanban, Fokus 4-4-4-4 & PR GitHub",
          href: "#experience",
        },
      ],
    },
    showcase: {
      eyebrow: "Dirancang untuk Ritme Kerja Nyata",
      title: "Presisi hingga ke tiap piksel dan milidetik.",
      subtitle:
        "Bukan dashboard pajangan. Setiap modul menyelesaikan gangguan kecil harian lewat API native Windows dan kurva pegas teredam sempurna.",
      cards: {
        lyrics: {
          tag: "SMTC + LRCLIB",
          title: "Lirik sinkron yang mengalir sesuai ketukan",
          desc: "Klik tombol kutipan di tab Putar untuk menukar panel kalender menjadi lirik tersinkronisasi tanpa meninggalkan editor.",
        },
        chell: {
          tag: "Maskot Si Chell",
          title: "Pendamping yang peka terhadap status sistem",
          desc: "Si Chell mengikuti arah kursor, memakai headphone saat lagu berputar, memberi tanda saat CI gagal, dan tenang saat Reduced Motion aktif.",
        },
        breathe: {
          tag: "Fokus & Kesehatan",
          title: "Napas 4-4-4-4 & pengingat minum bawaan",
          desc: "Tarik napas di sela sprint kerja dengan cincin napas terpandu, penghitung gelas air, dan pengingat mata 20-20-20.",
        },
        kanban: {
          tag: "Tugas & Kalender",
          title: "Papan Kanban tiga kolom langsung di tepi layar",
          desc: "Tulis jadwal alami seperti 'Rapat 14:30', pindah kartu dari Belum ke Selesai, tunda pengingat +15 menit, atau buka tautan rapat sekali klik.",
        },
        glass: {
          tag: "Material Optik",
          title: "Kilau tepi kaca dengan keterbacaan terjaga",
          desc: "Permukaan translusen menyesuaikan wallpaper gelap maupun terang, dan otomatis memadat saat Reduced Transparency Windows aktif.",
        },
        devAi: {
          tag: "AI, MCP & GitHub",
          title: "Ollama lokal, CLI, BYOK & status PR langsung",
          desc: "Terjemahkan isi klip dalam satu klik, kirim prompt ke Claude, ChatGPT, atau Antigravity, dan pantau review PR langsung dari notch.",
        },
      },
    },
    architecture: {
      eyebrow: "Rekayasa Native Windows",
      title: "Ringan secara jujur. Dibangun di atas Win32 & .NET 10.",
      subtitle:
        "Bukan bungkus Electron, bukan beban RAM browser. Achell terhubung langsung ke shell hook Windows, geometri AppBar, dan SMTC sambil menjaga tiga palet bawaan tetap tajam.",
      stepsTitle: "Dari Microsoft Store ke alur harian dalam semenit",
      steps: [
        {
          num: "01",
          title: "Pasang MSIX terverifikasi",
          desc: "Unduhan satu klik dari Microsoft Store dengan pembaruan otomatis, startup ReadyToRun, dan hapus bersih.",
        },
        {
          num: "02",
          title: "Pilih tema & modul favoritmu",
          desc: "Pilih Gelap Navy, Terang Kertas, Hangat Espresso, atau Ikuti Windows—dan tampilkan hanya tab Island yang benar-benar dipakai.",
        },
        {
          num: "03",
          title: "Sorot atas. Klik bawah. Fokus tetap utuh.",
          desc: "Jendela non-aktif (WS_EX_NOACTIVATE) membuatmu bisa geser lagu, cek PR, atau taruh file tanpa mencuri fokus jendela kerja.",
        },
      ],
      specs: [
        { label: "Runtime", value: ".NET 10 WPF · ReadyToRun" },
        { label: "Fokus Aman", value: "WS_EX_NOACTIVATE tanpa curi fokus" },
        { label: "Shell Hook", value: "Berbasis event RegisterShellHookWindow" },
        { label: "Ruang Kerja", value: "SHAppBarMessage + sembunyi saat layar penuh" },
        { label: "Mesin Gerak", value: "SpringEase khusus + paritas Reduced Motion" },
        { label: "Privasi", value: "100% konfigurasi lokal · Nol telemetri" },
      ],
      themesTitle: "Tiga palet asli, plus Ikuti Windows",
    },
    dockSection: {
      eyebrow: "Fisika Chell Dock",
      title: "Memori otot lebih dulu. Fisika gerak sesuai pilihanmu.",
      subtitle:
        "Mengikuti disiplin taskbar Windows, Chell Dock menjaga posisi ikon tetap stabil secara bawaan—dengan opsi pembesaran pegas, mode Bar vs. Kapsul Melayang, serta indikator aktif/berjalan/perhatian yang jujur.",
      modeBar: "Bar Windows 11",
      modeFloat: "Kapsul Melayang",
      magnifyLabel: "Pembesaran Kursor",
      attentionBtn: "Simulasi Perhatian",
      hint: "Klik aplikasi untuk mengaktifkan atau memperkecil · Indikator pil koral mengikuti perilaku Windows 11",
      stateActive: "Jendela aktif",
      stateRunning: "Berjalan di latar",
      statePinned: "Pintasan tersemat",
      stateAttention: "Meminta perhatian",
    },
    faq: {
      eyebrow: "Tanya Jawab",
      title: "Jawaban jelas sebelum memasang",
      items: [
        {
          q: "Versi Windows dan prosesor apa saja yang didukung Achell?",
          a: "Achell berjalan native di Windows 10 (build 19041 ke atas) dan Windows 11 untuk perangkat x64 maupun ARM64.",
        },
        {
          q: "Apakah Achell mencuri fokus atau menutupi jendela maksimal dan game layar penuh?",
          a: "Tidak. Dynamic Island dan Chell Dock memakai WS_EX_NOACTIVATE agar tidak mencuri fokus. Chell Dock mendaftar sebagai AppBar resmi (SHAppBarMessage) untuk menyediakan ruang kerja dan otomatis bersembunyi lewat ABN_FULLSCREENAPP saat ada game atau video layar penuh.",
        },
        {
          q: "Mengapa Achell meminta izin Notifikasi, Wi-Fi, Bluetooth, dan Lokasi?",
          a: "Akses Notifikasi dipakai untuk menampilkan peringatan Windows di notch. Wi-Fi, Bluetooth, dan Radio menggerakkan tab Kontrol. API jaringan Windows mensyaratkan izin Lokasi semata untuk membaca nama jaringan Wi-Fi (SSID)—Achell tidak pernah merekam atau mengunggah lokasimu.",
        },
        {
          q: "Bagaimana keamanan data integrasi Google Calendar, GitHub, dan AI?",
          a: "Semua integrasi opsional terhubung langsung dari PC kamu ke API resmi penyedia (Google OAuth 2.0, GitHub, Ollama, CLI lokal, atau API Key milikmu). Token dan catatan tersimpan lokal di perangkatmu tanpa server pelacakan Achell.",
        },
        {
          q: "Apakah Achell menghormati pengaturan Reduced Motion Windows?",
          a: "Ya. Achell membaca SystemParameters.ClientAreaAnimation secara otomatis dan mengganti gerakan pegas serta loop maskot menjadi transisi opacity yang tenang dan singkat.",
        },
        {
          q: "Bagaimana cara memasang dan memperbarui Achell?",
          a: "Pasang lewat Microsoft Store untuk paket MSIX terverifikasi, pembaruan otomatis, dukungan StartupTask resmi, dan penghapusan satu klik. Kamu juga bisa memanggil modul lewat `achell --open=Control` di Terminal atau Win+R.",
        },
      ],
    },
    cta: {
      eyebrow: "Achell v2.0 untuk Windows",
      title: "Berikan tepi atas Windows pengalaman yang tenang dan sigap.",
      subtitle:
        "Instalasi MSIX resmi via Microsoft Store. Kecepatan native .NET 10, tiga tema autentik, tanpa pelacakan.",
      button: "Unduh di Microsoft Store",
      secondary: "Baca Bantuan & Panduan",
    },
    footer: {
      tagline: "Dynamic Notch, Si Chell & Chell Dock Native untuk Windows 10 & 11.",
      product: "Produk",
      legal: "Microsoft Store & Legal",
      privacy: "Kebijakan Privasi",
      support: "Bantuan & FAQ",
      terms: "Ketentuan Layanan",
      rights: "Seluruh hak cipta dilindungi.",
    },
    privacyPage: {
      badge: "Kepatuhan Microsoft Store",
      title: "Kebijakan Privasi",
      updated: "Terakhir diperbarui: 14 Desember 2026",
      intro:
        "Achell dirancang dengan arsitektur local-first yang ketat. Kami tidak menjalankan server pelacakan, tidak menjual data pribadi, dan tidak mengumpulkan telemetri latar belakang.",
      sections: [
        {
          heading: "1. Penyimpanan Lokal di Perangkat",
          body: "Catatan, flashcard, papan Kanban, riwayat papan klip, item Rak File, log air minum, dan preferensi tema disimpan secara lokal di PC Windows kamu.",
        },
        {
          heading: "2. Penjelasan Kapabilitas MSIX Windows",
          body: "Untuk menjalankan fitur notch dan kontrol cepat native, Achell mendeklarasikan kapabilitas Windows berikut di manifes Microsoft Store:",
          bullets: [
            "User Notification Listener: Membaca notifikasi Windows khusus untuk menampilkannya di Dynamic Notch. Isi notifikasi tidak pernah dikirim keluar perangkat.",
            "Wi-Fi Control, Radios & Bluetooth: Menggerakkan tombol kontrol cepat dan pemilih perangkat di modul Kontrol.",
            "Location (Lokasi): Disyaratkan oleh API jaringan Windows agar aplikasi bisa membaca nama SSID Wi-Fi. Achell tidak pernah merekam atau membagikan lokasi fisikmu.",
            "Internet Client: Hanya aktif saat kamu menghubungkan layanan opsional (Google Calendar, GitHub PR/CI, lirik LRCLIB, cuaca/jadwal sholat, atau penyedia AI pilihanmu).",
          ],
        },
        {
          heading: "3. Integrasi Pihak Ketiga Opsional",
          body: "Saat kamu menautkan Google Calendar, GitHub, atau kunci API BYOK, Achell berkomunikasi langsung dari PC kamu ke API resmi penyedia terkait. Token OAuth dan kunci disimpan lokal dan dapat dicabut kapan saja lewat Pengaturan Achell.",
        },
        {
          heading: "4. Penyimpanan & Penghapusan",
          body: "Menghapus Achell akan membersihkan paket MSIX secara tuntas. Kamu juga bisa menghapus riwayat klip, item Rak File, atau file konfigurasi lokal kapan saja.",
        },
        {
          heading: "5. Kontak",
          body: "Pertanyaan terkait privasi atau izin Windows dapat dikirim ke privacy@achell.app.",
        },
      ],
    },
    supportPage: {
      badge: "Pusat Bantuan",
      title: "Bantuan & Pemecahan Masalah",
      subtitle:
        "Panduan lengkap mengatur Achell di Windows 10 dan Windows 11, mulai dari izin sistem hingga perintah Run alias.",
      cards: [
        {
          title: "Dukungan Email",
          desc: "Bantuan langsung untuk laporan bug, instalasi Microsoft Store, atau masukan fitur.",
          action: "support@achell.app",
          href: "mailto:support@achell.app",
        },
        {
          title: "Spesifikasi Minimum",
          desc: "Windows 10 (build 19041+) atau Windows 11, native ReadyToRun x64 & ARM64.",
          action: "Lompat ke FAQ",
          href: "#faq",
        },
        {
          title: "Alias Terminal & Run",
          desc: "Ketik `achell` atau `achell --open=Control` di Win+R atau Windows Terminal untuk langsung membuka tab Island tertentu.",
          action: "Pemecahan Masalah",
          href: "#troubleshooting",
        },
      ],
      troubleshootingTitle: "Solusi Kendala Umum",
      troubleshooting: [
        {
          q: "Notifikasi tidak muncul di Notch",
          a: "Buka Windows Settings → Privacy & security → Notifications, lalu pastikan akses Notifikasi untuk Achell sudah aktif.",
        },
        {
          q: "Bagaimana cara mengaktifkan 'Jalankan saat Windows mulai'?",
          a: "Aktifkan opsi autostart di Pengaturan Achell, yang terhubung resmi ke Windows StartupTask API.",
        },
        {
          q: "Kontrol musik atau lirik sinkron tidak mendeteksi pemutar saya",
          a: "Achell mendengarkan Windows Global System Media Transport Controls (SMTC). Pastikan dukungan tombol media aktif di Spotify, Chrome, Edge, atau Apple Music.",
        },
      ],
    },
    termsPage: {
      badge: "Legal",
      title: "Ketentuan Layanan",
      updated: "Terakhir diperbarui: 14 Desember 2026",
      sections: [
        {
          heading: "1. Persetujuan Ketentuan",
          body: "Dengan mengunduh, memasang, atau menggunakan Achell dari Microsoft Store atau kanal distribusi resmi kami, kamu menyetujui Ketentuan Layanan ini.",
        },
        {
          heading: "2. Lisensi Penggunaan",
          body: "Kami memberikan lisensi pribadi, non-eksklusif, dan tidak dapat dipindahtangankan untuk memasang dan memakai Achell di perangkat Windows milikmu sesuai Standard Application License Terms Microsoft Store.",
        },
        {
          heading: "3. Layanan Pihak Ketiga",
          body: "Saat menghubungkan layanan opsional seperti Google Calendar, GitHub, LRCLIB, atau penyedia AI eksternal, kamu bertanggung jawab mematuhi ketentuan layanan mereka dan menjaga keamanan API Key milikmu.",
        },
        {
          heading: "4. Batasan Tanggung Jawab",
          body: "Achell disediakan sebagaimana adanya ('as is') tanpa jaminan apa pun. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung akibat penggunaan perangkat lunak.",
        },
        {
          heading: "5. Kontak",
          body: "Pertanyaan terkait ketentuan ini dapat dikirimkan ke support@achell.app.",
        },
      ],
    },
  },
} as const;

export function getTranslations(locale: Locale) {
  return translations[locale];
}
