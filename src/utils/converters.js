import { PDFDocument } from "pdf-lib";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist";
import Tesseract from "tesseract.js";


import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

async function backendConvert(file, route){
  const fd = new FormData();
  fd.append("file", file);

  const res = await fetch(`http://127.0.0.1:8000/convert/${route}`, {
    method: "POST",
    body: fd
  });

  if (!res.ok) throw new Error("Server error");

  const blob = await res.blob();

return [{
  name:
    route === "ppt-to-images" ? file.name.replace(/\.[^/.]+$/, "") + ".png":
    route === "ppt-to-pdf" ? file.name.replace(/\.[^/.]+$/, "") + ".pdf" :
    route === "docx-to-text" ? file.name.replace(/\.[^/.]+$/, "") + ".txt" :
    route === "excel-to-csv" ? file.name.replace(/\.[^/.]+$/, "") + ".csv" :
    route === "pdf-compress" ? file.name.replace(/\.[^/.]+$/, "") + "_compressed.pdf" :
    route === "excel-to-json" ? file.name.replace(/\.[^/.]+$/, "") + ".json" :
    route === "csv-to-excel" ? file.name.replace(/\.[^/.]+$/, "") + ".xlsx" :
    route === "txt-to-pdf" ? file.name.replace(/\.[^/.]+$/, "") + ".pdf" :
    file.name.replace(/\.[^/.]+$/, "") + ".pdf",
  blob: blob
}];
}

export async function run(toolId, files, opts, setProg){

  switch(toolId){

    case 'pdf-to-jpg':
      return pdfToImages(files[0], 'jpg', opts, setProg);

    case 'pdf-to-png':
      return pdfToImages(files[0], 'png', opts, setProg);
    
    case 'pdf-to-text':
        return pdfToText(files[0], setProg);

    case 'pdf-merge':
      return mergePDFs(files, setProg);

    case 'pdf-split':
      return splitPDF(files[0], setProg);

    case 'img-to-pdf':
      return imagesToPDF(files, setProg);

    case 'img-to-jpg':
      return convertImageFormat(files, 'jpg', opts, setProg);

    case 'img-to-png':
      return convertImageFormat(files, 'png', opts, setProg);

    case 'ocr-to-txt':
      return ocrToText(files, setProg);
    
    case 'img-to-pdf-multi':
      return imagesToPDFSeparate(files, setProg);

    case 'ppt-to-pdf':
      return backendConvert(files[0], 'ppt-to-pdf');

    case 'excel-to-csv':
      return backendConvert(files[0], 'excel-to-csv');

    case 'docx-to-pdf':
      return backendConvert(files[0], 'docx-to-pdf');
    
    case 'docx-to-text':
        return backendConvert(files[0], 'docx-to-text');
    
    case 'excel-to-json':
        return backendConvert(files[0], 'excel-to-json');
    
    case 'csv-to-excel':
        return backendConvert(files[0], 'csv-to-excel');
    
    case 'txt-to-pdf':
        return backendConvert(files[0], 'txt-to-pdf');

    case 'ppt-to-images': {

      const fd = new FormData();
      fd.append("file", files[0]);

      const res = await fetch("http://127.0.0.1:8000/convert/ppt-to-images", {
        method: "POST",
        body: fd
      });

      const data = await res.json();

      return data.map(d => ({
        name: d.name,
        blob: new Blob(
          [Uint8Array.from(atob(d.data), c => c.charCodeAt(0))],
          { type: "image/png" }
        )
      }));
    }

    case 'img-compress':
      return compressImages(files, opts, setProg);
    
    case 'pdf-compress':
      return backendConvert(files[0], 'pdf-compress');

    default:
      return [{
        name: "error.txt",
        blob: new Blob(["Tool not implemented"])
      }];
  }
}

async function pdfToImages(file, format, opts, setProg){
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;

  const res = [];

  for(let i=1;i<=pdf.numPages;i++){
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: opts?.scale || 2 });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvasContext: ctx, viewport }).promise;

    const blob = await new Promise(r =>
      canvas.toBlob(r, format==='png'?'image/png':'image/jpeg')
    );

    res.push({ name:`page_${i}.${format}`, blob });

    setProg(Math.round((i/pdf.numPages)*100));
  }

  return res;
}

