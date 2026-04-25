import { useState } from "react";

const fmtB = () => "";
const fmtD = () => "";
const fIcon = () => "📄";

export default function SearchPage({ docs, onOpen }) {
    function SearchPage({docs,onOpen}){
        const[q,setQ]=useState('');
        const res=q.trim().length>=2?docs.filter(d=>{const lq=q.toLowerCase();return d.name.toLowerCase().includes(lq)||(d.textContent||'').toLowerCase().includes(lq)||(d.ocrText||'').toLowerCase().includes(lq)||(d.tags||[]).some(t=>t.toLowerCase().includes(lq));}):[];
        const hl=(text,q)=>{if(!text||!q)return text;return text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`, 'gi')).map((p,i)=>p.toLowerCase()===q.toLowerCase()?<mark key={i}>{p}</mark>:p)};
        const snip=(text,q)=>{if(!text||!q)return'';const idx=text.toLowerCase().indexOf(q.toLowerCase());if(idx===-1)return'';const s=Math.max(0,idx-60),e=Math.min(text.length,idx+q.length+60);return(s>0?'…':'')+text.slice(s,e)+(e<text.length?'…':'')};
        return<>
            <div className="topbar"><h2>Search</h2></div>
            <div className="content">
            <div style={{display:'flex',alignItems:'center',gap:8,background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'8px 13px',marginBottom:18}}>
                <span style={{color:'var(--text3)',fontSize:16}}>⌕</span>
                <input style={{background:'none',border:'none',outline:'none',color:'var(--text)',fontFamily:'DM Sans',fontSize:14,flex:1}} placeholder="Search by name, content, tags..." value={q} onChange={e=>setQ(e.target.value)} autoFocus/>
            </div>
            {q.length>=2&&res.length===0&&<div className="empty"><div className="ico">🔍</div><p>No results for "{q}"</p></div>}
            {res.length>0&&<><p style={{fontSize:11,color:'var(--text3)',marginBottom:13}}>{res.length} result{res.length>1?'s':''}</p>
                <div style={{display:'flex',flexDirection:'column',gap:7}}>
                {res.map(doc=><div key={doc.id} style={{display:'flex',alignItems:'center',gap:11,background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'10px 14px',cursor:'pointer',transition:'border-color 0.12s'}}
                    onClick={()=>onOpen(doc)} onMouseEnter={e=>e.currentTarget.style.borderColor='var(--border2)'} onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                    <span style={{fontSize:20}}>{fIcon(doc.type)}</span>
                    <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13.5,fontWeight:500}}>{hl(doc.name,q)}</div>
                    {snip(doc.textContent||doc.ocrText,q)&&<div style={{fontSize:11.5,color:'var(--text2)',marginTop:2}}>{hl(snip(doc.textContent||doc.ocrText,q),q)}</div>}
                    <div className="tags" style={{marginTop:4}}><span className="tag tag-cat">{doc.category}</span>{(doc.tags||[]).map(t=><span key={t} className="tag">{t}</span>)}</div>
                    </div>
                    <div style={{fontSize:10.5,color:'var(--text3)',textAlign:'right',minWidth:68}}>{fmtB(doc.size)}<br/>{fmtD(doc.uploadedAt)}</div>
                </div>)}
                </div>
            </>}
            {q.length<2&&<div className="empty"><div className="ico">🔎</div><p>Type 2+ characters to search</p></div>}
            </div>
        </>;
    }
}