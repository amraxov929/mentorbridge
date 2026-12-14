# MentorBridge - VS Code Kurulum Rehberi

## Dosya Yapisi
```
mentorbridge/
├── index.html      ← Ana HTML dosyasi
├── style.css       ← Tum stiller
├── app.js          ← Tum JavaScript / veritabani
├── .vscode/
│   ├── settings.json
│   └── extensions.json
└── README.md
```

## VS Code'da Calistirma

### 1. Adim - Klasoru Ac
VS Code'u ac → File → Open Folder → "mentorbridge" klasorunu sec

### 2. Adim - Live Server Yukle
Sol taraftaki Extensions panelini ac (Ctrl+Shift+X)
Arama kutusuna "Live Server" yaz
"Live Server" by Ritwick Dey → Install

### 3. Adim - Calistir
index.html dosyasina sag tik → "Open with Live Server"
VEYA sag alt kosedeki "Go Live" butonuna tikla

Tarayici otomatik acilir: http://127.0.0.1:5500

## Demo Giris Bilgileri
- Admin    : admin / admin
- Ogretmen : ayse.kaya@uni.edu.tr / kaya123
- Ogrenci  : ali.yilmaz@std.uni.edu.tr / ali123

## Notlar
- Veriler tarayicinin localStorage'inda saklanir
- Sayfa ilk acildiginda 5000+ kayit otomatik yuklenir
- Live Server olmadan direkt index.html acarsaniz calisir AMA
  localStorage bazi tarayicilarda file:// protokolunde calismaz
  Bu yuzden Live Server kullanmak onerilir
