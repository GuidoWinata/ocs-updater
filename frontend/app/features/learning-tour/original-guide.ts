// Simplify the learner-facing guide only. Keep original archive bytes, attribution
// comments, curriculum metadata and media intact for source verification.
export function simplifyOriginalGuide(html:string):string {
  return html
    .replace(/<p>'\+esc\(D\.meta\[2\]\)\+' Nomor halaman PDF dihitung sejak sampul dan menunjukkan awal bagian rujukan\. Usulan OCS untuk telaah internal\. Gambar dibantu AI dan narasi memakai suara sintetis Supertonic 3 F1\.<\/p>/g,"")
    .replace("Ilustrasi dan narasi dibuat dengan AI. Suara Indonesia menggunakan Supertonic 3, profil F1. ","");
}
