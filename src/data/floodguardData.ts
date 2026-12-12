export type AlertLevel = 'SAFE' | 'WATCH' | 'EVACUATE';

export const APK_DOWNLOAD_URL =
  'https://github.com/PROJECT0SADANAND/Flood-APK/releases/download/version1/app-release.apk';
export const QR_IMAGE_SRC = '/assets/aistudio/Untitled_07dd2120.png';

export interface AlertConfig {
  level: AlertLevel;
  title: string;
  description: string;
  roofValue: string;
  landValue: string;
  roofPct: string;
  landPct: string;
  ttsUtterance: string;
}

export const ALERT_CONFIGS: Record<AlertLevel, AlertConfig> = {
  SAFE: {
    level: 'SAFE',
    title: 'SAFE',
    description: 'All water level sensors reporting normal parameters.',
    roofValue: '12.4 m',
    landValue: '18.2 m',
    roofPct: '24%',
    landPct: '32%',
    ttsUtterance: 'FloodGuard Safe. Water levels are normal so you can continue your work.',
  },
  WATCH: {
    level: 'WATCH',
    title: 'WATCH',
    description: 'Water level is rising — keep an eye on it and prepare for flood.',
    roofValue: '42.0 m',
    landValue: '68.5 m',
    roofPct: '58%',
    landPct: '68%',
    ttsUtterance: 'FloodGuard Watch. Water level is rising, keep an eye on it and prepare for flood.',
  },
  EVACUATE: {
    level: 'EVACUATE',
    title: 'EVACUATE',
    description: 'Very high chances for flood — evacuate to higher altitudes.',
    roofValue: '118.0 m',
    landValue: '145.6 m',
    roofPct: '92%',
    landPct: '96%',
    ttsUtterance: 'FloodGuard Evacuate. Very high flood risk. Move to higher altitudes immediately.',
  },
};

export interface TelemetrySample {
  roof: string;
  land: string;
  rPct: string;
  lPct: string;
  rssi: string;
}

export const TELEMETRY_SAMPLES: TelemetrySample[] = [
  { roof: '12.4 m', land: '18.2 m', rPct: '24%', lPct: '32%', rssi: 'RSSI -58 dBm' },
  { roof: '12.5 m', land: '18.1 m', rPct: '25%', lPct: '31%', rssi: 'RSSI -56 dBm' },
  { roof: '12.3 m', land: '18.3 m', rPct: '23%', lPct: '33%', rssi: 'RSSI -59 dBm' },
  { roof: '12.4 m', land: '18.4 m', rPct: '24%', lPct: '34%', rssi: 'RSSI -57 dBm' },
];

export interface HowItWorksStep {
  badge: string;
  shortTitle: string;
  title: string;
  description: string;
  stageTag: string;
  stageIcon: string;
  stageTitle: string;
  stageDesc: string;
  payload: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    badge: 'Pair',
    shortTitle: 'One tap to start Bluetooth service.',
    title: 'One tap to start Bluetooth service.',
    description:
      'Connects directly to your FloodGuard_ESP32 node and streams live payload status at the bottom of your screen.',
    stageTag: 'STEP 1 · BLUETOOTH SERVICE',
    stageIcon: 'bluetooth_connected',
    stageTitle: 'Connected to FloodGuard_ESP32',
    stageDesc: 'Live RSSI -58 dBm telemetry streaming with zero cloud latency.',
    payload: 'Last Payload: Connected to FloodGuard_ESP32',
  },
  {
    badge: 'Monitor',
    shortTitle: 'Dual-zone Roof & Land readings.',
    title: 'Dual-zone Roof & Land readings.',
    description:
      'Track both sensors side-by-side with clear NORMAL badges, meter values, and fill bars.',
    stageTag: 'STEP 2 · DUAL SENSORS',
    stageIcon: 'sensors',
    stageTitle: 'Roof: 12.4 m · Land: 18.2 m',
    stageDesc: 'Both water-level sensors report normal parameters with live progress bars.',
    payload: 'Last Payload: ROOF=12.4m | LAND=18.2m | OK',
  },
  {
    badge: 'Simulate & Act',
    shortTitle: 'Test TTS voice & read clear guidance.',
    title: 'Test TTS voice & read clear guidance.',
    description:
      'Tap SAFE, WATCH, or EVACUATE anytime to verify TTS audio and view step-by-step safety instructions.',
    stageTag: 'STEP 3 · TTS & GUIDANCE',
    stageIcon: 'campaign',
    stageTitle: 'Instant Voice & Action Guidance',
    stageDesc: 'Safe, Watch, and Evacuate triggers play TTS audio and display clear instructions.',
    payload: 'Last Payload: TTS_TEST [en-US] Ready · 0.2s',
  },
];

