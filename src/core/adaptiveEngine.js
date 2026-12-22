export function analyzeReadingSession({
  replaysBySentence = {},
  lookedUpWords = [],
  quizScore = 0,
  quizTotal = 0,
  currentProfile = {},
}) {
  const replayCounts = Object.values(replaysBySentence);
  const totalReplays = replayCounts.reduce((sum, n) => sum + n, 0);
  const maxSingleReplay = replayCounts.length ? Math.max(...replayCounts) : 0;

  const suggestions = [];
  let recommendedPatch = null;

  if (maxSingleReplay >= 2 || totalReplays >= 3) {
    suggestions.push(
      'Em cần nghe lại một số câu nhiều lần — nên giảm tốc độ đọc xuống 0.8x và giữ chế độ Soi dòng.'
    );
    recommendedPatch = {
      ...(recommendedPatch || {}),
      speechRate: 0.8,
      rulerEnabled: true,
    };
  }

  if (lookedUpWords.length >= 2) {
    suggestions.push(
      `Em đã tra ${lookedUpWords.length} từ khó (${lookedUpWords.join(', ')}) — nên ôn lại nhóm từ này trước khi sang bài mới.`
    );
  }

  if (quizTotal > 0 && quizScore === quizTotal && totalReplays <= 1) {
    suggestions.push(
      'Em đọc rất trôi chảy và trả lời đúng hết câu hỏi! Có thể giữ nguyên cấu hình hoặc thử tăng nhẹ tốc độ đọc.'
    );
    if ((currentProfile.speechRate || 0.9) < 1.0) {
      recommendedPatch = {
        ...(recommendedPatch || {}),
        speechRate: 1.0,
      };
    }
  }

  if (suggestions.length === 0) {
    suggestions.push('Tiến độ đọc ổn định. Tiếp tục duy trì chế độ hỗ trợ hiện tại.');
  }

  return {
    totalReplays,
    lookedUpCount: lookedUpWords.length,
    suggestions,
    recommendedPatch,
  };
}