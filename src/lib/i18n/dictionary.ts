import type { Locale } from "@/lib/i18n/config";
import type { CveItem } from "@/data/cves";

export interface Dictionary {
  hero: {
    greeting: string;
    role: string;
    taglinePrefix: string;
    contactButton: string;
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
    title: "Güvenilmeyen HTTP Başlıkları ile İstemci IP Sahteciliği",
    description:
      "paytr.php içindeki getUserIp() fonksiyonu istemci IP adresini belirlerken güvenilmeyen HTTP_CLIENT_IP ve HTTP_X_FORWARDED_FOR başlıklarını okur. Saldırgan, HMAC-SHA256 hesabına giren user_ip değerini manipüle ederek IP doğrulamasını ve dolandırıcılık filtrelerini aşabilir.",
  },
  "CVE-2026-16037": {
    title: "Zamanlama Saldırısı ile Geri Bildirim Kimlik Doğrulama Aşımı",
    description:
      "Ödeme geri bildirim doğrulaması, gelen HMAC-SHA256 jetonlarını sabit zamanlı olmayan eşitlik operatörleriyle karşılaştırır. Yanıt sürelerindeki milisaniyelik farkları ölçen bir saldırgan, zamanlama saldırısıyla özeti yeniden oluşturabilir.",
  },
  "CVE-2026-16025": {
    title: "Hatalı Ödeme Geri Bildirimi Doğrulaması",
    description:
      "Geri bildirim işleme mantığı, siparişi tamamlamadan önce sıkı parametre tür denetimi ve durum doğrulaması uygulamaz; bu durum özel hazırlanmış isteklerle yetkisiz sipariş onayına yol açar.",
  },
  "CVE-2026-80443": {
    title: "API Araç Çalıştırıcısında Güvensiz TLS Sertifika Doğrulaması",
    description:
      "Otonom ajan araç çalıştırma hattı, REST uç noktalarına giden HTTPS isteklerinde sertifika otoritesi doğrulamasını devre dışı bırakarak hassas araç çağrılarını ortadaki adam (MITM) saldırılarına açık bırakır.",
  },
  "CVE-2026-124465": {
    title: "Toplu Tüketici Çökmesiyle Hizmet Reddi (DoS)",
    description:
      "Trendyol kafka-konsumer, bir Kafka kaydı MessageGroupByteSizeLimit sınırını aştığında panik hatası verebilir; konuya yazma yetkisi olan bir saldırgan tüketiciyi sürekli çökme döngüsüne sokabilir.",
  },
  "CVE-2026-77707": {
    title: "Keycloak Akışında TLS Sertifika Doğrulama Aşımı",
    description:
      "Liman Render Engine, Keycloak ile kullanıcı oturumu doğrularken InsecureSkipVerify: true ayarını kullanır; bu durum TLS güven denetimini tamamen devre dışı bırakarak sahte sertifikayla kimlik bilgisi ele geçirilmesine olanak tanır.",
  },
  "CVE-2026-77703": {
    title: "Katı SSH Sunucu Anahtarı Doğrulama Aşımı",
    description:
      "Uzak sunucu yönetim modülü SSH bağlantılarını ssh.InsecureIgnoreHostKey() ile kurar; ARP zehirlemesi yapan saldırganların aktarım sırasındaki SSH yönetici bilgilerini ele geçirmesine imkan verir.",
  },
  "CVE-2026-134553": {
    title: "upload_file Aracında Sunucu Taraflı İstek Sahteciliği (SSRF)",
    description:
      "@wiro-ai/wiro-mcp (v1.3.0) içindeki upload_file aracı, hedef IP adresini veya şemayı doğrulamadan keyfi URL adreslerinden içerik indirerek sunucu taraflı istek sahteciliğine (SSRF) olanak tanır.",
  },
};

export const articleListingTr: Record<
  string,
  { title: string; description: string; tag?: string }
