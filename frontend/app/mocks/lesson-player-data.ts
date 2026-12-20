export type Sound = "drum" | "guitar" | "bell";
export type Option = { id: string; label: string; image?: Sound };
export type LessonStep = {
  id: string; title: string; text: string; kind: "explain" | "choice" | "count" | "rhythm";
  options?: Option[]; answer?: string[]; feedback?: string; hint?: string; visual?: "market" | "numbers" | "sound";
  pair?: [number,number]; count?: number; sound?: Sound; sequence?: Sound[]; assessment?: boolean;
};
export type Lesson = { id: string; steps: LessonStep[] };
const explain = (id:string,title:string,text:string,extra:Partial<LessonStep>={}):LessonStep=>({id,title,text,kind:"explain",...extra});
const choice = (id:string,title:string,text:string,options:string[],answer:string,feedback:string,extra:Partial<LessonStep>={}):LessonStep=>({id,title,text,kind:"choice",options:options.map(label=>({id:label,label})),answer:[answer],feedback,...extra});
const compare = (id:string,a:number,b:number,small=false,assessment=false):LessonStep=>{
  const answer=small?Math.min(a,b):Math.max(a,b);
  return choice(id,small?"Mana yang lebih kecil?":"Mana yang lebih besar?",assessment?"Pilih satu jawaban.":"Bandingkan puluhan terlebih dahulu. Jika sama, perhatikan satuannya.",[String(a),String(b)],String(answer),answer+" adalah pilihan yang tepat.",{pair:[a,b],hint:"Lihat angka puluhan, lalu angka satuan.",assessment});
};
const sounds:Option[]=[{id:"drum",label:"Dipukul",image:"drum"},{id:"guitar",label:"Dipetik",image:"guitar"},{id:"bell",label:"Berdenting",image:"bell"}];
const instruments:Option[]=[{id:"drum",label:"Tifa",image:"drum"},{id:"guitar",label:"Gitar",image:"guitar"},{id:"bell",label:"Lonceng",image:"bell"}];
export const lessons:Record<string,Lesson>={
 "NUM-099":{id:"NUM-099",steps:[
  explain("welcome","Ayo ke pasar!","Bantu memilih peti mangga yang lebih banyak. Kita akan belajar membandingkan bilangan sampai 100.",{visual:"market"}),
  explain("tens","Bandingkan puluhannya","23 memiliki 2 puluhan, sedangkan 31 memiliki 3 puluhan. Jadi 31 lebih besar.",{pair:[23,31]}),
  explain("ones","Kalau puluhannya sama?","57 dan 59 sama-sama memiliki 5 puluhan. Bandingkan satuannya: 7 lebih kecil dari 9.",{pair:[57,59]}),
  {...compare("market",36,63),title:"Pilih peti dengan lebih banyak mangga",visual:"market"},
  {...compare("boat",74,47),title:"Pilih keranjang dengan lebih banyak kelapa"},
  compare("small",92,91,true),
  explain("test","Coba sendiri","Ada lima soal baru. Jawaban boleh diubah sebelum dikumpulkan. Hasil terlihat setelah selesai."),
  compare("q1",42,24,false,true),compare("q2",68,63,true,true),compare("q3",15,51,false,true),compare("q4",87,79,true,true),compare("q5",96,99,false,true),
 ]},
 "NUM-001":{id:"NUM-001",steps:[
  explain("welcome","Satu benda, satu hitungan","Saat menghitung, sentuh setiap benda satu kali. Angka terakhir adalah jumlah seluruh benda.",{visual:"numbers"}),
  {id:"count3",title:"Hitung tiga mutiara",text:"Ketuk setiap mutiara satu kali sampai semuanya terhitung.",kind:"count",count:3,answer:["0","1","2"],feedback:"Ada tiga mutiara!"},
  {id:"count7",title:"Hitung satu per satu",text:"Ketuk semua mutiara. Jangan menghitung benda yang sama dua kali.",kind:"count",count:7,answer:["0","1","2","3","4","5","6"],feedback:"Ada tujuh mutiara!"},
  choice("total","Berapa jumlahnya?","Tadi kamu menghitung tujuh mutiara. Apa angka terakhir yang kamu sebut?",["6","7","8"],"7","Angka terakhir menunjukkan jumlah seluruh benda.",{hint:"Ingat hitungan terakhir."}),
  choice("q1","Coba sendiri","Jika tiga batu ditambah satu batu, ada berapa batu?",["3","4","5"],"4","Ada empat batu.",{assessment:true}),
 ]},
 "BIN-001":{id:"BIN-001",steps:[
  explain("welcome","Dari mana bunyinya?","Tifa berbunyi saat dipukul, gitar saat dipetik, dan lonceng ketika berdenting. Coba dengarkan bunyinya.",{visual:"sound"}),
  {id:"drum",title:"Dengarkan bunyi ini",text:"Tekan tombol dengar, lalu pilih cara bunyi itu dibuat.",kind:"choice",sound:"drum",options:sounds,answer:["drum"],feedback:"Bunyi tifa berasal dari pukulan.",hint:"Bunyinya pendek dan rendah."},
  {id:"guitar",title:"Bunyi apa ini?",text:"Dengarkan contoh bunyi, lalu pilih sumbernya.",kind:"choice",sound:"guitar",options:instruments,answer:["guitar"],feedback:"Gitar menghasilkan bunyi petikan.",hint:"Dengarkan suara senar."},
  {id:"bell",title:"Sekarang bunyi yang lain",text:"Dengarkan, lalu pilih alat yang menghasilkan bunyi itu.",kind:"choice",sound:"bell",options:instruments,answer:["bell"],feedback:"Lonceng menghasilkan denting.",hint:"Bunyi tinggi yang masih bergetar."},
  choice("q1","Coba sendiri","Bagaimana cara membuat bunyi tifa?",["Dipetik","Dipukul","Ditiup"],"Dipukul","Tifa dimainkan dengan pukulan.",{assessment:true}),
 ]},
 "PAU-057":{id:"PAU-057",steps:[
  explain("welcome","Ayo bermain irama","Dengarkan contoh suara. Kita akan menirukan pola bunyi pendek secara berurutan.",{visual:"sound"}),
  {id:"rhythm2",title:"Tirukan dua bunyi",text:"Dengarkan pola, lalu ketuk alat dengan urutan yang sama.",kind:"rhythm",options:instruments,sequence:["drum","bell"],answer:["drum","bell"],feedback:"Kamu menirukan pola dua bunyi!",hint:"Tifa, lalu lonceng."},
  {id:"rhythm3",title:"Tirukan tiga bunyi",text:"Dengarkan pola baru. Ketuk alat satu per satu.",kind:"rhythm",options:instruments,sequence:["bell","drum","bell"],answer:["bell","drum","bell"],feedback:"Bagus! Kamu mengikuti urutan tiga bunyi.",hint:"Lonceng, tifa, lonceng."},
  explain("practice","Giliranmu membuat irama","Buat pola tepuk tangan sendiri. Ajak teman atau pendamping menirukannya, lalu bertukar giliran.",{visual:"sound"}),
 ]},
};
export const getLesson=(id:string)=>lessons[id];