export const FIELD_EXPAND_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBronZyIPyaKzaqbyTWIJVHLgGq7jkJea5617JwT0HHJs667U9JwrzvlyAx0UJhX9TcNctl0YL8S9B1m5HP6lr_OkLmB0DTeZ3XwxGSwsvCHPCxiRc4y0dRG2e-eLUSHu5KvcLTGq7mgIaqYdLRXJaqoWA3njomydm8jtUG4FBuiQFAxIkjlF3ZVkqjcfEioZF5ieC_J0x9BxjV4KPA7RU7Hfw0DP4tBC6JwPU-adlaoPhXUgHWiFRnn_mnpFye';

export interface TelemetryTile {
  tag: string;
  title: string;
  sub: string;
  tone: 'safe' | 'watch' | 'danger' | 'blue';
  img: string;
}

const IMG_ROOF_SENSOR =
  'https://lh3.googleusercontent.com/aida/ALJJyrDBX5VQKdt531O5RLJpbQ6Hbz2YVTmgQiQgzUjNfV3LTaKREZzsHSfKBb713w2UW8kFglaGdr0Srnb5OOUCAOChNp9LVVtEVGtnS1C-bevdv1ouBXT6ycoASZJ5Blr9yF8N50PLgGn-67nPNVuT2uhUZgCeHfoLi42aim3MCKorBnnoiSzcTWFEeAR-5_J7z9D9GNlmmI-xIjqkp5BU1joPkn5CqxFKmkCCyPO76N_mjix7AP_WCmG8TIcr';
const IMG_ESP32_BOARD =
  'https://lh3.googleusercontent.com/aida/ALJJyrDDYRJFw9QvoN00P2jdOKbM2Kh_fkybjT7wvRyl1rnBhVi8GYEXALn2GMOlJC8lbo5p9GWaX-QE8R_BP1J7_Wu4fUYycppMkwH3GoP-FTD4_ZHRiriOhz6_qYitYhYq-ajVxpG_BazbSx5147xYp3DQ_5mLIK65FGlquEUPPKNvPGqw5SlVzkG1OLA891zcrg1va2Yz2pcsjtRkRWtLHgcYIF_1lS7nxQ6LtvJwWhq9W13ZlI7IyQGwaSOy';
const IMG_RIVER_GAUGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAB5jEy8g66UeGMCMeidGZykdt67lFzCk38DcJIebRXisNuCAgFD8K_PZ2qGMBQbVUR1GzkOEc9KFx9oVYhHQ2_PdkrUJKv5RzUm2lGmQZC-aIOlOqLP9986iRDTFlbRKYaYWLsXMZ-ehJf2Efh1W1ANNsVLqHeYLdaub21XBCyqFILXkEeNFHIkvifdgxp0eDxdPl1wvU6H2txo-7jxhz9hoCrJOwRGjSpMnxIFpOyBcd8lXrvypplpPUq';
const IMG_ANDROID_ALERT =
  'https://lh3.googleusercontent.com/aida/ALJJyrCa8qhujsF-4ZiCVGA-l63Sh36xwGfa3R9AwQ7QtkudjrFQzvaXIZ05ZVc5KGWa1HJWBuVVeyrQ1M79KsXKeWWlOKwWUrzriUfem93FHIOrqBJ3aaTOAwpp_GX7rTHkINAfArJmzketR8OGAfBjmnyXFIipH9HIpIFjgF3vhdxaC9PesQQ4DMJZfiolvcHk64MB-tsZwRfhIKvNVmdE8ry_KUwRbuPCc0EoY1H15a2qPNoJ6E3r9ItOuQ03vM0';
const IMG_DRAIN_CHANNEL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBRexKyGQ21PqBg6ZqTR7RBEp9yBNmfpGTBzHjHAeVJOraAdzM_tUoEPslRfsvcRkv0Rev3SfexlIJqbna5ApBecips5clr8PywGm-TRLYMnDIF8N_ztLMyJr7KjrIfexu1mG0hb6LIcfUb0zTjsbfDBxrZpVWfsUro9lNApSoRfTFrm7K3_LH-XiGO-_4wQejNNVek5XFUWRbiE97SraVPq87xqD0FBpPvCNMfDYceU6xzmcv7C7xJoTQD9Io';
const IMG_STORM_CLOUDS =
  'https://lh3.googleusercontent.com/aida/ALJJyrA5m4Kajbtve1IhQbuPPQ82SFBMceX5QSkutmXsm1IL9J5NzE4e0qypVEdL1tn4I-YZmQVoSASWVK8VdDWMCWqRjecqln99ubcvBnFs9BytmDSYMjCN-7JmTvZO6LCF8hUIipKFlEyE084rarhu0tHa5kgdjxI8gfy7q09c-zM2RDN9R6OAWsFd3h5lAYCKz0tTFJRxeMa48bzimPNfRVnvVQ78exiKT-gujSmrv3GPhbA4aPia6nDtgU0zHQ';

