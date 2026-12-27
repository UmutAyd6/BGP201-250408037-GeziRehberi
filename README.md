# Gezi Rehberi

React Native ve Expo ile geliştirilen şehir gezi rehberi. Kullanıcılar şehir haritalarındaki gezi noktalarını inceleyebilir, rota açabilir ve yerleri favorilerine kaydedebilir.

## Proje bilgisi

- Öğrenci numarası: 250408037
- GitHub: [UmutAyd6](https://github.com/UmutAyd6)

## Özellikler

- Türkiye haritasından açık şehirleri seçme
- Ankara, Samsun ve Gümüşhane için gezi noktaları haritası
- Yer fotoğrafı, kısa bilgi ve adres gösterimi
- Google Maps'te rota açma
- Kayıt, giriş ve kullanıcı profili
- Favoriler ve yer arama
- Geliştirici hesabıyla gezi noktası yönetimi
- Konum izni isteme ve izin reddedildiğinde bilgilendirme
- Geliştirici panelinde adresten koordinat arama
- Firebase Authentication ve Cloud Firestore

## Kullanılan araçlar

- Expo, React Native ve TypeScript
- Expo Router
- Firebase Authentication ve Cloud Firestore
- `react-native-maps`
- Photon adres arama servisi (OpenStreetMap verileri)

## Kurulum

1. Node.js kurulu olmalı.
2. Depoyu bilgisayarına indir ve proje klasöründe terminal aç.
3. Bağımlılıkları yükle:

   ```powershell
   npm install
   ```

4. `.env.example` dosyasını `.env` olarak kopyala ve Firebase proje değerlerini ekle. `.env` dosyasını GitHub'a yükleme.
5. Uygulamayı başlat:

   ```powershell
   npx expo start
   ```

Expo Go ile QR kodu okutabilir veya Android emülatöründe açabilirsin.

## Proje yapısı

```text
assets/         Görsel ve Türkiye il sınırları verisi
src/app/        Expo Router ekranları
src/components/ Tekrar kullanılan arayüz parçaları
src/constants/  Tema ve ortak sabitler
src/context/    Ekranlar arasında paylaşılan durum
src/data/       Harita ve örnek gezi noktaları
src/hooks/      Tekrar kullanılan React kancaları
src/services/   Firebase ve dış servis işlemleri
src/types/      TypeScript veri tipleri
docs/           Teslim belgeleri ve demo kaydı
```

## Kontrol komutları

```powershell
npm run lint
npx tsc --noEmit
```

## Haftalık geliştirme kayıtları

- 10. hafta: Türkiye haritası eklendi, Ankara açık bırakıldı.
- 11. hafta: Ankara rehberi, rotalar ve gezi noktaları eklendi.
- 12. hafta: Firebase eklendi.
- 13. hafta: Samsun ve Gümüşhane rehberleri, favoriler, ortak durum yönetimi, adres koordinatı arama ve konum izni akışı eklendi.

## Yapay zekâ kullanımı

OpenAI Codex; planlama, hata ayıklama ve kod geliştirme desteği için kullanılmıştır. Proje sahibi kodu gözden geçirip açıklayabilmelidir.

## Demo videosu

Final teslimi için uygulamanın temel akışlarını gösteren 2–3 dakikalık ekran kaydı `docs/` klasörüne eklenecektir.
