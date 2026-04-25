import { useState, useRef } from "react";
import { TOOLS } from "../utils/tools";
import { run } from "../utils/converters";

const CC = {};

const fIcon = () => "📄";

const fmtB = (b) => {
  if (!b) return "";
  if (b < 1024) return b + " B";
  if (b < 1024*1024) return (b/1024).toFixed(1) + " KB";
  return (b/(1024*1024)).toFixed(1) + " MB";
};

const dl = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};

export default function ConverterPage({ toolId, onBack, addToast }) {

  const tool = TOOLS.find(t => t.id === toolId);
  if (!tool) return <div className="content">Invalid tool</div>;

  const [files,setFiles] = useState([]);
  const [prog,setProg] = useState(0);
  const [running,setRunning] = useState(false);
  const [results,setResults] = useState([]);
  const [drag,setDrag] = useState(false);

  const fRef = useRef();

  const addFiles = (nf) => {
    const arr = Array.from(nf);
    setFiles(tool.multi ? p => [...p, ...arr] : [arr[0]].filter(Boolean));
    setResults([]);
  };

  const previewFile = (blob) => {
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  const doRun = async () => {
    if (!files.length) return;

    setRunning(true);
    setProg(0);
    setResults([]);

    try {
      const res = await run(toolId, files, {}, setProg);
        console.log("RESULT", res);
      setResults(res || []);
      addToast(`Done! ${res?.length || 0} file ready`);
    } catch (e) {
      console.error(e);
      addToast("Conversion failed");
    }

    setRunning(false);
  };

  return (
    <div className="content">

      {/* HEADER */}
      <div style={{marginBottom:24}}>

        <button
          onClick={onBack}
          style={{
            background:"rgba(255,255,255,0.05)",
            border:"1px solid var(--border)",
            padding:"6px 10px",
            borderRadius:8,
            cursor:"pointer",
            marginBottom:12
          }}
        >
          ← Back
        </button>

        <div style={{
          display:"flex",
          gap:14,
          padding:"14px",
          borderRadius:12,
          background:"rgba(124,92,255,0.08)",
          border:"1px solid rgba(124,92,255,0.2)"
        }}>
          <div style={{
            width:44,
            height:44,
            display:"flex",
            alignItems:"center",
            justifyContent:"center",
            background:"rgba(124,92,255,0.2)",
            borderRadius:10
          }}>
            {tool.icon}
          </div>

          <div>
            <div style={{fontWeight:600}}>{tool.title}</div>
            <div style={{fontSize:12, color:"var(--text3)"}}>
              {tool.desc}
            </div>
          </div>
        </div>
      </div>

      {/* DROP */}
      <div
        className={`conv-drop ${drag?'drag':''}`}
        onClick={()=>fRef.current?.click()}
        onDragOver={e=>{e.preventDefault();setDrag(true)}}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <div>Drop files here</div>
        <div style={{fontSize:12}}>
          {tool.accept}
        </div>
      </div>

      <input
        ref={fRef}
        type="file"
        multiple={tool.multi}
        accept={tool.accept}
        style={{display:'none'}}
        onChange={e=>{
          addFiles(e.target.files);
          e.target.value='';
        }}
      />

      {/* FILE LIST */}
      {files.length > 0 && (
        <div style={{marginTop:14, display:"flex", flexDirection:"column", gap:8}}>
          {files.map((f,i)=>(
            <div key={i} style={{
              display:"flex",
              justifyContent:"space-between",
              background:"rgba(255,255,255,0.05)",
              padding:"8px 12px",
              borderRadius:8
            }}>
              <span>{f.name}</span>
              <span style={{fontSize:11}}>{fmtB(f.size)}</span>
            </div>
          ))}
        </div>
      )}

      {/* CONVERT BUTTON */}
      {files.length > 0 && !running && (
        <button
          onClick={doRun}
          style={{
            marginTop:16,
            padding:"10px 18px",
            background:"#7c5cff",
            color:"#fff",
            border:"none",
            borderRadius:8,
            cursor:"pointer"
          }}
        >
          Convert
        </button>
      )}

      {/* PROGRESS */}
      {running && (
        <div style={{marginTop:12}}>
          Processing {prog}%
        </div>
      )}

      {/* RESULTS */}
      {results.length > 0 && (
        <div style={{marginTop:16, display:"flex", flexDirection:"column", gap:8}}>
          {results.map((r,i)=>(
            <div key={i} style={{
              display:"flex",
              justifyContent:"space-between",
              alignItems:"center",
              background:"rgba(255,255,255,0.05)",
              padding:"8px 12px",
              borderRadius:8
            }}>
              <span>{r.name}</span>

              <div style={{display:"flex", gap:8}}>
                    <button
  onClick={()=>previewFile(r.blob)}
  style={{
    padding:"5px 10px",
    fontSize:12,
    borderRadius:6,
    border:"1px solid rgba(255,255,255,0.12)",
    background:"rgba(255,255,255,0.04)",
    color:"var(--text2)",
    cursor:"pointer",
    transition:"0.2s"
  }}
  onMouseEnter={e=>{
    e.currentTarget.style.background="rgba(255,255,255,0.08)";
    e.currentTarget.style.borderColor="#7c5cff";
    e.currentTarget.style.color="#fff";
  }}
  onMouseLeave={e=>{
    e.currentTarget.style.background="rgba(255,255,255,0.04)";
    e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";
    e.currentTarget.style.color="var(--text2)";
  }}
>
  Preview
</button>

<button
  onClick={()=>dl(r.blob, r.name)}
  style={{
    padding:"5px 10px",
    fontSize:12,
    borderRadius:6,
    border:"1px solid #7c5cff",
    background:"#7c5cff",
    color:"#fff",
    cursor:"pointer",
    transition:"0.2s"
  }}
  onMouseEnter={e=>{
    e.currentTarget.style.background="#5a3fff";
  }}
  onMouseLeave={e=>{
    e.currentTarget.style.background="#7c5cff";
  }}
>
  Download
</button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}