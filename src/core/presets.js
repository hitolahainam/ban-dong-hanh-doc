export const READING_PRESETS = [
  {
    id: 'default',
    label: 'Tiêu chuẩn (Trước hỗ trợ)',
    description: 'Văn bản thông thường để đối chiếu trước khi cá nhân hóa.',
    theme: 'default',
    fontSize: 18,
    lineHeight: 1.5,
    letterSpacing: 0,
    rulerEnabled: false,
    speechRate: 1.0,
  },
  {
    id: 'dyslexia',
    label: 'Khó đọc (Dịu mắt)',
    description: 'Nền kem chống chói, font Lexend giãn chữ và bật soi dòng.',
    theme: 'cream',
    fontSize: 24,
    lineHeight: 2.0,
    letterSpacing: 1.2,
    rulerEnabled: true,
    speechRate: 0.9,
  },
  {
    id: 'low-vision',
    label: 'Thị lực kém (Tương phản cao)',
    description: 'Nền tối chữ vàng sáng, cỡ chữ lớn và khung soi dòng nổi bật.',
    theme: 'high-contrast',
    fontSize: 30,
    lineHeight: 2.1,
    letterSpacing: 1.0,
    rulerEnabled: true,
    speechRate: 0.95,
  },
  {
    id: 'slow-learner',
    label: 'Tiếp thu chậm (Từng câu)',
    description: 'Nền xanh dịu, soi rõ từng câu ngắn và đọc chậm dễ theo dõi.',
    theme: 'pastel-blue',
    fontSize: 26,
    lineHeight: 2.1,
    letterSpacing: 0.8,
    rulerEnabled: true,
    speechRate: 0.8,
  },
];

export const getPresetById = (id) =>
  READING_PRESETS.find((p) => p.id === id) || READING_PRESETS[0];