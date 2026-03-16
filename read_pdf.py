import PyPDF2

def read_pdf(file_path):
    with open(file_path, 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page_num in range(len(reader.pages)):
            page = reader.pages[page_num]
            text += f"\n--- Page {page_num + 1} ---\n"
            text += page.extract_text()
    return text

if __name__ == "__main__":
    text = read_pdf("d:\\mini proj sem6\\PROJECT.pdf")
    with open("d:\\mini proj sem6\\PROJECT.txt", "w", encoding="utf-8") as f:
        f.write(text)
    print("PDF converted to text.")
