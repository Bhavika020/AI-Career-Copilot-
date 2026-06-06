import os
import re
import logging
import pdfplumber
from PyPDF2 import PdfReader

class PDFParsingError(Exception):
    """Custom exception raised when PDF parsing fails completely."""
    pass

def clean_text(text: str) -> str:
    """
    Cleans raw text extracted from a PDF.
    - Normalizes common PDF ligatures (e.g., 'ﬁ' -> 'fi').
    - Standardizes consecutive spaces and tabs.
    - Removes non-printable/control characters.
    - Copes with basic bullet points and trailing lines.
    """
    if not text:
        return ""
    
    # 1. Normalize common ligatures
    text = text.replace("ﬁ", "fi").replace("ﬂ", "fl")
    text = text.replace("’", "'").replace("“", '"').replace("”", '"')
    
    # 2. Remove non-printable characters (retaining common spacing blocks)
    text = "".join(char for char in text if char.isprintable() or char in ("\n", "\r", "\t"))
    
    # 3. Reduce multiple whitespaces (tabs/spaces) into a single space
    text = re.sub(r"[ \t]+", " ", text)
    
    # 4. Standardize consecutive newlines into single newlines
    text = re.sub(r"\n+", "\n", text)
    
    return text.strip()

def parse_pdf(file_path: str) -> str:
    """
    Extracts text from a PDF file using pdfplumber, falling back to PyPDF2 if necessary.
    Cleans and normalizes the text before returning it.
    """
    if not os.path.exists(file_path):
        logging.error("PDF Parsing failed: File does not exist at path %s", file_path)
        raise PDFParsingError("File not found on server.")

    logging.info("Starting PDF parsing for file: %s", file_path)
    extracted_text = []

    try:
        # Method 1: Use pdfplumber (Preferred for structural precision and tables)
        with pdfplumber.open(file_path) as pdf:
            for i, page in enumerate(pdf.pages):
                text = page.extract_text()
                if text:
                    extracted_text.append(text)
                else:
                    logging.warning("pdfplumber extracted empty text on page %d", i + 1)
                    
        # Join and check
        raw_text = "\n".join(extracted_text).strip()
        
        # Method 2: Fallback to PyPDF2 if pdfplumber returned nothing (e.g. structural quirk)
        if not raw_text:
            logging.info("pdfplumber extracted no text. Falling back to PyPDF2 for file %s", file_path)
            reader = PdfReader(file_path)
            for i, page in enumerate(reader.pages):
                text = page.extract_text()
                if text:
                    extracted_text.append(text)
            raw_text = "\n".join(extracted_text).strip()

        if not raw_text:
            logging.warning("All parsers failed to extract text from PDF %s (possible scanned image/OCR required)", file_path)
            raise PDFParsingError("Unable to extract text. The PDF may be empty or contain only scanned images (OCR required).")

        cleaned_text = clean_text(raw_text)
        logging.info("PDF parsing completed successfully. Character count: %d", len(cleaned_text))
        return cleaned_text

    except PDFParsingError:
        raise
    except Exception as e:
        logging.error("Unhandled exception during PDF parsing: %s", str(e), exc_info=True)
        raise PDFParsingError(f"Failed to process the PDF document: {str(e)}")
