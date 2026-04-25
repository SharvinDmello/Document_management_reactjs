import { useState } from "react";
import { TOOLS } from "../utils/tools";

const CATS = ["All", ...new Set(TOOLS.map(t => t.cat))];
const CC = {};

export default function ToolsBrowser({ onPick }) {

  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? TOOLS : TOOLS.filter(t => t.cat === cat);

  return (
    <div className="content">

      <div style={{fontSize:13,color:'var(--text2)',marginBottom:14}}>
        {TOOLS.length} conversion tools · 100% offline · no upload to any server
      </div>

      <div className="opt-row" style={{marginBottom:18}}>
        {CATS.map(c => (
          <button
            key={c}
            className={`chip ${cat===c?'active':''}`}
            style={cat===c && CC[c] ? {color:CC[c],borderColor:CC[c],background:CC[c]+'15'} : {}}
            onClick={()=>setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="tool-grid">
        {list.map(t => {
          const cc = CC[t.cat] || 'var(--accent)';
          return (
            <div
              key={t.id}
              className="tool-card"
              onClick={()=>onPick(t.id)}
              onMouseEnter={e=>{
                e.currentTarget.style.borderColor = cc;
                e.currentTarget.style.background = cc + '10';
              }}
              onMouseLeave={e=>{
                e.currentTarget.style.borderColor = '';
                e.currentTarget.style.background = '';
              }}
            >
              <div className="tc-icon">{t.icon}</div>
              <div className="tc-title">{t.title}</div>
              <div className="tc-desc">{t.desc}</div>

              <div style={{marginTop:9}}>
                <span style={{
                  fontSize:10,
                  padding:'2px 7px',
                  borderRadius:20,
                  background:cc+'18',
                  color:cc,
                  border:`1px solid ${cc}40`
                }}>
                  {t.cat}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}