<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1tsiitHKzXk88vcbMwv1KRs_Eqo5hio4N

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`



Benim React/Vite ile geliştirdiğim "[YENİ_UYGULAMA_ADI]" isminde yeni bir projem var. Bunu mevcut CentOS 7 sunucuma, ana sitemi bozmadan yeni bir alt dizin (subdirectory) olarak deploy etmek istiyorum.

Sunucu Bilgileri ve Mevcut Yapı:
- Sunucu IP: 86.105.4.23
- Web Sunucusu: Nginx
- Mevcut Nginx Ayar Dosyası: /etc/nginx/conf.d/huzur.conf
- Hedef URL: http://86.105.4.23/[YENİ_UYGULAMA_ADI]/
- Hedef Dosya Yolu: /var/www/[YENİ_UYGULAMA_ADI]

Lütfen aşağıdaki adımları sırasıyla uygula:

1. [Ayarlama] Vite Config: Projemin [vite.config.ts](cci:7://file:///Users/enes/Documents/Workspace/neurovocab/vite.config.ts:0:0-0:0) dosyasına `base: '/[YENİ_UYGULAMA_ADI]/'` ayarını ekle.
2. [Derleme] Yerel makinede `npm run build` komutunu çalıştır.
3. [Sunucu Hazırlığı] Sunucuda `/var/www/[YENİ_UYGULAMA_ADI]` klasörünü oluştur (eğer yoksa).
4. [Transfer] Oluşan `dist` klasörünün içeriğini `scp` ile sunucudaki hedef klasöre kopyala.
5. [Nginx Ayarı] Mevcut `/etc/nginx/conf.d/huzur.conf` dosyasına, bu yeni uygulama için React Router'ı destekleyen (try_files içeren) yeni bir `location /[YENİ_UYGULAMA_ADI]` bloğu ekle.
6. [Canlıya Alma] `sudo systemctl reload nginx` komutu ile sunucuyu yenile.

Dikkat: Mevcut ana siteye veya diğer uygulamalara (neurovocab gibi) dokunma, sadece bu yeni bloğu ekle.