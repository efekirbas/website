import type { Locale } from "@/lib/i18n/config";
import type { CveItem } from "@/data/cves";

export interface Dictionary {
  hero: {
    greeting: string;
    role: string;
    taglinePrefix: string;
    contactButton: string;
    writeupsButton: string;
    internshipCallout: string;
    avatarAlt: string;
    avatarAria: string;
    breakHeart: string;
    restoreHeart: string;
  };
  cves: {
    publishedCount: (count: number) => string;
    graph3d: string;
    writeup: string;
    severity: Record<CveItem["severity"], string>;
    orangeUnlockedTitle: string;
    orangeUnlockedDesc: string;
    orangeRevertedTitle: string;
    orangeRevertedDesc: string;
  };
  cveGraph: {
    ariaLabel: string;
    title: string;
    stats: (cves: number, vendors: number) => string;
    loading: string;
    reset: string;
    resetTitle: string;
    closeDetails: string;
    hintMobile: string;
    hintDesktop: string;
    hubSubtitle: (count: number) => string;
    vendorSubtitle: (count: number) => string;
    legend: {
      critical: string;
      high: string;
      medium: string;
    };
  };
  blog: {
    sectionTitle: string;
    viewMore: string;
    allArticles: string;
    empty: string;
    byAuthor: string;
    readOriginal: string;
    minRead: (minutes: number) => string;
  };
  skills: {
    srHeading: string;
    security: string;
    stack: string;
    items: Record<string, string>;
  };
  repositories: {
    sectionTitle: string;
    viewMore: string;
    archived: string;
  };
  social: {
    sectionTitle: string;
    empty: string;
  };
  experiences: {
    sectionTitle: string;
    empty: string;
    present: string;
    roles: Record<string, string>;
    periods: Record<string, string>;
    summaries: Record<string, string>;
  };
  education: {
    sectionTitle: string;
    empty: string;
    schools: Record<string, string>;
    degrees: Record<string, string>;
    periods: Record<string, string>;
  };
  certificates: {
    sectionTitle: string;
    empty: string;
  };
  animes: {
    sectionTitle: string;
    empty: string;
    episodes: string;
  };
  faq: {
    sectionTitle: string;
    items: { question: string; answer: string }[];
  };
  contact: {
    heading: string;
    description: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    subjectPlaceholder: string;
    messagePlaceholder: string;
    sendButton: string;
    sendingButton: string;
    toastLoading: string;
    toastSuccess: string;
    toastError: string;
    validation: {
      nameMin: string;
      nameMax: string;
      emailInvalid: string;
      emailMax: string;
      subjectMin: string;
      subjectMax: string;
      messageMin: string;
      messageMax: string;
    };
  };
  nav: {
    toggleTheme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    switchLanguageAria: string;
    switchLanguageTitle: string;
    scrollToTop: string;
  };
  commandMenu: {
    placeholder: string;
    empty: string;
    socialHeading: string;
    terminalHeading: string;
    pages: {
      home: string;
      repositories: string;
      blog: string;
      cveGraph: string;
    };
    terminal: {
      whoamiDesc: string;
      sudoTitle: string;
      sudoDesc: string;
      flagDesc: string;
      coffeeTitle: string;
      coffeeDesc: string;
    };
  };
  notFound: {
    title: string;
    backHome: string;
    readWriteups: string;
    envMessage: string;
    wpMessage: string;
    adminMessage: string;
    flagMessage: string;
    defaultMessage: string;
  };
  avatarRain: {
    reducedTitle: string;
    reducedDesc: string;
  };
}

export const cveTranslationsTr: Record<
  string,
  { title: string; description: string }
