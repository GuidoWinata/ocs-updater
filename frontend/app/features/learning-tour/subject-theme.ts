export const subjectOrder=["language","math","science","sport","civic","art","paud","coding","neutral"] as const;
export function subjectTheme(subject:string):typeof subjectOrder[number] {
  const name=subject.trim().toLocaleLowerCase("id-ID");
  if(name.includes("bahasa"))return "language";
  if(name.includes("matematika"))return "math";
  if(/\b(ipas|ipa|ips)\b/.test(name)||name.includes("sains"))return "science";
  if(name.includes("pjok")||name.includes("olahraga")||name.includes("jasmani"))return "sport";
  if(name.includes("pancasila")||name.includes("ppkn")||name.includes("kewarganegaraan"))return "civic";
  if(name.includes("paud"))return "paud";
  if(name.includes("seni")||name.includes("prakarya"))return "art";
  if(name.includes("koding")||name.includes("informatika"))return "coding";
  return "neutral";
}

export function subjectRank(subject:string) {
  return subjectOrder.indexOf(subjectTheme(subject));
}
