// Offline sample metadata from the supplied Mulai-OCS.html (OCS Papua v5.1). 
// No original lesson HTML or binary media is loaded by this fixture.
import type { AgendaDay, Material, ScheduleSlot } from "../features/learning-tour/types";
export const sampleWeeks = [1, 9, 18, 27, 30, 36] as const;
export const materials: Material[] = [
  {
    "id": "PAU-002",
    "title": "Terima kasih hari ini",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Kepercayaan dan syukur",
    "objective": "Menyatakan syukur atas pengalaman konkret dengan kata atau gerak pilihan sendiri.",
    "practice": "Bersama keluarga, ungkapkan syukur atas satu hal yang terjadi hari ini.",
    "observation": "Menyatakan syukur atas pengalaman konkret dengan kata atau gerak pilihan sendiri.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-005",
    "title": "Siap sejak pagi",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Merawat diri",
    "objective": "Memilih perlengkapan yang tepat untuk satu rutinitas merawat tubuh.",
    "practice": "Tunjukkan gerakan menyikat gigi. Ingat bagian dalam dan luar.",
    "observation": "Memilih perlengkapan yang tepat untuk satu rutinitas merawat tubuh.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-008",
    "title": "Kesukaan kita",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Menghargai sesama",
    "objective": "Menunjuk pilihan teman walaupun berbeda dari pilihannya sendiri.",
    "practice": "Tanyakan permainan kesukaan teman. Ceritakan apa yang sama atau berbeda.",
    "observation": "Menunjuk pilihan teman walaupun berbeda dari pilihannya sendiri.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-009",
    "title": "Aku bisa membantu",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Menghargai sesama",
    "objective": "Memilih bantuan sesuai permintaan teman dan menawarkannya dengan sopan.",
    "practice": "Tawarkan bantuan kecil di rumah. Tunggu sampai orang itu menjawab.",
    "observation": "Memilih bantuan sesuai permintaan teman dan menawarkannya dengan sopan.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-011",
    "title": "Teman berbulu",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Merawat alam",
    "objective": "Menunjukkan satu kebutuhan hewan dan cara menghormati ruang hidupnya.",
    "practice": "Amati satu hewan dari tempat aman. Ceritakan kebutuhannya tanpa mengganggu.",
    "observation": "Menunjukkan satu kebutuhan hewan dan cara menghormati ruang hidupnya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-012",
    "title": "Halaman bersih",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Merawat alam",
    "objective": "Membedakan barang yang dirapikan dari sampah yang dibuang.",
    "practice": "Bersama pendamping, rapikan satu barang milikmu setelah bermain.",
    "observation": "Membedakan barang yang dirapikan dari sampah yang dibuang.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-015",
    "title": "Dengarkan tubuhmu",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Mengenal diri",
    "objective": "Mengungkapkan kebutuhan tubuh dan meminta bantuan dengan jelas.",
    "practice": "Sebutkan satu kebutuhanmu saat ini. Mintalah dengan kata yang jelas.",
    "observation": "Mengungkapkan kebutuhan tubuh dan meminta bantuan dengan jelas.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-021",
    "title": "Jeda sebentar",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Emosi dan relasi",
    "objective": "Memeragakan cara berhenti sejenak dan meminta waktu ketika kesal.",
    "practice": "Coba bernapas biasa dengan tenang. Katakan aku perlu waktu sebentar.",
    "observation": "Memeragakan cara berhenti sejenak dan meminta waktu ketika kesal.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-022",
    "title": "Temani aku",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Emosi dan relasi",
    "objective": "Menanyakan keadaan teman dan menawarkan dukungan sesuai jawabannya.",
    "practice": "Peragakan cara mengajak teman yang sendiri untuk bermain. Hargai jawabannya.",
    "observation": "Menanyakan keadaan teman dan menawarkan dukungan sesuai jawabannya.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-026",
    "title": "Gerak di tempat",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Gerak dan kemandirian",
    "objective": "Meniru dua gerak berbeda sesuai kemampuan dan berhenti pada isyarat.",
    "practice": "Bersama pendamping, tiru dua gerak yang berbeda. Berhenti saat ia memberi tanda.",
    "observation": "Meniru dua gerak berbeda sesuai kemampuan dan berhenti pada isyarat.",
    "kind": "Materi",
    "chapter": 9,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-027",
    "title": "Jari lincah",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Gerak dan kemandirian",
    "objective": "Menyentuh sasaran sesuai urutan lalu mencoba gerak jari dengan bahan nyata.",
    "practice": "Buka dan tutup kelima jarimu. Coba melipat selembar kertas menjadi dua.",
    "observation": "Menyentuh sasaran sesuai urutan lalu mencoba gerak jari dengan bahan nyata.",
    "kind": "Materi",
    "chapter": 9,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-029",
    "title": "Tas siap",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Gerak dan kemandirian",
    "objective": "Menyiapkan dua barang dan memeriksa kelengkapannya sendiri.",
    "practice": "Siapkan dua benda sendiri untuk besok. Periksa dengan pendamping.",
    "observation": "Menyiapkan dua barang dan memeriksa kelengkapannya sendiri.",
    "kind": "Materi",
    "chapter": 9,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-031",
    "title": "Aku ingin tahu",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Bahasa dan prabaca",
    "objective": "Membedakan pertanyaan tentang orang, benda dan tempat lalu bertanya sendiri.",
    "practice": "Pilih satu benda lalu ajukan pertanyaan kepada pendamping. Dengarkan jawabannya.",
    "observation": "Membedakan pertanyaan tentang orang, benda dan tempat lalu bertanya sendiri.",
    "kind": "Materi",
    "chapter": 10,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-032",
    "title": "Cerita dua gambar",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Bahasa dan prabaca",
    "objective": "Menyusun satu kalimat lisan dari tokoh dan benda pada gambar.",
    "practice": "Buat satu kalimat tentang kegiatanmu hari ini. Minta seseorang mendengarkan.",
    "observation": "Menyusun satu kalimat lisan dari tokoh dan benda pada gambar.",
    "kind": "Materi",
    "chapter": 10,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-035",
    "title": "Kisah satu tunas",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Bahasa dan prabaca",
    "objective": "Menyusun dan menceritakan kembali tiga kejadian sederhana.",
    "practice": "Ceritakan kisah tunas dengan kata-katamu sendiri. Bagaimana jika tanahnya kering?",
    "observation": "Menyusun dan menceritakan kembali tiga kejadian sederhana.",
    "kind": "Materi",
    "chapter": 10,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-041",
    "title": "Kalung berulang",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Matematika awal",
    "objective": "Menentukan bagian yang berulang lalu meneruskan suatu pola.",
    "practice": "Buat pola tepuk dan ketuk. Ulangi dua kali lalu ajak teman melanjutkan.",
    "observation": "Menentukan bagian yang berulang lalu meneruskan suatu pola.",
    "kind": "Materi",
    "chapter": 11,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-043",
    "title": "Di mana letaknya",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Matematika awal",
    "objective": "Menunjuk posisi kiri, tengah dan kanan dari sudut pandang anak.",
    "practice": "Letakkan satu benda di antara dua benda lain. Tunjuk yang di kiri dan di kanan.",
    "observation": "Menunjuk posisi kiri, tengah dan kanan dari sudut pandang anak.",
    "kind": "Materi",
    "chapter": 11,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-046",
    "title": "Timbangan mainan",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Matematika awal",
    "objective": "Menggunakan posisi sisi timbangan untuk membandingkan berat lalu mencoba benda nyata.",
    "practice": "Bersama pendamping, bandingkan dua benda ringan di telapak tangan. Ceritakan hasilnya.",
    "observation": "Menggunakan posisi sisi timbangan untuk membandingkan berat lalu mencoba benda nyata.",
    "kind": "Materi",
    "chapter": 11,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-050",
    "title": "Ke mana bola pergi",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Sains dan penalaran",
    "objective": "Menduga benda yang dapat menggelinding lalu membandingkan dengan hasil percobaan.",
    "practice": "Coba gelindingkan bola dan kotak besar di lantai bersama orang dewasa. Bandingkan dengan dugaanmu.",
    "observation": "Menduga benda yang dapat menggelinding lalu membandingkan dengan hasil percobaan.",
    "kind": "Materi",
    "chapter": 12,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-055",
    "title": "Rumah untuk kucing",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Teknologi dan rekayasa",
    "objective": "Memilih bahan lalu mencoba bentuk pelindung untuk mainan.",
    "practice": "Buat tempat berteduh dari kertas dan balok besar. Coba masukkan mainan. Apakah cukup?",
    "observation": "Memilih bahan lalu mencoba bentuk pelindung untuk mainan.",
    "kind": "Materi",
    "chapter": 13,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-057",
    "title": "Orkes kecil",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Seni dan ekspresi",
    "objective": "Menirukan dan membuat urutan bunyi pendek.",
    "practice": "Buat irama dengan tepukan lembut. Ajak teman menirukan lalu bertukar giliran.",
    "observation": "Menirukan dan membuat urutan bunyi pendek.",
    "kind": "Materi",
    "chapter": 14,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "PAU-060",
    "title": "Galeri kecil",
    "subject": "PAUD",
    "grade": "PAUD",
    "topic": "Seni dan ekspresi",
    "objective": "Menanggapi salah satu bagian karya dengan alasan dan pertanyaan yang ramah.",
    "practice": "Amati sebuah gambar bersama teman. Katakan aku suka bagian ini karena, lalu dengarkan ceritanya.",
    "observation": "Menanggapi salah satu bagian karya dengan alasan dan pertanyaan yang ramah.",
    "kind": "Materi",
    "chapter": 14,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 20
  },
  {
    "id": "BIN-001",
    "title": "Dari mana bunyinya",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Bunyi Apa?",
    "objective": "Membedakan bunyi pukulan, petikan, dan denting serta memasangkannya dengan alat.",
    "practice": "Pejamkan mata sambil duduk. Dengarkan satu bunyi di dekatmu. Sebutkan perkiraan sumbernya.",
    "observation": "Pasangkan tiga contoh bunyi dengan sumbernya. Tunjukkan mana yang dipukul, dipetik dan berdenting.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-002",
    "title": "Pagi yang ramai",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Bunyi Apa?",
    "objective": "Menemukan tokoh, tempat atau kejadian dari cerita yang disimak.",
    "practice": "Ceritakan kembali satu kejadian tadi dengan menyebut siapa dan apa yang ia lakukan.",
    "observation": "Simak “Noken melihat burung di kebun.” Sebutkan siapa yang melihat, apa yang dilihat dan di mana.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-003",
    "title": "Suara dan nama",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Bunyi Apa?",
    "objective": "Membedakan tiruan suara hewan dan bunyi awal namanya.",
    "practice": "Tirukan suara dua hewan. Ucapkan juga namanya. Apa bedanya?",
    "observation": "Tirukan suara kucing, lalu ucapkan bunyi pertama kata kucing. Bedakan keduanya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-012",
    "title": "Bertanya atau berseru",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Ayo, Bermain!",
    "objective": "Membedakan tanda akhir pertanyaan dan seruan berdasarkan makna ujaran.",
    "practice": "Ajukan satu pertanyaan lalu ucapkan satu seruan. Gunakan intonasi yang berbeda.",
    "observation": "Lengkapi “Di mana bola” dan “Awas” dengan tanda yang tepat, lalu bacakan sesuai maksudnya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K1-BI-02-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-013",
    "title": "Garis dan lengkung",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Ayo, Bermain!",
    "objective": "Menulis h dan c beserta suku kata yang memuatnya.",
    "practice": "Tulis hari dan cicak di kertas lalu lingkari huruf awal masing-masing.",
    "observation": "Tulis h dan c di kertas. Tulis ulang dalam ha dan ca, lalu baca keduanya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K1-BI-02-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-014",
    "title": "Sepulang bermain",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Awas Kuman!",
    "objective": "Menemukan informasi dari kisah kebersihan dan menjelaskan sebab tindakan.",
    "practice": "Ceritakan mengapa tangan perlu dibersihkan sebelum makan.",
    "observation": "Simak “Tangan Noken berlumpur. Ia mencucinya sebelum makan.” Ceritakan tindakan dan alasannya.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K1-BI-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-024",
    "title": "Siapa melakukan apa",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Aku Bisa!",
    "objective": "Merangkai subjek dan tindakan menjadi kalimat sederhana.",
    "practice": "Lihat satu hewan dari tempat aman. Ceritakan apa yang dilakukannya dalam satu kalimat.",
    "observation": "Susun kartu “terbang” dan “Burung” menjadi kalimat. Tunjukkan siapa yang melakukan tindakan.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K1-BI-04-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-025",
    "title": "Langkah huruf L",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Aku Bisa!",
    "objective": "Menulis l dan L serta membaca kembali dua kata yang dibuat.",
    "practice": "Tulis lari dan lima. Baca lalu tandai bagian yang berbeda.",
    "observation": "Tulis l dan L. Tulis lampu dan Lani lalu baca kembali tanpa melihat contoh.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K1-BI-04-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-026",
    "title": "Salam kenal",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Teman Baru",
    "objective": "Memulai dan menanggapi perkenalan melalui sapaan yang wajar.",
    "practice": "Bergantian sapa dan kenalkan diri kepada orang yang kamu kenal.",
    "observation": "Mainkan dua peran rekaan yang saling menyapa, memperkenalkan diri dan menjawab sapaan.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K1-BI-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-036",
    "title": "Satu sampai lima",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Temanku Berbeda",
    "objective": "Membaca kata bilangan satu sampai lima dan memasangkannya dengan jumlah.",
    "practice": "Gambar tiga benda lalu tulis kata tiga di sampingnya. Ulangi dengan jumlah lain.",
    "observation": "Baca kartu satu hingga lima yang diacak, lalu pasangkan dengan lima kumpulan benda yang sesuai.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K1-BI-06-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-037",
    "title": "Huruf berekor",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Temanku Berbeda",
    "objective": "Menulis g, G, dan suku kata dalam contoh nama benda.",
    "practice": "Tulis gajah dan gitar. Bacakan kata-katamu lalu tulis bilangan satu sampai lima.",
    "observation": "Tulis g dan G. Tuliskan ga dalam kata gajah lalu tunjukkan bagian huruf g yang turun di bawah garis.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K1-BI-06-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-038",
    "title": "Perlu atau ingin",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Aku Ingin",
    "objective": "Membedakan kebutuhan dan keinginan dari konteks cerita yang didengar.",
    "practice": "Sebutkan satu kebutuhan dan satu keinginanmu hari ini. Jelaskan perbedaannya.",
    "observation": "Tokoh kehausan dan ingin mainan. Pilih kebutuhan yang didahulukan dan jelaskan alasannya dari cerita.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K1-BI-07-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-042",
    "title": "Bagian yang hilang",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Aku Ingin",
    "objective": "Melengkapi suku kata yang hilang dari nama benda bergambar.",
    "practice": "Tuliskan satu nama benda dan tutupi bagian akhirnya. Minta teman menebak.",
    "observation": "Tunjukkan gambar sepatu. Lengkapi se–…–tu dan bacakan seluruh kata.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K1-BI-07-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-048",
    "title": "Cerita tetangga",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Di Sekitar Rumah",
    "objective": "Menyusun subjek dan predikat dari peristiwa di lingkungan sekitar.",
    "practice": "Pilih satu benda di rumah. Buat dua kalimat yang saling berhubungan tentangnya.",
    "observation": "Susun kalimat dari “menanam”, “Ibu” dan “bunga”. Sebut pelaku dan tindakannya.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K1-BI-08-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-049",
    "title": "Catatan kecil",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 1",
    "topic": "Di Sekitar Rumah",
    "objective": "Menulis nama benda lalu menggunakannya dalam kalimat pendek di kertas.",
    "practice": "Gambar satu benda yang kamu lihat. Tulis namanya dan satu kalimat pendek di kertas. Bacakan kepada keluarga.",
    "observation": "Tulis nama satu benda tanpa menyalin. Gunakan dalam kalimat pendek yang bermakna lalu baca kembali.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K1-BI-08-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-001",
    "title": "Hitung satu per satu",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Membilang sampai 10",
    "objective": "Memasangkan satu benda dengan satu hitungan.",
    "practice": "Hitung satu kelompok benda lalu tata ulang dan periksa jumlahnya.",
    "observation": "Pindahkan tujuh batu satu per satu sambil menghitung. Sebut tujuh sebagai jumlah akhir tanpa menghitung ulang.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-MTK-01-01",
    "alsoPAUD": true,
    "duration": 30
  },
  {
    "id": "NUM-002",
    "title": "Lebih banyak atau sedikit?",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Membilang sampai 10",
    "objective": "Menentukan lebih banyak, lebih sedikit, atau sama banyak.",
    "practice": "Pasangkan benda dua kelompok. Jelaskan arti sisanya.",
    "observation": "Pasangkan empat tutup dengan lima batu, lalu tambah satu tutup. Nyatakan hubungan banyaknya sebelum dan sesudah.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-MTK-01-02",
    "alsoPAUD": true,
    "duration": 30
  },
  {
    "id": "NUM-011",
    "title": "Dua bagian sama",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Penjumlahan sampai 10",
    "objective": "Menggunakan dua bagian sama besar untuk menentukan jumlah atau satu bagian.",
    "practice": "Tunjukkan jumlah jari yang sama di tiap tangan. Hitung berapa seluruhnya.",
    "observation": "Bagi 8 benda ke dua wadah sama banyak. Tunjukkan bahwa kedua isi sama dan gabungkan kembali.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K1-MTK-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-021",
    "title": "Bongkar pasang",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Mengenal bentuk",
    "objective": "Menamai bentuk bagian dan bentuk gabungan pada gambar yang terbagi.",
    "practice": "Lipat kertas persegi dari sudut ke sudut yang berseberangan. Perhatikan dua bagian yang terbentuk.",
    "observation": "Potong persegi kertas pada satu diagonal dengan bantuan pendamping. Namai kedua bagian lalu susun kembali dan namai bentuk utuh.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K1-MTK-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-030",
    "title": "Kurangi satuan",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Penjumlahan dan pengurangan sampai 20",
    "objective": "Menentukan hasil pengurangan dari belasan tanpa melewati sepuluh.",
    "practice": "Gambar enam belas benda. Lingkari sepuluh, lalu coret empat yang di luar. Berapa sisanya?",
    "observation": "Peragakan 18 dikurangi 5 tanpa membuka ikatan sepuluh. Jelaskan sisa satuannya.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K1-MTK-06-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-031",
    "title": "Mundur lewat sepuluh",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Penjumlahan dan pengurangan sampai 20",
    "objective": "Memisahkan pengurang menjadi langkah ke sepuluh dan langkah lanjutan.",
    "practice": "Gambar tiga belas titik. Coret tiga, lalu dua lagi. Berapa hasil tiga belas dikurangi lima?",
    "observation": "Tunjukkan 14 dikurangi 6 dalam dua lompatan. Berhenti di 10 lalu sebut besar lompatan kedua dan hasilnya.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K1-MTK-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-034",
    "title": "Pangkal yang sama",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Mengukur panjang benda",
    "objective": "Membandingkan dua pita yang sejajar pangkalnya.",
    "practice": "Sejajarkan ujung dua pensil dan bandingkan panjangnya.",
    "observation": "Sejajarkan pangkal dua pita yang awalnya bergeser. Tunjuk pita lebih panjang dan jelaskan bukti dari kedua ujung.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K1-MTK-07-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-039",
    "title": "Tabel kecil",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Mengelompokkan data dan membaca diagram gambar",
    "objective": "Menemukan jumlah dengan menelusuri baris tabel yang sesuai.",
    "practice": "Buat tabel dua baris. Gambar jenis benda di kiri dan tulis jumlahnya di kanan.",
    "observation": "Baca tabel dua baris berisi mangga 5 dan pisang 8. Tunjuk baris yang benar sebelum menyatakan banyak pisang.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K1-MTK-08-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-040",
    "title": "Diagram piknik",
    "subject": "Matematika",
    "grade": "Kelas 1",
    "topic": "Mengelompokkan data dan membaca diagram gambar",
    "objective": "Membandingkan frekuensi dan menentukan selisih dari diagram satu gambar per benda.",
    "practice": "Buat diagram dua jenis benda dengan satu gambar per benda. Tanyakan selisihnya kepada teman.",
    "observation": "Buat dua baris berisi 6 dan 4 gambar buah, satu gambar mewakili satu buah. Pasangkan dan tentukan selisihnya.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K1-MTK-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-003",
    "title": "Bermain bergilir",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 1",
    "topic": "Diri, teman, dan aturan bermain",
    "objective": "Tunggu sampai giliranmu tiba.",
    "practice": "Peragakan giliran bermain berdua.",
    "observation": "Peragakan giliran bermain berdua. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-PKN-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-007",
    "title": "Meminta izin",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 1",
    "topic": "Aturan dan tanggung jawab di rumah",
    "objective": "Tanyakan sebelum memakai barang orang lain.",
    "practice": "Latih kalimat izin meminjam.",
    "observation": "Latih kalimat izin meminjam. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K1-PKN-02-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-011",
    "title": "Lima lambang sila",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 1",
    "topic": "Bendera, lagu kebangsaan, dan Garuda Pancasila",
    "objective": "Setiap sila memiliki lambang di perisai.",
    "practice": "Temukan padi dan kapas untuk sila kelima.",
    "observation": "Temukan padi dan kapas untuk sila kelima. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K1-PKN-03-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-013",
    "title": "Rawat tanaman",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 1",
    "topic": "Lingkungan rumah dan sekolah, kepedulian, dan gotong royong",
    "objective": "Tanaman perlu dirawat bersama.",
    "practice": "Gambar satu cara menjaga tanaman.",
    "observation": "Gambar satu cara menjaga tanaman. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K1-PKN-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-015",
    "title": "Piket kelas",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 1",
    "topic": "Lingkungan rumah dan sekolah, kepedulian, dan gotong royong",
    "objective": "Kerja bersama meringankan tugas kelas.",
    "practice": "Bagi tugas piket dua tokoh.",
    "observation": "Bagi tugas piket dua tokoh. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K1-PKN-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-004",
    "title": "Jalan maju",
    "subject": "PJOK",
    "grade": "Kelas 1",
    "topic": "Gerak berpindah tempat",
    "objective": "Langkah menuju arah depan.",
    "practice": "Tunjuk arah maju.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tunjuk arah maju. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 2,
    "indicator": "K1-PJOK-02-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-009",
    "title": "Menendang",
    "subject": "PJOK",
    "grade": "Kelas 1",
    "topic": "Gerak menggunakan benda",
    "objective": "Kaki menyentuh bola agar bergerak.",
    "practice": "Tunjuk bagian tubuh untuk menendang.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tunjuk bagian tubuh untuk menendang. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 3,
    "indicator": "K1-PJOK-03-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-014",
    "title": "Istirahat",
    "subject": "PJOK",
    "grade": "Kelas 1",
    "topic": "Sehat dan bugar",
    "objective": "Ada waktu untuk berhenti sejenak.",
    "practice": "Tunjuk tempat beristirahat.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tunjuk tempat beristirahat. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K1-PJOK-05-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-016",
    "title": "Kebersihan tangan",
    "subject": "PJOK",
    "grade": "Kelas 1",
    "topic": "Hidup sehat, aman, dan mencari bantuan",
    "objective": "Tangan dibersihkan dengan air dan sabun.",
    "practice": "Tunjuk sabun di tempat cuci tangan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tunjuk sabun di tempat cuci tangan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 6,
    "indicator": "K1-PJOK-06-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-019",
    "title": "Mencari bantuan",
    "subject": "PJOK",
    "grade": "Kelas 1",
    "topic": "Hidup sehat, aman, dan mencari bantuan",
    "objective": "Ceritakan masalah kepada orang dewasa tepercaya.",
    "practice": "Sebut orang dewasa yang bisa membantu.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Sebut orang dewasa yang bisa membantu. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 6,
    "indicator": "K1-PJOK-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "RUP-001",
    "title": "Tekanan pensil",
    "subject": "Seni Rupa",
    "grade": "Kelas 1",
    "topic": "Eksplorasi media seni rupa",
    "objective": "Pensil membuat garis yang bisa dihapus.",
    "practice": "Coba dua tekanan pensil.",
    "observation": "Coba dua tekanan pensil. Minta karya baru. Amati proses, hasil dan cara menjelaskan pilihan artistik.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-RUP-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "RUP-002",
    "title": "Sapuan kuas",
    "subject": "Seni Rupa",
    "grade": "Kelas 1",
    "topic": "Eksplorasi media seni rupa",
    "objective": "Gerak kuas memindahkan cat ke kertas.",
    "practice": "Tirukan gerak kuas dengan jari.",
    "observation": "Tirukan gerak kuas dengan jari. Minta karya baru. Amati proses, hasil dan cara menjelaskan pilihan artistik.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K1-RUP-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "MUS-001",
    "title": "Suara bernyanyi",
    "subject": "Seni Musik",
    "grade": "Kelas 1",
    "topic": "Bermain dan bernyanyi",
    "objective": "Suara mengikuti nada lagu.",
    "practice": "Nyanyikan satu baris lagu kesukaan.",
    "observation": "Nyanyikan satu baris lagu kesukaan. Dengarkan contoh lain dan minta respons musikal. Catat ketepatan bunyi dan alasan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-MUS-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "MUS-002",
    "title": "Suara berbicara",
    "subject": "Seni Musik",
    "grade": "Kelas 1",
    "topic": "Bermain dan bernyanyi",
    "objective": "Kata diucapkan seperti saat mengobrol.",
    "practice": "Ucapkan sapaan pagi seperti biasa.",
    "observation": "Ucapkan sapaan pagi seperti biasa. Dengarkan contoh lain dan minta respons musikal. Catat ketepatan bunyi dan alasan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-MUS-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "TAR-001",
    "title": "Daun tertiup",
    "subject": "Seni Tari",
    "grade": "Kelas 1",
    "topic": "Bergerak dengan rangsangan",
    "objective": "Gerak lembut mengikuti angin.",
    "practice": "Tirukan daun bergerak perlahan.",
    "observation": "Tirukan daun bergerak perlahan. Minta satu contoh gerak baru dan alasan pemilihannya.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-TAR-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "TAR-002",
    "title": "Burung terbang",
    "subject": "Seni Tari",
    "grade": "Kelas 1",
    "topic": "Bergerak dengan rangsangan",
    "objective": "Lengan membuka seperti sayap.",
    "practice": "Peragakan kepakan burung.",
    "observation": "Peragakan kepakan burung. Minta satu contoh gerak baru dan alasan pemilihannya.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-TAR-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "TEA-001",
    "title": "Pemain",
    "subject": "Seni Teater",
    "grade": "Kelas 1",
    "topic": "Mengenal dunia teater",
    "objective": "Orang yang memerankan tokoh.",
    "practice": "Mainkan peran seorang penjual.",
    "observation": "Mainkan peran seorang penjual. Gunakan adegan lain. Amati tindakan dan respons terhadap pasangan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-TEA-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "TEA-002",
    "title": "Penonton",
    "subject": "Seni Teater",
    "grade": "Kelas 1",
    "topic": "Mengenal dunia teater",
    "objective": "Orang yang menyimak pertunjukan.",
    "practice": "Tunjukkan sikap menyimak.",
    "observation": "Tunjukkan sikap menyimak. Gunakan adegan lain. Amati tindakan dan respons terhadap pasangan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K1-TEA-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-050",
    "title": "Perasaan tokoh",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Perasaan",
    "objective": "Menyimpulkan perasaan dari tindakan tokoh.",
    "practice": "Bacakan cerita pendek tanpa kata perasaan. Minta anak menyebutkan perasaan serta petunjuknya.",
    "observation": "Bacakan cerita pendek tanpa kata perasaan. Minta anak menyebutkan perasaan serta petunjuknya. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-080",
    "title": "Penyebab perasaan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Perasaan",
    "objective": "Menemukan penyebab perasaan yang disebutkan dalam cerita.",
    "practice": "Ceritakan dua hal yang membuat tokoh rekaan senang. Gunakan kata karena.",
    "observation": "Ceritakan dua hal yang membuat tokoh rekaan senang. Gunakan kata karena. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-081",
    "title": "Kata yang serupa",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Perasaan",
    "objective": "Memilih kata dengan makna perasaan yang serupa.",
    "practice": "Buat dua kalimat dengan kata senang dan gembira.",
    "observation": "Buat dua kalimat dengan kata senang dan gembira. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-052",
    "title": "Pesan pada tanda",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Petunjuk dan tanda",
    "objective": "Menjelaskan makna tanda di tempat umum.",
    "practice": "Perlihatkan tulisan peringatan baru. Minta anak memperagakan respons yang sesuai.",
    "observation": "Perlihatkan tulisan peringatan baru. Minta anak memperagakan respons yang sesuai. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K2-BI-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-088",
    "title": "Perintah dan larangan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Petunjuk dan tanda",
    "objective": "Membedakan kalimat perintah dan larangan.",
    "practice": "Buat satu perintah dan satu larangan untuk menjaga buku kelas.",
    "observation": "Buat satu perintah dan satu larangan untuk menjaga buku kelas. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K2-BI-03-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-096",
    "title": "Satu arti",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Keluarga",
    "objective": "Mempertahankan makna saat mengubah pasif menjadi aktif.",
    "practice": "Tulis dua kalimat yang sama artinya. Bacakan kepada teman.",
    "observation": "Tulis dua kalimat yang sama artinya. Bacakan kepada teman. Beri konteks baru. Minta anak menulis kalimat sendiri dan periksa kaidah yang dituju.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K2-BI-04-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-054",
    "title": "Mengajak teman",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Berteman",
    "objective": "Mengucapkan ajakan yang memberi teman pilihan.",
    "practice": "Peragakan cara mengajak teman tanpa memaksa. Nilai bahasa dan tanggapan atas penolakan.",
    "observation": "Peragakan cara mengajak teman tanpa memaksa. Nilai bahasa dan tanggapan atas penolakan. Gunakan percakapan baru dan nilai secara lisan melalui bermain peran.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K2-BI-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-104",
    "title": "Baca catatan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Menggunakan uang",
    "objective": "Membedakan rencana dari pembelian yang telah dilakukan.",
    "practice": "Buat catatan rekaan. Tulis satu barang yang sudah dibeli dan satu yang ditunda.",
    "observation": "Buat catatan rekaan. Tulis satu barang yang sudah dibeli dan satu yang ditunda. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K2-BI-06-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-105",
    "title": "Pesan cerita",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Menggunakan uang",
    "objective": "Menyimpulkan pesan cerita tentang penggunaan uang.",
    "practice": "Ceritakan satu kisah tentang berhemat. Tuliskan pesannya.",
    "observation": "Ceritakan satu kisah tentang berhemat. Tuliskan pesannya. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K2-BI-06-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-108",
    "title": "Bunyi akhir puisi",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Lingkungan",
    "objective": "Mencocokkan suku kata akhir pada baris puisi.",
    "practice": "Buat dua baris puisi. Akhiri dengan kata yang memiliki bunyi akhir serupa.",
    "observation": "Buat dua baris puisi. Akhiri dengan kata yang memiliki bunyi akhir serupa. Bacakan teks baru tanpa memperlihatkan tulisan. Catat jawaban lisan dan bukti dari teks.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K2-BI-07-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-112",
    "title": "Arti ungkapan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Hobi",
    "objective": "Menafsirkan ungkapan dari konteks cerita singkat.",
    "practice": "Buat cerita yang berakhir dengan ungkapan tidak putus asa.",
    "observation": "Buat cerita yang berakhir dengan ungkapan tidak putus asa. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K2-BI-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-113",
    "title": "Judul yang cocok",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 2",
    "topic": "Hobi",
    "objective": "Memilih judul yang merangkum kegiatan utama.",
    "practice": "Tulis tiga kalimat tentang sebuah hobi. Beri judul yang sesuai.",
    "observation": "Tulis tiga kalimat tentang sebuah hobi. Beri judul yang sesuai. Gunakan teks baru setara. Minta anak menunjukkan kata atau bagian yang menjadi bukti.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K2-BI-08-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-041",
    "title": "Hitung per sepuluh",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Bilangan sampai 50",
    "objective": "Menghitung kelompok sepuluh dan satuan lepas sampai 50.",
    "practice": "Susun ikatan benda dan beberapa benda lepas. Minta anak menuliskan jumlah dan menjelaskan nilai satu ikat.",
    "observation": "Susun ikatan benda dan beberapa benda lepas. Minta anak menuliskan jumlah dan menjelaskan nilai satu ikat. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-MTK-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-073",
    "title": "Baca bilangan",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Bilangan sampai 50",
    "objective": "Memilih lambang bilangan yang sesuai dengan nama bilangan sampai 50.",
    "practice": "Tulis dua nomor kursi. Minta teman membacanya.",
    "observation": "Tulis dua nomor kursi. Minta teman membacanya. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-MTK-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-074",
    "title": "Angka satuan",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Bilangan sampai 50",
    "objective": "Menentukan angka satuan pada bilangan dua angka termasuk nol satuan.",
    "practice": "Tulis 34. Lingkari angka satuannya.",
    "observation": "Tulis 34. Lingkari angka satuannya. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-MTK-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-081",
    "title": "Cari angka kosong",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Tambah dan kurang",
    "objective": "Menentukan suku yang hilang pada penjumlahan sederhana.",
    "practice": "Buat penjumlahan dengan hasil 15. Tutup satu bagian dan temukan lagi.",
    "observation": "Buat penjumlahan dengan hasil 15. Tutup satu bagian dan temukan lagi. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K2-MTK-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-082",
    "title": "Dua langkah hitung",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Tambah dan kurang",
    "objective": "Menyelesaikan soal cerita dua tahap berupa penambahan lalu pengurangan.",
    "practice": "Mulai dengan 9 benda. Tambah 4, lalu ambil 3. Ceritakan tiap langkah.",
    "observation": "Mulai dengan 9 benda. Tambah 4, lalu ambil 3. Ceritakan tiap langkah. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K2-MTK-02-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-088",
    "title": "Atas atau bawah?",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Letak dan pola",
    "objective": "Menentukan posisi atas atau bawah terhadap benda acuan.",
    "practice": "Gambar daun di atas bola dan bunga di bawah bola. Sebutkan posisi daun.",
    "observation": "Gambar daun di atas bola dan bunga di bawah bola. Sebutkan posisi daun. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K2-MTK-04-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-089",
    "title": "Bagian yang berulang",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Letak dan pola",
    "objective": "Menemukan bagian berulang terkecil pada pola bentuk.",
    "practice": "Buat pola dari tepuk dan ketuk. Ulangi tiga kali. Minta teman menirukan.",
    "observation": "Buat pola dari tepuk dan ketuk. Ulangi tiga kali. Minta teman menirukan. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K2-MTK-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-095",
    "title": "Berapa lama?",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Berat dan waktu",
    "objective": "Menentukan durasi antara dua jam tepat pada pagi yang sama.",
    "practice": "Gambar jam 8 pagi dan 10 pagi. Tunjukkan berapa jam yang berlalu.",
    "observation": "Gambar jam 8 pagi dan 10 pagi. Tunjukkan berapa jam yang berlalu. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K2-MTK-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-047",
    "title": "Hitung sampai 100",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Bilangan sampai 100",
    "objective": "Menyatakan jumlah dua angka dari nilai tempat.",
    "practice": "Gunakan puluhan dan satuan untuk mewakili jumlah baru. Minta anak menjelaskannya.",
    "observation": "Gunakan puluhan dan satuan untuk mewakili jumlah baru. Minta anak menjelaskannya. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K2-MTK-07-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-099",
    "title": "Pasar Buah",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Bilangan sampai 100",
    "objective": "Membandingkan dua bilangan dua angka sampai 100.",
    "practice": "Buat dua bilangan dengan puluhan sama. Lingkari yang lebih kecil.",
    "observation": "Buat dua bilangan dengan puluhan sama. Lingkari yang lebih kecil. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K2-MTK-07-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-102",
    "title": "Pilihan terbanyak",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Membaca data",
    "objective": "Menentukan kategori terbanyak pada diagram satu gambar per suara.",
    "practice": "Catat pilihan lima orang dengan gambar. Ceritakan mana yang paling banyak dipilih.",
    "observation": "Catat pilihan lima orang dengan gambar. Ceritakan mana yang paling banyak dipilih. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K2-MTK-08-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-103",
    "title": "Selisih suara",
    "subject": "Matematika",
    "grade": "Kelas 2",
    "topic": "Membaca data",
    "objective": "Menentukan selisih dua kategori dari diagram gambar.",
    "practice": "Gambar 6 bola dan 4 buku. Hubungkan tiap pasangan dan hitung sisanya.",
    "observation": "Gambar 6 bola dan 4 buku. Hubungkan tiap pasangan dan hitung sisanya. Gunakan bilangan, susunan atau gambar baru. Minta anak menunjukkan caranya.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K2-MTK-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-018",
    "title": "Memperbaiki kesalahan",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 2",
    "topic": "Mematuhi aturan keluarga",
    "objective": "Akui kesalahan lalu perbaiki akibatnya.",
    "practice": "Peragakan permintaan maaf.",
    "observation": "Peragakan permintaan maaf. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K2-PKN-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-022",
    "title": "Sila keempat",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 2",
    "topic": "Makna, penerapan, dan keteladanan Pancasila",
    "objective": "Dengarkan pendapat sebelum memutuskan bersama.",
    "practice": "Peragakan musyawarah kecil.",
    "observation": "Peragakan musyawarah kecil. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K2-PKN-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-026",
    "title": "Belajar dari teman",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 2",
    "topic": "Hobi dan keberagaman teman",
    "objective": "Keterampilan dapat dibagikan.",
    "practice": "Peragakan cara mengajarkan hobi.",
    "observation": "Peragakan cara mengajarkan hobi. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K2-PKN-03-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-030",
    "title": "Kerja bakti",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 2",
    "topic": "Kepedulian dan kerja sama menjaga lingkungan",
    "objective": "Warga bisa bekerja bersama menjaga lingkungan.",
    "practice": "Buat daftar tugas kerja bakti.",
    "observation": "Buat daftar tugas kerja bakti. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K2-PKN-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-023",
    "title": "Keseimbangan diam",
    "subject": "PJOK",
    "grade": "Kelas 2",
    "topic": "Gerakkan badan melalui keterampilan gerak dasar",
    "objective": "Tubuh menjaga posisi tanpa bergeser.",
    "practice": "Tirukan pose tegak yang nyaman.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tirukan pose tegak yang nyaman. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K2-PJOK-01-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-028",
    "title": "Menerima hasil",
    "subject": "PJOK",
    "grade": "Kelas 2",
    "topic": "Bermain bersama",
    "objective": "Hargai teman setelah permainan berakhir.",
    "practice": "Ucapkan selamat kepada lawan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Ucapkan selamat kepada lawan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 2,
    "indicator": "K2-PJOK-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-034",
    "title": "Sayur dan buah",
    "subject": "PJOK",
    "grade": "Kelas 2",
    "topic": "Memilih makanan sehat",
    "objective": "Aneka sayur dan buah memberi serat.",
    "practice": "Sebut satu buah dan satu sayuran.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Sebut satu buah dan satu sayuran. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 4,
    "indicator": "K2-PJOK-04-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-037",
    "title": "Periksa jarak",
    "subject": "PJOK",
    "grade": "Kelas 2",
    "topic": "Bergerak dengan aman",
    "objective": "Beri ruang bergerak antarpemain.",
    "practice": "Tandai dua tempat berdiri yang berjauhan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tandai dua tempat berdiri yang berjauhan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K2-PJOK-05-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-058",
    "title": "Gagasan utama",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Teks persahabatan",
    "objective": "Pilih gagasan utama lalu tunjuk fakta yang mendukungnya.",
    "practice": "Tuliskan satu gagasan tentang persahabatan. Tambahkan dua contoh.",
    "observation": "Tuliskan satu gagasan tentang persahabatan. Tambahkan dua contoh. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-114",
    "title": "Informasi penting",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Teks persahabatan",
    "objective": "Menemukan informasi tersurat pada pengumuman singkat.",
    "practice": "Bacakan pengumuman baru. Minta teman mencatat dua fakta penting.",
    "observation": "Bacakan pengumuman baru. Minta teman mencatat dua fakta penting. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-115",
    "title": "Rincian pendukung",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Teks persahabatan",
    "objective": "Memilih rincian yang benar-benar mendukung gagasan utama.",
    "practice": "Tuliskan satu gagasan tentang teman baik. Tambahkan dua rincian pendukung.",
    "observation": "Tuliskan satu gagasan tentang teman baik. Tambahkan dua rincian pendukung. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-059",
    "title": "Beri alasan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Pendapat dan alasan",
    "objective": "Sampaikan pendapat dan satu alasan yang berkaitan dengan teks.",
    "practice": "Ajukan satu usul untuk kelas. Gunakan kata karena untuk memberi alasan.",
    "observation": "Ajukan satu usul untuk kelas. Gunakan kata karena untuk memberi alasan. Sajikan cerita baru. Amati tuturan anak secara langsung dan nilai keterkaitan serta kejelasannya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K3-BI-02-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-120",
    "title": "Fakta atau pendapat?",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Pendapat dan alasan",
    "objective": "Membedakan pernyataan faktual dari penilaian pribadi.",
    "practice": "Tuliskan satu fakta tentang benda di meja dan satu pendapatmu tentang benda itu.",
    "observation": "Tuliskan satu fakta tentang benda di meja dan satu pendapatmu tentang benda itu. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K3-BI-02-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-060",
    "title": "Usaha tokoh",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Cerita inspiratif",
    "objective": "Ringkas upaya tokoh dan ajukan satu pertanyaan untuk diskusi.",
    "practice": "Ceritakan usaha seorang tokoh lalu ajukan satu pertanyaan untuk diskusi.",
    "observation": "Ceritakan usaha seorang tokoh lalu ajukan satu pertanyaan untuk diskusi. Sajikan cerita baru. Amati tuturan anak secara langsung dan nilai keterkaitan serta kejelasannya.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K3-BI-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-126",
    "title": "Masalah tokoh",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Cerita inspiratif",
    "objective": "Mengidentifikasi hambatan tokoh dalam cerita.",
    "practice": "Tuliskan satu hambatan tokoh dan satu kemungkinan jalan keluar.",
    "observation": "Tuliskan satu hambatan tokoh dan satu kemungkinan jalan keluar. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K3-BI-03-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-131",
    "title": "Akhir yang sesuai",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Cerita inspiratif",
    "objective": "Menghubungkan peristiwa dengan akhir cerita yang masuk akal.",
    "practice": "Buat cerita tiga bagian. Mulai dengan hambatan, lanjutkan dengan usaha dan tutup dengan perubahan.",
    "observation": "Buat cerita tiga bagian. Mulai dengan hambatan, lanjutkan dengan usaha dan tutup dengan perubahan. Minta anak menulis kalimat atau cerita baru. Nilai pemakaian kaidah dan kesesuaian isi secara terpisah.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K3-BI-03-07",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-061",
    "title": "Akibat tindakan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Dongeng lingkungan",
    "objective": "Tentukan akibat dari satu tindakan tokoh dan tulis akhir alternatif.",
    "practice": "Tulis akhir yang berbeda jika tokoh mengubah satu tindakannya.",
    "observation": "Tulis akhir yang berbeda jika tokoh mengubah satu tindakannya. Minta anak menulis kalimat atau cerita baru. Nilai pemakaian kaidah dan kesesuaian isi secara terpisah.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-BI-04-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-133",
    "title": "Latar dongeng",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Dongeng lingkungan",
    "objective": "Menentukan latar tempat berdasarkan petunjuk cerita.",
    "practice": "Ubah latar sebuah dongeng dari pantai ke pegunungan. Sesuaikan satu kejadian.",
    "observation": "Ubah latar sebuah dongeng dari pantai ke pegunungan. Sesuaikan satu kejadian. Gunakan teks singkat baru. Minta anak menunjukkan bagian yang mendukung jawabannya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-BI-04-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-137",
    "title": "Perbaiki akhir cerita",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 3",
    "topic": "Dongeng lingkungan",
    "objective": "Menulis penyelesaian dongeng yang menjawab masalah lingkungan.",
    "practice": "Tulislah dongeng tentang sungai. Buat dua akhir dan jelaskan mana yang lebih menjaga alam.",
    "observation": "Tulislah dongeng tentang sungai. Buat dua akhir dan jelaskan mana yang lebih menjaga alam. Minta anak menulis kalimat atau cerita baru. Nilai pemakaian kaidah dan kesesuaian isi secara terpisah.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-BI-04-07",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-049",
    "title": "Nilai tempat",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Bilangan dan operasi",
    "objective": "Pisahkan nilai tempat hingga 1.000 dari operasi sampai 100. Mulai dari pengelompokan konkret.",
    "practice": "Buat bilangan dengan lima ratusan dan tiga satuan. Jelaskan tempat nol.",
    "observation": "Buat bilangan dengan lima ratusan dan tiga satuan. Jelaskan tempat nol. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-MTK-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-104",
    "title": "Baca ratusan",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Bilangan dan operasi",
    "objective": "Mencocokkan nama dan lambang bilangan tiga angka termasuk nilai tempat nol.",
    "practice": "Tuliskan dua bilangan tiga angka dengan nol di tempat yang berbeda. Bacakan.",
    "observation": "Tuliskan dua bilangan tiga angka dengan nol di tempat yang berbeda. Bacakan. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-MTK-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-105",
    "title": "Bandingkan ratusan",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Bilangan dan operasi",
    "objective": "Membandingkan bilangan ratusan berdasarkan nilai tempat.",
    "practice": "Bandingkan 308 dan 380. Jelaskan angka yang menentukan.",
    "observation": "Bandingkan 308 dan 380. Jelaskan angka yang menentukan. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-MTK-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-109",
    "title": "Kelompok sama banyak",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Bilangan dan operasi",
    "objective": "Menentukan hasil kali melalui kelompok sama banyak.",
    "practice": "Gambar 4 piring dengan 6 jeruk di setiap piring. Tulis perkaliannya.",
    "observation": "Gambar 4 piring dengan 6 jeruk di setiap piring. Tulis perkaliannya. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-MTK-01-07",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-110",
    "title": "Bagi sama rata",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Bilangan dan operasi",
    "objective": "Menentukan bagian setiap orang pada pembagian sama rata tanpa sisa.",
    "practice": "Bagi 24 benda sama banyak ke 4 wadah. Periksa dengan perkalian.",
    "observation": "Bagi 24 benda sama banyak ke 4 wadah. Periksa dengan perkalian. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-MTK-01-08",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-113",
    "title": "Baca penggaris",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Panjang dan berat",
    "objective": "Mengukur panjang dengan selisih dua tanda penggaris.",
    "practice": "Letakkan pensil mulai di angka 2 pada penggaris. Tunjukkan cara mengukurnya.",
    "observation": "Letakkan pensil mulai di angka 2 pada penggaris. Tunjukkan cara mengukurnya. Sajikan benda atau gambar yang diputar. Minta anak menunjukkan dengan jari, lalu menjelaskan hasilnya.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K3-MTK-03-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-117",
    "title": "Besar sudut",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Sisi, sudut dan garis",
    "objective": "Membedakan sudut siku-siku, lancip dan tumpul dengan pembanding.",
    "practice": "Gunakan pojok kertas sebagai pembanding. Gambarkan sudut lebih kecil dan lebih besar.",
    "observation": "Gunakan pojok kertas sebagai pembanding. Gambarkan sudut lebih kecil dan lebih besar. Sajikan benda atau gambar yang diputar. Minta anak menunjukkan dengan jari, lalu menjelaskan hasilnya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-MTK-04-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-119",
    "title": "Garis tegak lurus",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Sisi, sudut dan garis",
    "objective": "Mengenali perpotongan tegak lurus setelah gambar diputar.",
    "practice": "Putar selembar kertas. Tunjukkan dua tepi yang tetap tegak lurus.",
    "observation": "Putar selembar kertas. Tunjukkan dua tepi yang tetap tegak lurus. Sajikan benda atau gambar yang diputar. Minta anak menunjukkan dengan jari, lalu menjelaskan hasilnya.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-MTK-04-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-121",
    "title": "Selisih pada tabel",
    "subject": "Matematika",
    "grade": "Kelas 3",
    "topic": "Membaca tabel",
    "objective": "Menghitung selisih nilai terbesar dan terkecil dari tabel.",
    "practice": "Buat tabel jumlah tiga jenis buku. Jelaskan selisih tertinggi dan terendah.",
    "observation": "Buat tabel jumlah tiga jenis buku. Jelaskan selisih tertinggi dan terendah. Gunakan bilangan atau gambar baru. Minta anak menjelaskan dan memeriksa caranya.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K3-MTK-05-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-007",
    "title": "Bukti tertulis",
    "subject": "IPAS",
    "grade": "Kelas 3",
    "topic": "Sejarah keluarga dan perubahan sosial budaya",
    "objective": "Catatan bertanggal membantu memeriksa kapan peristiwa terjadi.",
    "practice": "Buat catatan bertanggal tentang tokoh rekaan.",
    "observation": "Buat catatan bertanggal tentang tokoh rekaan. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K3-IPAS-02-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-015",
    "title": "Bunga dan buah",
    "subject": "IPAS",
    "grade": "Kelas 3",
    "topic": "Siklus hidup hewan dan tumbuhan",
    "objective": "Pada banyak tumbuhan bunga dapat berkembang menjadi buah setelah pembuahan.",
    "practice": "Gambar urutan bunga hingga buah.",
    "observation": "Gambar urutan bunga hingga buah. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K3-IPAS-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-023",
    "title": "Energi listrik",
    "subject": "IPAS",
    "grade": "Kelas 3",
    "topic": "Bentuk dan sumber energi",
    "objective": "Arus listrik dapat menjalankan alat.",
    "practice": "Sebutkan dua alat yang memakai baterai.",
    "observation": "Sebutkan dua alat yang memakai baterai. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K3-IPAS-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-026",
    "title": "Posisi relatif",
    "subject": "IPAS",
    "grade": "Kelas 3",
    "topic": "Arah, posisi, dan denah",
    "objective": "Letak dijelaskan dengan benda lain sebagai patokan.",
    "practice": "Sebutkan letak buku terhadap meja.",
    "observation": "Sebutkan letak buku terhadap meja. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K3-IPAS-07-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-031",
    "title": "Perubahan wujud",
    "subject": "IPAS",
    "grade": "Kelas 3",
    "topic": "Wujud zat dan perubahannya",
    "objective": "Suatu zat dapat berubah antara padat, cair dan gas.",
    "practice": "Gambar perjalanan es hingga mencair.",
    "observation": "Gambar perjalanan es hingga mencair. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K3-IPAS-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-034",
    "title": "Bagian dari Indonesia",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 3",
    "topic": "Identitas diri, keluarga, dan tempat tinggal dalam NKRI",
    "objective": "Desa dan kota kita berada dalam wilayah Indonesia.",
    "practice": "Urutkan desa, kabupaten, provinsi dan negara.",
    "observation": "Urutkan desa, kabupaten, provinsi dan negara. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K3-PKN-01-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-038",
    "title": "Kewajiban belajar",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 3",
    "topic": "Aturan, kesepakatan, hak dan kewajiban",
    "objective": "Lakukan bagianmu agar kegiatan belajar berjalan baik.",
    "practice": "Susun daftar persiapan belajar.",
    "observation": "Susun daftar persiapan belajar. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K3-PKN-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-043",
    "title": "Melawan ejekan",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 3",
    "topic": "Keragaman suku dan budaya serta bahasa persatuan",
    "objective": "Hentikan ejekan dengan aman dan cari dukungan.",
    "practice": "Latih kalimat untuk menghentikan ejekan.",
    "observation": "Latih kalimat untuk menghentikan ejekan. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K3-PKN-03-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "ING-001",
    "title": "Hello!",
    "subject": "Bahasa Inggris",
    "grade": "Kelas 3",
    "topic": "Perkenalan diri",
    "objective": "Halo!",
    "practice": "Pakai kata ini dalam kalimat baru.",
    "observation": "Gunakan “Hello!” dalam ujaran baru. Jelaskan maksudnya. Gunakan ungkapan pada situasi baru. Periksa makna dan pengucapan secara lisan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K3-ING-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "ING-002",
    "title": "My name is",
    "subject": "Bahasa Inggris",
    "grade": "Kelas 3",
    "topic": "Perkenalan diri",
    "objective": "Nama saya.",
    "practice": "Buat contoh lain dengan ungkapan ini.",
    "observation": "Gunakan “My name is” dalam ujaran baru. Jelaskan maksudnya. Gunakan ungkapan pada situasi baru. Periksa makna dan pengucapan secara lisan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K3-ING-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-047",
    "title": "Ketepatan irama",
    "subject": "PJOK",
    "grade": "Kelas 3",
    "topic": "Rangkaian gerak berirama dan senam kelompok",
    "objective": "Gerak sesuai ketukan.",
    "practice": "Ketuk jari mengikuti empat hitungan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Ketuk jari mengikuti empat hitungan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 3,
    "indicator": "K3-PJOK-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-052",
    "title": "Kekuatan otot",
    "subject": "PJOK",
    "grade": "Kelas 3",
    "topic": "Aktivitas fisik, kelincahan, dan kekuatan",
    "objective": "Otot menghasilkan gaya untuk melawan beban.",
    "practice": "Sebut aktivitas yang memerlukan gaya dorong.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Sebut aktivitas yang memerlukan gaya dorong. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 4,
    "indicator": "K3-PJOK-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-054",
    "title": "Kebiasaan aktif",
    "subject": "PJOK",
    "grade": "Kelas 3",
    "topic": "Gaya hidup sehat, gizi, dan penanganan cedera ringan",
    "objective": "Pilih kesempatan bergerak sehari-hari.",
    "practice": "Ceritakan waktu bergerak di rumah.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Ceritakan waktu bergerak di rumah. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K3-PJOK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-057",
    "title": "Dukungan teman",
    "subject": "PJOK",
    "grade": "Kelas 3",
    "topic": "Gaya hidup sehat, gizi, dan penanganan cedera ringan",
    "objective": "Panggil orang dewasa saat teman terluka.",
    "practice": "Sebut siapa yang bisa dipanggil.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Sebut siapa yang bisa dipanggil. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K3-PJOK-05-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-062",
    "title": "Siapa melakukan apa?",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Pertumbuhan diri, narasi, dan kalimat transitif/intransitif",
    "objective": "Ceritakan perubahan tokoh dan periksa apakah kata kerjanya memerlukan objek.",
    "practice": "Buat satu kalimat dengan objek dan satu tanpa objek. Jelaskan bedanya.",
    "observation": "Bandingkan “Matoa terdiam” dan “Matoa membuka pintu”. Ceritakan perubahan tindakan dan tunjukkan verba yang memerlukan objek.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-138",
    "title": "Perubahan tokoh",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Pertumbuhan diri, narasi, dan kalimat transitif/intransitif",
    "objective": "Kata dulu mengantar kita ke keadaan awal.",
    "practice": "Ceritakan dua perubahan tokoh dengan dulu dan kini.",
    "observation": "Ceritakan dua perubahan tokoh dengan dulu dan kini. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-139",
    "title": "Kata kerja aktif",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Pertumbuhan diri, narasi, dan kalimat transitif/intransitif",
    "objective": "Kata kerja menunjukkan tindakan tokoh.",
    "practice": "Tulis tiga kata kerja dan peragakan satu.",
    "observation": "Tulis tiga kata kerja dan peragakan satu. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-147",
    "title": "Alat yang tepat",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Kehidupan di rumah, ide pokok, dan awalan me-",
    "objective": "Hubungkan kata kerja dengan alat untuk melakukannya.",
    "practice": "Jelaskan fungsi dua alat di rumah.",
    "observation": "Jelaskan fungsi dua alat di rumah. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K4-BI-02-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-064",
    "title": "Suara warga",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Lingkungan sekitar, teks argumentasi, dan awalan ber-",
    "objective": "Buat pendapat tentang lingkungan dengan satu bukti.",
    "practice": "Tuliskan usul untuk lingkungan sekolah. Sertakan satu hasil pengamatan.",
    "observation": "Amati ilustrasi halaman sekolah. Nyatakan pendapat dan kaitkan dengan satu detail yang terlihat.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K4-BI-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-156",
    "title": "Pertanyaan di mana",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Aktivitas fisik, ide pokok, dan wawancara",
    "objective": "Di mana menanyakan lokasi kegiatan.",
    "practice": "Tulis tanya jawab tentang tempat berlatih.",
    "observation": "Tulis tanya jawab tentang tempat berlatih. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K4-BI-04-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-157",
    "title": "Ringkasan tujuan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Aktivitas fisik, ide pokok, dan wawancara",
    "objective": "Ringkasan bisa menyebut kegiatan dan tujuannya.",
    "practice": "Ringkas kegiatan dan tujuan dalam satu kalimat.",
    "observation": "Ringkas kegiatan dan tujuan dalam satu kalimat. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K4-BI-04-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-066",
    "title": "Pasar kecil",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Barter, uang, dan teks prosedur",
    "objective": "Periksa urutan petunjuk dengan mencoba kegiatan jual beli tiruan.",
    "practice": "Tuliskan tiga petunjuk untuk bermain pasar dengan uang kertas buatan.",
    "observation": "Coba petunjuk jual beli dengan uang mainan. Temukan satu langkah yang tertukar, perbaiki dan uji kembali.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K4-BI-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-166",
    "title": "Makna lugas",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Puisi dan kalimat efektif",
    "objective": "Bayangkan peristiwa nyata di balik bahasa puisi.",
    "practice": "Ubah satu larik puisimu menjadi kalimat biasa.",
    "observation": "Ubah satu larik puisimu menjadi kalimat biasa. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K4-BI-06-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-068",
    "title": "Jembatan cerita",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Asal-usul, narasi, dan penghubung antarkalimat",
    "objective": "Susun peristiwa dan pilih kata penghubung yang tepat.",
    "practice": "Tulis tiga peristiwa dan hubungkan dengan dua penghubung yang sesuai.",
    "observation": "Urutkan tiga peristiwa acak dan pilih penghubung waktu serta sebab yang sesuai dengan hubungan peristiwa.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K4-BI-07-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-170",
    "title": "Judul kisah",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Asal-usul, narasi, dan penghubung antarkalimat",
    "objective": "Judul mewakili rangkaian peristiwa utama.",
    "practice": "Pilih judul cerita dan jelaskan alasannya.",
    "observation": "Pilih judul cerita dan jelaskan alasannya. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K4-BI-07-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-175",
    "title": "Hubungan bacaan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Kesehatan tubuh serta pemahaman teks naratif dan informatif",
    "objective": "Cari persamaan antara kejadian dan penjelasan.",
    "practice": "Pasangkan cerita sederhana dengan penjelasan terkait.",
    "observation": "Pasangkan cerita sederhana dengan penjelasan terkait. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K4-BI-08-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-176",
    "title": "Kata kunci",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 4",
    "topic": "Kesehatan tubuh serta pemahaman teks naratif dan informatif",
    "objective": "Kata kunci membantu mencari informasi lanjutan.",
    "practice": "Pilih dua kata kunci dari bacaan baru.",
    "observation": "Pilih dua kata kunci dari bacaan baru. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K4-BI-08-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-054",
    "title": "Nilai angka",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Bilangan cacah sampai 10.000, operasi hitung, faktor, dan kelipatan",
    "objective": "Pisahkan bilangan hingga 10.000, tambah dan kurang hingga 1.000, kali dan bagi hingga 100, lalu faktor dan kelipatan.",
    "practice": "Tulis dua bilangan empat angka. Letakkan angka dua di tempat berbeda. Bandingkan nilainya.",
    "observation": "Uraikan 7.042. Hitung 348 + 125 dan periksa dengan pengurangan. Gunakan 6 × 8 = 48 untuk menunjukkan pembagian, faktor serta kelipatan.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-MTK-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-122",
    "title": "Susun ribuan",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Bilangan cacah sampai 10.000, operasi hitung, faktor, dan kelipatan",
    "objective": "Susun ribuan, ratusan, puluhan dan satuan.",
    "practice": "Uraikan bilangan rumah rekaan.",
    "observation": "Uraikan bilangan rumah rekaan. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-MTK-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-123",
    "title": "Letak nol",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Bilangan cacah sampai 10.000, operasi hitung, faktor, dan kelipatan",
    "objective": "Puluhan ada di posisi kedua dari kanan.",
    "practice": "Tulislah angka dengan nol di tiga letak berbeda.",
    "observation": "Tulislah angka dengan nol di tiga letak berbeda. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-MTK-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-129",
    "title": "Faktor bilangan",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Bilangan cacah sampai 10.000, operasi hitung, faktor, dan kelipatan",
    "objective": "Hasil bagi harus bulat tanpa sisa.",
    "practice": "Tulis semua faktor dua belas.",
    "observation": "Tulis semua faktor dua belas. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-MTK-01-09",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-130",
    "title": "Kelipatan berikut",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Bilangan cacah sampai 10.000, operasi hitung, faktor, dan kelipatan",
    "objective": "Tambahkan satu kali bilangan dasarnya.",
    "practice": "Tulis lima kelipatan positif pertama dari enam.",
    "observation": "Tulis lima kelipatan positif pertama dari enam. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-MTK-01-10",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-136",
    "title": "Arti persen",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Pecahan, desimal, dan persen",
    "objective": "Persen berarti per seratus.",
    "practice": "Warnai dua puluh petak pada kotak seratus.",
    "observation": "Warnai dua puluh petak pada kotak seratus. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K4-MTK-02-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-056",
    "title": "Langkah berikut",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Pola gambar dan pola bilangan",
    "objective": "Temukan aturan penambahan atau pengurangan dan jelaskan dua suku berikutnya.",
    "practice": "Buat pola berkurang tiga. Mintalah teman melanjutkan dua langkah.",
    "observation": "Temukan aturan tetap pada 39, 35, 31. Tulis dua suku selanjutnya dan buktikan aturan berlaku di setiap langkah.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K4-MTK-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-141",
    "title": "Sisa permukaan",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Pengukuran luas dan volume",
    "objective": "Kurangi seluruh petak dengan yang sudah tertutup.",
    "practice": "Tutup sebagian kotak lalu hitung sisanya.",
    "observation": "Tutup sebagian kotak lalu hitung sisanya. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K4-MTK-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-058",
    "title": "Potongan bentuk",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Ciri, komposisi, dan dekomposisi bangun datar",
    "objective": "Bongkar lalu bentuk kembali satu bangun dari dua potongan.",
    "practice": "Potong kertas persegi sepanjang diagonal dengan bantuan orang dewasa. Susun kembali.",
    "observation": "Pisahkan persegi menjadi dua segitiga kongruen. Susun kembali menjadi satu segitiga besar tanpa tumpang tindih dan jelaskan apa yang tetap.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K4-MTK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-144",
    "title": "Menggabung persegi",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Ciri, komposisi, dan dekomposisi bangun datar",
    "objective": "Rapatkan persegi tanpa celah pada satu baris.",
    "practice": "Susun empat persegi dan ukur panjang totalnya.",
    "observation": "Susun empat persegi dan ukur panjang totalnya. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K4-MTK-05-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-147",
    "title": "Jumlah dua kelompok",
    "subject": "Matematika",
    "grade": "Kelas 4",
    "topic": "Piktogram dan diagram batang",
    "objective": "Gabungkan nilai kedua batang.",
    "practice": "Buat tabel dan diagram dua kelompok benda.",
    "observation": "Buat tabel dan diagram dua kelompok benda. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K4-MTK-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-038",
    "title": "Gaya gesek",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Gaya, gesekan, dan magnet",
    "objective": "Dua permukaan yang bergesekan dapat menghambat gerak.",
    "practice": "Bandingkan gerak penghapus di kain dan meja.",
    "observation": "Bandingkan gerak penghapus di kain dan meja. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K4-IPAS-02-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-046",
    "title": "Iklim",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Iklim, efek rumah kaca, dan karbon",
    "objective": "Pola cuaca dipelajari dalam rentang puluhan tahun.",
    "practice": "Jelaskan mengapa hujan sehari belum menunjukkan iklim.",
    "observation": "Jelaskan mengapa hujan sehari belum menunjukkan iklim. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K4-IPAS-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-055",
    "title": "Komunikasi dua arah",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Peran, aturan, dan interaksi sosial",
    "objective": "Kita menyampaikan pesan dan menyimak tanggapan.",
    "practice": "Peragakan bertanya dan mengulang jawaban.",
    "observation": "Peragakan bertanya dan mengulang jawaban. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K4-IPAS-06-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-058",
    "title": "Kerajinan daerah",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Keragaman budaya dan kearifan lokal",
    "objective": "Keterampilan mengolah bahan dapat diwariskan melalui latihan.",
    "practice": "Gambar bahan dan hasil sebuah kerajinan.",
    "observation": "Gambar bahan dan hasil sebuah kerajinan. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K4-IPAS-07-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-063",
    "title": "Hemat listrik",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Pelestarian lingkungan dan pengurangan jejak karbon",
    "objective": "Kurangi pemakaian energi ketika alat tidak diperlukan.",
    "practice": "Buat pengingat hemat listrik.",
    "observation": "Buat pengingat hemat listrik. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K4-IPAS-08-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-064",
    "title": "Perjalanan rendah emisi",
    "subject": "IPAS",
    "grade": "Kelas 4",
    "topic": "Pelestarian lingkungan dan pengurangan jejak karbon",
    "objective": "Berjalan kaki atau berbagi kendaraan dapat mengurangi emisi per orang.",
    "practice": "Bandingkan dua pilihan perjalanan pendek.",
    "observation": "Bandingkan dua pilihan perjalanan pendek. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K4-IPAS-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-051",
    "title": "Layanan masyarakat",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 4",
    "topic": "Identitas masyarakat, desa, dan kelurahan",
    "objective": "Fasilitas umum membantu memenuhi kebutuhan warga.",
    "practice": "Pasangkan tiga fasilitas dengan fungsinya.",
    "observation": "Pasangkan tiga fasilitas dengan fungsinya. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K4-PKN-01-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-055",
    "title": "Kewajiban merawat",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 4",
    "topic": "Aturan, hak, dan kewajiban",
    "objective": "Pemakai ikut bertanggung jawab menjaga barang bersama.",
    "practice": "Buat petunjuk perawatan buku.",
    "observation": "Buat petunjuk perawatan buku. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K4-PKN-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-059",
    "title": "Manfaat gotong royong",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 4",
    "topic": "Gotong royong, keberagaman, dan persatuan",
    "objective": "Tenaga bersama dapat mempercepat dan meringankan pekerjaan.",
    "practice": "Bandingkan kerja sendiri dan bersama.",
    "observation": "Bandingkan kerja sendiri dan bersama. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K4-PKN-03-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-062",
    "title": "Batas kedalaman",
    "subject": "PJOK",
    "grade": "Kelas 4",
    "topic": "Gerak dasar dan aktivitas di air",
    "objective": "Perhatikan penanda batas di kolam.",
    "practice": "Kenali simbol batas kolam pada gambar.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Kenali simbol batas kolam pada gambar. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K4-PJOK-01-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-067",
    "title": "Permainan kooperatif",
    "subject": "PJOK",
    "grade": "Kelas 4",
    "topic": "Permainan invasi, net, lapangan, target, dan kooperatif",
    "objective": "Seluruh kelompok mencapai satu tujuan bersama.",
    "practice": "Usulkan permainan tanpa tim lawan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Usulkan permainan tanpa tim lawan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 2,
    "indicator": "K4-PJOK-02-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-073",
    "title": "Catatan aktivitas",
    "subject": "PJOK",
    "grade": "Kelas 4",
    "topic": "Aktivitas fisik dan kebugaran",
    "objective": "Rekam jenis dan waktu kegiatan.",
    "practice": "Buat contoh tabel aktivitas rekaan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Buat contoh tabel aktivitas rekaan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 4,
    "indicator": "K4-PJOK-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-075",
    "title": "Jeda layar",
    "subject": "PJOK",
    "grade": "Kelas 4",
    "topic": "Waktu layar, gizi, dan penanganan cedera ringan",
    "objective": "Selang waktu tanpa layar memberi kesempatan bergerak.",
    "practice": "Rancang jeda aktif setelah menonton.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Rancang jeda aktif setelah menonton. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K4-PJOK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-078",
    "title": "Laporan kejadian",
    "subject": "PJOK",
    "grade": "Kelas 4",
    "topic": "Waktu layar, gizi, dan penanganan cedera ringan",
    "objective": "Sampaikan apa yang terjadi dan di mana.",
    "practice": "Susun laporan rekaan untuk pendamping.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Susun laporan rekaan untuk pendamping. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K4-PJOK-05-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-070",
    "title": "Potret lewat kata",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Keunikan diri",
    "objective": "Tulis deskripsi berdasarkan dua ciri yang dapat diamati.",
    "practice": "Gambarkan sebuah benda dengan tiga ciri tanpa menyebut namanya. Minta teman menebak.",
    "observation": "Amati satu daun. Tulis dua ciri yang dapat diperiksa agar teman dapat memilihnya dari tiga daun berbeda.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-177",
    "title": "Deskripsi tampak",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Keunikan diri",
    "objective": "Gunakan ciri yang bisa diamati untuk mengenalkan tokoh.",
    "practice": "Tulis dua ciri yang tampak pada tokoh rekaan.",
    "observation": "Tulis dua ciri yang tampak pada tokoh rekaan. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-178",
    "title": "Sifat tersirat",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Keunikan diri",
    "objective": "Simpulkan sifat dari tindakan, bukan penampilan.",
    "practice": "Tuliskan satu tindakan yang menunjukkan sifat sabar.",
    "observation": "Tuliskan satu tindakan yang menunjukkan sifat sabar. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-183",
    "title": "Petunjuk genre",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Buku sebagai jendela dunia",
    "objective": "Kata tertentu bisa mengisyaratkan bentuk bacaan.",
    "practice": "Tandai kata perintah dalam panduan penggunaan.",
    "observation": "Tandai kata perintah dalam panduan penggunaan. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K5-BI-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-184",
    "title": "Judul buku",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Buku sebagai jendela dunia",
    "objective": "Pilih judul yang mewakili isi dan bentuk bacaan.",
    "practice": "Buat dua usulan judul lalu pilih yang paling sesuai.",
    "observation": "Buat dua usulan judul lalu pilih yang paling sesuai. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K5-BI-02-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-073",
    "title": "Catatan usaha",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Belajar berwirausaha",
    "objective": "Tulis pertanyaan wawancara lalu ringkas fakta dari jawaban.",
    "practice": "Buat wawancara rekaan dengan penjual. Ringkas jawabannya menjadi satu kalimat.",
    "observation": "Buat dua pertanyaan untuk penjual rekaan. Ringkas dua fakta dari jawabannya serta pisahkan pendapat pewawancara.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-BI-04-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-190",
    "title": "Fakta produk",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Belajar berwirausaha",
    "objective": "Nama barang menunjukkan produk yang ditawarkan.",
    "practice": "Susun pertanyaan tentang jenis produk.",
    "observation": "Susun pertanyaan tentang jenis produk. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-BI-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-196",
    "title": "Rincian pertama",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Cinta Indonesia",
    "objective": "Urutan penyebutan membantu mencatat rincian.",
    "practice": "Urutkan tiga rincian sebuah taman.",
    "observation": "Urutkan tiga rincian sebuah taman. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K5-BI-05-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-197",
    "title": "Pasangan rincian",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Cinta Indonesia",
    "objective": "Kata dan dapat merangkai dua rincian setara.",
    "practice": "Rangkai dua ciri tempat dengan kata dan.",
    "observation": "Rangkai dua ciri tempat dengan kata dan. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K5-BI-05-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-075",
    "title": "Dari mana kabarnya?",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Sayangi Bumi",
    "objective": "Bandingkan dua sumber dan susun laporan dengan menyebut asal informasi.",
    "practice": "Buat laporan singkat dari dua sumber rekaan. Sebutkan asal setiap informasi.",
    "observation": "Bandingkan dua kabar tentang peristiwa sama. Tulis laporan yang menamai kedua sumber dan menandai perbedaan yang belum terjawab.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K5-BI-06-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-204",
    "title": "Memeriksa laporan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 5",
    "topic": "Sayangi Bumi",
    "objective": "Gunakan pengamatan pembanding pada objek yang sama.",
    "practice": "Susun cara memeriksa jumlah pohon di kebun rekaan.",
    "observation": "Susun cara memeriksa jumlah pohon di kebun rekaan. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K5-BI-06-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-060",
    "title": "Puluhan ribu",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Bilangan cacah sampai 100.000",
    "objective": "Uraikan nilai tempat hingga 100.000 dan periksa taksiran hasil operasi.",
    "practice": "Tulis bilangan lima angka dengan dua nol. Uraikan sebagai penjumlahan.",
    "observation": "Uraikan 72.406. Taksir 3.980 + 2.015 ke ribuan terdekat dan bandingkan dengan hasil tepat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-MTK-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-148",
    "title": "Angka puluhan ribu",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Bilangan cacah sampai 100.000",
    "objective": "Lima angka berarti tempat paling kiri puluhan ribu.",
    "practice": "Uraikan satu bilangan lima angka.",
    "observation": "Uraikan satu bilangan lima angka. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-MTK-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-149",
    "title": "Bandingkan bilangan",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Bilangan cacah sampai 100.000",
    "objective": "Bandingkan angka puluhan ribu lalu ribu.",
    "practice": "Urutkan empat bilangan lima angka.",
    "observation": "Urutkan empat bilangan lima angka. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-MTK-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-157",
    "title": "Kelipatan terkecil",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "KPK dan FPB",
    "objective": "Cari kelipatan positif pertama yang sama.",
    "practice": "Tulis daftar kelipatan enam dan sembilan hingga bertemu.",
    "observation": "Tulis daftar kelipatan enam dan sembilan hingga bertemu. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K5-MTK-02-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-158",
    "title": "Faktor terbesar",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "KPK dan FPB",
    "objective": "Cari pembagi bersama yang paling besar.",
    "practice": "Periksa semua faktor dua belas dan delapan belas.",
    "observation": "Periksa semua faktor dua belas dan delapan belas. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K5-MTK-02-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-166",
    "title": "Sisi belum diketahui",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Keliling bangun datar",
    "objective": "Kurangi keliling dengan jumlah dua sisi yang diketahui.",
    "practice": "Gambar segitiga dan beri ukuran pada tiap sisi.",
    "observation": "Gambar segitiga dan beri ukuran pada tiap sisi. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-MTK-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-064",
    "title": "Ubin lantai",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Luas bangun datar",
    "objective": "Tutup permukaan dengan petak atau pecah bangun, lalu hitung luasnya.",
    "practice": "Gambar persegi panjang seluas dua belas petak. Buat bentuk lain dengan luas sama.",
    "observation": "Dari persegi panjang 6 × 4 petak hilangkan pojok 2 × 2 petak. Hitung luas sisanya dengan dua cara dan nyatakan satuan persegi.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K5-MTK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-167",
    "title": "Luas persegi",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Luas bangun datar",
    "objective": "Kalikan panjang sisi dengan dirinya sendiri.",
    "practice": "Buktikan luas persegi dengan petak.",
    "observation": "Buktikan luas persegi dengan petak. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K5-MTK-05-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-175",
    "title": "Simetri lipat",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Membandingkan sifat bangun datar",
    "objective": "Setiap sisi segi banyak beraturan berkaitan dengan satu sumbu simetri.",
    "practice": "Periksa sumbu simetri persegi dengan lipatan.",
    "observation": "Periksa sumbu simetri persegi dengan lipatan. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K5-MTK-07-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-176",
    "title": "Sudut segitiga",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Membandingkan sifat bangun datar",
    "objective": "Jumlah tiga sudut dalam segitiga ialah seratus delapan puluh derajat.",
    "practice": "Tunjukkan jumlah tiga sudut dengan potongan gambar.",
    "observation": "Tunjukkan jumlah tiga sudut dengan potongan gambar. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K5-MTK-07-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-179",
    "title": "Data terbesar",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Data, piktogram, dan diagram batang",
    "objective": "Baca nilai setiap kelompok dengan skala yang sama.",
    "practice": "Tulis kesimpulan dari data tiga kelompok.",
    "observation": "Tulis kesimpulan dari data tiga kelompok. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K5-MTK-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-184",
    "title": "Urutan turun",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Bilangan cacah sampai 1.000.000",
    "objective": "Cari nilai tempat tertinggi yang berbeda.",
    "practice": "Urutkan tiga bilangan dari yang terbesar.",
    "observation": "Urutkan tiga bilangan dari yang terbesar. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 9,
    "indicator": "K5-MTK-09-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-185",
    "title": "Menuju satu juta",
    "subject": "Matematika",
    "grade": "Kelas 5",
    "topic": "Bilangan cacah sampai 1.000.000",
    "objective": "Sepuluh ratus ribu membentuk satu juta.",
    "practice": "Peragakan satu juta dengan sepuluh kartu seratus ribu.",
    "observation": "Peragakan satu juta dengan sepuluh kartu seratus ribu. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 9,
    "indicator": "K5-MTK-09-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-071",
    "title": "Konsumsi",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Kebutuhan dan kegiatan ekonomi daerah",
    "objective": "Konsumen menggunakan barang atau jasa untuk memenuhi kebutuhan.",
    "practice": "Catat dua barang yang kamu gunakan.",
    "observation": "Catat dua barang yang kamu gunakan. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K5-IPAS-02-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-080",
    "title": "Hujan",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Siklus air dan air bersih",
    "objective": "Butir air di awan yang cukup besar dapat jatuh ke bumi.",
    "practice": "Gambar tahap turunnya air dari awan.",
    "observation": "Gambar tahap turunnya air dari awan. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-IPAS-04-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-089",
    "title": "Dukungan tepercaya",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Pubertas, kesehatan, dan privasi",
    "objective": "Ceritakan kekhawatiran kepada orang dewasa yang dapat membantu.",
    "practice": "Susun contoh permintaan bantuan tokoh rekaan.",
    "observation": "Susun contoh permintaan bantuan tokoh rekaan. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K5-IPAS-06-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-092",
    "title": "Pembiasan",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Cahaya, bayangan, dan warna",
    "objective": "Cahaya dapat berbelok saat melintasi batas dua medium.",
    "practice": "Sketsa pensil dalam gelas berisi air.",
    "observation": "Sketsa pensil dalam gelas berisi air. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 7,
    "indicator": "K5-IPAS-07-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-097",
    "title": "Pantulan bunyi",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Bunyi dan perambatannya",
    "objective": "Gelombang bunyi dapat dipantulkan oleh permukaan.",
    "practice": "Gambar jalur suara menuju tebing lalu kembali.",
    "observation": "Gambar jalur suara menuju tebing lalu kembali. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K5-IPAS-08-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-098",
    "title": "Tinggi nada",
    "subject": "IPAS",
    "grade": "Kelas 5",
    "topic": "Bunyi dan perambatannya",
    "objective": "Getaran lebih cepat dalam satu detik menghasilkan nada lebih tinggi.",
    "practice": "Senandungkan dua tinggi nada dengan lembut.",
    "observation": "Senandungkan dua tinggi nada dengan lembut. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 8,
    "indicator": "K5-IPAS-08-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-067",
    "title": "Teladan para pendiri",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 5",
    "topic": "Sejarah dan pengamalan Pancasila",
    "objective": "Kepentingan bersama bisa mengharuskan seseorang meninjau ulang usulnya.",
    "practice": "Tulis contoh mengubah usul demi kepentingan semua.",
    "observation": "Tulis contoh mengubah usul demi kepentingan semua. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K5-PKN-01-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-077",
    "title": "Pemetaan masalah",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 5",
    "topic": "Karakteristik wilayah sekitar dan gotong royong",
    "objective": "Amati keadaan sebelum menentukan prioritas warga.",
    "practice": "Buat peta masalah kelas rekaan.",
    "observation": "Buat peta masalah kelas rekaan. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-PKN-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-079",
    "title": "Evaluasi kegiatan",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 5",
    "topic": "Karakteristik wilayah sekitar dan gotong royong",
    "objective": "Bandingkan hasil dengan tujuan yang telah ditetapkan.",
    "practice": "Tentukan dua tanda keberhasilan penghijauan.",
    "observation": "Tentukan dua tanda keberhasilan penghijauan. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K5-PKN-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-083",
    "title": "Memanggil petugas",
    "subject": "PJOK",
    "grade": "Kelas 5",
    "topic": "Eksplorasi gerak dasar dan aktivitas air",
    "objective": "Minta bantuan petugas bila ada bahaya di air.",
    "practice": "Latih panggilan bantuan dari tempat aman.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Latih panggilan bantuan dari tempat aman. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K5-PJOK-01-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-088",
    "title": "Modifikasi alat",
    "subject": "PJOK",
    "grade": "Kelas 5",
    "topic": "Aturan dan rancangan permainan inklusif",
    "objective": "Ubah peralatan sesuai kebutuhan peserta.",
    "practice": "Pilih alternatif bola yang mudah dipegang.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Pilih alternatif bola yang mudah dipegang. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 3,
    "indicator": "K5-PJOK-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-093",
    "title": "Kegiatan warga",
    "subject": "PJOK",
    "grade": "Kelas 5",
    "topic": "Aktivitas jasmani dalam komunitas",
    "objective": "Gerak dapat dilakukan bersama masyarakat.",
    "practice": "Usulkan kegiatan kelompok yang inklusif.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Usulkan kegiatan kelompok yang inklusif. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 4,
    "indicator": "K5-PJOK-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-095",
    "title": "Rutinitas gerak",
    "subject": "PJOK",
    "grade": "Kelas 5",
    "topic": "Hidup aktif dan pemenuhan gizi",
    "objective": "Rencanakan waktu bergerak secara teratur.",
    "practice": "Buat jadwal gerak rekaan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Buat jadwal gerak rekaan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K5-PJOK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "KKA-001",
    "title": "Mengurai tugas",
    "subject": "Koding dan Kecerdasan Artifisial",
    "grade": "Kelas 5",
    "topic": "Berpikir komputasional dan instruksi logis",
    "objective": "Bagi masalah besar menjadi bagian kecil.",
    "practice": "Pecah tugas merapikan kelas menjadi tiga bagian.",
    "observation": "Pecah tugas merapikan kelas menjadi tiga bagian. Berikan situasi baru dan minta penjelasan langkah atau alasan memakai data rekaan.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K5-KKA-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "KKA-018",
    "title": "Rute ke kebun",
    "subject": "Koding dan Kecerdasan Artifisial",
    "grade": "Kelas 6",
    "topic": "Berpikir komputasional",
    "objective": "Urutan mana yang aman dari rumah ke kebun?",
    "practice": "Mulai di rumah. Coba rute aman lain ke kebun. Lalu tunjukkan jalan pulang.",
    "observation": "Mulai di rumah. Coba rute aman lain ke kebun. Lalu tunjukkan jalan pulang.",
    "kind": "Misi portal",
    "chapter": null,
    "indicator": "",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-076",
    "title": "Bukti perubahan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Anak-anak yang membawa perubahan",
    "objective": "Pisahkan pesan penulis dari bukti tindakan tokoh.",
    "practice": "Tuliskan satu pesan untuk menjaga lingkungan. Beri contoh tindakan dan cara memeriksa hasilnya.",
    "observation": "Pilih satu pesan cerita kemudian kutip dua tindakan tokoh sebagai bukti. Jelaskan hubungan bukti dengan pesan.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-BI-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-205",
    "title": "Fokus masalah",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Anak-anak yang membawa perubahan",
    "objective": "Bedakan situasi awal dari hasil sesudah tindakan.",
    "practice": "Rumuskan satu masalah yang bisa diamati di sekolah.",
    "observation": "Rumuskan satu masalah yang bisa diamati di sekolah. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-BI-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-206",
    "title": "Bukti tindakan",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Anak-anak yang membawa perubahan",
    "objective": "Kutip kata kerja yang menunjukkan usaha nyata.",
    "practice": "Sertakan satu bukti tindakan dalam ringkasan baru.",
    "observation": "Sertakan satu bukti tindakan dalam ringkasan baru. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-BI-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-077",
    "title": "Dua sudut pandang",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Cerita-cerita Nusantara",
    "objective": "Bandingkan sudut pandang dua tokoh dan tunjuk bukti dari cerita.",
    "practice": "Tulis ulang sebuah adegan dari sudut pandang tokoh kedua. Pertahankan peristiwa utamanya.",
    "observation": "Ceritakan peristiwa sama dari dua sudut pandang. Tunjukkan satu ucapan atau tindakan pendukung tiap sudut pandang.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-BI-02-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-212",
    "title": "Sudut pandang pertama",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Cerita-cerita Nusantara",
    "objective": "Pisahkan harapan masing-masing tokoh sebelum menilai.",
    "practice": "Tulis keinginan tokoh pertama dengan kata aku.",
    "observation": "Tulis keinginan tokoh pertama dengan kata aku. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-BI-02-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-078",
    "title": "Menentukan minat",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Menemukan minat dan mengembangkan bakat",
    "objective": "Rangkum dua informasi yang membantu memilih kegiatan dan jelaskan alasan.",
    "practice": "Bandingkan dua kegiatan. Jelaskan pilihanmu dengan dua alasan yang dapat diperiksa.",
    "observation": "Baca dua deskripsi kegiatan. Gunakan satu fakta dari masing-masing untuk membuat pilihan dan pertimbangkan satu keterbatasan.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-BI-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-219",
    "title": "Minat utama",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Menemukan minat dan mengembangkan bakat",
    "objective": "Minat ditandai ketertarikan yang diungkapkan.",
    "practice": "Buat profil minat tokoh dalam dua kalimat.",
    "observation": "Buat profil minat tokoh dalam dua kalimat. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-BI-03-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-225",
    "title": "Profil singkat",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Menemukan minat dan mengembangkan bakat",
    "objective": "Rangkum minat dan latihan sebelum memilih kegiatan.",
    "practice": "Tulis rekomendasi klub dengan dua bukti.",
    "observation": "Tulis rekomendasi klub dengan dua bukti. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-BI-03-08",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-079",
    "title": "Dari hobi ke karya",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Mengembangkan hobi menjadi profesi",
    "objective": "Susun paparan tentang proses berlatih lalu revisi dengan bukti dari bacaan.",
    "practice": "Susun paparan singkat tentang latihan sebuah keterampilan. Perbaiki satu klaim dengan bukti.",
    "observation": "Paparkan urutan berlatih. Revisi satu klaim berdasarkan bacaan dan tunjukkan sebelum serta sesudah revisi.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K6-BI-04-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-228",
    "title": "Jejak revisi",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Mengembangkan hobi menjadi profesi",
    "objective": "Tindakan setelah saran merupakan bukti revisi.",
    "practice": "Tulis perbandingan karya awal dan revisinya.",
    "observation": "Tulis perbandingan karya awal dan revisinya. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K6-BI-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "BIN-232",
    "title": "Penutup presentasi",
    "subject": "Bahasa Indonesia",
    "grade": "Kelas 6",
    "topic": "Mengembangkan hobi menjadi profesi",
    "objective": "Sampaikan perubahan yang terbukti tanpa menjamin hasil yang belum diuji.",
    "practice": "Buat paparan singkat tentang karya, masukan dan revisi.",
    "observation": "Buat paparan singkat tentang karya, masukan dan revisi. Berikan bacaan baru. Minta penjelasan dan bukti berupa kata atau kalimat.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K6-BI-04-08",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-069",
    "title": "Bagian dari jumlah",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Perkalian dan pembagian pecahan serta bilangan desimal",
    "objective": "Modelkan bagian dari suatu banyak, lalu periksa hubungan pecahan dan desimal.",
    "practice": "Gambar dua belas titik. Tunjukkan tiga perempatnya dengan mengelompokkan titik.",
    "observation": "Gunakan 20 keping untuk menunjukkan 3/4 dari 20 lalu nyatakan 3/4 dalam desimal. Jelaskan perbedaan bagian dan banyak keping.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-MTK-01-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-186",
    "title": "Bagian kelompok",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Perkalian dan pembagian pecahan serta bilangan desimal",
    "objective": "Bagi dengan penyebut lalu kalikan pembilang.",
    "practice": "Modelkan tiga perempat dari dua belas benda.",
    "observation": "Modelkan tiga perempat dari dua belas benda. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-MTK-01-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-187",
    "title": "Membagi pecahan",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Perkalian dan pembagian pecahan serta bilangan desimal",
    "objective": "Membagi pecahan dengan bilangan bulat berarti membagi bagiannya lagi.",
    "practice": "Gambar setengah pita dibagi rata kepada tiga orang.",
    "observation": "Gambar setengah pita dibagi rata kepada tiga orang. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 1,
    "indicator": "K6-MTK-01-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-070",
    "title": "Racikan warna",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Rasio dan penerapannya",
    "objective": "Bandingkan dua besaran dalam satuan yang selaras dan jelaskan arti rasio dengan kata-kata.",
    "practice": "Gambarkan campuran dua bagian biru dan tiga bagian kuning. Buat campuran dua kali lipat.",
    "observation": "Bandingkan 1 liter air dan 250 mililiter sari dalam satuan sama. Sederhanakan rasio air terhadap sari lalu jelaskan artinya.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-MTK-02-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-191",
    "title": "Urutan rasio",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Rasio dan penerapannya",
    "objective": "Tulis jumlah merah dahulu lalu jumlah biru.",
    "practice": "Tunjukkan mengapa urutan rasio penting.",
    "observation": "Tunjukkan mengapa urutan rasio penting. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-MTK-02-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-195",
    "title": "Rasio dan total",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Rasio dan penerapannya",
    "objective": "Bagi total dengan jumlah bagian, lalu ambil bagian merah.",
    "practice": "Bagi lima belas benda sesuai rasio dua banding tiga.",
    "observation": "Bagi lima belas benda sesuai rasio dua banding tiga. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-MTK-02-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-198",
    "title": "Tampak atas",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Kubus, balok, dan visualisasi ruang",
    "objective": "Setiap tumpukan menutup satu petak meskipun tingginya berbeda.",
    "practice": "Bandingkan gambar tampak atas dan samping.",
    "observation": "Bandingkan gambar tampak atas dan samping. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-MTK-03-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-199",
    "title": "Koordinat petak",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Kubus, balok, dan visualisasi ruang",
    "objective": "Baca nomor kolom lebih dulu, baru baris.",
    "practice": "Tandai lokasi pada petak dan jelaskan caramu.",
    "observation": "Tandai lokasi pada petak dan jelaskan caramu. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-MTK-03-05",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-200",
    "title": "Pasti dan mustahil",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Skala peluang dan perbandingan kemungkinan",
    "objective": "Jika tidak ada merah maka mustahil. Jika semuanya merah maka pasti.",
    "practice": "Buat contoh kejadian pasti, mungkin dan mustahil.",
    "observation": "Buat contoh kejadian pasti, mungkin dan mustahil. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K6-MTK-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "NUM-202",
    "title": "Peluang setara",
    "subject": "Matematika",
    "grade": "Kelas 6",
    "topic": "Skala peluang dan perbandingan kemungkinan",
    "objective": "Samakan banyak bola setiap warna.",
    "practice": "Ubah satu kantong agar peluang dua warnanya sama.",
    "observation": "Ubah satu kantong agar peluang dua warnanya sama. Ganti data dan minta anak memperagakan cara lalu memeriksa hasil.",
    "kind": "Materi",
    "chapter": 4,
    "indicator": "K6-MTK-04-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-104",
    "title": "Jalur udara",
    "subject": "IPAS",
    "grade": "Kelas 6",
    "topic": "Pernapasan dan kesehatan udara",
    "objective": "Udara melewati hidung dan saluran napas menuju paru-paru.",
    "practice": "Urutkan jalur udara dari hidung ke paru-paru.",
    "observation": "Urutkan jalur udara dari hidung ke paru-paru. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-IPAS-02-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-112",
    "title": "Pergerakan nasional",
    "subject": "IPAS",
    "grade": "Kelas 6",
    "topic": "Penjajahan dan jejak pahlawan daerah",
    "objective": "Organisasi dan pendidikan membantu membangun kesadaran kebangsaan.",
    "practice": "Tulis contoh kerja sama lintas daerah.",
    "observation": "Tulis contoh kerja sama lintas daerah. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 3,
    "indicator": "K6-IPAS-03-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-120",
    "title": "Tenaga air",
    "subject": "IPAS",
    "grade": "Kelas 6",
    "topic": "Sumber energi dan energi terbarukan",
    "objective": "Air mengalir dapat menggerakkan turbin pembangkit.",
    "practice": "Buat bagan pembangkit tenaga air.",
    "observation": "Buat bagan pembangkit tenaga air. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 5,
    "indicator": "K6-IPAS-05-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-123",
    "title": "Rotasi Bumi",
    "subject": "IPAS",
    "grade": "Kelas 6",
    "topic": "Bumi, Bulan, dan tata surya",
    "objective": "Bumi berputar pada porosnya kira-kira sekali sehari.",
    "practice": "Putar bola bertanda untuk menunjukkan siang dan malam.",
    "observation": "Putar bola bertanda untuk menunjukkan siang dan malam. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K6-IPAS-06-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "IPA-128",
    "title": "Urutan planet",
    "subject": "IPAS",
    "grade": "Kelas 6",
    "topic": "Bumi, Bulan, dan tata surya",
    "objective": "Dari Matahari, planet terdekat adalah Merkurius lalu Venus dan Bumi.",
    "practice": "Susun delapan kartu planet mulai dari Merkurius.",
    "observation": "Susun delapan kartu planet mulai dari Merkurius. Berikan situasi baru. Minta prediksi dan satu alasan berdasarkan pengamatan.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K6-IPAS-06-06",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-085",
    "title": "Tanggung jawab bersama",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 6",
    "topic": "Pengamalan Pancasila untuk kepentingan bersama",
    "objective": "Keputusan untuk orang banyak perlu dapat dipertanggungjawabkan.",
    "practice": "Buat laporan singkat kegiatan rekaan.",
    "observation": "Buat laporan singkat kegiatan rekaan. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 2,
    "indicator": "K6-PKN-02-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PKN-099",
    "title": "Persatuan wilayah",
    "subject": "Pendidikan Pancasila",
    "grade": "Kelas 6",
    "topic": "Provinsi sebagai bagian dari NKRI",
    "objective": "Batas administratif tidak memisahkan warga dari identitas nasional.",
    "practice": "Tulis contoh persatuan antarprovinsi.",
    "observation": "Tulis contoh persatuan antarprovinsi. Gunakan skenario rekaan baru. Amati pilihan, alasan, dan dampaknya bagi orang lain.",
    "kind": "Materi",
    "chapter": 6,
    "indicator": "K6-PKN-06-03",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-102",
    "title": "Transisi bertahan",
    "subject": "PJOK",
    "grade": "Kelas 6",
    "topic": "Gerak dasar dan taktik dalam permainan kompleks",
    "objective": "Peran berubah saat bola berpindah ke lawan.",
    "practice": "Tandai arah kembali setelah kehilangan bola.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Tandai arah kembali setelah kehilangan bola. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 1,
    "indicator": "K6-PJOK-01-04",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-107",
    "title": "Aktivitas aerobik",
    "subject": "PJOK",
    "grade": "Kelas 6",
    "topic": "Aktivitas fisik, tidur, dan kebugaran",
    "objective": "Gerak berirama melibatkan otot besar secara berkelanjutan.",
    "practice": "Sebut contoh gerak berkelanjutan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Sebut contoh gerak berkelanjutan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 3,
    "indicator": "K6-PJOK-03-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-112",
    "title": "Ragam sumber gizi",
    "subject": "PJOK",
    "grade": "Kelas 6",
    "topic": "Gaya hidup sehat dan gizi seimbang",
    "objective": "Kelompok pangan berbeda memberi zat gizi berbeda.",
    "practice": "Usulkan lauk lokal untuk menu contoh.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Usulkan lauk lokal untuk menu contoh. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 4,
    "indicator": "K6-PJOK-04-02",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-114",
    "title": "Pencegahan cedera",
    "subject": "PJOK",
    "grade": "Kelas 6",
    "topic": "Cedera, pertolongan pertama, dan keselamatan",
    "objective": "Periksa risiko sebelum memulai.",
    "practice": "Catat bahaya pada gambar lapangan.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Catat bahaya pada gambar lapangan. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K6-PJOK-05-01",
    "alsoPAUD": false,
    "duration": 30
  },
  {
    "id": "PJO-117",
    "title": "Informasi untuk penolong",
    "subject": "PJOK",
    "grade": "Kelas 6",
    "topic": "Cedera, pertolongan pertama, dan keselamatan",
    "objective": "Berikan lokasi dan kejadian dengan jelas.",
    "practice": "Buat contoh laporan lokasi tanpa identitas.",
    "observation": "Bersama pendamping, gunakan gambar atau peragaan aman. Buat contoh laporan lokasi tanpa identitas. Amati keputusan dan gerak yang sesuai kemampuan dengan pengawasan guru. Gunakan simulasi untuk situasi berisiko.",
    "kind": "Latihan",
    "chapter": 5,
    "indicator": "K6-PJOK-05-04",
    "alsoPAUD": false,
    "duration": 30
  }
];
export const agendaDays: AgendaDay[] = [
  {
    "grade": "PAUD",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Dengarkan dua tepuk lembut. Anak menirukan, lalu memimpin giliran. Terima respons lewat gerak.",
    "sessions": [
      {
        "id": "0-1-1-A-PAU-057",
        "grade": "PAUD",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-057",
        "kind": "Materi baru",
        "observation": "Anak menirukan urutan dua tepuk dan berganti giliran.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Pilih jalur PAUD. Pindahkan satu benda besar tiap hitungan. Mulai dari 1–3, lalu sampai 5 bila siap.",
    "sessions": [
      {
        "id": "0-1-2-A-NUM-001",
        "grade": "PAUD",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-001",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "Anak menunjuk tokoh dan benda pada dua gambar, lalu merangkainya menjadi satu kalimat lisan.",
    "sessions": [
      {
        "id": "0-1-3-A-PAU-032",
        "grade": "PAUD",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-032",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "Renggangkan susunan benda tanpa menambah atau mengambilnya. Minta anak memeriksa apakah jumlah berubah.",
    "sessions": [
      {
        "id": "0-1-4-A-NUM-001",
        "grade": "PAUD",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-001",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Beri satu instruksi lisan untuk mengambil 1–3 benda besar yang berbeda. Amati satu gerakan per hitungan.",
    "sessions": [
      {
        "id": "0-1-5-A-NUM-001",
        "grade": "PAUD",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-001",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "0-9-1-A-PAU-050",
        "grade": "PAUD",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-050",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "0-9-2-A-PAU-015",
        "grade": "PAUD",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-015",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "0-9-3-A-PAU-041",
        "grade": "PAUD",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-041",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "0-9-4-A-PAU-031",
        "grade": "PAUD",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-031",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "0-9-5-A-PAU-002",
        "grade": "PAUD",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-002",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "0-18-1-A-PAU-035",
        "grade": "PAUD",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-035",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "0-18-2-A-PAU-005",
        "grade": "PAUD",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-005",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "0-18-3-A-PAU-022",
        "grade": "PAUD",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-022",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "0-18-4-A-PAU-021",
        "grade": "PAUD",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-021",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "0-18-5-A-PAU-043",
        "grade": "PAUD",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-043",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "0-27-1-A-PAU-027",
        "grade": "PAUD",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-027",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "0-27-2-A-PAU-046",
        "grade": "PAUD",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-046",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "0-27-3-A-PAU-008",
        "grade": "PAUD",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-008",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "0-27-4-A-PAU-055",
        "grade": "PAUD",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-055",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "0-27-5-A-PAU-026",
        "grade": "PAUD",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-026",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "0-30-1-A-PAU-029",
        "grade": "PAUD",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-029",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "Bertukar peran. Anak memberi contoh, pendamping mengikuti.",
    "sessions": [
      {
        "id": "0-30-2-A-PAU-029",
        "grade": "PAUD",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-029",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "0-30-3-A-PAU-009",
        "grade": "PAUD",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-009",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "Gunakan benda lain dan biarkan anak mencoba sendiri.",
    "sessions": [
      {
        "id": "0-30-4-A-PAU-009",
        "grade": "PAUD",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-009",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Pakai contoh baru dalam permainan pilihan anak. Amati tanpa memberi jawaban.",
    "sessions": [
      {
        "id": "0-30-5-A-PAU-009",
        "grade": "PAUD",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-009",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "0-36-1-A-PAU-032",
        "grade": "PAUD",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-032",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "0-36-2-A-PAU-012",
        "grade": "PAUD",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-012",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "0-36-3-A-PAU-057",
        "grade": "PAUD",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-057",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "0-36-4-A-PAU-060",
        "grade": "PAUD",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-060",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "PAUD",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "0-36-5-A-PAU-011",
        "grade": "PAUD",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PAU-011",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Dengarkan satu bunyi dan tunjuk sumbernya. Setelah jeda, hitung 1–5 benda nyata. Jika siap, lanjutkan ke 6–10 di jalur Kelas 1.",
    "sessions": [
      {
        "id": "1-1-1-A-BIN-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-001",
        "kind": "Materi baru",
        "observation": "Anak menunjuk sumber bunyi yang sesuai. Terima jawaban lisan atau gerak.",
        "fallbackReason": ""
      },
      {
        "id": "1-1-1-B-NUM-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-001",
        "kind": "Materi baru",
        "observation": "Anak memindahkan satu benda tiap hitungan dan menyebut jumlah akhir. Mulai dari 1–5.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "1-1-2-A-BIN-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-001",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-1-2-B-NUM-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-001",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "Sebutkan siapa dan apa yang dilakukan. Tata ulang benda dan cek jumlah. Jika siap, tanyakan berapa yang tersisa di wadah kosong.",
    "sessions": [
      {
        "id": "1-1-3-A-BIN-002",
        "grade": "Kelas 1",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-002",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-1-3-B-NUM-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-001",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "Bedakan suara hewan dari bunyi awal namanya. Mulai dari dua kelompok sama banyak, lalu ubah satu dan bandingkan.",
    "sessions": [
      {
        "id": "1-1-4-A-BIN-003",
        "grade": "Kelas 1",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-003",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-1-4-B-NUM-002",
        "grade": "Kelas 1",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-002",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Bunyikan dua benda baru. Anak menunjuk sumbernya lalu memindahkan 1–5 benda, satu tiap hitungan.",
    "sessions": [
      {
        "id": "1-1-5-A-BIN-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-001",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-1-5-B-NUM-001",
        "grade": "Kelas 1",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-001",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "1-9-1-A-BIN-014",
        "grade": "Kelas 1",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-014",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-9-1-B-NUM-011",
        "grade": "Kelas 1",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-011",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "1-9-2-A-BIN-013",
        "grade": "Kelas 1",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-013",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-9-2-B-PJO-004",
        "grade": "Kelas 1",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-004",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "1-9-3-A-BIN-014",
        "grade": "Kelas 1",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-014",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-9-3-B-NUM-011",
        "grade": "Kelas 1",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-011",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "1-9-4-A-BIN-013",
        "grade": "Kelas 1",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-013",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-9-4-B-NUM-011",
        "grade": "Kelas 1",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-011",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "1-9-5-A-BIN-012",
        "grade": "Kelas 1",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-012",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-9-5-B-PKN-003",
        "grade": "Kelas 1",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-003",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "1-18-1-A-BIN-026",
        "grade": "Kelas 1",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-026",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-18-1-B-NUM-021",
        "grade": "Kelas 1",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-021",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "1-18-2-A-BIN-025",
        "grade": "Kelas 1",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-025",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-18-2-B-PJO-009",
        "grade": "Kelas 1",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-009",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "1-18-3-A-BIN-026",
        "grade": "Kelas 1",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-026",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-18-3-B-NUM-021",
        "grade": "Kelas 1",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-021",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "1-18-4-A-BIN-025",
        "grade": "Kelas 1",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-025",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-18-4-B-NUM-021",
        "grade": "Kelas 1",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-021",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "1-18-5-A-BIN-024",
        "grade": "Kelas 1",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-024",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-18-5-B-PKN-007",
        "grade": "Kelas 1",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-007",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "1-27-1-A-BIN-038",
        "grade": "Kelas 1",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-038",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-27-1-B-NUM-030",
        "grade": "Kelas 1",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-030",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "1-27-2-A-BIN-037",
        "grade": "Kelas 1",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-037",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-27-2-B-PJO-014",
        "grade": "Kelas 1",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-014",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "1-27-3-A-NUM-031",
        "grade": "Kelas 1",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-031",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-27-3-B-BIN-038",
        "grade": "Kelas 1",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "BIN-038",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "1-27-4-A-BIN-037",
        "grade": "Kelas 1",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-037",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-27-4-B-NUM-030",
        "grade": "Kelas 1",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-030",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "1-27-5-A-BIN-036",
        "grade": "Kelas 1",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-036",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-27-5-B-PKN-011",
        "grade": "Kelas 1",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-011",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "1-30-1-A-BIN-042",
        "grade": "Kelas 1",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-042",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-30-1-B-NUM-034",
        "grade": "Kelas 1",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-034",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "1-30-2-A-BIN-042",
        "grade": "Kelas 1",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-042",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-30-2-B-PJO-016",
        "grade": "Kelas 1",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-016",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "1-30-3-A-BIN-042",
        "grade": "Kelas 1",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-042",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-30-3-B-NUM-034",
        "grade": "Kelas 1",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-034",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "1-30-4-A-BIN-042",
        "grade": "Kelas 1",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-042",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-30-4-B-PKN-013",
        "grade": "Kelas 1",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-013",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "1-30-5-A-BIN-042",
        "grade": "Kelas 1",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-042",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-30-5-B-NUM-034",
        "grade": "Kelas 1",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-034",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "1-36-1-A-BIN-049",
        "grade": "Kelas 1",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-049",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-36-1-B-NUM-040",
        "grade": "Kelas 1",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-040",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "1-36-2-A-BIN-049",
        "grade": "Kelas 1",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-049",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-36-2-B-PJO-019",
        "grade": "Kelas 1",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-019",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "1-36-3-A-BIN-049",
        "grade": "Kelas 1",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-049",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-36-3-B-PKN-015",
        "grade": "Kelas 1",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-015",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "1-36-4-A-BIN-049",
        "grade": "Kelas 1",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-049",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-36-4-B-NUM-040",
        "grade": "Kelas 1",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-040",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 1",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "1-36-5-A-BIN-048",
        "grade": "Kelas 1",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-048",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "1-36-5-B-NUM-039",
        "grade": "Kelas 1",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-039",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Tunjuk tindakan yang menunjukkan perasaan tokoh. Kemudian hitung ikatan sepuluh dan benda lepas.",
    "sessions": [
      {
        "id": "2-1-1-A-BIN-050",
        "grade": "Kelas 2",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-050",
        "kind": "Materi baru",
        "observation": "Anak menyebut perasaan tokoh dan satu tindakan yang menjadi petunjuk.",
        "fallbackReason": ""
      },
      {
        "id": "2-1-1-B-NUM-041",
        "grade": "Kelas 2",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-041",
        "kind": "Materi baru",
        "observation": "Anak membedakan satu kelompok sepuluh dari satu benda lepas.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "2-1-2-A-BIN-050",
        "grade": "Kelas 2",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-050",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-1-2-B-NUM-041",
        "grade": "Kelas 2",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-041",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "2-1-3-A-BIN-080",
        "grade": "Kelas 2",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-080",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-1-3-B-NUM-073",
        "grade": "Kelas 2",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-073",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "2-1-4-A-BIN-081",
        "grade": "Kelas 2",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-081",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-1-4-B-NUM-074",
        "grade": "Kelas 2",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-074",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Ceritakan tokoh yang menerima dua ikatan berisi sepuluh benda dan empat benda lepas. Minta alasan perasaannya dan cara menghitung jumlah.",
    "sessions": [
      {
        "id": "2-1-5-A-BIN-050",
        "grade": "Kelas 2",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-050",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-1-5-B-NUM-041",
        "grade": "Kelas 2",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-041",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "2-9-1-A-NUM-082",
        "grade": "Kelas 2",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-082",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-9-1-B-BIN-088",
        "grade": "Kelas 2",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "BIN-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "2-9-2-A-BIN-088",
        "grade": "Kelas 2",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-9-2-B-PJO-023",
        "grade": "Kelas 2",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-023",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "2-9-3-A-BIN-088",
        "grade": "Kelas 2",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-9-3-B-NUM-082",
        "grade": "Kelas 2",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-082",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "2-9-4-A-BIN-088",
        "grade": "Kelas 2",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-9-4-B-NUM-081",
        "grade": "Kelas 2",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-081",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "2-9-5-A-BIN-052",
        "grade": "Kelas 2",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-052",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-9-5-B-PKN-018",
        "grade": "Kelas 2",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-018",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "2-18-1-A-BIN-054",
        "grade": "Kelas 2",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-054",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-18-1-B-PKN-022",
        "grade": "Kelas 2",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-022",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "2-18-2-A-BIN-054",
        "grade": "Kelas 2",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-054",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-18-2-B-PJO-028",
        "grade": "Kelas 2",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-028",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "2-18-3-A-BIN-054",
        "grade": "Kelas 2",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-054",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-18-3-B-NUM-089",
        "grade": "Kelas 2",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-089",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "2-18-4-A-BIN-054",
        "grade": "Kelas 2",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-054",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-18-4-B-NUM-089",
        "grade": "Kelas 2",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-089",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "2-18-5-A-BIN-096",
        "grade": "Kelas 2",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-096",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-18-5-B-NUM-088",
        "grade": "Kelas 2",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "2-27-1-A-BIN-105",
        "grade": "Kelas 2",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-105",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-27-1-B-PKN-026",
        "grade": "Kelas 2",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-026",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "2-27-2-A-BIN-105",
        "grade": "Kelas 2",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-105",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-27-2-B-NUM-047",
        "grade": "Kelas 2",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-047",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "2-27-3-A-BIN-105",
        "grade": "Kelas 2",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-105",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-27-3-B-NUM-047",
        "grade": "Kelas 2",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-047",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "2-27-4-A-BIN-105",
        "grade": "Kelas 2",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-105",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-27-4-B-NUM-047",
        "grade": "Kelas 2",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-047",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "2-27-5-A-BIN-104",
        "grade": "Kelas 2",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-104",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-27-5-B-NUM-095",
        "grade": "Kelas 2",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-095",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "2-30-1-A-BIN-108",
        "grade": "Kelas 2",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-108",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-30-1-B-NUM-099",
        "grade": "Kelas 2",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-099",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "2-30-2-A-BIN-108",
        "grade": "Kelas 2",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-108",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-30-2-B-PJO-034",
        "grade": "Kelas 2",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-034",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "2-30-3-A-BIN-108",
        "grade": "Kelas 2",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-108",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-30-3-B-NUM-099",
        "grade": "Kelas 2",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-099",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "2-30-4-A-BIN-108",
        "grade": "Kelas 2",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-108",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-30-4-B-NUM-099",
        "grade": "Kelas 2",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-099",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "2-30-5-A-BIN-108",
        "grade": "Kelas 2",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-108",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-30-5-B-NUM-099",
        "grade": "Kelas 2",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-099",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "2-36-1-A-BIN-113",
        "grade": "Kelas 2",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-36-1-B-PKN-030",
        "grade": "Kelas 2",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-030",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "2-36-2-A-BIN-113",
        "grade": "Kelas 2",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-36-2-B-PJO-037",
        "grade": "Kelas 2",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-037",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "2-36-3-A-BIN-113",
        "grade": "Kelas 2",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-36-3-B-NUM-103",
        "grade": "Kelas 2",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-103",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "2-36-4-A-BIN-113",
        "grade": "Kelas 2",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-36-4-B-NUM-103",
        "grade": "Kelas 2",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-103",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 2",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "2-36-5-A-BIN-112",
        "grade": "Kelas 2",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-112",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "2-36-5-B-NUM-102",
        "grade": "Kelas 2",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-102",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Pilih gagasan utama beserta satu bukti. Susun bilangan dengan ratusan, puluhan dan satuan.",
    "sessions": [
      {
        "id": "3-1-1-A-BIN-058",
        "grade": "Kelas 3",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-058",
        "kind": "Materi baru",
        "observation": "Anak menunjukkan inti bacaan dan satu fakta pendukung.",
        "fallbackReason": ""
      },
      {
        "id": "3-1-1-B-NUM-049",
        "grade": "Kelas 3",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-049",
        "kind": "Materi baru",
        "observation": "Anak menyusun 503 sebagai lima ratusan, nol puluhan dan tiga satuan.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "3-1-2-A-BIN-058",
        "grade": "Kelas 3",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-058",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-1-2-B-NUM-049",
        "grade": "Kelas 3",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-049",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "3-1-3-A-BIN-114",
        "grade": "Kelas 3",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-114",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-1-3-B-NUM-104",
        "grade": "Kelas 3",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-104",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "3-1-4-A-BIN-115",
        "grade": "Kelas 3",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-115",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-1-4-B-NUM-105",
        "grade": "Kelas 3",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-105",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Bacakan pengumuman singkat dengan dua bilangan tiga angka. Anak menyebut inti pesan dan membandingkan bilangannya.",
    "sessions": [
      {
        "id": "3-1-5-A-BIN-058",
        "grade": "Kelas 3",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-058",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-1-5-B-NUM-105",
        "grade": "Kelas 3",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-105",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "3-9-1-A-BIN-120",
        "grade": "Kelas 3",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-120",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-9-1-B-NUM-110",
        "grade": "Kelas 3",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-110",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "3-9-2-A-IPA-007",
        "grade": "Kelas 3",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-007",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-9-2-B-NUM-110",
        "grade": "Kelas 3",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-110",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "3-9-3-A-BIN-120",
        "grade": "Kelas 3",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-120",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-9-3-B-PKN-034",
        "grade": "Kelas 3",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-034",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "3-9-4-A-BIN-120",
        "grade": "Kelas 3",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-120",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-9-4-B-NUM-110",
        "grade": "Kelas 3",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-110",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "3-9-5-A-BIN-059",
        "grade": "Kelas 3",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-059",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-9-5-B-NUM-109",
        "grade": "Kelas 3",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-109",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "3-18-1-A-BIN-126",
        "grade": "Kelas 3",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-126",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-18-1-B-NUM-113",
        "grade": "Kelas 3",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "3-18-2-A-IPA-015",
        "grade": "Kelas 3",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-015",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-18-2-B-PJO-047",
        "grade": "Kelas 3",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-047",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "3-18-3-A-BIN-126",
        "grade": "Kelas 3",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-126",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-18-3-B-NUM-113",
        "grade": "Kelas 3",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "3-18-4-A-BIN-126",
        "grade": "Kelas 3",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-126",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-18-4-B-NUM-113",
        "grade": "Kelas 3",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-113",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "3-18-5-A-BIN-060",
        "grade": "Kelas 3",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-060",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-18-5-B-PKN-038",
        "grade": "Kelas 3",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-038",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "3-27-1-A-BIN-061",
        "grade": "Kelas 3",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-061",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-27-1-B-PKN-043",
        "grade": "Kelas 3",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-043",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "3-27-2-A-IPA-023",
        "grade": "Kelas 3",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-023",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-27-2-B-PJO-052",
        "grade": "Kelas 3",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-052",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "3-27-3-A-BIN-061",
        "grade": "Kelas 3",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-061",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-27-3-B-NUM-117",
        "grade": "Kelas 3",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-117",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "3-27-4-A-BIN-061",
        "grade": "Kelas 3",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-061",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-27-4-B-NUM-117",
        "grade": "Kelas 3",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-117",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "3-27-5-A-BIN-131",
        "grade": "Kelas 3",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-131",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-27-5-B-NUM-117",
        "grade": "Kelas 3",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-117",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "3-30-1-A-BIN-133",
        "grade": "Kelas 3",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-133",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-30-1-B-NUM-119",
        "grade": "Kelas 3",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-119",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "3-30-2-A-IPA-026",
        "grade": "Kelas 3",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-026",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-30-2-B-PJO-054",
        "grade": "Kelas 3",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-054",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "3-30-3-A-BIN-133",
        "grade": "Kelas 3",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-133",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-30-3-B-NUM-119",
        "grade": "Kelas 3",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-119",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "3-30-4-A-BIN-133",
        "grade": "Kelas 3",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-133",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-30-4-B-NUM-119",
        "grade": "Kelas 3",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-119",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Cabang seni belum dipilih. Gunakan kegiatan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "3-30-5-A-BIN-133",
        "grade": "Kelas 3",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-133",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-30-5-B-NUM-119",
        "grade": "Kelas 3",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-119",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "3-36-1-A-BIN-137",
        "grade": "Kelas 3",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-137",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-36-1-B-NUM-121",
        "grade": "Kelas 3",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-121",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "3-36-2-A-IPA-031",
        "grade": "Kelas 3",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-031",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-36-2-B-PJO-057",
        "grade": "Kelas 3",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-057",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "3-36-3-A-BIN-137",
        "grade": "Kelas 3",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-137",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-36-3-B-NUM-121",
        "grade": "Kelas 3",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-121",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "3-36-4-A-BIN-137",
        "grade": "Kelas 3",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-137",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-36-4-B-NUM-121",
        "grade": "Kelas 3",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-121",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 3",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "3-36-5-A-BIN-137",
        "grade": "Kelas 3",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-137",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "3-36-5-B-NUM-121",
        "grade": "Kelas 3",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-121",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Temukan pelaku dan tindakan. Bandingkan nilai angka 2 pada dua bilangan empat angka.",
    "sessions": [
      {
        "id": "4-1-1-A-BIN-062",
        "grade": "Kelas 4",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-062",
        "kind": "Materi baru",
        "observation": "Anak menunjuk pelaku dan tindakan dalam satu kalimat.",
        "fallbackReason": ""
      },
      {
        "id": "4-1-1-B-NUM-054",
        "grade": "Kelas 4",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-054",
        "kind": "Materi baru",
        "observation": "Anak menjelaskan mengapa angka 2 bernilai berbeda pada 2.040 dan 1.240.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "4-1-2-A-BIN-062",
        "grade": "Kelas 4",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-062",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-1-2-B-NUM-054",
        "grade": "Kelas 4",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-054",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "4-1-3-A-BIN-138",
        "grade": "Kelas 4",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-138",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-1-3-B-NUM-122",
        "grade": "Kelas 4",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-122",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "4-1-4-A-BIN-139",
        "grade": "Kelas 4",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-139",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-1-4-B-NUM-123",
        "grade": "Kelas 4",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-123",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Buat kalimat tentang tokoh yang menata 2.040 kartu. Anak menunjuk pelaku dan tindakan, lalu menjelaskan letak nol.",
    "sessions": [
      {
        "id": "4-1-5-A-BIN-062",
        "grade": "Kelas 4",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-062",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-1-5-B-NUM-123",
        "grade": "Kelas 4",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-123",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "4-9-1-A-BIN-064",
        "grade": "Kelas 4",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-064",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-9-1-B-PKN-051",
        "grade": "Kelas 4",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-051",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "4-9-2-A-IPA-038",
        "grade": "Kelas 4",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-038",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-9-2-B-PJO-062",
        "grade": "Kelas 4",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-062",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "4-9-3-A-BIN-064",
        "grade": "Kelas 4",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-064",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-9-3-B-NUM-130",
        "grade": "Kelas 4",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-130",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "4-9-4-A-BIN-064",
        "grade": "Kelas 4",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-064",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-9-4-B-NUM-130",
        "grade": "Kelas 4",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-130",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "4-9-5-A-BIN-147",
        "grade": "Kelas 4",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-147",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-9-5-B-NUM-129",
        "grade": "Kelas 4",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-129",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "4-18-1-A-BIN-066",
        "grade": "Kelas 4",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-066",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-18-1-B-PKN-055",
        "grade": "Kelas 4",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-055",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "4-18-2-A-IPA-046",
        "grade": "Kelas 4",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-046",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-18-2-B-PJO-067",
        "grade": "Kelas 4",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-067",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "4-18-3-A-BIN-066",
        "grade": "Kelas 4",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-066",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-18-3-B-NUM-056",
        "grade": "Kelas 4",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-056",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "4-18-4-A-BIN-157",
        "grade": "Kelas 4",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-157",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-18-4-B-NUM-056",
        "grade": "Kelas 4",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-056",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "4-18-5-A-BIN-156",
        "grade": "Kelas 4",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-156",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-18-5-B-NUM-136",
        "grade": "Kelas 4",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-136",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "4-27-1-A-BIN-068",
        "grade": "Kelas 4",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-068",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-27-1-B-PKN-059",
        "grade": "Kelas 4",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-059",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "4-27-2-A-IPA-055",
        "grade": "Kelas 4",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-055",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-27-2-B-PJO-073",
        "grade": "Kelas 4",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-073",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "4-27-3-A-BIN-068",
        "grade": "Kelas 4",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-068",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-27-3-B-NUM-058",
        "grade": "Kelas 4",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-058",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "4-27-4-A-BIN-068",
        "grade": "Kelas 4",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-068",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-27-4-B-NUM-058",
        "grade": "Kelas 4",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-058",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "4-27-5-A-BIN-166",
        "grade": "Kelas 4",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-166",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-27-5-B-NUM-141",
        "grade": "Kelas 4",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-141",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "4-30-1-A-BIN-170",
        "grade": "Kelas 4",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-170",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-30-1-B-NUM-144",
        "grade": "Kelas 4",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-144",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "4-30-2-A-IPA-058",
        "grade": "Kelas 4",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-058",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-30-2-B-PJO-075",
        "grade": "Kelas 4",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-075",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "4-30-3-A-BIN-170",
        "grade": "Kelas 4",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-170",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-30-3-B-NUM-144",
        "grade": "Kelas 4",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-144",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Cabang seni belum dipilih. Gunakan kegiatan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "4-30-4-A-BIN-170",
        "grade": "Kelas 4",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-170",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-30-4-B-NUM-144",
        "grade": "Kelas 4",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-144",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Mata pelajaran pilihan belum aktif. Gunakan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "4-30-5-A-BIN-170",
        "grade": "Kelas 4",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-170",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-30-5-B-NUM-144",
        "grade": "Kelas 4",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-144",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "4-36-1-A-IPA-064",
        "grade": "Kelas 4",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-064",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-36-1-B-NUM-147",
        "grade": "Kelas 4",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-147",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "4-36-2-A-IPA-063",
        "grade": "Kelas 4",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-063",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-36-2-B-PJO-078",
        "grade": "Kelas 4",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-078",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "4-36-3-A-BIN-176",
        "grade": "Kelas 4",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-176",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-36-3-B-NUM-147",
        "grade": "Kelas 4",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-147",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "4-36-4-A-BIN-176",
        "grade": "Kelas 4",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-176",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-36-4-B-NUM-147",
        "grade": "Kelas 4",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-147",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 4",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "4-36-5-A-BIN-175",
        "grade": "Kelas 4",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-175",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "4-36-5-B-NUM-147",
        "grade": "Kelas 4",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-147",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Deskripsikan benda dari ciri yang terlihat. Uraikan satu bilangan lima angka sebagai penjumlahan.",
    "sessions": [
      {
        "id": "5-1-1-A-BIN-070",
        "grade": "Kelas 5",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-070",
        "kind": "Materi baru",
        "observation": "Anak menggambarkan benda dengan dua ciri yang bisa diperiksa.",
        "fallbackReason": ""
      },
      {
        "id": "5-1-1-B-NUM-060",
        "grade": "Kelas 5",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-060",
        "kind": "Materi baru",
        "observation": "Anak menguraikan satu bilangan lima angka berdasarkan nilai tempat.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "5-1-2-A-BIN-070",
        "grade": "Kelas 5",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-070",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-1-2-B-NUM-060",
        "grade": "Kelas 5",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-060",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "5-1-3-A-BIN-177",
        "grade": "Kelas 5",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-177",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-1-3-B-NUM-148",
        "grade": "Kelas 5",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-148",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "5-1-4-A-BIN-178",
        "grade": "Kelas 5",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-178",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-1-4-B-NUM-149",
        "grade": "Kelas 5",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-149",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Deskripsikan dua kotak tanpa menyebut namanya. Bandingkan dua bilangan lima angka pada label rekaan.",
    "sessions": [
      {
        "id": "5-1-5-A-BIN-070",
        "grade": "Kelas 5",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-070",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-1-5-B-NUM-149",
        "grade": "Kelas 5",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-149",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "5-9-1-A-BIN-184",
        "grade": "Kelas 5",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-184",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-9-1-B-NUM-158",
        "grade": "Kelas 5",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-158",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "5-9-2-A-IPA-071",
        "grade": "Kelas 5",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-071",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-9-2-B-PJO-083",
        "grade": "Kelas 5",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-083",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "5-9-3-A-PKN-067",
        "grade": "Kelas 5",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PKN-067",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-9-3-B-NUM-158",
        "grade": "Kelas 5",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-158",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "5-9-4-A-BIN-184",
        "grade": "Kelas 5",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-184",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-9-4-B-NUM-158",
        "grade": "Kelas 5",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-158",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "5-9-5-A-BIN-183",
        "grade": "Kelas 5",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-183",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-9-5-B-NUM-157",
        "grade": "Kelas 5",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-157",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "5-18-1-A-NUM-167",
        "grade": "Kelas 5",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "NUM-167",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-18-1-B-BIN-190",
        "grade": "Kelas 5",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "BIN-190",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "5-18-2-A-IPA-080",
        "grade": "Kelas 5",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-080",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-18-2-B-PJO-088",
        "grade": "Kelas 5",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-088",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "5-18-3-A-BIN-190",
        "grade": "Kelas 5",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-190",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-18-3-B-NUM-167",
        "grade": "Kelas 5",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-167",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "5-18-4-A-BIN-190",
        "grade": "Kelas 5",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-190",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-18-4-B-NUM-064",
        "grade": "Kelas 5",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-064",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "5-18-5-A-BIN-073",
        "grade": "Kelas 5",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-073",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-18-5-B-NUM-166",
        "grade": "Kelas 5",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-166",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "5-27-1-A-BIN-197",
        "grade": "Kelas 5",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-197",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-27-1-B-NUM-176",
        "grade": "Kelas 5",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-176",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "5-27-2-A-IPA-089",
        "grade": "Kelas 5",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-089",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-27-2-B-PJO-093",
        "grade": "Kelas 5",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-093",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "5-27-3-A-BIN-197",
        "grade": "Kelas 5",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-197",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-27-3-B-NUM-176",
        "grade": "Kelas 5",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-176",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "5-27-4-A-BIN-197",
        "grade": "Kelas 5",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-197",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-27-4-B-NUM-176",
        "grade": "Kelas 5",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-176",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "5-27-5-A-BIN-196",
        "grade": "Kelas 5",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-196",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-27-5-B-NUM-175",
        "grade": "Kelas 5",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-175",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "5-30-1-A-BIN-075",
        "grade": "Kelas 5",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-075",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-30-1-B-NUM-179",
        "grade": "Kelas 5",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-179",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "5-30-2-A-IPA-092",
        "grade": "Kelas 5",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-092",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-30-2-B-PJO-095",
        "grade": "Kelas 5",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-095",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "5-30-3-A-PKN-077",
        "grade": "Kelas 5",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PKN-077",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-30-3-B-NUM-179",
        "grade": "Kelas 5",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-179",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Cabang seni belum dipilih. Gunakan kegiatan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "5-30-4-A-BIN-075",
        "grade": "Kelas 5",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-075",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Mata pelajaran pilihan belum aktif. Gunakan penguatan."
      },
      {
        "id": "5-30-4-B-NUM-179",
        "grade": "Kelas 5",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-179",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Mata pelajaran pilihan belum aktif. Gunakan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "5-30-5-A-BIN-075",
        "grade": "Kelas 5",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-075",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-30-5-B-NUM-179",
        "grade": "Kelas 5",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-179",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "5-36-1-A-IPA-098",
        "grade": "Kelas 5",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-098",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-36-1-B-NUM-185",
        "grade": "Kelas 5",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-185",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "5-36-2-A-IPA-097",
        "grade": "Kelas 5",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-097",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-36-2-B-NUM-185",
        "grade": "Kelas 5",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-185",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "5-36-3-A-BIN-204",
        "grade": "Kelas 5",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-204",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-36-3-B-NUM-185",
        "grade": "Kelas 5",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-185",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "5-36-4-A-BIN-204",
        "grade": "Kelas 5",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-204",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-36-4-B-NUM-185",
        "grade": "Kelas 5",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-185",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 5",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "5-36-5-A-PKN-079",
        "grade": "Kelas 5",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "PKN-079",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "5-36-5-B-NUM-184",
        "grade": "Kelas 5",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-184",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 1,
    "day": 1,
    "kind": "orientasi",
    "activity": "Bedakan pesan dengan bukti tindakan tokoh. Gambar 12 titik dan tunjukkan tiga perempatnya.",
    "sessions": [
      {
        "id": "6-1-1-A-BIN-076",
        "grade": "Kelas 6",
        "week": 1,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-076",
        "kind": "Materi baru",
        "observation": "Anak menghubungkan satu pesan cerita dengan bukti tindakan tokoh.",
        "fallbackReason": ""
      },
      {
        "id": "6-1-1-B-NUM-069",
        "grade": "Kelas 6",
        "week": 1,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-069",
        "kind": "Materi baru",
        "observation": "Anak membagi 12 titik menjadi empat kelompok sama besar dan menandai tiga kelompok atau 9 titik.",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 1,
    "day": 2,
    "kind": "orientasi",
    "activity": "Gunakan contoh berbeda dari Senin. Minta anak menunjukkan cara tanpa melihat contoh jawaban.",
    "sessions": [
      {
        "id": "6-1-2-A-BIN-076",
        "grade": "Kelas 6",
        "week": 1,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-076",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-1-2-B-NUM-069",
        "grade": "Kelas 6",
        "week": 1,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-069",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 1,
    "day": 3,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "6-1-3-A-BIN-205",
        "grade": "Kelas 6",
        "week": 1,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-205",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-1-3-B-NUM-186",
        "grade": "Kelas 6",
        "week": 1,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-186",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 1,
    "day": 4,
    "kind": "orientasi",
    "activity": "",
    "sessions": [
      {
        "id": "6-1-4-A-BIN-206",
        "grade": "Kelas 6",
        "week": 1,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-206",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-1-4-B-NUM-187",
        "grade": "Kelas 6",
        "week": 1,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-187",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 1,
    "day": 5,
    "kind": "penerapan",
    "activity": "Tunjukkan bukti tindakan tokoh dari bacaan baru. Modelkan tiga perempat dari 12 titik dengan kelompok sama besar.",
    "sessions": [
      {
        "id": "6-1-5-A-BIN-076",
        "grade": "Kelas 6",
        "week": 1,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-076",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-1-5-B-NUM-069",
        "grade": "Kelas 6",
        "week": 1,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-069",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 9,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "6-9-1-A-BIN-212",
        "grade": "Kelas 6",
        "week": 9,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-212",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-9-1-B-NUM-191",
        "grade": "Kelas 6",
        "week": 9,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-191",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 9,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "6-9-2-A-IPA-104",
        "grade": "Kelas 6",
        "week": 9,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-104",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-9-2-B-PJO-102",
        "grade": "Kelas 6",
        "week": 9,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-102",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 9,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "6-9-3-A-BIN-212",
        "grade": "Kelas 6",
        "week": 9,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-212",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-9-3-B-PKN-085",
        "grade": "Kelas 6",
        "week": 9,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-085",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 9,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "6-9-4-A-BIN-212",
        "grade": "Kelas 6",
        "week": 9,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-212",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-9-4-B-NUM-191",
        "grade": "Kelas 6",
        "week": 9,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-191",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 9,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "6-9-5-A-BIN-077",
        "grade": "Kelas 6",
        "week": 9,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-077",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-9-5-B-NUM-070",
        "grade": "Kelas 6",
        "week": 9,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-070",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 18,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "6-18-1-A-BIN-219",
        "grade": "Kelas 6",
        "week": 18,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-219",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-18-1-B-NUM-195",
        "grade": "Kelas 6",
        "week": 18,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-195",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 18,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "6-18-2-A-IPA-112",
        "grade": "Kelas 6",
        "week": 18,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-112",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-18-2-B-PJO-107",
        "grade": "Kelas 6",
        "week": 18,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-107",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 18,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "6-18-3-A-BIN-219",
        "grade": "Kelas 6",
        "week": 18,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-219",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-18-3-B-NUM-195",
        "grade": "Kelas 6",
        "week": 18,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-195",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 18,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "6-18-4-A-BIN-219",
        "grade": "Kelas 6",
        "week": 18,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-219",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-18-4-B-NUM-195",
        "grade": "Kelas 6",
        "week": 18,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-195",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 18,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "6-18-5-A-BIN-078",
        "grade": "Kelas 6",
        "week": 18,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-078",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-18-5-B-NUM-195",
        "grade": "Kelas 6",
        "week": 18,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-195",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 27,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "6-27-1-A-BIN-079",
        "grade": "Kelas 6",
        "week": 27,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-079",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-27-1-B-NUM-199",
        "grade": "Kelas 6",
        "week": 27,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-199",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 27,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "6-27-2-A-IPA-120",
        "grade": "Kelas 6",
        "week": 27,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-120",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-27-2-B-PJO-112",
        "grade": "Kelas 6",
        "week": 27,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-112",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 27,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "6-27-3-A-BIN-079",
        "grade": "Kelas 6",
        "week": 27,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-079",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-27-3-B-NUM-199",
        "grade": "Kelas 6",
        "week": 27,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-199",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 27,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "6-27-4-A-BIN-079",
        "grade": "Kelas 6",
        "week": 27,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-079",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-27-4-B-NUM-199",
        "grade": "Kelas 6",
        "week": 27,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-199",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 27,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "6-27-5-A-BIN-225",
        "grade": "Kelas 6",
        "week": 27,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-225",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-27-5-B-NUM-198",
        "grade": "Kelas 6",
        "week": 27,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-198",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 30,
    "day": 1,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "6-30-1-A-BIN-228",
        "grade": "Kelas 6",
        "week": 30,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-228",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-30-1-B-NUM-200",
        "grade": "Kelas 6",
        "week": 30,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-200",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 30,
    "day": 2,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "6-30-2-A-IPA-123",
        "grade": "Kelas 6",
        "week": 30,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-123",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-30-2-B-PJO-114",
        "grade": "Kelas 6",
        "week": 30,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-114",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 30,
    "day": 3,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "6-30-3-A-BIN-228",
        "grade": "Kelas 6",
        "week": 30,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-228",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-30-3-B-PKN-099",
        "grade": "Kelas 6",
        "week": 30,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PKN-099",
        "kind": "Materi baru",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 30,
    "day": 4,
    "kind": "reguler",
    "activity": "",
    "sessions": [
      {
        "id": "6-30-4-A-BIN-228",
        "grade": "Kelas 6",
        "week": 30,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-228",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-30-4-B-NUM-200",
        "grade": "Kelas 6",
        "week": 30,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-200",
        "kind": "Penguatan",
        "observation": "",
        "fallbackReason": "Mata pelajaran pilihan belum aktif. Gunakan penguatan."
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 30,
    "day": 5,
    "kind": "penerapan",
    "activity": "Coba tugas A dan B dengan contoh baru. Minta anak memperagakan satu cara dan menjelaskan hasilnya.",
    "sessions": [
      {
        "id": "6-30-5-A-BIN-228",
        "grade": "Kelas 6",
        "week": 30,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-228",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-30-5-B-NUM-200",
        "grade": "Kelas 6",
        "week": 30,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-200",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 36,
    "day": 1,
    "kind": "tinjau",
    "activity": "Coba lagi tanpa petunjuk. Catat bagian yang masih sulit.",
    "sessions": [
      {
        "id": "6-36-1-A-BIN-232",
        "grade": "Kelas 6",
        "week": 36,
        "day": 1,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-232",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-36-1-B-NUM-202",
        "grade": "Kelas 6",
        "week": 36,
        "day": 1,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-202",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 36,
    "day": 2,
    "kind": "tinjau",
    "activity": "Ganti benda, gambar atau konteks. Amati apakah caranya tetap tepat.",
    "sessions": [
      {
        "id": "6-36-2-A-IPA-128",
        "grade": "Kelas 6",
        "week": 36,
        "day": 2,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "IPA-128",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-36-2-B-PJO-117",
        "grade": "Kelas 6",
        "week": 36,
        "day": 2,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "PJO-117",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 36,
    "day": 3,
    "kind": "tinjau",
    "activity": "Beri satu contoh bila perlu. Lepas bantuan pada percobaan berikutnya.",
    "sessions": [
      {
        "id": "6-36-3-A-BIN-232",
        "grade": "Kelas 6",
        "week": 36,
        "day": 3,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-232",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-36-3-B-NUM-202",
        "grade": "Kelas 6",
        "week": 36,
        "day": 3,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-202",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 36,
    "day": 4,
    "kind": "tinjau",
    "activity": "Minta anak memperagakan caranya kepada pendamping dengan contoh lain.",
    "sessions": [
      {
        "id": "6-36-4-A-BIN-232",
        "grade": "Kelas 6",
        "week": 36,
        "day": 4,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-232",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-36-4-B-NUM-202",
        "grade": "Kelas 6",
        "week": 36,
        "day": 4,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-202",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  },
  {
    "grade": "Kelas 6",
    "week": 36,
    "day": 5,
    "kind": "tinjau",
    "activity": "Pilih satu kemampuan yang kini mandiri dan satu yang perlu dicoba lagi.",
    "sessions": [
      {
        "id": "6-36-5-A-BIN-232",
        "grade": "Kelas 6",
        "week": 36,
        "day": 5,
        "slot": "A",
        "time": "08.20–08.50",
        "materialId": "BIN-232",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      },
      {
        "id": "6-36-5-B-NUM-202",
        "grade": "Kelas 6",
        "week": 36,
        "day": 5,
        "slot": "B",
        "time": "09.45–10.15",
        "materialId": "NUM-202",
        "kind": "Praktik",
        "observation": "",
        "fallbackReason": ""
      }
    ]
  }
];
export const scheduleSlots: ScheduleSlot[] = [
  {
    "code": "masuk",
    "name": "Sambut dan amati",
    "start": "08:00",
    "end": "08:20",
    "paud": "Bermain bebas. Pada awal jalur, amati satu respons tanpa bantuan.",
    "sd": "Sapa, siapkan alat. Pada awal jalur, coba Cek awal tanpa memberi jawaban."
  },
  {
    "code": "A",
    "name": "Sesi A",
    "start": "08:20",
    "end": "08:50",
    "paud": "Main bersama 15–20 menit termasuk contoh singkat. Sisanya anak memilih permainan.",
    "sd": "Contoh singkat, lalu anak mencoba. Bagi waktu antara materi dan praktik."
  },
  {
    "code": "praktik_a",
    "name": "Praktik A",
    "start": "08:50",
    "end": "09:20",
    "paud": "Ulangi lewat benda, lagu atau gerak pilihan anak.",
    "sd": "Coba dengan contoh berbeda. Minta anak menunjukkan caranya."
  },
  {
    "code": "jeda",
    "name": "Jeda dan kudapan",
    "start": "09:20",
    "end": "09:45",
    "paud": "Minum, makan ringan dan bergerak.",
    "sd": "Minum, makan ringan dan bergerak."
  },
  {
    "code": "B",
    "name": "Sesi B",
    "start": "09:45",
    "end": "10:15",
    "paud": "Main lagi dengan fokus A dalam konteks berbeda. Tanpa tautan kedua.",
    "sd": "Coba kegiatan B sesuai kesiapan. Jika lelah, lanjutkan dengan benda nyata."
  },
  {
    "code": "praktik_b",
    "name": "Gerak dan eksplorasi",
    "start": "10:15",
    "end": "11:00",
    "paud": "Pilih permainan gerak atau kegiatan tenang bersama pendamping.",
    "sd": "Gunakan benda, gerak atau kerja berpasangan untuk mempraktikkan kegiatan hari ini."
  },
  {
    "code": "makan",
    "name": "Makan dan bersih diri",
    "start": "11:00",
    "end": "11:45",
    "paud": "Makan, bersih diri dan rutinitas setempat.",
    "sd": "Makan, bersih diri dan rutinitas setempat."
  },
  {
    "code": "rehat",
    "name": "Waktu tenang",
    "start": "11:45",
    "end": "12:30",
    "paud": "Tidur atau istirahat sesuai kebutuhan.",
    "sd": "Istirahat, baca santai atau dengarkan cerita."
  },
  {
    "code": "karya",
    "name": "Karya pilihan",
    "start": "12:30",
    "end": "13:15",
    "paud": "Bermain bebas, berkarya atau memperpanjang istirahat.",
    "sd": "Buat contoh, gambar, model atau peragaan dari salah satu sesi."
  },
  {
    "code": "berbagi",
    "name": "Tunjukkan caramu",
    "start": "13:15",
    "end": "13:40",
    "paud": "Tunjuk, tirukan atau ceritakan pengalaman bermain bila anak bersedia.",
    "sd": "Tunjukkan cara dengan contoh lain. Pendamping mengamati tiap kemampuan."
  },
  {
    "code": "tutup",
    "name": "Penutup",
    "start": "13:40",
    "end": "14:00",
    "paud": "Bereskan alat dan catat satu pengamatan. Pulang lebih awal bila perlu.",
    "sd": "Refleksi singkat, bereskan alat dan pilih tindak lanjut untuk sesi berikutnya."
  }
];
