// All page text in English, Portuguese (Portugal) and Indonesian.
// Keys must match across the three languages (checked by tests/strings.test.mjs).
//
// Sources:
//  - "live": copied from the current site (app.js), all three languages as they are there.
//  - "draft": new text written for the redesign; PT and ID need a native check before launch.
// DRAFT lists every draft key so nothing new slips through unreviewed.

export const DRAFT = [
  'nav.guides', 'nav.menu', 'lang.label',
  'hero.eyebrow', 'hero.title', 'hero.lede', 'hero.cta', 'hero.cta.luso', 'hero.cta.nusa', 'hero.more',
  'side.luso.route', 'side.nusa.route', 'side.luso.title', 'side.nusa.title', 'side.tabs', 'svc.hint', 'swipe.hint',
  'hero.pt.1', 'hero.pt.2', 'hero.pt.3', 'side.luso.who', 'side.luso.to', 'side.nusa.who', 'side.nusa.to',
  'clock.lisbon', 'clock.jakarta', 'status.open', 'status.closed', 'status.break', 'status.today', 'status.unknown',
  'wa.general', 'wa.luso', 'wa.nusa',
  'steps.title', 'prices.title',
];

export const STRINGS = {
  en: {
    'nav.services': 'Services', 'nav.process': 'Process', 'nav.team': 'Team', 'nav.guides': 'Guides', 'nav.contact': 'Contact',
    'nav.menu': 'Menu', 'lang.label': 'Language',

    'hero.eyebrow': 'Advisory between Portugal and Indonesia',
    'hero.title': 'Two countries, one desk in between.',
    'hero.lede': 'We help Portuguese companies set up in Indonesia, and Indonesians build a life in Portugal. Paperwork, banking and someone on the ground, in English, Portuguese and Indonesian.',
    'hero.cta': 'Message us on WhatsApp',
    'hero.cta.luso': 'Message us about Indonesia',
    'hero.cta.nusa': 'Message us about Portugal',
    'hero.more': 'How we work',

    'side.luso.route': 'PT → ID', 'side.nusa.route': 'ID → PT',
    'side.luso.title': 'For Portuguese companies going to Indonesia',
    'side.nusa.title': 'For Indonesians living in, or moving to, Portugal',
    'side.luso.sub': 'Connecting Portuguese business to the Indonesian market.',
    'side.nusa.sub': 'Trusted solutions for Indonesians in Portugal.',
    'side.tabs': 'Choose a side',
    'hero.pt.1': 'Business', 'hero.pt.2': 'Paperwork', 'hero.pt.3': 'Accompaniment',
    'side.luso.who': 'Portuguese companies', 'side.luso.to': 'going to Indonesia',
    'side.nusa.who': 'Indonesians', 'side.nusa.to': 'moving to Portugal',
    'svc.hint': 'Tap a service: WhatsApp opens with it already written.',
    'swipe.hint': 'Swipe for the other side',

    'svc.luso.1': 'Product Sourcing from Indonesia',
    'svc.luso.2': 'Company Setup in Indonesia (PT PMA) & Taxes',
    'svc.luso.3': 'Company Verification & Fraud Prevention',
    'svc.luso.4': 'Export-Import & Trade Compliance',
    'svc.luso.5': 'Indonesia Visa & KITAS Advisory',
    'svc.nusa.1': 'Bureaucracy & AIMA (NIF, NISS, Bank)',
    'svc.nusa.2': 'Business & Legal Documents',
    'svc.nusa.3': 'Students & Accommodation Search',
    'svc.nusa.4': 'Local Guide & Travel Suggestions',
    'svc.nusa.5': 'Rental Cars & Hotel Logistics',

    'clock.lisbon': 'Lisbon', 'clock.jakarta': 'Jakarta',
    'status.open': 'Open now, until {lis} Lisbon / {jkt} Jakarta',
    'status.closed': 'Closed now. We open {day} at {lis} Lisbon / {jkt} Jakarta',
    'status.break': 'Lunch break, back soon: {lis} Lisbon / {jkt} Jakarta',
    'status.today': 'today',
    'status.unknown': 'Mon–Fri, 10:00–16:00 Lisbon time (break 12:30–13:30)',

    'wa.general': 'Hello LUSONUSA, my name is [name]. I would like some help with: ',
    'wa.luso': 'Hello LUSONUSA, my name is [name]. My company is looking at Indonesia and I would like some help with: ',
    'wa.nusa': 'Hello LUSONUSA, my name is [name]. I am Indonesian, in Portugal, and I would like some help with: ',

    'steps.title': 'How we work',
    'workflow.s1.badge': '100% Free & Open', 'workflow.s1.title': 'Tell Us Your Challenge',
    'workflow.s1.desc': 'Send a quick WhatsApp message detailing your goals. No fees, no obligations—just a friendly team ready to listen.',
    'workflow.s2.badge': '1–2 Days Research', 'workflow.s2.title': 'We Prepare Your Options',
    'workflow.s2.desc': 'Before we talk, our team takes 1–2 days to analyze legal rules and prepare concrete, actionable steps for your case.',
    'workflow.s3.badge': 'Complimentary 1-on-1', 'workflow.s3.title': 'Initial Strategic Call',
    'workflow.s3.desc': 'A focused 1-on-1 consultation to explore your roadmap. Simple cases receive step-by-step guidance completely free.',
    'workflow.s4.badge': 'Clear Upfront Pricing', 'workflow.s4.title': 'Tailored Representation',
    'workflow.s4.desc': 'Need hands-on help? We offer flexible assistance—from document notarization to on-the-ground support—with all fees agreed upfront.',

    'prices.title': 'What it costs',
    'pathway.p1.name': 'Free Community Advice', 'pathway.p1.price': '€0 • Free Consultation',
    'pathway.p1.desc': 'Basic questions & general guidance answered during the free call. Perfect if you can handle filings yourself.',
    'pathway.p2.name': 'Document & Report Prep', 'pathway.p2.price': 'Fixed Transparent Fee',
    'pathway.p2.desc': 'Legalized translations (Notary), NIF/NISS setups, business roadmaps, and custom compliance reports.',
    'pathway.p3.name': 'In-Person Ground Accompaniment', 'pathway.p3.price': '€15 – €30 / hour or Fixed Package',
    'pathway.p3.desc': 'In-person attendance for AIMA appointments, Bank visits, PT PMA corporate setups, or bilingual local field accompaniment.',
  },

  pt: {
    'nav.services': 'Serviços', 'nav.process': 'Processo', 'nav.team': 'Equipa', 'nav.guides': 'Guias', 'nav.contact': 'Contacto',
    'nav.menu': 'Menu', 'lang.label': 'Idioma',

    'hero.eyebrow': 'Consultoria entre Portugal e a Indonésia',
    'hero.title': 'Dois países, uma secretária no meio.',
    'hero.lede': 'Ajudamos empresas portuguesas a instalar-se na Indonésia, e indonésios a construir a vida em Portugal. Papelada, bancos e alguém no terreno, em inglês, português e indonésio.',
    'hero.cta': 'Fale connosco no WhatsApp',
    'hero.cta.luso': 'Fale connosco sobre a Indonésia',
    'hero.cta.nusa': 'Fale connosco sobre Portugal',
    'hero.more': 'Como trabalhamos',

    'side.luso.route': 'PT → ID', 'side.nusa.route': 'ID → PT',
    'side.luso.title': 'Para empresas portuguesas que vão para a Indonésia',
    'side.nusa.title': 'Para indonésios que vivem ou se mudam para Portugal',
    'side.luso.sub': 'Conectando negócios portugueses ao mercado indonésio.',
    'side.nusa.sub': 'Soluções de confiança para indonésios em Portugal.',
    'side.tabs': 'Escolha um lado',
    'hero.pt.1': 'Negócios', 'hero.pt.2': 'Papelada', 'hero.pt.3': 'Acompanhamento',
    'side.luso.who': 'Empresas portuguesas', 'side.luso.to': 'a caminho da Indonésia',
    'side.nusa.who': 'Indonésios', 'side.nusa.to': 'a mudar-se para Portugal',
    'svc.hint': 'Toque num serviço: o WhatsApp abre com ele já escrito.',
    'swipe.hint': 'Deslize para o outro lado',

    'svc.luso.1': 'Procura de Produtos e Fornecedores na Indonésia',
    'svc.luso.2': 'Abertura de Empresa na Indonésia (PT PMA) & Impostos',
    'svc.luso.3': 'Verificação de Empresa & Prevenção de Burlas',
    'svc.luso.4': 'Exportação-Importação & Conformidade Comercial',
    'svc.luso.5': 'Consultoria de Vistos e KITAS para a Indonésia',
    'svc.nusa.1': 'Burocracia & AIMA (NIF, NISS, Banco)',
    'svc.nusa.2': 'Documentos Empresariais & Legais',
    'svc.nusa.3': 'Estudantes & Procura de Alojamento',
    'svc.nusa.4': 'Guia Local & Sugestões de Viagem',
    'svc.nusa.5': 'Carro de Aluguer & Logística de Hotéis',

    'clock.lisbon': 'Lisboa', 'clock.jakarta': 'Jacarta',
    'status.open': 'Aberto agora, até às {lis} em Lisboa / {jkt} em Jacarta',
    'status.closed': 'Fechado agora. Abrimos {day} às {lis} em Lisboa / {jkt} em Jacarta',
    'status.break': 'Pausa para almoço, voltamos já: {lis} em Lisboa / {jkt} em Jacarta',
    'status.today': 'hoje',
    'status.unknown': 'Seg–Sex, 10:00–16:00 hora de Lisboa (pausa 12:30–13:30)',

    'wa.general': 'Olá LUSONUSA, o meu nome é [nome]. Gostaria de ajuda com: ',
    'wa.luso': 'Olá LUSONUSA, o meu nome é [nome]. A minha empresa está a olhar para a Indonésia e gostaria de ajuda com: ',
    'wa.nusa': 'Olá LUSONUSA, o meu nome é [nome]. Sou indonésio, estou em Portugal, e gostaria de ajuda com: ',

    'steps.title': 'Como trabalhamos',
    'workflow.s1.badge': '100% Grátis & Aberto', 'workflow.s1.title': 'Partilhe o Seu Desafio',
    'workflow.s1.desc': 'Envie uma mensagem rápida pelo WhatsApp. Sem custos ou compromisso—apenas uma equipa pronta para escutar.',
    'workflow.s2.badge': '1–2 Dias de Análise', 'workflow.s2.title': 'Preparamos o Seu Caso',
    'workflow.s2.desc': 'Antes da conversa, analisamos o seu caso durante 1–2 dias para pesquisar requisitos legais e soluções concretas.',
    'workflow.s3.badge': 'Sessão 1-on-1 Gratuita', 'workflow.s3.title': 'Discussão Estratégica',
    'workflow.s3.desc': 'Uma consulta focada para explorar o seu plano. Casos simples recebem um guia passo a passo sem qualquer custo.',
    'workflow.s4.badge': 'Preços Transparentes', 'workflow.s4.title': 'Acompanhamento Técnico',
    'workflow.s4.desc': 'Precisa de apoio presencial? Oferecemos apoio flexível—desde traduções notariadas até apoio presencial—com taxas claras.',

    'prices.title': 'Quanto custa',
    'pathway.p1.name': 'Aconselhamento Comunitário Grátis', 'pathway.p1.price': '€0 • Consulta Gratuita',
    'pathway.p1.desc': 'Dúvidas básicas e orientação geral explicadas na consulta grátis. Ideal se puder tratar dos processos autonomamente.',
    'pathway.p2.name': 'Preparação de Documentos e Relatórios', 'pathway.p2.price': 'Taxa Fixa Transparente',
    'pathway.p2.desc': 'Traduções legalizadas no Cartório, NIF/NISS, planos de negócios e relatórios de conformidade.',
    'pathway.p3.name': 'Acompanhamento Presencial', 'pathway.p3.price': '€15 – €30 / hora ou Pacote Fixo',
    'pathway.p3.desc': 'Presença física na AIMA, visitas a Bancos, abertura de empresas PT PMA ou acompanhamento bilingue no terreno.',
  },

  id: {
    'nav.services': 'Layanan', 'nav.process': 'Proses', 'nav.team': 'Tim', 'nav.guides': 'Panduan', 'nav.contact': 'Kontak',
    'nav.menu': 'Menu', 'lang.label': 'Bahasa',

    'hero.eyebrow': 'Konsultan antara Portugal dan Indonesia',
    'hero.title': 'Dua negara, satu meja di tengah.',
    'hero.lede': 'Kami membantu perusahaan Portugal membuka usaha di Indonesia, dan WNI membangun hidup di Portugal. Dokumen, perbankan, dan pendamping di lapangan, dalam bahasa Inggris, Portugis, dan Indonesia.',
    'hero.cta': 'Hubungi kami via WhatsApp',
    'hero.cta.luso': 'Tanya kami soal Indonesia',
    'hero.cta.nusa': 'Tanya kami soal Portugal',
    'hero.more': 'Cara kami bekerja',

    'side.luso.route': 'PT → ID', 'side.nusa.route': 'ID → PT',
    'side.luso.title': 'Untuk perusahaan Portugal yang masuk ke Indonesia',
    'side.nusa.title': 'Untuk WNI yang tinggal atau pindah ke Portugal',
    'side.luso.sub': 'Menghubungkan bisnis Portugis ke pasar Indonesia.',
    'side.nusa.sub': 'Solusi terpercaya untuk WNI di Portugal.',
    'side.tabs': 'Pilih sisi',
    'hero.pt.1': 'Bisnis', 'hero.pt.2': 'Dokumen', 'hero.pt.3': 'Pendampingan',
    'side.luso.who': 'Perusahaan Portugal', 'side.luso.to': 'yang masuk ke Indonesia',
    'side.nusa.who': 'WNI', 'side.nusa.to': 'yang pindah ke Portugal',
    'svc.hint': 'Ketuk layanan: WhatsApp terbuka dengan pesan yang sudah terisi.',
    'swipe.hint': 'Geser ke sisi lainnya',

    'svc.luso.1': 'Pencarian Produk & Supplier di Indonesia',
    'svc.luso.2': 'Pendirian PT PMA di Indonesia & Pajak',
    'svc.luso.3': 'Verifikasi Perusahaan & Pencegahan Penipuan',
    'svc.luso.4': 'Ekspor-Impor & Kepatuhan Perdagangan',
    'svc.luso.5': 'Konsultasi Visa & KITAS Indonesia',
    'svc.nusa.1': 'Birokrasi & AIMA (NIF, NISS, Bank)',
    'svc.nusa.2': 'Dokumen Bisnis & Legalitas',
    'svc.nusa.3': 'Mahasiswa & Pencarian Akomodasi',
    'svc.nusa.4': 'Panduan Tour Lokal & Rekomendasi Wisata',
    'svc.nusa.5': 'Sewa Mobil & Logistik Hotel',

    'clock.lisbon': 'Lisboa', 'clock.jakarta': 'Jakarta',
    'status.open': 'Buka sekarang, sampai {lis} Lisboa / {jkt} WIB',
    'status.closed': 'Sedang tutup. Kami buka {day} pukul {lis} Lisboa / {jkt} WIB',
    'status.break': 'Istirahat makan siang, segera kembali: {lis} Lisboa / {jkt} WIB',
    'status.today': 'hari ini',
    'status.unknown': 'Sen–Jum, 10:00–16:00 waktu Lisboa (istirahat 12:30–13:30)',

    'wa.general': 'Halo LUSONUSA, nama saya [nama]. Saya ingin dibantu soal: ',
    'wa.luso': 'Halo LUSONUSA, nama saya [nama]. Perusahaan saya sedang menjajaki Indonesia dan saya ingin dibantu soal: ',
    'wa.nusa': 'Halo LUSONUSA, nama saya [nama]. Saya WNI di Portugal dan ingin dibantu soal: ',

    'steps.title': 'Cara kami bekerja',
    'workflow.s1.badge': '100% Gratis & Terbuka', 'workflow.s1.title': 'Ceritakan Tantangan Anda',
    'workflow.s1.desc': 'Kirim pesan singkat via WhatsApp mengenai kebutuhan Anda. Tanpa biaya atau komitmen—kami siap mendengarkan.',
    'workflow.s2.badge': '1–2 Hari Riset Legal', 'workflow.s2.title': 'Kami Siapkan Solusinya',
    'workflow.s2.desc': 'Sebelum berdiskusi, tim kami meluangkan 1–2 hari untuk mempelajari aturan hukum dan menyiapkan langkah konkret.',
    'workflow.s3.badge': 'Sesi 1-on-1 Bebas Biaya', 'workflow.s3.title': 'Diskusi Strategis Awal',
    'workflow.s3.desc': 'Konsultasi terfokus 1-on-1 untuk memilih jalur terbaik. Masalah sederhana kami berikan panduan mandiri gratis.',
    'workflow.s4.badge': 'Biaya Jelas di Awal', 'workflow.s4.title': 'Pendampingan Terukur',
    'workflow.s4.desc': 'Butuh bantuan langsung? Kami hadirkan layanan fleksibel—dari penerjemahan notaris hingga pengawalan lapangan.',

    'prices.title': 'Biaya',
    'pathway.p1.name': 'Bimbingan Komunitas Gratis', 'pathway.p1.price': '€0 • Konsultasi Gratis',
    'pathway.p1.desc': 'Pertanyaan dasar & panduan umum dijawab saat konsultasi gratis. Cocok jika Anda ingin mengurus dokumen sendiri.',
    'pathway.p2.name': 'Legalisasi Dokumen & Laporan', 'pathway.p2.price': 'Biaya Paket Transparan',
    'pathway.p2.desc': 'Penerjemahan terlegalisasi Notaris, pembuatan NIF/NISS, peta bisnis, dan laporan kepatuhan.',
    'pathway.p3.name': 'Pendampingan Lapangan', 'pathway.p3.price': '€15 – €30 / jam atau Paket Fiks',
    'pathway.p3.desc': 'Pendampingan fisik di kantor AIMA, Bank, pendirian PT PMA, atau pendamping lapangan bilingual.',
  },
};

/** Text for `key` in `lang`, falling back to English; `{name}` placeholders are filled from `vars`. */
export function t(lang, key, vars = {}) {
  const s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
}