export const TELEMETRY_WALL_ITEMS: TelemetryTile[] = [
  { tag: 'ROOF SENSOR', title: '12.4 m', sub: 'Normal drainage flow', tone: 'safe', img: IMG_ROOF_SENSOR },
  { tag: 'BLUETOOTH', title: 'FloodGuard_ESP32', sub: 'RSSI -58 dBm · Connected', tone: 'blue', img: IMG_ESP32_BOARD },
  { tag: 'LAND LEVEL', title: '18.2 m', sub: 'Stable ground reading', tone: 'safe', img: IMG_RIVER_GAUGE },
  { tag: 'ALERT STATE', title: 'SAFE', sub: 'Water levels normal — continue work', tone: 'safe', img: IMG_ANDROID_ALERT },
  { tag: 'VOICE TTS', title: '0.2s Latency', sub: 'Offline Android speech engine', tone: 'blue', img: IMG_ANDROID_ALERT },
  { tag: 'WATCH RULE', title: 'Water Rising', sub: 'Prepare supplies & monitor channel', tone: 'watch', img: IMG_DRAIN_CHANNEL },
  { tag: 'EVACUATE', title: 'High Flood Risk', sub: 'Move to higher altitude immediately', tone: 'danger', img: IMG_STORM_CLOUDS },
  { tag: 'TELEMETRY', title: '100% Offline', sub: 'Zero Wi-Fi or cellular dependency', tone: 'blue', img: FIELD_EXPAND_IMAGE },
  { tag: 'PAYLOAD', title: '2.4 Hz Stream', sub: 'Continuous dual-channel packets', tone: 'safe', img: IMG_ESP32_BOARD },
  { tag: 'APK BUILD', title: 'v26.1 Android', sub: 'Material 3 · Light & Dark mode', tone: 'blue', img: IMG_ANDROID_ALERT },
  { tag: 'THRESHOLD', title: '45.0 m Watch', sub: 'Auto-escalates on rapid rise', tone: 'watch', img: IMG_RIVER_GAUGE },
  { tag: 'SIREN + TTS', title: 'Critical Alert', sub: 'Overrides silent mode on Evacuate', tone: 'danger', img: IMG_STORM_CLOUDS },
];

export interface LanguageProfile {
  idx: number;
  stepEyebrow: string;
  stepChip: string;
  stepTitle: string;
  stepDesc: string;
  stepActiveRing: string;
  stepEyebrowColor: string;
  stepChipClass: string;
  badge: string;
  eyebrow: string;
  status: string;
  message: string;
  dir: 'ltr' | 'rtl';
  roofLabel: string;
  landLabel: string;
  tts: string;
  ttsLang: string;
  counter: string;
  cardActive: string;
  accentBg: string;
  accentText: string;
  phoneCard: string;
  stageBg: string;
  glowBg: string;
}

