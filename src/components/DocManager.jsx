import { useState, useRef } from "react";

const fmtB = () => "";
const fmtD = () => "";
const fIcon = () => "📄";
const readDataURL = async () => "";
const readText = async () => "";
const readBuf = async () => new ArrayBuffer();

export default function DocManager({ docs, setDocs, addToast }) {
    function DocManager({docs,setDocs,addToast}){
    const[sel,setSel]=useState(null);
    const[tab,setTab]=useState('preview');
    const[drag,setDrag]=useState(false);
    const[tagIn,setTagIn]=useState('');
    const[ocrRun,setOcrRun]=useState(false);
    const[ocrP,setOcrP]=useState(0);
    const fRef=useRef();

    const processFile=async f=>{
        let dataUrl=null,textContent='';
        if(f.type.startsWith('image/')||f.type==='application/pdf')dataUrl=await readDataURL(f);
        if(f.type==='text/plain')textContent=await readText(f);
        if(f.type.includes('word')||f.name.endsWith('.docx')){
        try{const buf=await readBuf(f);const r=await mammoth.extractRawText({arrayBuffer:buf});textContent=r.value;}catch{}
        }
        return{id:uid(),name:f.name,type:f.type,size:f.size,uploadedAt:Date.now(),dataUrl,textContent,ocrText:'',category:classify(f.name,textContent),tags:[classify(f.name,textContent)]};
    };

    const handleFiles=async files=>{
        const arr=Array.from(files);
        const nd=await Promise.all(arr.map(processFile));
        setDocs(p=>[...p,...nd]);
        addToast(`${arr.length} file${arr.length>1?'s':''} added`,'success');
    };

    const runOcr=async doc=>{
        if(!doc.dataUrl||!doc.type.startsWith('image/'))return;
        setOcrRun(true);setOcrP(0);
        try{
        const worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')setOcrP(Math.round(m.progress*100))}});
        const{data}=await worker.recognize(doc.dataUrl);
        await worker.terminate();
        setDocs(p=>p.map(d=>d.id===doc.id?{...d,ocrText:data.text}:d));
        setSel(s=>s&&s.id===doc.id?{...s,ocrText:data.text}:s);
        addToast('OCR complete!','success');
        }catch{addToast('OCR failed','error');}
        setOcrRun(false);
    };

    const totalSz=docs.reduce((s,d)=>s+d.size,0);

    return<>
        <div className="topbar"><h2>My Documents</h2><button className="btn btn-primary" onClick={()=>fRef.current?.click()}>+ Add Files</button></div>
        <div className="content">
        <div className="stats-row">
            {[{l:'Files',v:docs.length,s:'in library'},{l:'Storage',v:fmtB(totalSz),s:'local'},{l:'OCR Done',v:docs.filter(d=>d.ocrText).length,s:'extracted'}].map(s=><div className="stat-c" key={s.l}><div className="stat-l">{s.l}</div><div className="stat-v">{s.v}</div><div className="stat-s">{s.s}</div></div>)}
        </div>
        <div className={`upload-z ${drag?'drag':''}`}
            onClick={()=>fRef.current?.click()}
            onDragOver={e=>{e.preventDefault();setDrag(true)}}
            onDragLeave={()=>setDrag(false)}
            onDrop={e=>{e.preventDefault();setDrag(false);handleFiles(e.dataTransfer.files)}}>
            <div style={{fontSize:32,marginBottom:8}}>⊕</div>
            <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>Drop files to add to library</div>
            <div style={{fontSize:12,color:'var(--text2)'}}>PDF, DOCX, Images, TXT — stored locally on your device</div>
        </div>
        {docs.length>0?<div className="doc-grid">
            {[...docs].reverse().map(doc=><div key={doc.id} className="doc-card" onClick={()=>{setSel(doc);setTab('preview')}}>
            <div style={{fontSize:26,marginBottom:9}}>{fIcon(doc.type)}</div>
            <div style={{fontSize:13,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',marginBottom:3}}>{doc.name}</div>
            <div style={{fontSize:10.5,color:'var(--text3)',marginBottom:8}}>{fmtB(doc.size)} · {fmtD(doc.uploadedAt)}</div>
            <div className="tags"><span className="tag tag-cat">{doc.category}</span>{(doc.tags||[]).filter(t=>t!==doc.category).slice(0,2).map(t=><span key={t} className="tag">{t}</span>)}</div>
            </div>)}
        </div>:<div className="empty"><div className="ico">📂</div><p>No documents yet</p></div>}
        </div>
        <input ref={fRef} type="file" multiple accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.bmp,.tiff,.gif,.webp" style={{display:'none'}} onChange={e=>{handleFiles(e.target.files);e.target.value='';}}/>

        {sel&&<div className="modal-ov" onClick={e=>e.target===e.currentTarget&&setSel(null)}>
        <div className="modal">
            <div className="modal-hdr"><h3>{fIcon(sel.type)} {sel.name}</h3><button className="mc" onClick={()=>setSel(null)}>×</button></div>
            <div className="modal-body">
            <div className="tabs">{['preview','info','ocr'].map(t=><button key={t} className={`tb ${tab===t?'active':''}`} onClick={()=>setTab(t)}>{t[0].toUpperCase()+t.slice(1)}</button>)}</div>
            {tab==='preview'&&<>
                {sel.type.startsWith('image/')&&sel.dataUrl&&<img src={sel.dataUrl} className="preview-img" alt={sel.name}/>}
                {sel.type==='application/pdf'&&sel.dataUrl&&<iframe src={sel.dataUrl} className="preview-pdf" title={sel.name}/>}
                {sel.type==='text/plain'&&<pre className="preview-txt">{sel.textContent||'(empty)'}</pre>}
                {(sel.type.includes('word')||sel.name.endsWith('.docx'))&&<pre className="preview-txt">{sel.textContent||'Open OCR tab to view extracted text'}</pre>}
                {!sel.dataUrl&&!sel.textContent&&<div className="empty" style={{padding:28}}><div className="ico">📁</div><p>Preview not available</p></div>}
            </>}
            {tab==='info'&&<>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:16}}>
                {[['Name',sel.name],['Type',sel.type||'unknown'],['Size',fmtB(sel.size)],['Added',fmtD(sel.uploadedAt)],['Category',sel.category]].map(([k,v])=><div key={k}>
                    <div style={{fontSize:10,textTransform:'uppercase',letterSpacing:0.5,color:'var(--text3)',marginBottom:3}}>{k}</div>
                    <div style={{fontSize:13,fontFamily:k==='Type'?'Space Mono':''}}>{v}</div>
                </div>)}
                </div>
                <label>Tags</label>
                <div className="tags" style={{marginBottom:10}}>
                {(sel.tags||[]).map(t=><span key={t} className="tag">{t}</span>)}
                </div>
                <div style={{display:'flex',gap:8}}>
                <input className="inp" style={{flex:1}} placeholder="Add tag..." value={tagIn} onChange={e=>setTagIn(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&tagIn.trim()){const tag=tagIn.trim();setDocs(p=>p.map(d=>d.id===sel.id?{...d,tags:[...new Set([...(d.tags||[]),tag])]}:d));setSel(s=>({...s,tags:[...new Set([...(s.tags||[]),tag])]}));setTagIn('');}}}/>
                <button className="btn btn-sm" onClick={()=>{if(tagIn.trim()){const tag=tagIn.trim();setDocs(p=>p.map(d=>d.id===sel.id?{...d,tags:[...new Set([...(d.tags||[]),tag])]}:d));setSel(s=>({...s,tags:[...new Set([...(s.tags||[]),tag])]}));setTagIn('');}}}>Add</button>
                </div>
                <div style={{marginTop:18,paddingTop:16,borderTop:'1px solid var(--border)'}}>
                <button className="btn btn-danger btn-sm" onClick={()=>{setDocs(p=>p.filter(d=>d.id!==sel.id));setSel(null);addToast('Deleted','error')}}>🗑 Delete</button>
                </div>
            </>}
            {tab==='ocr'&&<>
                {sel.type.startsWith('image/')?<>
                <p style={{fontSize:13,color:'var(--text2)',marginBottom:14}}>Tesseract.js OCR — runs entirely offline in your browser.</p>
                {ocrRun&&<><div style={{fontSize:12,color:'var(--text3)',marginBottom:4}}>Recognizing... {ocrP}%</div><div className="prog-wrap"><div className="prog-bar" style={{width:ocrP+'%'}}/></div></>}
                {sel.ocrText?<>
                    <div style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:14}}>
                    <div style={{fontSize:10,color:'var(--success)',fontFamily:'Space Mono',marginBottom:8}}>✓ TEXT EXTRACTED ({sel.ocrText.length} chars)</div>
                    <pre style={{fontSize:12,lineHeight:1.7,color:'var(--text2)',whiteSpace:'pre-wrap',maxHeight:190,overflowY:'auto',fontFamily:'Space Mono'}}>{sel.ocrText}</pre>
                    </div>
                    <button className="btn btn-sm" style={{marginTop:9}} onClick={()=>dl(new Blob([sel.ocrText],{type:'text/plain'}),sel.name.replace(/\.[^/.]+$/,'.txt'))}>⬇ Download TXT</button>
                </>:!ocrRun&&<button className="btn btn-primary" onClick={()=>runOcr(sel)}>▶ Run OCR</button>}
                </>:sel.textContent?<pre style={{fontSize:12,lineHeight:1.7,color:'var(--text2)',whiteSpace:'pre-wrap',maxHeight:270,overflowY:'auto',background:'var(--bg3)',padding:14,borderRadius:'var(--radius)',fontFamily:'Space Mono'}}>{sel.textContent}</pre>
                :<p style={{fontSize:13,color:'var(--text2)'}}>OCR is for image files. Text/DOCX content shows in preview tab.</p>}
            </>}
            </div>
        </div>
        </div>}
    </>;
    }
}