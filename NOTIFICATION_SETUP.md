# Bildirim Sistemi Kurulum Rehberi

Servis takip sisteminde müşterilere SMS ve E-posta bildirimleri göndermek için aşağıdaki adımları izleyin.

## 1. E-posta Ayarları (Gmail SMTP)

### Gmail App Password Oluşturma

1. Gmail hesabınıza giriş yapın
2. Google Hesap Ayarları > Güvenlik bölümüne gidin
3. "2 Adımlı Doğrulama"yı aktif edin (zorunlu)
4. "Uygulama şifreleri" bölümüne gidin
5. "Diğer (Özel ad)" seçin ve "MTYS" yazın
6. Oluşturulan 16 haneli şifreyi kopyalayın

### appsettings.Development.json Dosyasını Düzenleme

```json
{
  "SmtpSettings": {
    "Host": "smtp.gmail.com",
    "Port": 587,
    "EnableSsl": true,
    "Username": "sizin-email@gmail.com",
    "Password": "xxxx xxxx xxxx xxxx",  // 16 haneli app password
    "FromEmail": "sizin-email@gmail.com",
    "FromName": "MTYS - Mobil Ticaret Yönetim Sistemi"
  }
}
```

### Diğer E-posta Sağlayıcıları

**Outlook/Hotmail:**
```json
{
  "Host": "smtp-mail.outlook.com",
  "Port": 587,
  "EnableSsl": true
}
```

**Yahoo:**
```json
{
  "Host": "smtp.mail.yahoo.com",
  "Port": 587,
  "EnableSsl": true
}
```

## 2. SMS Ayarları (Netgsm)

### Netgsm Hesabı Oluşturma

1. https://www.netgsm.com.tr/ adresine gidin
2. Hesap oluşturun ve SMS paketi satın alın
3. API kullanıcı adı ve şifrenizi alın

### appsettings.Development.json Dosyasını Düzenleme

```json
{
  "SmsSettings": {
    "Provider": "Netgsm",
    "ApiUrl": "https://api.netgsm.com.tr/sms/send/get",
    "Username": "netgsm-kullanici-adi",
    "Password": "netgsm-sifre",
    "Header": "MTYS"  // SMS başlığı (Netgsm'den onaylatmanız gerekir)
  }
}
```

**Not:** SMS başlığı (Header) Netgsm tarafından onaylanmalıdır. Onaylanana kadar varsayılan başlık kullanılır.

## 3. Bildirimleri Aktif/Pasif Yapma

### Tüm Bildirimleri Kapatma

```json
{
  "NotificationSettings": {
    "EnableNotifications": false
  }
}
```

### Sadece E-posta Gönderme (SMS'siz)

```json
{
  "NotificationSettings": {
    "SmsProvider": "Mock",
    "EmailProvider": "Smtp",
    "EnableNotifications": true
  }
}
```

### Sadece SMS Gönderme (E-posta'sız)

```json
{
  "NotificationSettings": {
    "SmsProvider": "Netgsm",
    "EmailProvider": "Mock",
    "EnableNotifications": true
  }
}
```

### Her İkisini de Gönderme

```json
{
  "NotificationSettings": {
    "SmsProvider": "Netgsm",
    "EmailProvider": "Smtp",
    "EnableNotifications": true
  }
}
```

## 4. Test Etme

1. Backend'i yeniden başlatın: `dotnet run`
2. Frontend'de bir servis kaydı açın
3. "Müşteriye durum güncellemelerini bildir" switch'ini aktif edin
4. Servis durumunu değiştirin
5. Logları kontrol edin:
   - Başarılı SMS: `SMS sent successfully to...`
   - Başarılı E-posta: `Email sent successfully to...`
   - Hata: `Failed to send...`

## 5. Güvenlik Notları

⚠️ **ÖNEMLİ:**
- `appsettings.Development.json` dosyasını Git'e eklemeyin!
- `.gitignore` dosyasına ekleyin: `appsettings.Development.json`
- Üretim ortamında environment variables kullanın
- SMTP şifrelerini asla kaynak kodda saklamayın

## 6. Sorun Giderme

### E-posta Gönderilmiyor

1. Gmail App Password doğru mu?
2. 2 Adımlı Doğrulama aktif mi?
3. "Daha az güvenli uygulamalara izin ver" kapalı mı? (App Password kullanıyorsanız gerek yok)
4. Firewall SMTP portunu (587) engelliyor mu?

### SMS Gönderilmiyor

1. Netgsm hesabınızda kredi var mı?
2. API kullanıcı adı ve şifre doğru mu?
3. Telefon numarası formatı doğru mu? (Sistem otomatik olarak 90 ekler)
4. SMS başlığı (Header) onaylı mı?

### Logları Kontrol Etme

```bash
# Backend loglarını izleyin
tail -f logs/mtys-*.log

# Veya Windows'ta
Get-Content logs\mtys-*.log -Wait
```

## 7. Alternatif SMS Sağlayıcıları

Şu anda sadece Netgsm destekleniyor. Başka bir sağlayıcı kullanmak isterseniz:

1. `Services/NotificationService.cs` dosyasını açın
2. Yeni bir `SendXXXSmsAsync` metodu ekleyin
3. `SendSmsAsync` metodunda provider kontrolü ekleyin

Örnek: İleti Merkezi, Twilio, vs.