> = {
  "wiro-ai-mcp-server-side-request-forgery": {
    title: "@wiro-ai/wiro-mcp upload_file Aracında Kısıtlamasız URL İsteği (SSRF)",
    description:
      "@wiro-ai/wiro-mcp (v1.3.0) upload_file aracında keşfedilen kısıtlamasız URL çekme zafiyetinin teknik analizi ve v1.3.1 çözümü.",
    tag: "Siber Güvenlik",
  },
  "grok-web-ui-html-injection-vulnerability": {
    title: "Grok Web Arayüzü — İstemci Taraflı HTML ve CSS Enjeksiyon Zafiyeti",
    description:
      "Grok Web arayüzünde keşfedilen, ekran alanını ele geçirme ve arayüz tahrifatına yol açan HTML ve satır içi CSS enjeksiyonu analizi.",
    tag: "Siber Güvenlik",
  },
  "havelsan-liman-and-sef-vulnerabilities": {
    title:
      "HAVELSAN — 3 CVE: Liman Render Engine (CVE-2026-77707, CVE-2026-77703) ve Sef AI Platformu (CVE-2026-80443)",
    description:
      "HAVELSAN Liman Render Engine ve Sef AI Platformu üzerinde tespit edilip bildirilen 3 CVE kayıtlı zafiyetin güvenlik analizi.",
    tag: "Siber Güvenlik",
  },
  "paytr-whmcs-payment-gateway-vulnerabilities": {
    title:
      "PayTR WHMCS Modülü — Ödeme Altyapısında 3 CVE (CVE-2026-16272, CVE-2026-16025, CVE-2026-16037)",
    description:
      "PayTR Sanal POS iFrame API WHMCS modülünde tespit edilip bildirilen 3 CVE kayıtlı zafiyetin güvenlik analizi.",
    tag: "Siber Güvenlik",
  },
  "cve-2023-44487-http2-rapid-reset": {
    title: "CVE-2023-44487 — HTTP/2 Hızlı Sıfırlama (Rapid Reset) Saldırısı",
    description:
      "Saniyede 398 milyon istekle tarihin en büyük DDoS saldırısına yol açan HTTP/2 Rapid Reset zafiyetinin derinlemesine analizi ve eğitim amaçlı Python PoC aracı.",
    tag: "Siber Güvenlik",
  },
  "aws-iam-cloud-security-misconfigurations": {
    title: "AWS IAM Bulut Güvenliği Yanlış Yapılandırmaları",
    description:
      "AWS IAM üzerinde sık karşılaşılan güvenlik yanlış yapılandırmaları ve en iyi uygulamalar.",
    tag: "Bulut Güvenliği",
  },
  "poisoned-pipeline-execution-ppe": {
    title: "Zehirlenmiş İş Hattı Yürütme — Poisoned Pipeline Execution (PPE)",
    description:
      "CI/CD süreçlerinde Poisoned Pipeline Execution (PPE) zafiyeti ve korunma yöntemleri.",
    tag: "Siber Güvenlik",
  },
  "siber-vatan-white-hat-hacker-training-notes": {
    title: "Siber Vatan Beyaz Şapkalı Hacker Eğitimi Notları",
    description:
      "Siber Vatan programı kapsamında aldığım beyaz şapkalı hacker eğitiminden notlarım ve çıkarımlarım.",
    tag: "Siber Güvenlik",
  },
  "metasploitable2-vulnerability-analysis": {
    title: "Metasploitable2 Zafiyet Analizi",
    description:
      "Metasploitable2 sanal makinesi üzerinde zafiyet analizi ve sızma testi adımları.",
    tag: "Siber Güvenlik",
  },
  "windows-xp-vulnerability-analysis": {
    title: "Windows XP Zafiyet Analizi",
    description:
      "Windows XP ortamında zafiyet analizi ve istismar geliştirme uygulamaları.",
    tag: "Siber Güvenlik",
  },
};