async function mergePDFs(files, setProg){
  const merged = await PDFDocument.create();

  for(let i=0;i<files.length;i++){
    const bytes = await files[i].arrayBuffer();
    const pdf = await PDFDocument.load(bytes);

    const pages = await merged.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(p=>merged.addPage(p));

    setProg(Math.round(((i+1)/files.length)*100));
  }

  const blob = new Blob([await merged.save()], { type:"application/pdf" });

  return [{ name:"merged.pdf", blob }];
}

async function splitPDF(file, setProg){
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);

  const res = [];

  for(let i=0;i<pdf.getPageCount();i++){
    const newPdf = await PDFDocument.create();
    const [p] = await newPdf.copyPages(pdf,[i]);
    newPdf.addPage(p);

    res.push({
      name:`page_${i+1}.pdf`,
      blob:new Blob([await newPdf.save()],{type:"application/pdf"})
    });

    setProg(Math.round(((i+1)/pdf.getPageCount())*100));
  }

  return res;
}

async function imagesToPDF(files, setProg){
  const pdf = new jsPDF();

  for(let i=0;i<files.length;i++){
    const img = await fileToDataURL(files[i]);

    if(i>0) pdf.addPage();

    pdf.addImage(img,'JPEG',0,0,210,297);

    setProg(Math.round(((i+1)/files.length)*100));
  }

  return [{ name:"output.pdf", blob:pdf.output("blob") }];
}

async function convertImageFormat(files, format, opts, setProg){
  const res = [];

  for(let i=0;i<files.length;i++){
    const img = await fileToImage(files[i]);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img,0,0);

    const blob = await new Promise(r =>
      canvas.toBlob(r, format==='png'?'image/png':'image/jpeg', (opts?.quality||90)/100)
    );

    res.push({
      name:files[i].name.replace(/\..+/,"."+format),
      blob
    });

    setProg(Math.round(((i+1)/files.length)*100));
  }

  return res;
}

async function ocrToText(files, setProg){
  const res = [];

  for(let i=0;i<files.length;i++){
    const { data } = await Tesseract.recognize(files[i],'eng');

    res.push({
      name:files[i].name.replace(/\..+/,".txt"),
      blob:new Blob([data.text])
    });

    setProg(Math.round(((i+1)/files.length)*100));
  }

  return res;
}

function fileToDataURL(file){
  return new Promise(res=>{
    const r=new FileReader();
    r.onload=()=>res(r.result);
    r.readAsDataURL(file);
  });
}

function fileToImage(file){
  return new Promise(res=>{
    const img=new Image();
    img.src=URL.createObjectURL(file);
    img.onload=()=>res(img);
  });
}

async function pdfToText(file, setProg){
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;

  let fullText = "";

  for(let i=1;i<=pdf.numPages;i++){
    const page = await pdf.getPage(i);
    const txt = await page.getTextContent();

    const pageText = txt.items.map(s => s.str).join(" ");
    fullText += pageText + "\n\n";

    setProg(Math.round((i/pdf.numPages)*100));
  }

  return [{
    name: file.name.replace(".pdf",".txt"),
    blob: new Blob([fullText], { type: "text/plain" })
  }];
}

async function imagesToPDFSeparate(files, setProg){

  const res = [];

  for(let i=0;i<files.length;i++){

    const pdf = new jsPDF();

    const imgData = await new Promise((resolve)=>{
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(files[i]);
    });

    const img = new Image();
    img.src = imgData;

    await new Promise(res => img.onload = res);

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const ratio = Math.min(
      pageWidth / img.width,
      pageHeight / img.height
    );

    const w = img.width * ratio;
    const h = img.height * ratio;

    pdf.addImage(imgData, "JPEG", 0, 0, w, h);

    const blob = pdf.output("blob");

    res.push({
      name: files[i].name.replace(/\..+/, ".pdf"),
      blob
    });

    setProg(Math.round(((i+1)/files.length)*100));
  }

  return res;
}

async function compressImages(files, opts, setProg){

  const res = [];

  for(let i=0;i<files.length;i++){

    const img = await fileToImage(files[i]);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const quality = (opts?.quality || 60) / 100;

    const blob = await new Promise(r =>
      canvas.toBlob(r, "image/jpeg", quality)
    );

    res.push({
      name: files[i].name.replace(/\..+/, "_compressed.jpg"),
      blob
    });

    setProg(Math.round(((i+1)/files.length)*100));
  }

  return res;
}