import { useEffect,useState } from "react";
import { createProgressService,PROGRESS_STORAGE_KEY,type Progress } from "../../services/lesson-progress-service";
export function useProgressOverview(){
 const [records,setRecords]=useState<Record<string,Progress>>({});
 useEffect(()=>{
  function reload(){try{setRecords(createProgressService(window.localStorage).load().records);}catch{setRecords({});}}
  reload();const listener=(event:StorageEvent)=>{if(event.key===PROGRESS_STORAGE_KEY||event.key===null)reload();};
  window.addEventListener("storage",listener);return()=>window.removeEventListener("storage",listener);
 },[]);
 return records;
}
