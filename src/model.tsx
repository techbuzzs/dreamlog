import {int,metric,number} from "./types";
import type {Inputs,Model} from "./types";
import {area,array,dateMs,localDate,numeric,select,text} from "./common";
const moods=["Peaceful","Surreal","Anxious","Epic","Lucid"];
const tags=["Flying","Water","Exam / late","Old home","Coding / work"];
const stop=new Set("that with from there then were what when where into over like have been this some very about they them just really would could which again almost after before while because their these those".split(" "));
type Entry={day:string;title:string;body:string;tone:string;vivid:number;tags:string[]};
function log(v:Inputs){return array<Entry>(v.entries,160,x=>{
 const a=x as Entry|null;
 return Boolean(a&&typeof a.day==="string"&&typeof a.title==="string"&&typeof a.body==="string"&&moods.includes(a.tone)&&Number.isInteger(a.vivid)&&a.vivid>=1&&a.vivid<=5&&Array.isArray(a.tags)&&a.tags.every(t=>typeof t==="string"));
 });}
const top=(word:string[],max=8)=>[...word.reduce((m,s)=>m.set(s,(m.get(s)??0)+1),new Map<string,number>())].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,max);
function Chips({inputs,update}:{inputs:Inputs;update:(v:Inputs)=>void}){
 const current=inputs.tags.split(",").map(x=>x.trim()).filter(Boolean);
 return <div className="bench-chips">{tags.map(tag=><button type="button" key={tag} className="button-outline" aria-pressed={current.includes(tag)} onClick={()=>update({...inputs,tags:(current.includes(tag)?current.filter(x=>x!==tag):[...current,tag]).join(", ")})}>{tag}</button>)}</div>;
}
export const model:Model={initial:{day:localDate(),title:"",body:"",tone:"Peaceful",vivid:"3",tags:"",search:"",entries:"[]"},autoSave:true,extra:Chips,
 fields:[text("day","Dream date (YYYY-MM-DD)",10),text("title","Dream title",100),area("body","Dream narrative",3500),select("tone","Dream tone",moods),numeric("vivid","Vividness (1–5)",1,5),text("tags","Symbol tags, comma-separated",200),text("search","Full-text search",120)],
 actions:[{label:"Save dream",apply:v=>{
  dateMs(v.day);const items=log(v);if(!v.title.trim()||!v.body.trim()||items.length>=160)throw Error("Enter a title and narrative. The journal holds up to 160 dreams.");
  const entry={day:v.day,title:v.title,body:v.body,tone:v.tone,vivid:int(v.vivid,1,5),tags:[...new Set(v.tags.split(",").map(t=>t.trim()).filter(Boolean))]};
  return {...v,entries:JSON.stringify([entry,...items]),title:"",body:"",tags:""};
 }}],
 run(v){
  const entries=log(v),query=v.search.toLowerCase().trim();
  const filtered=entries.filter(e=>[e.title,e.body,e.tone,e.tags.join(" ")].join(" ").toLowerCase().includes(query));
  const symbols=top(entries.flatMap(e=>e.tags.map(t=>t.toLowerCase()))),words=top(entries.flatMap(e=>(e.body.toLowerCase().match(/\p{L}{4,}/gu)??[]).filter(w=>!stop.has(w))));
  const lucid=entries.filter(e=>e.tone==="Lucid").length,sorted=[...new Set(entries.filter(e=>e.tone==="Lucid").map(e=>e.day))].sort();
  let best=0,run=0,prior=-1;for(const day of sorted){const stamp=dateMs(day);run=stamp-prior===86400000?run+1:1;best=Math.max(best,run);prior=stamp;}
  const exportText=filtered.map(e=>"## "+e.title+"\n\n"+e.day+" · "+e.tone+" · "+e.vivid+"/5 · "+e.tags.join(", ")+"\n\n"+e.body).join("\n\n");
  return{metrics:[metric("Dream entries",entries.length),metric("Lucid dream ratio",entries.length?number(lucid/entries.length*100,1)+"%":"—"),metric("Best lucid streak",best+" days")],
  view:<><p>Recurring symbols: {symbols.map(c=>c.join(" × ")).join(" · ")||"—"}</p><p>Frequent words: {words.map(c=>c.join(" × ")).join(" · ")||"—"}</p>{filtered.slice(0,30).map((e,i)=><details className="bench-label" key={i}><summary>{e.day} · {e.title} · {e.tone}</summary><p className="bench-preview">{e.body}</p></details>)}</>,text:exportText,filename:"dream-log.md",caption:"Journal data stays in this browser unless you export or copy it. Frequent words and tags describe the entries you supplied."};
 }
};