export const LANGUAGE_PROFILES: LanguageProfile[] = [
  {
    idx: 0,
    stepEyebrow: '01 · ENGLISH',
    stepChip: 'en-US · en-IN',
    stepTitle: 'English',
    stepDesc: 'Clear flood alerts: "Water levels are normal so you can continue your work."',
    stepActiveRing: 'border-2 border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 shadow-sm',
    stepEyebrowColor: 'text-blue-700 dark:text-blue-300',
    stepChipClass: 'bg-blue-600 text-white',
    badge: 'English',
    eyebrow: 'OVERALL FLOOD LEVEL',
    status: 'SAFE',
    message: 'Water levels are normal so you can continue your work.',
    dir: 'ltr',
    roofLabel: 'Roof',
    landLabel: 'Land',
    tts: 'TTS Voice: en-US Ready',
    ttsLang: 'en-US',
    counter: '01 / 03',
    cardActive: 'border-2 border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 shadow-sm',
    accentBg: 'bg-blue-600',
    accentText: 'text-blue-600 dark:text-blue-400',
    phoneCard:
      'rounded-2xl border-2 border-blue-500/60 p-5 sm:p-6 text-center bg-blue-50/50 dark:bg-blue-950/25 transition-colors duration-300',
    stageBg:
      'relative w-full max-w-lg rounded-[2.25rem] bg-gradient-to-br from-blue-600/15 via-light-paper-2 to-sky-500/15 dark:from-blue-600/20 dark:via-dark-paper-2 dark:to-sky-500/20 border border-light-border dark:border-dark-border p-6 sm:p-10 flex flex-col items-center transition-colors duration-500 overflow-hidden',
    glowBg:
      'pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-blue-500/25 blur-3xl transition-colors duration-500',
  },
  {
    idx: 1,
    stepEyebrow: '02 · हिन्दी',
    stepChip: 'hi-IN · TTS',
    stepTitle: 'Hindi',
    stepDesc: 'हिन्दी अलर्ट: "जल स्तर सामान्य है, आप अपना काम जारी रख सकते हैं।"',
    stepActiveRing: 'border-2 border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 shadow-sm',
    stepEyebrowColor: 'text-amber-700 dark:text-amber-300',
    stepChipClass: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200',
    badge: 'हिन्दी',
    eyebrow: 'कुल बाढ़ स्तर',
    status: 'सुरक्षित',
    message: 'जल स्तर सामान्य है, आप अपना काम जारी रख सकते हैं।',
    dir: 'ltr',
    roofLabel: 'छत',
    landLabel: 'ज़मीन',
    tts: 'TTS आवाज़: hi-IN तैयार',
    ttsLang: 'hi-IN',
    counter: '02 / 03',
    cardActive: 'border-2 border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 shadow-sm',
    accentBg: 'bg-amber-600',
    accentText: 'text-amber-600 dark:text-amber-400',
    phoneCard:
      'rounded-2xl border-2 border-amber-500/60 p-5 sm:p-6 text-center bg-amber-50/50 dark:bg-amber-950/25 transition-colors duration-300',
    stageBg:
      'relative w-full max-w-lg rounded-[2.25rem] bg-gradient-to-br from-amber-500/15 via-light-paper-2 to-orange-500/15 dark:from-amber-500/20 dark:via-dark-paper-2 dark:to-orange-500/20 border border-light-border dark:border-dark-border p-6 sm:p-10 flex flex-col items-center transition-colors duration-500 overflow-hidden',
    glowBg:
      'pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-amber-500/25 blur-3xl transition-colors duration-500',
  },
  {
    idx: 2,
    stepEyebrow: '03 · বাংলা',
    stepChip: 'bn-IN · bn-BD',
    stepTitle: 'Bengali',
    stepDesc: 'বাংলা অ্যালার্ট: "জলের স্তর স্বাভাবিক আছে, আপনি আপনার কাজ চালিয়ে যেতে পারেন।"',
    stepActiveRing: 'border-2 border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm',
    stepEyebrowColor: 'text-emerald-700 dark:text-emerald-300',
    stepChipClass: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200',
    badge: 'বাংলা',
    eyebrow: 'সামগ্রিক বন্যার স্তর',
    status: 'নিরাপদ',
    message: 'জলের স্তর স্বাভাবিক আছে, আপনি আপনার কাজ চালিয়ে যেতে পারেন।',
    dir: 'ltr',
    roofLabel: 'ছাদ',
    landLabel: 'মাটি',
    tts: 'TTS ভয়েস: bn-IN প্রস্তুত',
    ttsLang: 'bn-IN',
    counter: '03 / 03',
    cardActive: 'border-2 border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm',
    accentBg: 'bg-emerald-600',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    phoneCard:
      'rounded-2xl border-2 border-emerald-500/60 p-5 sm:p-6 text-center bg-emerald-50/50 dark:bg-emerald-950/25 transition-colors duration-300',
    stageBg:
      'relative w-full max-w-lg rounded-[2.25rem] bg-gradient-to-br from-emerald-600/15 via-light-paper-2 to-teal-500/15 dark:from-emerald-600/20 dark:via-dark-paper-2 dark:to-teal-500/20 border border-light-border dark:border-dark-border p-6 sm:p-10 flex flex-col items-center transition-colors duration-500 overflow-hidden',
    glowBg:
      'pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-emerald-500/25 blur-3xl transition-colors duration-500',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Does FloodGuard work without internet or mobile data?',
    answer:
      'Yes. The Android app communicates directly with your FloodGuard_ESP32 hardware over Bluetooth, so alerts and TTS voice warnings still fire during power or cellular outages.',
    defaultOpen: true,
  },
  {
    question: 'What Android version is required for the APK?',
    answer:
      'FloodGuard v26.1 supports Android 8.0 (Oreo) and newer, including full support for Light Mode, Dark Mode, and background Bluetooth service monitoring.',
    defaultOpen: false,
  },
  {
    question: 'How do I test TTS voice and push notifications?',
    answer:
      'Inside the Controls & Testing panel, tap SAFE, WATCH, or EVACUATE to trigger a simulated TTS voice announcement, push notification, and on-screen safety guidance.',
    defaultOpen: false,
  },
];

export function speakFloodAlert(text: string, lang = 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}
