// Eco Bin - Tempat Sampah Otomatis PEMILAH
// VERSI SEGITIGA BERPUTAR (1 sensor kelembapan, 1 servo)
// Arduino Uno + sensor kelembapan kapasitif v1.2 + 1x Servo MG90S + 2x HC-SR04 + LCD 1602 I2C
// Dipakai di prototipe asli. Versi simulasi Tinkercad ada di eco-bin.ino.
// Versi lama disimpan di eco-bin-asli-v1-2bin-3sensor.ino (2 tempat sampah, 3 sensor),
// eco-bin-asli-v1-2langkah.ino, eco-bin-asli-v1-induktif.ino, eco-bin-asli-v1-tangan.ino.
//
// CARA KERJA:
//   Sampah diletakkan di atas segitiga (flap) yang posisinya datar.
//   Sensor kelembapan yang dipasang di permukaan segitiga menyentuh sampah
//   dan membaca basah atau kering.
//   Basah  -> servo memutar segitiga ke arah tempat sampah ORGANIK.
//   Kering -> servo memutar segitiga ke arah tempat sampah ANORGANIK.
//   Sampah jatuh ke tempat sampah yang sesuai, lalu segitiga kembali datar.
//   Logam, plastik, kertas, kaca semuanya kering, jadi masuk anorganik.
//   Tidak perlu sensor induktif lagi, karena logam dan plastik sama-sama
//   masuk tempat sampah anorganik.
//
// SENSOR KELEMBAPAN KAPASITIF v1.2:
//   VCC -> 5V, GND -> GND, AOUT -> pin A0 (analog).
//   Semakin BASAH semakin KECIL nilai analog (kering/udara sekitar 800-900,
//   sampah basah sekitar 300-500). Kalau di Serial Monitor justru terbalik
//   (basah = nilai besar), tukar tanda < menjadi > pada perbandingan di bawah.
//   Sampah HARUS menyentuh permukaan sensor. Setelah dipakai, lap permukaan
//   sensor kalau masih ada sisa basah sebelum menaruh sampah berikutnya.
//   Alternatif: YL-69 (Rp6.500-12.000, probe bisa karatan). Kode ini untuk v1.2.
//
// SERVO SEGITIGA: sinyal pin 6. Posisi datar 90, miring ke organik 45,
//   miring ke anorganik 135. Kalau arahnya terbalik (sampah organik jatuh
//   ke tempat anorganik), tukar nilai POS_ORGANIK dan POS_ANORGANIK.
//   Servo MG90S, 1 buah saja (dulu 2 buah untuk 2 tutup).
//
// KAPASITAS: sensor HC-SR04 di atas tiap tempat sampah, menghadap ke bawah.
//   Organik: Trig 9, Echo 10. Anorganik: Trig 11, Echo 12.
//   Bukan persen - sampah dianggap PENUH saat 5 cm dari sensor (sudah sampai ke atas).
//   LCD: SDA A4, SCL A5, alamat 0x3F.
//
// KALIBRASI (WAJIB sebelum demo):
//   Buka Serial Monitor, catat nilai untuk: segitiga kosong, sampah kering
//   (plastik, kertas), sampah basah (sisa makanan, kulit buah).
//   Atur AMBANG_HADIR (selisih dari baseline = ada sampah) dan
//   AMBANG_BASAH (di bawah nilai ini = basah) sesuai hasil catatan.
//   Nilai di bawah ini hanya tebakan awal.

#include <Servo.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x3F, 16, 2);
Servo servoSegitiga;

const int pinLembap = A0;   // sensor kelembapan v1.2 (analog)
const int trigOrg = 9;
const int echoOrg = 10;
const int trigAnorg = 11;
const int echoAnorg = 12;
const int pinServo = 6;

const int POS_DATAR = 90;
const int POS_ORGANIK = 45;
const int POS_ANORGANIK = 135;
const int JARAK_PENUH = 5;      // cm - sampah sedekat ini dari sensor = penuh
const int AMBANG_HADIR = 40;    // selisih dari baseline = ada sampah di segitiga
const int AMBANG_BASAH = 600;   // nilai analog di bawah ini = basah (organik)

long bacaJarak(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long durasi = pulseIn(echo, HIGH);
  return durasi * 0.034 / 2; // cm
}

int bacaLembapRata(int n) {
  long total = 0;
  for (int i = 0; i < n; i++) {
    total += analogRead(pinLembap);
    delay(50);
  }
  return total / n;
}

void setup() {
  Serial.begin(9600);
  pinMode(trigOrg, OUTPUT); pinMode(echoOrg, INPUT);
  pinMode(trigAnorg, OUTPUT); pinMode(echoAnorg, INPUT);
  servoSegitiga.attach(pinServo);
  servoSegitiga.write(POS_DATAR);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Eco Bin siap!");
  delay(1000);
}

void loop() {
  // Baseline: segitiga kosong (diukur ulang tiap putaran supaya kalau
  // permukaan sensor masih agak basah dari sampah sebelumnya tetap akurat).
  int baseline = bacaLembapRata(5);
  int nilai = analogRead(pinLembap);
  long jarakOrg = bacaJarak(trigOrg, echoOrg);
  long jarakAnorg = bacaJarak(trigAnorg, echoAnorg);
  bool penuhOrg = (jarakOrg > 0 && jarakOrg <= JARAK_PENUH);
  bool penuhAnorg = (jarakAnorg > 0 && jarakAnorg <= JARAK_PENUH);

  Serial.print("Lembab: ");
  Serial.print(nilai);
  Serial.print(" (baseline ");
  Serial.print(baseline);
  Serial.print(") | Org: ");
  Serial.print(jarakOrg);
  Serial.print(" cm ");
  Serial.print(penuhOrg ? "PENUH" : "aman");
  Serial.print(" | Anorg: ");
  Serial.print(jarakAnorg);
  Serial.print(" cm ");
  Serial.println(penuhAnorg ? "PENUH" : "aman");

  bool adaSampah = abs(nilai - baseline) > AMBANG_HADIR;
  if (adaSampah) {
    delay(1000); // tunggu bacaan stabil
    int ukur = bacaLembapRata(5);
    bool basah = (ukur < AMBANG_BASAH);
    Serial.print("Sortir: ");
    Serial.println(basah ? "ORGANIK (basah)" : "ANORGANIK (kering)");

    if (basah) {
      servoSegitiga.write(POS_ORGANIK);
      lcd.setCursor(0, 0);
      lcd.print("Sortir: Organik ");
      lcd.setCursor(0, 1);
      lcd.print("Lembab: ");
      lcd.print(ukur);
      lcd.print("    ");
    } else {
      servoSegitiga.write(POS_ANORGANIK);
      lcd.setCursor(0, 0);
      lcd.print("Sortir: Anorgnk ");
      lcd.setCursor(0, 1);
      lcd.print("Lembab: ");
      lcd.print(ukur);
      lcd.print("    ");
    }
    delay(1500); // tunggu sampah jatuh
    servoSegitiga.write(POS_DATAR);
    delay(500);
  }

  lcd.setCursor(0, 0);
  if (penuhOrg) {
    lcd.print("Organik PENUH!  ");
  } else {
    lcd.print("Organik: aman   ");
  }
  lcd.setCursor(0, 1);
  if (penuhAnorg) {
    lcd.print("Anorganik PENUH ");
  } else {
    lcd.print("Anorganik: aman ");
  }
  delay(500);
}
