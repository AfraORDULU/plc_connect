# PLC Connect

React ve TypeScript ile yazılmış, **simüle edilmiş bir PLC'ye** bağlanan web uygulaması.
Kullanıcı bir IP adresi girip **Bağlan**'a basar; `192.168.1.166` adresinde bir PLC varmış gibi davranılır, başka adreslerde bağlantı başarısız olur ve anlaşılır bir hata gösterilir.

🔗 **Canlı demo:** https://afraordulu.github.io/plc_connect/
(Hiçbir kurulum gerektirmez, tarayıcıda doğrudan açılır.)

![PLC Connect ekran görüntüsü](docs/ekran-goruntusu.png)

---

## Özellikler

### Görev gereksinimleri
- ✅ React + TypeScript
- ✅ `192.168.1.166` adresinde simüle edilmiş bir PLC
- ✅ Doğru adrese bağlanınca PLC **çevrimiçi** görünür: durum (RUN), gecikme ve canlı artan döngü sayacı
- ✅ Başka bir adres denenince bağlantı başarısız olur ve kullanıcı anlaşılır bir hata mesajı görür
- ✅ Bu README: uygulamanın başka bir bilgisayarda nasıl açılacağı

### Ekstra geliştirmeler
- **RUN / STOP kontrolü:** PLC uzaktan durdurulup başlatılabilir. STOP modunda döngü sayacı durur ve gerçek PLC'lerdeki güvenlik davranışı gibi **bütün çıkışlar kapanır**.
- **Dijital I/O paneli:** Siemens adresleme biçiminde 8 giriş (`I0.0`–`I0.7`, sensörler) ve 8 çıkış (`Q0.0`–`Q0.7`). Girişler canlı olarak değişir, çıkışlar RUN modunda tıklanarak açılıp kapatılabilir.
- **IP doğrulama:** Boş ya da biçimi hatalı adresler (`999.1.1.1`, `192.168.1`, `abc`) bağlanmaya çalışılmadan anında reddedilir.
- **Canlı demo:** GitHub Actions ile her `push`'ta otomatik olarak derlenip GitHub Pages'te yayınlanır.
- **Duyarlı (responsive) tasarım:** Dar ekranlarda paneller alt alta dizilir.

---

## Gereksinimler

Uygulamayı kendi bilgisayarınızda çalıştırmak için:

