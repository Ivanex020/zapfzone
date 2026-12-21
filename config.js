/* ZAPFZONE Website · settings
 * ------------------------------------------------------------
 * Diese Datei ist die einzige Stelle, an der echte Betriebsdaten
 * eingetragen werden. Alles, was hier "null" ist, wird auf der
 * Website NICHT angezeigt (keine erfundenen Angaben).
 * Bearbeiten direkt auf GitHub: Datei öffnen → Stift-Symbol → speichern.
 * Die Seite übernimmt die Werte nach dem nächsten Laden.
 */
window.ZZ_CONFIG = {
  /* Web-App (Ziel aller "App öffnen"-Buttons und des QR-Codes über /go/) */
  appUrl: "https://ivanex020.github.io/zapfzone-app/",

  /* Offizielle Store-Links, sobald die App veröffentlicht ist, z. B.
     "https://apps.apple.com/de/app/…" bzw. "https://play.google.com/store/apps/details?id=…" */
  appStore: null,
  googlePlay: null,

  /* Kontakt – nur bestätigte Angaben eintragen */
  email: null,            /* z. B. "hallo@deine-domain.de" → Kontaktformular wird aktiv */
  phone: null,            /* z. B. "+49 531 1234567" */

  /* Standort Braunschweig – erst nach Bestätigung eintragen */
  address: null,          /* z. B. { street: "Musterstraße 1", zip: "38100", city: "Braunschweig" } */
  geo: null,              /* z. B. { lat: 52.2647, lon: 10.5236 } → Karte (OpenStreetMap) */
  hours: null,            /* z. B. { de: "Mo–Sa 08:00–22:00", en: "Mon–Sat 8 am–10 pm", uk: "Пн–Сб 08:00–22:00", ru: "Пн–Сб 08:00–22:00" } */
  openingDate: { de: "30.03.2029", en: "30 March 2029", uk: "30.03.2029", ru: "30.03.2029" },  /* Ivan, Sprint-Brief 2026-12-20: geplante Eröffnung */

  /* Social Media – nur echte Profile */
  instagram: null,
  tiktok: null,
  facebook: null,

  /* Status der Services: "live" = läuft, "soon" = startet bald, "planned" = in Vorbereitung */
  services: {
    kiosk: "soon",
    app: "live",
    onlineShop: "planned",
    pickup: "planned",
    delivery: "planned",
    shipping: "planned"
  },

  /* Angaben für das Impressum (Pflicht vor dem offiziellen Start) */
  legal: null             /* z. B. { name: "Vorname Nachname", company: "ZAPFZONE", street: "…", zip: "…", city: "Braunschweig", email: "…", phone: "…", vat: null } */
};
