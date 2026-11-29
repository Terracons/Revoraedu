import {useState} from "react";
const books={
 "CSC 313":["Open Data Structures","Pat Morin","https://opendatastructures.org/","Start with array-based lists, then compare linked lists. Trace the same sequence of insertions and removals in a stack and a queue before moving to graphs."],
 "ETS 101":["Entrepreneurship","OpenStax","https://openstax.org/details/books/entrepreneurship","Explore opportunity recognition, business models and venture finance. Sketch a value proposition for a campus business and estimate the sales it needs to break even."],
 "AEM 102":["Principles of Economics 3e","OpenStax","https://openstax.org/details/books/principles-economics-3e","Read about demand, supply and production costs. Draw a market for maize, shift one curve and explain the change in equilibrium price."],
 "BIO 201":["Biology 2e","OpenStax","https://openstax.org/details/books/biology-2e","Use the ecology material on populations, communities and ecosystems. Compare density measurements from equal-area quadrats before interpreting a change in abundance."]
};
export function extraReadings(courses,chosen){
 return chosen.filter(i=>books[courses[i].code]).map(i=>{const [title,publisher,url,body]=books[courses[i].code];return {title,publisher,url,body,course:i,type:"Open textbook"}});
}
export function ReadingShelf({materials,courses,rows,open,query,search}){
 const [filter,setFilter]=useState("All");
 const saved=r=>rows.some(b=>b.kind==="bookmark"&&b.course===r.course&&b.title===r.title);
 const matches=materials.filter(r=>(filter==="All"||filter==="Saved"&&saved(r)||filter==="Books"&&r.type.toLowerCase().includes("textbook"))&&[courses[r.course].code,r.title,r.type,r.session,r.publisher].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <section className="shelf"><div className="shelfTools"><input aria-label="Search readings" placeholder="Search your readings by title or course" value={query} onChange={e=>search(e.target.value)}/><div>{["All","Books","Saved"].map(f=><button aria-pressed={f===filter} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div></div><div className="readingGrid">{matches.map((r,i)=><button key={i} onClick={()=>open(r)}><small>{courses[r.course].code} · {r.type}</small><strong>{r.title}</strong><span>{r.publisher||r.session||courses[r.course].title}</span><b>Read →</b></button>)}</div>{matches.length===0&&<p>{filter==="Saved"?"Bookmark a reading to find it here.":"No readings match these filters."}</p>}</section>
}