| Araç | Sürüm | Kontrol komutu |
|---|---|---|
| [Node.js](https://nodejs.org/) | **20.19** veya üzeri (önerilen: güncel LTS) | `node -v` |
| npm | Node.js ile birlikte gelir | `npm -v` |
| [Git](https://git-scm.com/) | herhangi bir güncel sürüm (isteğe bağlı, aşağıya bakın) | `git --version` |

Node.js yüklü değilse [nodejs.org](https://nodejs.org/) adresinden **LTS** sürümünü indirip kurun. Kurulumdan sonra terminali kapatıp yeniden açın.

---

## Kurulum

Aşağıdaki komutlar macOS, Linux ve Windows'ta (PowerShell veya Komut İstemi) aynıdır.

**1. Projeyi indirin**

```bash
git clone https://github.com/AfraORDULU/plc_connect.git
```

> Git yüklü değilse: GitHub sayfasında yeşil **Code** butonu → **Download ZIP** ile indirip klasörü çıkartın.

**2. Proje klasörüne girin**

```bash
cd plc_connect
```

**3. Bağımlılıkları kurun**

```bash
npm install
```

Bu komut React, TypeScript ve Vite gibi kütüphaneleri `node_modules` klasörüne indirir. İnternet bağlantısı gerektirir ve yalnızca ilk seferde yapılır.

---

## Çalıştırma

```bash
npm run dev
```

Terminalde şuna benzer bir çıktı görünür:

```
  ➜  Local:   http://localhost:5173/plc_connect/
```

Bu adresi tarayıcıda açın. Durdurmak için terminalde **Ctrl + C**'ye basın.

---

## Kullanım

| IP adresi | Beklenen sonuç |
|---|---|
| `192.168.1.166` | Kısa bir bekleyişin ardından **PLC çevrimiçi** |
| `192.168.1.20` (veya başka geçerli bir adres) | **Bağlantı başarısız: 192.168.1.20 yanıt vermiyor** |
| `999.1.1.1`, `192.168.1`, `abc` | Anında **Geçersiz IP adresi** uyarısı |
| (boş) | Anında **Lütfen bir IP adresi girin** uyarısı |

Bağlandıktan sonra:
- Döngü sayacı ve gecikme her saniye güncellenir, giriş LED'leri (yeşil) kendiliğinden değişir.
- Çıkışlara (`Q0.x`) tıklayarak açıp kapatabilirsiniz (amber).
- **■ STOP** ile PLC durdurulur: sayaç durur, bütün çıkışlar kapanır. **▶ RUN** ile tekrar başlatılır.
- **Bağlantıyı kes** ile başlangıç durumuna dönülür.

---

## Diğer komutlar

| Komut | Açıklama |
|---|---|
| `npm run build` | TypeScript kontrolünü yapar ve üretim sürümünü `dist/` klasörüne derler |
| `npm run preview` | Derlenen sürümü yerelde açar (`http://localhost:4173/plc_connect/`) |
| `npm run lint` | Kodu Oxlint ile hatalara karşı tarar |

---

## Proje yapısı

```
plc_connect/
├── .github/workflows/deploy.yml   # GitHub Pages'e otomatik yayınlama
├── docs/                          # README görselleri
├── public/                        # Olduğu gibi sunulan dosyalar (favicon)
├── src/
│   ├── plc/
│   │   ├── plcSimulator.ts        # PLC simülasyonu: bağlanma, durum okuma, RUN/STOP, I/O
│   │   └── ipAddress.ts           # IPv4 adres doğrulama
│   ├── App.tsx                    # Arayüz ve bağlantı durum makinesi
│   ├── App.css                    # Arayüz stilleri
│   ├── index.css                  # Genel stiller ve arka plan
│   └── main.tsx                   # Uygulamanın giriş noktası
├── index.html
├── package.json
└── vite.config.ts
```

---

## Teknik notlar

- **Gerçek ağ bağlantısı yoktur.** Tarayıcıdan doğrudan bir PLC'ye bağlanılamadığı için PLC, `src/plc/plcSimulator.ts` içinde simüle edilir. Bağlantı süresi 0,8–1,5 saniye arasında rastgele bekletilerek gerçek bir ağ taklit edilir.
- **Simülasyon arayüzden ayrıdır.** Arayüz yalnızca `connectToPlc`, `readPlcStatus` gibi fonksiyonları çağırır. Gerçek bir PLC'ye geçmek gerektiğinde (örneğin bir sunucu üzerinden Modbus/S7 ile) yalnızca bu dosyanın değiştirilmesi yeterlidir.
- **Bağlantı durumu bir durum makinesidir.** `idle → connecting → online / error` durumları TypeScript'in *discriminated union* tipiyle modellenmiştir. Böylece "hem bağlanıyor hem hata" gibi geçersiz durumlar derleme aşamasında engellenir.
- **Kullanılan teknolojiler:** React 19, TypeScript, Vite, Oxlint, GitHub Actions, GitHub Pages.

---

## Sorun giderme

- **`node: command not found` veya `npm: command not found`:** Node.js yüklü değil ya da terminal kurulumdan önce açılmış. Node.js'i kurup terminali yeniden açın.
- **`npm install` sürüm hatası veriyor:** `node -v` ile sürümü kontrol edin, 20.19'dan eskiyse güncel LTS sürümünü kurun.
- **Sayfa boş görünüyor:** Adresin sonunda `/plc_connect/` olduğundan emin olun.
- **5173 portu doluysa:** Vite otomatik olarak başka bir port (örneğin 5174) seçer. Terminalde yazan adresi kullanın.

---

Afra Ordulu, Simbiosis Mekatronik staj başvurusu için hazırlanmıştır.