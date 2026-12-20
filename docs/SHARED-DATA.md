# Общие демо-данные из ZAPFZONE Control Center

Сайт может читать демо-данные админки https://ivanex020.github.io/zapfzone-admin/ (тот же браузер, тот же origin).

- `zz-shared.js` — общий модуль данных (копия из `zapfzone-admin/shared/zz-shared.js`).
- `zz-adapter.js` — применяет данные к сайту: пиво («Bierwelt»), киоск, акции и события в «Aktionen», тексты hero, видимость разделов, контакт, анонс, уведомления.

Без данных админки (или если они повреждены) сайт работает точно как раньше.
Адаптер не пишет ключи сайта (`zapfzone_demo_v2`, `zapfzone-xp`, `zapfzone-fav`, `zapfzone-best`, `zapfzone-quizbest`, `zapfzone-age-confirmed`).

Изменения в `index.html`: подключение двух скриптов, одна строка `ZZWeb.registerKiosk(...)` в скрипте киоска, показ цены в карточке киоска, если цена задана.

Это демо: нет бэкенда, нет синхронизации между устройствами. Контракт данных: `zapfzone-admin/docs/DATA-CONTRACT.md`.
