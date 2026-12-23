/**
 * Khung dữ liệu chuẩn cho Bài học theo tiến trình (Tiếng Việt & Toán)
 * Tương thích ngược với các bài đọc cũ trong Firestore (collection: lessons)
 */

export const SUBJECT_TYPES = {
  VIETNAMESE: 'vietnamese',
  MATH: 'math',
};

export const STEP_KINDS = {
  WARMUP: 'warmup',         // 1. Khởi động
  DISCOVERY: 'discovery',   // 2. Khám phá / Đọc văn bản / Hình thành kiến thức
  PRACTICE: 'practice',     // 3. Luyện tập - Thực hành (chia từng bài nhỏ)
  APPLICATION: 'application', // 4. Vận dụng - Củng cố
};

/**
 * Kiểm tra và chuẩn hóa dữ liệu JSON do AI trả về trước khi hiển thị cho giáo viên duyệt
 */
export function normalizeStructuredLesson(rawData, subject = SUBJECT_TYPES.VIETNAMESE) {
  const safeSteps = Array.isArray(rawData?.steps) ? rawData.steps : [];

  return {
    title: rawData?.title?.trim() || 'Bài học chưa đặt tên',
    subject: subject === SUBJECT_TYPES.MATH ? SUBJECT_TYPES.MATH : SUBJECT_TYPES.VIETNAMESE,
    grade: rawData?.grade || 'Lớp 5',
    durationMinutes: Number(rawData?.durationMinutes) || 35,
    format: 'structured_lesson', // Đánh dấu để phân biệt với bài đọc dạng cũ
    objectives: Array.isArray(rawData?.objectives) ? rawData.objectives.slice(0, 4) : [],
    keyTakeaway: rawData?.keyTakeaway?.trim() || '',
    steps: safeSteps.map((step, index) => ({
      id: step.id || `step_${index + 1}`,
      kind: step.kind || STEP_KINDS.PRACTICE,
      title: step.title || `Chặng ${index + 1}`,
      durationMinutes: Number(step.durationMinutes) || 5,
      // Lời hướng dẫn ngắn gọn, thân thiện dành trực tiếp cho HS hòa nhập (hỗ trợ đọc TTS 3 miền)
      studentInstruction: step.studentInstruction || '',
      // Nội dung chính (đoạn văn cần đọc hoặc đề toán tóm tắt)
      contentLines: Array.isArray(step.contentLines) ? step.contentLines : [],
      // Từ khó / Khái niệm cần giải thích ngắn gọn (nếu có)
      glossary: Array.isArray(step.glossary) ? step.glossary : [],
      // Các nhiệm vụ/câu hỏi tương tác chia nhỏ trong chặng này
      tasks: Array.isArray(step.tasks)
        ? step.tasks.map((task, tIdx) => ({
            id: task.id || `task_${index + 1}_${tIdx + 1}`,
            prompt: task.prompt || '',
            taskType: task.taskType || 'choice', // 'choice' | 'fill' | 'read_aloud' | 'step_math'
            visualHint: task.visualHint || '',   // Gợi ý trực quan (nhấn mạnh dữ kiện, phép tính...)
            options: Array.isArray(task.options) ? task.options : [],
            correctAnswer: task.correctAnswer ?? '',
            gentleHint: task.gentleHint || 'Em hãy đọc chậm lại câu gợi ý phía trên và thử lại nhé!',
            explanation: task.explanation || '',
          }))
        : [],
    })),
    createdAt: Date.now(),
  };
}