> = {
  "CVE-2026-16272": {
    title: "Doğrulanmamış HTTP Başlıkları ile İstemci IP Sahteciliği",
    description:
      "paytr.php içindeki getUserIp() fonksiyonu, istemci IP adresini belirlerken doğrulanmamış HTTP_CLIENT_IP ve HTTP_X_FORWARDED_FOR başlıklarına güvenir. Saldırgan, HMAC-SHA256 hesabına giren user_ip değerini değiştirerek IP doğrulamasını ve dolandırıcılık filtrelerini aşabilir.",
  },
  "CVE-2026-16037": {
    title: "Zamanlama Saldırısı ile Callback Kimlik Doğrulama Aşımı",
    description:
      "Ödeme callback doğrulaması, gelen HMAC-SHA256 imzalarını sabit zamanlı olmayan eşitlik operatörüyle karşılaştırır. Yanıt sürelerindeki milisaniyelik farkları ölçen bir saldırgan, zamanlama saldırısıyla geçerli imzayı adım adım çıkarabilir.",
  },
  "CVE-2026-16025": {
    title: "Hatalı Ödeme Tutarı Doğrulaması",
    description:
      "Ödeme callback işleyicisi HMAC-SHA256 imzasını doğrular ancak total_amount değerini WHMCS fatura tutarıyla karşılaştırmaz; kısmi veya sıfır tutarla fatura tamamen ödenmiş işaretlenebilir.",
  },
  "CVE-2026-80443": {
    title: "API Tool Runner'da Güvensiz TLS Sertifika Doğrulaması",
    description:
      "Sef'in API Tool Runner bileşeni dış HTTPS isteklerinde InsecureSkipVerify: true kullanarak sertifika doğrulamasını kapatır ve API trafiğini ortadaki adam (MITM) saldırılarına açık bırakır.",
  },
  "CVE-2026-124465": {
    title: "Batch Consumer Çökmesiyle Hizmet Reddi (DoS)",
    description:
      "Trendyol kafka-konsumer, bir Kafka mesajı MessageGroupByteSizeLimit sınırını aştığında Go panic ile çökebilir; ilgili topic'e yazma yetkisi olan bir saldırgan tüketiciyi sürekli çökme döngüsüne sokabilir.",
  },
  "CVE-2026-77707": {
    title: "Keycloak Bağlantısında TLS Sertifika Doğrulama Aşımı",
    description:
      "Liman Render Engine, Keycloak ile kullanıcı oturumu doğrularken InsecureSkipVerify: true ayarını kullanır; bu durum TLS güven denetimini tamamen devre dışı bırakarak sahte sertifikayla kimlik bilgilerinin ele geçirilmesine olanak tanır.",
  },
  "CVE-2026-77703": {
    title: "SSH Sunucu Anahtarı Doğrulama Aşımı",
    description:
      "Uzak sunucu yönetim modülü SSH bağlantılarını ssh.InsecureIgnoreHostKey() ile kurar; ARP zehirlemesi yapan saldırganların aktarım sırasındaki SSH yönetici bilgilerini ele geçirmesine imkan verir.",
  },
  "CVE-2026-134553": {
    title: "upload_file Aracında Sunucu Taraflı İstek Sahteciliği (SSRF)",
    description:
      "@wiro-ai/wiro-mcp (v1.3.0) içindeki upload_file aracı, hedef IP adresini veya şemayı doğrulamadan herhangi bir URL'den içerik indirerek sunucu taraflı istek sahteciliğine (SSRF) olanak tanır.",
  },
};

export const repoDescriptionsTr: Record<string, string> = {
  "guns.lol-username-checker": "Boştaki guns.lol kullanıcı adlarını bulur",
  "discord-badge-manager": "Discord rozetlerinizi kolayca yönetin",
  "discord-voice-joiner":
    "Discord hesaplarınızı ses kanallarında 7/24 aktif tutar",
  "discord-dm-cleaner":
    "Modern ve kullanıcı dostu arayüzlü Discord DM temizleme aracı",
  clicord: "Discord'u terminal üzerinden kullanın",
  "old-portfolio-website": "Eski portfolyo web sitem",
  githubunfollowers: "GitHub'da sizi geri takip etmeyenleri görün",
  xunfollowers: "X'te sizi geri takip etmeyenleri görün",
  stellarpulse:
    "Stellar Soroban akıllı sözleşmeleri, Next.js arayüzü ve Freighter Wallet entegrasyonuyla geliştirilmiş merkeziyetsiz kitle fonlama platformu.",
  "discord-scam-detector":
    "Discord dolandırıcılık bağlantılarını tespit eden araç",
  website: "Kişisel portfolyo ve güvenlik araştırmaları web sitem (efek.me)",
};

