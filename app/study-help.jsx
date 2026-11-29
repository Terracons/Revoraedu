import {useState} from "react";
export function StudyHelp({course,id,index}){
 const [busy,setBusy]=useState(false),[reply,setReply]=useState(""),[error,setError]=useState("");
 async function ask(task){
  setBusy(true);setReply("");setError("");
  try{
   const res=await fetch("/api/workspace",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"studyHelp",task,course,id,index})});
   const result=await res.json();
   if(!res.ok||!result.text)throw Error(result.error||"Sign in again to use study help.");
   setReply(result.text);
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <section className="tutorPanel"><h3>AI study help</h3><small>DeepSeek via OpenRouter</small><div>{(id?[["explain","Explain this answer"]]:[["summary","Summarise note"],["example","Give a worked example"]]).map(([key,label])=><button key={key} disabled={busy} onClick={()=>ask(key)}>{label}</button>)}</div><div aria-live="polite">{busy?"Preparing your explanation…":error||reply}</div></section>
}
