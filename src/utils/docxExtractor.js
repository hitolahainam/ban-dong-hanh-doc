import mammoth from 'mammoth';

/**
 * Đọc file Kế hoạch bài dạy (.docx) trên trình duyệt và trích xuất văn bản sạch.
 * Tự động giữ cấu trúc các mục I, II, III và làm sạch các thẻ định dạng như {i:...}.
 */
export async function extractDocxText(file) {
  if (!file) {
    throw new Error('Chưa chọn tệp giáo án.');
  }

  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith('.docx')) {
    throw new Error('Vui lòng chọn tệp Word định dạng .docx');
  }

  const arrayBuffer = await file.arrayBuffer();
  const { value: rawText } = await mammoth.extractRawText({ arrayBuffer });

  // Làm sạch các ký tự thừa và thẻ định dạng {i:...} có trong giáo án
  const cleanedText = rawText
    .replace(/\{i:([^}]*)\}/g, '$1')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!cleanedText || cleanedText.length < 50) {
    throw new Error('Không đọc được nội dung văn bản từ tệp .docx này.');
  }

  return cleanedText;
}