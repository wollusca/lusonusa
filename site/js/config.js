// Site settings in one place. Change values here, not in the page code.

export const WHATSAPP_NUMBER = '351930534440'; // TO CONFIRM: the old app.js still marks this "Replace with actual number"

export const LANGS = ['en', 'pt', 'id'];
export const LANG_STORAGE_KEY = 'lusonusa_lang'; // same key as the live site and the guides, so the choice carries over

// Each side of the bridge is addressed in its audience's language.
export const SIDE_LANG = { luso: 'pt', nusa: 'id' };

// The two towers, for sunrise and sunset (js/sun.js). Degrees, east positive.
export const PLACES = {
  lisbon: { lat: 38.7223, lon: -9.1393, zone: 'Europe/Lisbon' },
  jakarta: { lat: -6.2088, lon: 106.8456, zone: 'Asia/Jakarta' },
};

// Office hours, fixed in Lisbon time. The Jakarta (WIB) times are worked out from these, so they
// follow Portugal's clock changes. TO CONFIRM: are the Lisbon hours the fixed ones?
export const HOURS = {
  zone: 'Europe/Lisbon',
  otherZone: 'Asia/Jakarta',
  days: [1, 2, 3, 4, 5], // Mon–Fri (ISO: 1 = Monday)
  open: [10, 0],
  close: [16, 0],
  // Breaks inside working hours: closed, "back soon". Times in Lisbon.
  breaks: [{ from: [12, 30], to: [13, 30] }],
  // Portuguese national holidays (closed). TO CONFIRM: also Lisbon's 13 June? Indonesian holidays?
  holidays: [
    '2026-01-01', '2026-04-03', '2026-04-25', '2026-05-01', '2026-06-04', '2026-06-10', '2026-08-15',
    '2026-10-05', '2026-11-01', '2026-12-01', '2026-12-08', '2026-12-25',
    '2027-01-01', '2027-03-26', '2027-04-25', '2027-05-01', '2027-05-27', '2027-06-10', '2027-08-15',
    '2027-10-05', '2027-11-01', '2027-12-01', '2027-12-08', '2027-12-25',
  ],
};
