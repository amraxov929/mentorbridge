# MentorBridge — Sınıf Diyagramı

```mermaid
classDiagram
    direction TB

    class Kullanici {
        -id : string
        -name : string
        -surname : string
        -email : string
        -password : string
        -role : string
        -faculty : string
        -dept : string
        -createdAt : string
    }

    class Ogrenci {
        -id : string
        -name : string
        -surname : string
        -email : string
        -password : string
        -role : string = "student"
        -faculty : string
        -dept : string
        -grade : string
        -createdAt : string
        +mentorBul() void
        +randevuTalepEt(teacherId, date, time) void
        +mentorTalebiGonder(teacherId) void
        +taleplerimGoruntule() void
        +takvimGoruntule() void
    }

    class OgretimUyesi {
        -id : string
        -name : string
        -surname : string
        -email : string
        -password : string
        -role : string = "teacher"
        -title : string
        -faculty : string
        -dept : string
        -expertise : string
        -floor : string
        -room : string
        -createdAt : string
        +talebiKabulEt(mrId) void
        +talebiReddet(mrId) void
        +randevuOnayla(apId) void
        +randevuReddet(apId) void
        +ogrencileriGoruntule() void
        +takvimGoruntule() void
    }

    class Yonetici {
        -id : string = "u_admin"
        -name : string = "Admin"
        -email : string = "admin"
        -password : string = "admin"
        -role : string = "admin"
        +kullanicilariGoruntule() void
        +eslestirmeleriGoruntule() void
        +randevulariGoruntule() void
        +istatistikleriGoruntule() void
    }

    class MentorTalebi {
        -id : string
        -studentId : string
        -teacherId : string
        -status : string
        -createdAt : string
        +MentorTalebiListele() MentorTalebi[]
        +MentorTalebiOlustur(studentId, teacherId) MentorTalebi
        +MentorTalebiGuncelle(id, status) void
        +KabulEdilmisMentorBul(studentId) MentorTalebi
    }

    class Randevu {
        -id : string
        -studentId : string
        -teacherId : string
        -date : string
        -time : string
        -status : string
        -createdAt : string
        +RandevuListele() Randevu[]
        +RandevuOlustur(studentId, teacherId, date, time) Randevu
        +RandevuGuncelle(id, status) void
        +SlotDoluMu(teacherId, date, time) boolean
    }

    class DB {
        -_cache : object
        +_load(key) array
        +_save(key, value) void
        +getUsers() Kullanici[]
        +saveUsers(users) void
        +addUser(user) Kullanici
        +findByEmail(email) Kullanici
        +byId(id) Kullanici
        +getMR() MentorTalebi[]
        +saveMR(mrs) void
        +addMR(mr) MentorTalebi
        +updateMR(id, changes) void
        +acceptedMentorFor(studentId) MentorTalebi
        +getAP() Randevu[]
        +saveAP(aps) void
        +addAP(ap) Randevu
        +updateAP(id, changes) void
        +slotBooked(teacherId, date, time) boolean
        +seed() void
    }

    class Takvim {
        -year : int
        -month : int
        -selDate : string
        -selTime : string
        +renderCal(prefix, state) void
        +renderSlots(prefix, date) void
    }

    class Fakulte {
        -ad : string
        +bolumListele() string[]
    }

    class Bolum {
        -ad : string
        -fakulteAdi : string
    }

    class SaatSlotu {
        -saat : string
        -durum : string
        +saatler() string[]
    }

    class Bildirim {
        -mesaj : string
        -tip : string
        +goster(mesaj, tip) void
        +kaldir() void
    }

    class Modal {
        -id : string
        -baslik : string
        -icerik : string
        +ac(id) void
        +kapat(id) void
    }

    class AuthSistemi {
        -currentUser : Kullanici
        +girisYap(email, password) void
        +kayitOl(userData) void
        +cikisYap() void
        +sayfaGoster(pageId) void
    }

    class AdminTablo {
        -PAGE_SIZE : int = 50
        -_pages : object
        -_queries : object
        -_adminData : object
        +buildUserMap(users) object
        +filterAdminData(key) array
        +renderAdminTable(key) void
        +bindAdminControls() void
    }

    Kullanici <|-- Ogrenci : extends
    Kullanici <|-- OgretimUyesi : extends
    Kullanici <|-- Yonetici : extends

    Ogrenci "1" --> "0..*" MentorTalebi : gonderir
    OgretimUyesi "1" --> "0..*" MentorTalebi : alir
    Ogrenci "1" --> "0..*" Randevu : olusturur
    OgretimUyesi "1" --> "0..*" Randevu : yonetir

    MentorTalebi "0..1" --> "1" Ogrenci : studentId
    MentorTalebi "0..*" --> "1" OgretimUyesi : teacherId
    Randevu "0..*" --> "1" Ogrenci : studentId
    Randevu "0..*" --> "1" OgretimUyesi : teacherId

    DB "1" --> "0..*" Kullanici : yonetir
    DB "1" --> "0..*" MentorTalebi : yonetir
    DB "1" --> "0..*" Randevu : yonetir

    AuthSistemi "1" --> "1" DB : kullanir
    AuthSistemi "1" --> "1" Kullanici : currentUser

    AdminTablo "1" --> "1" DB : sorgular

    Takvim "1" --> "0..*" Randevu : goruntule
    Takvim "1" --> "0..*" SaatSlotu : icerir

    Fakulte "1" --> "1..*" Bolum : icerir
    OgretimUyesi "1" --> "1" Fakulte : aitOldugu
    Ogrenci "1" --> "1" Fakulte : aitOldugu

    Modal "1" --> "1" Randevu : randevuOnay
    Modal "1" --> "1" MentorTalebi : mentorOnay

    Bildirim ..> AuthSistemi : tetikler
    Bildirim ..> MentorTalebi : tetikler
    Bildirim ..> Randevu : tetikler
```

