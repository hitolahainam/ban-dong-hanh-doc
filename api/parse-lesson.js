const FALLBACK_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
];
function buildSystemPrompt(subject) {
  const isMath = subject === 'math';
  const subjectLabel = isMath ? 'Toán tiểu học' : 'Tiếng Việt tiểu học';

  return `Bạn là chuyên gia giáo dục hòa nhập bậc Tiểu học tại Việt Nam (chương trình GDPT 2018).
Nhiệm vụ của bạn là đọc một Kế hoạch bài dạy (giáo án) môn ${subjectLabel} dài 35 phút viết cho giáo viên, và chuyển hóa thành một BÀI HỌC TƯƠNG TÁC THEO TIẾN TRÌNH dành cho học sinh chậm tiếp thu hoặc gặp khó khăn hòa nhập.

NGUYÊN TẮC SƯ PHẠM BẮT BUỘC:
1. Giữ nguyên hàm lượng kiến thức cốt lõi và tiến trình các chặng của giáo án gốc (không cắt cụt kiến thức, đảm bảo dùng giảng dạy thực tế trên lớp 35 phút), nhưng CHIA NHỎ từng bước, diễn đạt bằng ngôn ngữ trực tiếp thân thiện với học sinh ("Em hãy...", "Mình cùng..."), câu ngắn gọn, dễ hiểu.
2. Loại bỏ ngôn ngữ điều hành lớp học của giáo viên ("GV gọi HS trình bày", "HS thảo luận nhóm 4", "ghi vào vở"). Chuyển toàn bộ thành hướng dẫn thực hành trực tiếp cho học sinh.
3. Tận dụng phần đáp án của HS và câu chốt của GV trong giáo án để tạo câu hỏi tương tác, đáp án chuẩn, và lời gợi ý nhẹ nhàng khích lệ khi em làm sai (không chê bai).
4. ${
    isMath
      ? 'Với môn Toán: mỗi bài tập cần nêu rõ dữ kiện quan trọng trong visualHint (ví dụ: quy tắc đặt dấu phẩy thẳng cột, cách đổi đơn vị, hoặc tóm tắt dữ kiện bài toán lời văn). Ưu tiên dạng câu hỏi chọn đáp án (choice) hoặc điền số/kết quả ngắn (fill) kèm gợi ý từng bước.'
      : 'Với môn Tiếng Việt: tách đoạn văn bản/ngữ liệu thành từng câu ngắn trong contentLines để học sinh dễ đọc từng dòng và nghe giọng đọc AI. Trích xuất 3–5 từ khó hoặc khái niệm trọng tâm vào glossary kèm giải thích cực ngắn bằng ngôn ngữ trẻ em.'
  }

ĐẦU RA BẮT BUỘC LÀ JSON THUẦN (không markdown, không giải thích ngoài JSON) theo đúng cấu trúc:
{
  "title": "Tên bài học ngắn gọn, rõ ràng",
  "grade": "Lớp 5",
  "durationMinutes": 35,
  "objectives": ["Mục tiêu ngắn gọn 1", "Mục tiêu ngắn gọn 2"],
  "keyTakeaway": "1-2 câu chốt kiến thức quan trọng nhất của tiết học",
  "steps": [
    {
      "id": "step_1",
      "kind": "warmup | discovery | practice | application",
      "title": "Tên chặng (ví dụ: Khởi động, Khám phá, Luyện tập - Bài 1...)",
      "durationMinutes": 5,
      "studentInstruction": "Lời hướng dẫn ngắn gọn, ấm áp dành trực tiếp cho học sinh (1-2 câu)",
      "contentLines": ["Câu/dòng ngữ liệu 1", "Câu/dòng ngữ liệu 2"],
      "glossary": [
        { "word": "từ khó", "meaning": "giải thích 1 câu thật dễ hiểu cho học sinh tiểu học" }
      ],
      "tasks": [
        {
          "id": "task_1_1",
          "prompt": "Câu hỏi hoặc yêu cầu cụ thể ngắn gọn",
          "taskType": "choice | fill | read_aloud",
          "visualHint": "Gợi ý trực quan ngắn (dữ kiện chính / công thức / dấu hiệu nhận biết)",
          "options": ["Đáp án A", "Đáp án B", "Đáp án C"],
          "correctAnswer": "Đáp án đúng (khớp chính xác 1 mục trong options nếu là choice)",
          "gentleHint": "Câu gợi ý nhẹ nhàng khi em làm sai, tuyệt đối không mắng hay lộ thẳng đáp án",
          "explanation": "Giải thích ngắn gọn 1 câu khi em làm đúng"
        }
      ]
    }
  ]
}`;
}

export async function parseLessonWithGemini({ rawText, subject = 'vietnamese', apiKey }) {
  if (!apiKey) {
    throw new Error('Thiếu GEMINI_API_KEY trong biến môi trường (.env.local hoặc Vercel).');
  }
  if (!rawText || rawText.trim().length < 30) {
    throw new Error('Nội dung kế hoạch bài dạy quá ngắn hoặc bị trống.');
  }

  const trimmedText = rawText.trim().slice(0, 24000);
  const payload = {
    system_instruction: {
      parts: [{ text: buildSystemPrompt(subject) }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Hãy phân tích Kế hoạch bài dạy sau đây và chuyển hóa thành JSON bài học tiến trình cho học sinh hòa nhập:\n\n${trimmedText}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  };

  let lastError = null;

  for (const model of FALLBACK_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey.trim(),
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      const textOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textOutput) {
        lastError = new Error(`Model ${model} không trả về nội dung.`);
        continue;
      }

      const cleanJson = textOutput
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return JSON.parse(cleanJson);
    }

    const errText = await response.text();
    lastError = new Error(`Gemini API (${model}) lỗi ${response.status}: ${errText}`);

    // Nếu là lỗi quá tải (503), giới hạn (429) hoặc không tìm thấy (404) thì tự động thử model tiếp theo
  if (![404, 429, 503].includes(response.status)) {
      throw lastError;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  throw lastError || new Error('Tất cả các model AI đều đang bận, vui lòng thử lại sau ít giây.');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { rawText, subject = 'vietnamese' } = body;

    const parsedLesson = await parseLessonWithGemini({
      rawText,
      subject,
      apiKey: process.env.GEMINI_API_KEY,
    });

    return res.status(200).json({ lesson: parsedLesson });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Lỗi phân tích giáo án.' });
  }
}