export const repoDescriptionsEn: Record<string, string> = {
  "obs-asistan":
    "Python-based automation, data extraction, and Excel/HTML reporting tool for university Student Information Systems (OBS)",
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    hero: {
      greeting: "I'm Efe KIRBAŞ",
      role: "Security Researcher from Türkiye.",
      taglinePrefix: "Finding flaws with",
      contactButton: "Contact",
      writeupsButton: "Writeups",
      internshipCallout: "open to cybersecurity internships",
      avatarAlt: "Efe KIRBAŞ @efek — Security Researcher",
      avatarAria: "Efe KIRBAŞ profile photo",
      breakHeart: "Break heart",
      restoreHeart: "Restore heart",
    },
    cves: {
      publishedCount: (count) => `${count} Published`,
      graph3d: "3D Graph",
      writeup: "Writeup",
      severity: {
        CRITICAL: "CRITICAL",
        HIGH: "HIGH",
        MEDIUM: "MEDIUM",
      },
      orangeUnlockedTitle: "CVE-2026-EFEK · CVSS 10.0",
      orangeUnlockedDesc:
        "Orange mode unlocked. Click the CVE logo again to revert.",
      orangeRevertedTitle: "Back to stealth mode.",
      orangeRevertedDesc: "Default theme restored.",
    },
    cveGraph: {
      ariaLabel: "Interactive 3D CVE Graph",
      title: "CVE Graph",
      stats: (cves, vendors) => `${cves} CVEs · ${vendors} Vendors`,
      loading: "Loading 3D graph...",
      reset: "Reset",
      resetTitle: "Reset view",
      closeDetails: "Close CVE details",
      hintMobile: "Drag · Pinch · Tap",
      hintDesktop: "Drag · Zoom · Click",
      hubSubtitle: (count) => `${count} Published CVEs`,
      vendorSubtitle: (count) => `${count} ${count === 1 ? "CVE" : "CVEs"}`,
      legend: {
        critical: "Critical",
        high: "High",
        medium: "Medium",
      },
    },
    blog: {
      sectionTitle: "Recently Posted Articles",
      viewMore: "View More",
      allArticles: "All articles",
      empty: "There is nothing to see.",
      byAuthor: "By",
      readOriginal: "Read Original Article",
      minRead: (minutes) => `${minutes} min read`,
    },
    skills: {
      srHeading: "Skills",
      security: "Security",
      stack: "Stack",
      items: {},
    },
    repositories: {
      sectionTitle: "Repositories",
      viewMore: "View More",
      archived: "Archived",
    },
    social: {
      sectionTitle: "Social Media",
      empty: "There is nothing to see.",
    },
    experiences: {
      sectionTitle: "Experiences",
      empty: "There is nothing to see.",
      present: "Present",
      roles: {},
      periods: {
        "siber-vatan": "Nov 2025 – Present",
        medipol: "Sep 2024 – Jun 2025",
      },
      summaries: {
        "siber-vatan":
          "Top 40 in Bilecik CTF · Ethical Hacking, CTF & Reverse Engineering",
        medipol:
          "Network monitoring, hardware setup, troubleshooting & end-user support",
      },
    },
    education: {
      sectionTitle: "Education",
      empty: "There is nothing to see.",
      schools: {
        anadolu: "Anadolu University",
        bilecik: "Bilecik Şeyh Edebali University",
      },
      degrees: {
        anadolu: "Associate Degree, AI-Assisted Coding",
        bilecik: "Associate Degree, Computer Programming",
      },
      periods: {
        anadolu: "2026 – Present",
        bilecik: "2025 – Present",
      },
    },
    certificates: {
      sectionTitle: "Certificates",
      empty: "There is nothing to see.",
    },
    animes: {
      sectionTitle: "Recently Watched Animes",
      empty: "There is nothing to see.",
      episodes: "Episodes",
    },
    faq: {
      sectionTitle: "FAQ",
      items: [
        {
          question: "Are you open to cybersecurity internships?",
          answer:
            "Yes. I'm looking for an on-site internship in Istanbul across vulnerability research, AppSec, or red teaming. You can reach me using the contact form below.",
        },
        {
          question: "What areas of security do you focus on?",
          answer:
            "Web and API security, authentication and crypto flaws, TLS/SSH misconfigurations, cloud IAM, and AI/MCP tooling. Published advisories cover PayTR, HAVELSAN, Trendyol, and Wiro AI.",
        },
        {
          question: "How do you handle vulnerability disclosure?",
          answer:
            "Every finding is reported privately to the vendor first under coordinated disclosure and only published after a patch or vendor confirmation.",
        },
      ],
    },
    contact: {
      heading: "Want to work together?",
      description:
        "Looking for an on-site cybersecurity internship in Istanbul (AppSec, red team, or vulnerability research). If you're hiring or want to talk security, drop a message.",
      namePlaceholder: "Name",
      emailPlaceholder: "Email",
      subjectPlaceholder: "Subject",
      messagePlaceholder: "Your message",
      sendButton: "Send Message",
      sendingButton: "Sending...",
      toastLoading: "Sending your message...",
      toastSuccess: "Thanks! I'll get back to you soon.",
      toastError: "Oops! Something went wrong. Please try again.",
      validation: {
        nameMin: "Name must be at least 2 characters",
        nameMax: "Name must be at most 100 characters",
        emailInvalid: "Invalid email address",
        emailMax: "Email must be at most 100 characters",
        subjectMin: "Subject must be at least 3 characters",
        subjectMax: "Subject must be at most 200 characters",
        messageMin: "Message must be at least 10 characters",
        messageMax: "Message must be at most 5000 characters",
      },
    },
    nav: {
      toggleTheme: "Toggle theme",
      themeLight: "Light",
      themeDark: "Dark",
      themeSystem: "System",
      switchLanguageAria: "Türkçeye geç",
      switchLanguageTitle: "Türkçeye geç",
      scrollToTop: "Scroll to top",
    },
    commandMenu: {
      placeholder: "Search commands, pages, or socials",
      empty: "No results found.",
      socialHeading: "Social",
      terminalHeading: "Terminal",
      pages: {
        home: "Home",
        repositories: "Repositories",
        blog: "Blog",
        cveGraph: "CVE Graph",
      },
      terminal: {
        whoamiDesc:
          "Security Researcher · Open to on-site cybersecurity internships in Istanbul.",
        sudoTitle: "Permission denied",
        sudoDesc:
          "efek is not in the sudoers file. This incident will be reported.",
        flagDesc: "Flag copied. Also try curl -I https://efek.me",
        coffeeTitle: "HTTP 418 · I'm a teapot",
        coffeeDesc:
          "Refusing to brew coffee (RFC 2324). Open /coffee or run curl -i efek.me/coffee.",
      },
    },
    notFound: {
      title: "Not Found",
      backHome: "Back to Home",
      readWriteups: "Read Writeups",
      envMessage: "Nice try. No leaked secrets or .env files here.",
      wpMessage: "WordPress? On a Next.js portfolio? Save your wordlist.",
      adminMessage:
        "No admin panel here, just static pages and a contact form.",
      flagMessage: "Warm, but not here. Check DevTools or run curl -I efek.me.",
      defaultMessage:
        "This route doesn't exist. If you're fuzzing, check DevTools or the HTTP response headers instead.",
    },
    avatarRain: {
      reducedTitle: "Present day, present time.",
      reducedDesc: "Secret avatar rain unlocked.",
    },
  },
  tr: {
    hero: {
      greeting: "Ben Efe KIRBAŞ",
      role: "Güvenlik araştırmacısıyım.",
      taglinePrefix: "Açıkları",
      contactButton: "İletişim",
      writeupsButton: "Yazılar",
      internshipCallout: "siber güvenlik stajlarına açığım",
      avatarAlt: "Efe KIRBAŞ @efek — Güvenlik Araştırmacısı",
      avatarAria: "Efe KIRBAŞ profil fotoğrafı",
      breakHeart: "Kalbi kır",
      restoreHeart: "Kalbi onar",
    },
    cves: {
      publishedCount: (count) => `${count} Yayında`,
      graph3d: "3D Grafik",
      writeup: "Yazı",
      severity: {
        CRITICAL: "KRİTİK",
        HIGH: "YÜKSEK",
        MEDIUM: "ORTA",
      },
      orangeUnlockedTitle: "CVE-2026-EFEK · CVSS 10.0",
      orangeUnlockedDesc:
        "Turuncu mod açıldı. Eski haline dönmek için CVE logosuna tekrar tıklayın.",
      orangeRevertedTitle: "Normal moda dönüldü.",
      orangeRevertedDesc: "Varsayılan tema geri yüklendi.",
    },
    cveGraph: {
      ariaLabel: "Etkileşimli 3D CVE Grafiği",
      title: "CVE Grafiği",
      stats: (cves, vendors) => `${cves} CVE · ${vendors} Kurum`,
      loading: "3D grafik yükleniyor...",
      reset: "Sıfırla",
      resetTitle: "Görünümü sıfırla",
      closeDetails: "CVE detaylarını kapat",
      hintMobile: "Sürükle · Yakınlaştır · Dokun",
      hintDesktop: "Sürükle · Yakınlaştır · Tıkla",
      hubSubtitle: (count) => `${count} CVE Yayında`,
      vendorSubtitle: (count) => `${count} CVE`,
      legend: {
        critical: "Kritik",
        high: "Yüksek",
        medium: "Orta",
      },
    },
    blog: {
      sectionTitle: "Son Yazılar",
      viewMore: "Tümünü Gör",
      allArticles: "Tüm yazılar",
      empty: "Henüz içerik yok.",
      byAuthor: "Yazar:",
      readOriginal: "Orijinal Yazıyı Oku",
      minRead: (minutes) => `${minutes} dk okuma`,
    },
    skills: {
      srHeading: "Yetenekler",
      security: "Güvenlik",
      stack: "Teknolojiler",
      items: {
        "Vulnerability Research": "Zafiyet Araştırması",
        "Reverse Engineering": "Tersine Mühendislik",
        Pentesting: "Sızma Testi",
        "Cloud & AI": "Bulut & AI",
      },
    },
    repositories: {
      sectionTitle: "Projeler",
      viewMore: "Tümünü Gör",
      archived: "Arşiv",
    },
    social: {
      sectionTitle: "Sosyal Medya",
      empty: "Henüz içerik yok.",
    },
    experiences: {
      sectionTitle: "Deneyim",
      empty: "Henüz içerik yok.",
      present: "Devam ediyor",
      roles: {
        "Cybersecurity Student": "Siber Güvenlik Öğrencisi",
        "IT Field Support Intern": "BT Saha Destek Stajyeri",
      },
      periods: {
        "siber-vatan": "Kas 2025 – Devam ediyor",
        medipol: "Eyl 2024 – Haz 2025",
      },
      summaries: {
        "siber-vatan":
          "Bilecik CTF sınavında ilk 40 · Beyaz Şapkalı Hacker, CTF ve Tersine Mühendislik",
        medipol:
          "Ağ takibi, donanım kurulumu, arıza giderme ve son kullanıcı desteği",
      },
    },
    education: {
      sectionTitle: "Eğitim",
      empty: "Henüz içerik yok.",
      schools: {
        anadolu: "Anadolu Üniversitesi",
        bilecik: "Bilecik Şeyh Edebali Üniversitesi",
      },
      degrees: {
        anadolu: "Yapay Zeka Destekli Kodlama (Önlisans)",
        bilecik: "Bilgisayar Programcılığı (Önlisans)",
      },
      periods: {
        anadolu: "2026 – Devam ediyor",
        bilecik: "2025 – Devam ediyor",
      },
    },
    certificates: {
      sectionTitle: "Sertifikalar",
      empty: "Henüz içerik yok.",
    },
    animes: {
      sectionTitle: "Son İzlediğim Animeler",
      empty: "Henüz içerik yok.",
      episodes: "Bölüm",
    },
    faq: {
      sectionTitle: "Sık Sorulanlar",
      items: [
        {
          question: "Siber güvenlik stajlarına açık mısın?",
          answer:
            "Evet. İstanbul'da ofisten çalışabileceğim zafiyet araştırması, uygulama güvenliği (AppSec) veya red team odaklı bir siber güvenlik stajı arıyorum. Aşağıdaki iletişim formundan bana ulaşabilirsiniz.",
        },
        {
          question: "Hangi güvenlik alanlarına odaklanıyorsun?",
          answer:
            "Web ve API güvenliği, kimlik doğrulama ve kriptografi zafiyetleri, TLS/SSH yanlış yapılandırmaları, bulut IAM ve yapay zeka/MCP araçları. Yayınlanan CVE kayıtlarım PayTR, HAVELSAN, Trendyol ve Wiro AI ürünlerini kapsıyor.",
        },
        {
          question: "Zafiyet bildirim süreçlerini nasıl yürütüyorsun?",
          answer:
            "Her bulguyu önce koordineli bildirim kapsamında gizli olarak üreticiye bildiriyorum; yalnızca yama yayınlandıktan veya üretici onayı alındıktan sonra kamuya açıklıyorum.",
        },
      ],
    },
    contact: {
      heading: "Birlikte çalışalım mı?",
      description:
        "İstanbul'da ofisten siber güvenlik stajı arıyorum (AppSec, red team veya zafiyet araştırması). Ekibinize stajyer arıyorsanız ya da güvenlik üzerine konuşmak isterseniz mesaj bırakabilirsiniz.",
      namePlaceholder: "Ad Soyad",
      emailPlaceholder: "E-posta",
      subjectPlaceholder: "Konu",
      messagePlaceholder: "Mesajınız",
      sendButton: "Mesaj Gönder",
      sendingButton: "Gönderiliyor...",
      toastLoading: "Mesajınız gönderiliyor...",
      toastSuccess: "Teşekkürler! En kısa sürede dönüş yapacağım.",
      toastError: "Bir hata oluştu. Lütfen tekrar deneyin.",
      validation: {
        nameMin: "Ad en az 2 karakter olmalıdır",
        nameMax: "Ad en fazla 100 karakter olabilir",
        emailInvalid: "Geçerli bir e-posta adresi girin",
        emailMax: "E-posta en fazla 100 karakter olabilir",
        subjectMin: "Konu en az 3 karakter olmalıdır",
        subjectMax: "Konu en fazla 200 karakter olabilir",
        messageMin: "Mesaj en az 10 karakter olmalıdır",
        messageMax: "Mesaj en fazla 5000 karakter olabilir",
      },
    },
    nav: {
      toggleTheme: "Temayı değiştir",
      themeLight: "Açık",
      themeDark: "Koyu",
      themeSystem: "Sistem",
      switchLanguageAria: "Switch to English",
      switchLanguageTitle: "Switch to English",
      scrollToTop: "Yukarı çık",
    },
    commandMenu: {
      placeholder: "Komut, sayfa veya sosyal medya ara",
      empty: "Sonuç bulunamadı.",
      socialHeading: "Sosyal Medya",
      terminalHeading: "Terminal",
      pages: {
        home: "Ana Sayfa",
        repositories: "Projeler",
        blog: "Blog",
        cveGraph: "CVE Grafiği",
      },
      terminal: {
        whoamiDesc:
          "Güvenlik Araştırmacısı · İstanbul'da ofisten siber güvenlik stajlarına açık.",
        sudoTitle: "Yetki reddedildi",
        sudoDesc: "efek sudoers dosyasında değil. Bu olay bildirilecektir.",
        flagDesc: "Flag kopyalandı. curl -I https://efek.me komutunu da dene.",
        coffeeTitle: "HTTP 418 · Ben bir çaydanlığım",
        coffeeDesc:
          "Kahve demlemeyi reddediyorum (RFC 2324). /coffee sayfasını aç veya curl -i efek.me/coffee çalıştır.",
      },
    },
    notFound: {
      title: "Sayfa Bulunamadı",
      backHome: "Ana Sayfaya Dön",
      readWriteups: "Yazıları Oku",
      envMessage: "Güzel deneme. Burada sızmış gizli bilgi veya .env dosyası yok.",
      wpMessage:
        "Next.js portfolyosunda WordPress mi? Wordlist'ini boşa harcama.",
      adminMessage:
        "Burada yönetim paneli yok, sadece statik sayfalar ve bir iletişim formu var.",
      flagMessage:
        "Yaklaştın ama burada değil. DevTools'a bak ya da curl -I efek.me çalıştır.",
      defaultMessage:
        "Böyle bir sayfa yok. Fuzzing yapıyorsan DevTools'a veya HTTP yanıt başlıklarına göz at.",
    },
    avatarRain: {
      reducedTitle: "Present day, present time.",
      reducedDesc: "Gizli avatar yağmuru açıldı.",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getLocalizedCve(cve: CveItem, locale: Locale): CveItem {
  if (locale !== "tr") return cve;
  const tr = cveTranslationsTr[cve.id];
  if (!tr) return cve;
  return {
    ...cve,
    title: tr.title,
    description: tr.description,
  };
}

export function getLocalizedRepoDescription(
  name: string,
  description: string,
  locale: Locale,
): string {
  const key = name.toLowerCase();
  if (locale === "tr") {
    return repoDescriptionsTr[key] ?? description;
  }
  return repoDescriptionsEn[key] ?? description;
}
