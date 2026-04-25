# DocPro - Document & File Conversion Suite

A comprehensive web application for converting and managing various document formats (PDF, PowerPoint, Excel, Word, Text, etc.). DocPro combines a modern React frontend with a robust FastAPI backend to provide seamless file conversion and document management capabilities.

## Features

### Supported Conversions

**Image & PDF Operations:**
- PDF to JPEG/PNG conversion
- PDF to Text extraction (with OCR support via Tesseract.js)
- PDF compression
- Text to PDF conversion

**Office Document Conversions:**
- PowerPoint (PPTX) to PDF
- PowerPoint (PPTX) to Images (PNG/JPEG)
- Word Document (DOCX) to Text
- Excel to CSV conversion
- Excel to JSON conversion
- CSV to Excel conversion

### Application Features

- **Document Manager**: Organize and manage converted documents
- **Search Functionality**: Search through documents and tools
- **Tools Browser**: Browse and select from available conversion tools
- **Toast Notifications**: Real-time feedback on conversions and operations
- **Responsive UI**: Modern, user-friendly interface

## Tech Stack

### Frontend
- **React 19.2.4** - UI framework
- **Vite 8.0.4** - Build tool with HMR support
- **ESLint** - Code quality
- **Document Libraries:**
  - `pdfjs-dist` - PDF rendering
  - `pdf-lib` - PDF manipulation
  - `jsPDF` - PDF generation
  - `mammoth` - DOCX parsing
  - `jszip` - ZIP file handling
  - `tesseract.js` - OCR capabilities

### Backend
- **FastAPI** - High-performance Python web framework
- **python-docx** - Word document processing
- **reportlab** - PDF generation
- **pdf2image** - PDF to image conversion
- **CORS Middleware** - Cross-origin resource sharing support

## Project Structure

```
docpro/
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── ConverterPage.jsx
│   │   │   ├── DocManager.jsx
│   │   │   ├── SearchPage.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── ToolsBrowser.jsx
│   │   ├── utils/               # Utility functions
│   │   │   ├── converters.js    # Conversion logic
│   │   │   ├── fileUtils.js
│   │   │   ├── storage.js
│   │   │   └── tools.js
│   │   ├── styles/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── index.html
│   └── README.md
├── backend/
│   ├── main.py                  # FastAPI application
│   └── uploads/                 # Temporary file storage
└── .gitignore
```

## Getting Started

### Prerequisites

- **Node.js** (16.x or higher) and npm
- **Python 3.8+** and pip
- **LibreOffice** (for PowerPoint conversions)
- **Tesseract OCR** (optional, for advanced OCR)

### Frontend Installation

```bash
# Navigate to project root
cd docpro

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

The frontend will be available at `http://localhost:5173`

### Backend Installation

```bash
# Navigate to backend directory
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn python-docx reportlab pdf2image

# Run the server
uvicorn main:app --reload
```

The backend API will be available at `http://localhost:8000`

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/convert/ppt-to-pdf` | Convert PowerPoint to PDF |
| POST | `/convert/ppt-to-images` | Convert PowerPoint to Images |
| POST | `/convert/docx-to-text` | Extract text from DOCX |
| POST | `/convert/excel-to-csv` | Convert Excel to CSV |
| POST | `/convert/excel-to-json` | Convert Excel to JSON |
| POST | `/convert/csv-to-excel` | Convert CSV to Excel |
| POST | `/convert/pdf-compress` | Compress PDF |
| POST | `/convert/txt-to-pdf` | Convert Text to PDF |

## Development

### Frontend Development

- Hot Module Replacement (HMR) is enabled for instant updates during development
- ESLint rules are configured for code quality

### Backend Development

- FastAPI provides automatic API documentation at `/docs`
- Swagger UI available at `/docs` and ReDoc at `/redoc`
- Temporary files are stored in the system's temp directory

## Configuration

### CORS Settings

The backend is configured with CORS middleware allowing requests from all origins. Update the `allow_origins` list in `backend/main.py` for production:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],  # Specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Building for Production

```bash
# Build the frontend
npm run build

# Deploy the `dist/` folder to your hosting service
```

For backend:

```bash
# Use a production ASGI server like Gunicorn
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

## Common Issues & Solutions

### PDF Conversion Errors
- Ensure LibreOffice is installed: `sudo apt install libreoffice` (Linux) or use Homebrew (macOS)

### CORS Errors
- Update backend `allow_origins` configuration
- Ensure both frontend and backend are running and accessible

### OCR Not Working
- Install Tesseract: `sudo apt install tesseract-ocr` (Linux)
- For macOS: `brew install tesseract`

### File Upload Failures
- Ensure `backend/uploads` directory exists
- Check write permissions on the directory

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue on GitHub or contact the development team.