---

## İlişki Açıklamaları

| İlişki | Tür | Açıklama |
|---|---|---|
| `Kullanici` ← `Ogrenci` | Kalıtım | Öğrenci, Kullanıcı'nın alt sınıfıdır (`role = "student"`) |
| `Kullanici` ← `OgretimUyesi` | Kalıtım | Öğretim Üyesi, Kullanıcı'nın alt sınıfıdır (`role = "teacher"`) |
| `Kullanici` ← `Yonetici` | Kalıtım | Yönetici, Kullanıcı'nın alt sınıfıdır (`role = "admin"`) |
| `Ogrenci` → `MentorTalebi` | 1:N | Bir öğrenci birden fazla mentor talebi gönderebilir |
| `OgretimUyesi` → `MentorTalebi` | 1:N | Bir öğretim üyesi birden fazla mentor talebi alabilir |
| `Ogrenci` → `Randevu` | 1:N | Bir öğrenci birden fazla randevu oluşturabilir |
| `OgretimUyesi` → `Randevu` | 1:N | Bir öğretim üyesi birden fazla randevuyu yönetir |
| `DB` → `Kullanici/MR/AP` | 1:N | DB tüm verileri yönetir (CRUD) |
| `Fakulte` → `Bolum` | 1:N | Her fakülte birden fazla bölüm içerir |
| `Takvim` → `SaatSlotu` | 1:N | Takvim günlük 8 saat slotunu gösterir |
| `AuthSistemi` → `DB` | Bağımlılık | Auth sistemi veri katmanını kullanır |
| `Bildirim` ⇢ Diğerleri | Bağımlılık (Dashed) | İşlem sonuçlarını kullanıcıya bildirir |

## Durum Geçişleri

### MentorTalebi Status
```mermaid
stateDiagram-v2
    [*] --> Beklemede : Öğrenci talep gönderir
    Beklemede --> KabulEdildi : Öğretim üyesi kabul eder
    Beklemede --> Reddedildi : Öğretim üyesi reddeder
    KabulEdildi --> [*]
    Reddedildi --> [*]
```

### Randevu Status
```mermaid
stateDiagram-v2
    [*] --> Beklemede : Öğrenci randevu talep eder
    Beklemede --> Onaylandi : Öğretim üyesi onaylar
    Beklemede --> Reddedildi : Öğretim üyesi reddeder
    Onaylandi --> [*]
    Reddedildi --> [*]
```
