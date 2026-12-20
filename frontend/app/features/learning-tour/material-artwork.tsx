import type { Material } from "./types";
import { subjectTheme } from "./subject-theme";
const artRoot="/learning-assets/images/";
export function materialTheme(material:Material) {
  const theme=subjectTheme(material.subject);
  return "lt-lesson-"+(theme==="art"?"creative":theme==="neutral"&&material.grade==="PAUD"?"paud":theme);
}
const subjectImages=new Set(["language","math","science","sport","civic","art"]);
const subjectEmoji:Record<string,string>={paud:"🧸",coding:"💻",neutral:"📚"};
export function CatalogSubjectIcon({subject,large=false}:{subject:string;large?:boolean}) {
  const theme=subjectTheme(subject),className="lt-catalog-icon"+(large?" lt-catalog-icon-large":"");
  return subjectImages.has(theme)
    ? <img className={className} src={"/learning-assets/subjects/"+theme+".webp"} alt="" aria-hidden="true"/>
    : <span className={className} aria-hidden="true">{subjectEmoji[theme]??subjectEmoji.neutral}</span>;
}
export function MaterialArtwork({material}:{material:Material}) {
  if(material.id==="NUM-099")return <div className="lt-lesson-art lt-art-market" aria-hidden="true"><img src={artRoot+"ocs-market.webp"} alt=""/></div>;
  if(material.id==="NUM-001") return <div className="lt-lesson-art lt-art-numbers" aria-hidden="true"><img className="lt-shell-art" src={artRoot+"ocs-shell.webp"} alt=""/><img className="lt-pearl-art" src={artRoot+"ocs-pearl.webp"} alt=""/><img className="lt-pearl-art lt-pearl-two" src={artRoot+"ocs-pearl.webp"} alt=""/><img className="lt-pearl-art lt-pearl-three" src={artRoot+"ocs-pearl.webp"} alt=""/></div>;
  if(["BIN-001","PAU-057"].includes(material.id)) return <div className="lt-lesson-art lt-art-sound" aria-hidden="true"><img className="lt-drum-art" src={artRoot+"ocs-drum.webp"} alt=""/><img className="lt-guitar-art" src={artRoot+"ocs-guitar.webp"} alt=""/><img className="lt-bell-art" src={artRoot+"ocs-bell.webp"} alt=""/></div>;
  return <div className="lt-lesson-art lt-art-symbol" aria-hidden="true"><CatalogSubjectIcon subject={material.subject} large/></div>;
}
export function SubjectIcon({subject}:{subject:string}) {
  const content=subject==="Matematika"?<><path d="M4 6h6M7 3v6M14 6h6M4 15l6 6M10 15l-6 6M14 16h6m-6 4h6"/></>:subject==="IPAS"?<><path d="M9 3h6m-4 0v7L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2l-6-9V3M8 15h8"/></>:subject==="PJOK"?<><circle cx="12" cy="5" r="2"/><path d="m6 10 6-2 5 4 3-1m-8-3-1 7-6 6m6-6 5 2 3 4"/></>:subject.startsWith("Seni")||subject==="PAUD"?<><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15v6m-3-3h6M5 15v4m-2-2h4"/></>:subject.startsWith("Koding")?<><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/></>:<><path d="M12 6v15M3 4h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v15h-4a6 6 0 0 0-5 2 6 6 0 0 0-5-2H3zM6 9h2m-2 4h2m8-4h2m-2 4h2"/></>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{content}</svg>;
}
