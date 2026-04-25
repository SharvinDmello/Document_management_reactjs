from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse, JSONResponse
import tempfile, subprocess, os, uuid
from fastapi.middleware.cors import CORSMiddleware
from docx import Document
from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet



app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def save_file(file):
    path = os.path.join(UPLOAD_DIR, file.filename)
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return path


@app.post("/convert/ppt-to-pdf")
async def ppt_to_pdf(file: UploadFile = File(...)):

    import tempfile, subprocess, os, uuid

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".pptx")
    output_path = os.path.join(tmpdir, name + ".pdf")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    subprocess.run([
        "soffice",
        "--headless",
        "--convert-to", "pdf",
        input_path,
        "--outdir", tmpdir
    ])

    if not os.path.exists(output_path):
        return {"error": "conversion failed"}

    return FileResponse(
        output_path,
        media_type="application/pdf",
        filename="output.pdf"
    )

@app.post("/convert/ppt-to-images")
async def ppt_to_images(file: UploadFile = File(...)):

    import tempfile, subprocess, os, uuid, base64
    from pdf2image import convert_from_path

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".pptx")
    pdf_path = os.path.join(tmpdir, name + ".pdf")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    subprocess.run([
        "soffice",
        "--headless",
        "--convert-to", "pdf",
        input_path,
        "--outdir", tmpdir
    ])

    if not os.path.exists(pdf_path):
        return {"error": "ppt→pdf failed"}

    images = convert_from_path(pdf_path)

    results = []

    for i, img in enumerate(images):
        img_path = os.path.join(tmpdir, f"{name}_{i}.png")
        img.save(img_path, "PNG")

        with open(img_path, "rb") as f:
            b64 = base64.b64encode(f.read()).decode()

        results.append({
            "name": f"slide-{i+1}.png",
            "data": b64
        })

    return JSONResponse(results)

@app.post("/convert/pdf-compress")
async def pdf_compress(file: UploadFile = File(...)):

    import tempfile, subprocess, os, uuid

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".pdf")
    output_path = os.path.join(tmpdir, name + "_compressed.pdf")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    subprocess.run([
        "gs",
        "-sDEVICE=pdfwrite",
        "-dCompatibilityLevel=1.4",
        "-dPDFSETTINGS=/screen",
        "-dNOPAUSE",
        "-dQUIET",
        "-dBATCH",
        f"-sOutputFile={output_path}",
        input_path
    ])

    if not os.path.exists(output_path):
        return {"error": "compression failed"}

    return FileResponse(
        output_path,
        media_type="application/pdf",
        filename="compressed.pdf"
    )


@app.post("/convert/excel-to-csv")
async def excel_to_csv(file: UploadFile = File(...)):

    import tempfile, subprocess, os, uuid

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".xlsx")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    subprocess.run([
        "soffice",
        "--headless",
        "--convert-to", "csv",
        input_path,
        "--outdir", tmpdir
    ])

    output_path = os.path.join(tmpdir, name + ".csv")

    if not os.path.exists(output_path):
        return {"error": "conversion failed"}

    return FileResponse(
        output_path,
        media_type="text/csv",
        filename="output.csv"
    )

@app.post("/convert/excel-to-json")
async def excel_to_json(file: UploadFile = File(...)):

    import tempfile, os, uuid, pandas as pd

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".xlsx")
    output_path = os.path.join(tmpdir, name + ".json")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    df = pd.read_excel(input_path)

    df.to_json(output_path, orient="records", indent=2)

    return FileResponse(
        output_path,
        media_type="application/json",
        filename="output.json"
    )


@app.post("/convert/docx-to-pdf")
async def docx_to_pdf(file: UploadFile = File(...)):

    tmpdir = tempfile.gettempdir()
    unique = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, unique + ".docx")
    output_path = os.path.join(tmpdir, unique + ".pdf")

    # save file
    with open(input_path, "wb") as f:
        f.write(await file.read())

    # convert
    subprocess.run([
        "libreoffice",
        "--headless",
        "--convert-to", "pdf",
        input_path,
        "--outdir", tmpdir
    ])

    if not os.path.exists(output_path):
        return {"error": "Conversion failed"}

    return FileResponse(output_path, filename="converted.pdf", media_type="application/pdf")

@app.post("/convert/docx-to-text")
async def docx_to_text(file: UploadFile = File(...)):

    import tempfile, os, uuid

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".docx")
    output_path = os.path.join(tmpdir, name + ".txt")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    doc = Document(input_path)

    text = []

    for p in doc.paragraphs:
        text.append(p.text)

    for table in doc.tables:
        for row in table.rows:
            row_text = "\t".join(cell.text for cell in row.cells)
            text.append(row_text)

    text = "\n".join(text)

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(text)

    return FileResponse(output_path, media_type="text/plain", filename="output.txt")

@app.post("/convert/csv-to-excel")
async def csv_to_excel(file: UploadFile = File(...)):

    import tempfile, os, uuid, pandas as pd

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".csv")
    output_path = os.path.join(tmpdir, name + ".xlsx")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    df = pd.read_csv(input_path)

    df.to_excel(output_path, index=False)

    return FileResponse(
        output_path,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename="output.xlsx"
    )


@app.post("/convert/txt-to-pdf")
async def txt_to_pdf(file: UploadFile = File(...)):

    import tempfile, os, uuid

    tmpdir = tempfile.gettempdir()
    name = str(uuid.uuid4())

    input_path = os.path.join(tmpdir, name + ".txt")
    output_path = os.path.join(tmpdir, name + ".pdf")

    with open(input_path, "wb") as f:
        f.write(await file.read())

    with open(input_path, "r", encoding="utf-8") as f:
        content = f.read()

    doc = SimpleDocTemplate(output_path)
    styles = getSampleStyleSheet()

    elements = []
    for line in content.split("\n"):
        elements.append(Paragraph(line, styles["Normal"]))

    doc.build(elements)

    return FileResponse(
        output_path,
        media_type="application/pdf",
        filename="output.pdf"
    )