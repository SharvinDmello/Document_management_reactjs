import { useState, useEffect, useCallback } from "react";
import ConverterPage from "./components/ConverterPage";
import ToolsBrowser from "./components/ToolsBrowser";
import DocManager from "./components/DocManager";
import SearchPage from "./components/SearchPage";
import Toast from "./components/Toast";
import { TOOLS } from "./utils/tools";

const loadDocs = () => [];
const saveDocs = () => {};

export default function App(){

  const [page,setPage] = useState('tools');
  const [openCat, setOpenCat] = useState(null);
  const [activeTool,setActiveTool] = useState(null);
  const [docs,setDocs] = useState(loadDocs);
  const [toasts,setToasts] = useState([]);

  useEffect(()=>saveDocs(docs),[docs]);

  const addToast = useCallback((msg,type='success')=>{
    const id = Date.now();
    setToasts(t=>[...t,{id,msg,type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3500);
  },[]);

  const pickTool = (id)=>{
    setActiveTool(id);
    setPage('tools');
  };

const grouped = TOOLS.reduce((acc, t) => {
  if (!acc[t.cat]) acc[t.cat] = [];
  acc[t.cat].push(t);
  return acc;
}, {});

  const nav=[
    {id:'tools',icon:'⚙',label:'Convert Tools'},
    {id:'docs',icon:'📁',label:'My Documents'},
    {id:'search',icon:'⌕',label:'Search'},
  ];

  return (
    <>
      <div className="app">

      <aside className="sidebar">

        <div className="logo">
          <h1>DocPro</h1>
          <p>Offline Document System</p>
        </div>

        {nav.map(n=>(
          <button
            key={n.id}
            className={`nav-btn ${page===n.id && !activeTool ? 'active':''}`}
            onClick={()=>{setPage(n.id);setActiveTool(null);}}
          >
            <span style={{fontSize:14,width:16}}>{n.icon}</span>
            {n.label}
          </button>
        ))}

        {Object.keys(grouped).map(cat => (
          <div key={cat}>

            <button
              className="nav-btn"
              onClick={()=>setOpenCat(openCat===cat ? null : cat)}
              style={{justifyContent:'space-between'}}
            >
              <span>{cat}</span>
              <span>{openCat===cat ? '−' : '+'}</span>
            </button>

            {openCat===cat && (
              <div style={{marginLeft:12}}>
                {grouped[cat].map(t=>(
                  <button
                    key={t.id}
                    className={`nav-btn ${activeTool===t.id?'active':''}`}
                    onClick={()=>pickTool(t.id)}
                    style={{fontSize:12}}
                  >
                    <span style={{width:16}}>{t.icon}</span>
                    {t.title}
                  </button>
                ))}
              </div>
            )}

          </div>
        ))}

        <div style={{flex:1}}/>

        <div style={{padding:'13px 18px',borderTop:'1px solid var(--border)'}}>
          <p style={{fontSize:10,color:'var(--text3)',lineHeight:1.8}}>
            Sampanna · NNM23AM055<br/>
            Sharvin · NNM23AM061<br/>
          </p>
        </div>

      </aside>

        <main className="main">

          {page==='tools' && !activeTool && (
            <>
              <div className="topbar">
                <h2>Convert Tools</h2>
                <span style={{fontSize:11,color:'var(--text3)'}}>
                  {TOOLS.length} tools available
                </span>
              </div>
              <ToolsBrowser onPick={pickTool}/>
            </>
          )}

          {page==='tools' && activeTool && (
            <>
              <div className="topbar">
                <h2>
                  {TOOLS.find(t=>t.id===activeTool)?.title || 'Convert'}
                </h2>
              </div>
              <ConverterPage
                toolId={activeTool}
                onBack={()=>setActiveTool(null)}
                addToast={addToast}
              />
            </>
          )}

          {page==='docs' && (
            <DocManager docs={docs} setDocs={setDocs} addToast={addToast}/>
          )}

          {page==='search' && (
            <SearchPage docs={docs} onOpen={()=>{}}/>
          )}

        </main>
      </div>

      <Toast toasts={toasts}/>
    </>
  );
}