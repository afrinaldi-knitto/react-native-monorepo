export const DUMMY_NOTIFICATION_IMAGE_URL =
  'https://picsum.photos/800/400';

export const DUMMY_CHAT_SENDER_NAME = 'Budi Santoso';
export const DUMMY_CHAT_SENDER_ID = 'dummy-sender-budi';
export const DUMMY_CHAT_SELF_NAME = 'Saya';
export const DUMMY_CHAT_SELF_ID = 'dummy-self';

export const DUMMY_CHAT_MESSAGES = [
  'Halo, apa kabar?',
  'Bisa bantu cek status orderan hari ini?',
  'Kalau ada update, kabari ya.',
] as const;

export const DUMMY_INBOX_LINES = [
  'Order #1024 siap diproses',
  'Stok kain biru menipis',
  'Meeting produksi jam 14:00',
  'Invoice #889 sudah dibayar',
] as const;

export const DUMMY_BIG_TEXT =
  'Ini contoh notifikasi Big Text. Teks panjang akan terlihat penuh saat notifikasi di-expand. Cocok untuk pengumuman, ringkasan laporan, atau deskripsi yang tidak muat di satu baris.';

export const TEXT_DUMMY_REPLY_SENT = (message: string) =>
  `Dummy: pesan terkirim — "${message}"`;

export const TEXT_DUMMY_ACTION_ACCEPT = 'Dummy: Accept ditekan';
export const TEXT_DUMMY_ACTION_DECLINE = 'Dummy: Decline ditekan';
