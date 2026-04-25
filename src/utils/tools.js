export const TOOLS = [

  // PDF
  { id:'pdf-merge', title:'Merge PDF', desc:'Combine multiple PDFs', icon:'🔗', cat:'PDF', accept:'.pdf', multi:true, output:'single' },
  { id:'pdf-split', title:'Split PDF', desc:'Split into pages', icon:'✂️', cat:'PDF', accept:'.pdf', multi:false, output:'multiple' },
  { id:'pdf-to-jpg', title:'PDF → JPG', desc:'Each page → image', icon:'🖼️', cat:'PDF', accept:'.pdf', multi:false, output:'multiple' },
  { id:'pdf-to-png', title:'PDF → PNG', desc:'Each page → PNG', icon:'🖼️', cat:'PDF', accept:'.pdf', multi:false, output:'multiple' },
  { id:'pdf-compress', title:'Compress PDF', desc:'Reduce file size', icon:'🗜️', cat:'PDF', accept:'.pdf', multi:false, output:'single' },  
  //{ id:'pdf-to-word', title:'PDF → Word', desc:'Convert PDF to DOCX', icon:'📝', cat:'PDF', accept:'.pdf', multi:false, output:'single' },
  { id:'pdf-to-text', title:'PDF → Text', desc:'Extract text', icon:'📃', cat:'PDF', accept:'.pdf', multi:false, output:'single' },

  // IMAGE
  { id:'img-to-pdf', title:'Image → PDF', desc:'Images to one PDF', icon:'📄', cat:'Image', accept:'image/*', multi:true, output:'single' },
  { id:'img-to-pdf-multi', title:'Image → PDF (Separate)', desc:'Each image → PDF', icon:'📄', cat:'Image', accept:'image/*', multi:true, output:'multiple' },
  { id:'img-to-jpg', title:'→ JPG', desc:'Convert image format', icon:'🖼️', cat:'Image', accept:'image/*', multi:true, output:'multiple' },
  { id:'img-to-png', title:'→ PNG', desc:'Convert image format', icon:'🖼️', cat:'Image', accept:'image/*', multi:true, output:'multiple' },
  { id:'img-compress', title:'Compress Image', desc:'Reduce size', icon:'🗜️', cat:'Image', accept:'image/*', multi:true, output:'multiple' },

  // DOCX
  { id:'docx-to-pdf', title:'Word → PDF', desc:'DOCX to PDF', icon:'📄', cat:'Document', accept:'.docx', multi:false, output:'single' },
  { id:'docx-to-text', title:'Word → Text', desc:'Extract text', icon:'📃', cat:'Document', accept:'.docx', multi:false, output:'single' },

  // EXCEL
  { id:'excel-to-csv', title:'Excel → CSV', desc:'Convert XLSX to CSV', icon:'📊', cat:'Excel', accept:'.xlsx,.xls', multi:false, output:'single' },
  { id:'excel-to-json', title:'Excel → JSON', desc:'Convert sheet to JSON', icon:'📊', cat:'Excel', accept:'.xlsx,.xls', multi:false, output:'single' },
  { id:'csv-to-excel', title:'CSV → Excel', desc:'Convert CSV to XLSX', icon:'📊', cat:'Excel', accept:'.csv', multi:false, output:'single' },

  // TEXT
  { id:'txt-to-pdf', title:'Text → PDF', desc:'TXT to PDF', icon:'📃', cat:'Text', accept:'.txt', multi:false, output:'single' },
  // { id:'txt-to-json', title:'Text → JSON', desc:'TXT to JSON', icon:'📃', cat:'Text', accept:'.txt', multi:false, output:'single' },
  // { id:'json-to-txt', title:'JSON → Text', desc:'JSON to TXT', icon:'📃', cat:'Text', accept:'.json', multi:false, output:'single' },
  // { id:'md-to-html', title:'Markdown → HTML', desc:'MD to HTML', icon:'📃', cat:'Text', accept:'.md', multi:false, output:'single' },

  // POWERPOINT
  { id:'ppt-to-pdf', title:'PPT → PDF', desc:'Convert PPTX to PDF', icon:'📽️', cat:'PPT', accept:'.pptx', multi:false, output:'single' },
  { id:'ppt-to-images', title:'PPT → Images', desc:'Slides to images', icon:'📽️', cat:'PPT', accept:'.pptx', multi:false, output:'multiple' },

  // OCR
  { id:'ocr-to-txt', title:'OCR Extract', desc:'Image → text', icon:'🔍', cat:'OCR', accept:'image/*', multi:true, output:'multiple' },
  // { id:'ocr-to-pdf', title:'OCR → PDF', desc:'Image → searchable PDF', icon:'📄', cat:'OCR', accept:'image/*', multi:true, output:'single' },

];