export const repoDescriptionsTr: Record<string, string> = {
  "guns.lol-username-checker": "Alınmamış guns.lol kullanıcı adlarını bulur",
  "discord-badge-manager": "Discord rozetlerinizi kolayca yönetin",
  "discord-voice-joiner":
    "Discord hesaplarınızı ses kanallarında 7/24 aktif tutar",
  "discord-dm-cleaner":
    "Modern ve kullanıcı dostu arayüzlü Discord DM temizleme aracı",
  clicord: "Discord'u terminal üzerinden kullanın",
  "old-portfolio-website": "Eski portfolyo web sitem",
  githubunfollowers: "GitHub'da sizi geri takip etmeyenleri kontrol edin",
  "discord-scam-detector":
    "Discord dolandırıcılık bağlantılarını tespit eden araç",
  website: "Kişisel portfolyo ve güvenlik araştırmaları web sitem (efek.me)",
};

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    hero: {
      greeting: "I'm Efe KIRBAŞ",
      role: "Security Researcher from Türkiye.",
      taglinePrefix: "Finding flaws with",
      contactButton: "Contact",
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
      archived: "ARCHIVED",
    },
    social: {
      sectionTitle: "Social Media",
      empty: "There is nothing to see.",
    },
    experiences: {
      sectionTitle: "Experiences",
      empty: "There is nothing to see.",
      present: "PRESENT",
      roles: {},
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
      placeholder: "Type a command or search...",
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
        "No admin panel here — just static pages and a hardened contact form.",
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
      role: "Türkiye'den Güvenlik Araştırmacısı.",
      taglinePrefix: "Açıkları",
      contactButton: "İletişim",
      internshipCallout: "siber güvenlik stajlarına açık",
      avatarAlt: "Efe KIRBAŞ @efek — Güvenlik Araştırmacısı",
      avatarAria: "Efe KIRBAŞ profil fotoğrafı",
      breakHeart: "Kalbi kır",
      restoreHeart: "Kalbi onar",
    },
    cves: {
      publishedCount: (count) => `${count} Yayında`,
      graph3d: "3D Grafik",
      writeup: "İnceleme",
      severity: {
        CRITICAL: "KRİTİK",
        HIGH: "YÜKSEK",
        MEDIUM: "ORTA",
      },
      orangeUnlockedTitle: "CVE-2026-EFEK · CVSS 10.0",
      orangeUnlockedDesc:
        "Turuncu mod açıldı. Eski haline dönmek için CVE logosuna tekrar tıklayın.",
      orangeRevertedTitle: "Gizli moda dönüldü.",
      orangeRevertedDesc: "Varsayılan tema geri yüklendi.",
    },
    cveGraph: {
      ariaLabel: "Etkileşimli 3D CVE Grafiği",
      title: "CVE Grafiği",
      stats: (cves, vendors) => `${cves} CVE · ${vendors} Üretici`,
      loading: "3D grafik yükleniyor...",
      reset: "Sıfırla",
      resetTitle: "Görünümü sıfırla",
      closeDetails: "CVE detaylarını kapat",
      hintMobile: "Sürükle · Yakınlaştır · Dokun",
      hintDesktop: "Sürükle · Yakınlaştır · Tıkla",
      hubSubtitle: (count) => `${count} Yayında CVE`,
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
        "Cloud & AI": "Bulut & YZ",
      },
    },
    repositories: {
      sectionTitle: "Projeler",
      viewMore: "Tümünü Gör",
      archived: "ARŞİVLENDİ",
    },
    social: {
      sectionTitle: "Sosyal Medya",
      empty: "Henüz içerik yok.",
    },
    experiences: {
      sectionTitle: "Deneyim",
      empty: "Henüz içerik yok.",
      present: "GÜNCEL",
      roles: {
        "IT Field Support Intern": "BT Saha Destek Stajyeri",
      },
    },
    certificates: {
      sectionTitle: "Sertifikalar",
      empty: "Henüz içerik yok.",
    },
    animes: {
      sectionTitle: "Son İzlenen Animeler",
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
            "Web ve API güvenliği, kimlik doğrulama ve kriptografi zafiyetleri, TLS/SSH yanlış yapılandırmaları, bulut IAM ve yapay zeka/MCP araçları. Yayınlanan bildirimlerim PayTR, HAVELSAN, Trendyol ve Wiro AI ürünlerini kapsıyor.",
        },
        {
          question: "Zafiyet bildirim süreçlerini nasıl yürütüyorsun?",
          answer:
            "Her bulgu önce koordineli bildirim kapsamında yalnızca üreticiyle gizli olarak paylaşılır; yama yayınlandıktan veya üretici onayı alındıktan sonra kamuya açıklanır.",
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
      placeholder: "Komut yazın veya arayın...",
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
        sudoDesc:
          "efek, sudoers dosyasında değil. Bu olay raporlanacaktır.",
        flagDesc: "Bayrak kopyalandı. curl -I https://efek.me komutunu da deneyin.",
        coffeeTitle: "HTTP 418 · Ben bir çaydanlığım",
        coffeeDesc:
          "Kahve demlemeyi reddediyorum (RFC 2324). /coffee sayfasını açın veya curl -i efek.me/coffee çalıştırın.",
      },
    },
    notFound: {
      title: "Sayfa Bulunamadı",
      backHome: "Ana Sayfaya Dön",
      readWriteups: "Yazıları Oku",
      envMessage: "Güzel deneme. Burada sızmış gizli bilgi veya .env dosyası yok.",
      wpMessage:
        "Next.js portfolyosunda WordPress mi? Kelime listenizi boşa harcamayın.",
      adminMessage:
        "Burada yönetim paneli yok — sadece statik sayfalar ve güvenli bir iletişim formu.",
      flagMessage:
        "Yaklaştın ama burada değil. DevTools'a bak veya curl -I efek.me çalıştır.",
      defaultMessage:
        "Bu sayfa mevcut değil. Fuzzing yapıyorsan DevTools'a veya HTTP yanıt başlıklarına göz at.",
    },
    avatarRain: {
      reducedTitle: "Şimdiki gün, şimdiki zaman.",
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
  if (locale !== "tr") return description;
  return repoDescriptionsTr[name.toLowerCase()] ?? description;
}

export function getLocalizedArticleListing(
  slug: string,
  fallback: { title: string; description: string; tag?: string },
  locale: Locale,
): { title: string; description: string; tag?: string } {
  if (locale !== "tr") return fallback;
  const tr = articleListingTr[slug];
  if (!tr) return fallback;
  return {
    title: tr.title,
    description: tr.description,
    tag: tr.tag ?? fallback.tag,
  };
}
