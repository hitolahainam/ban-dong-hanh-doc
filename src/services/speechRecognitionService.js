const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

let activeRecognition = null;

export function isSpeechRecognitionSupported() {
  return Boolean(SpeechRecognitionAPI);
}

export function stopListening() {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // ignore
    }
    activeRecognition = null;
  }
}

export function startListening({ onResult, onError, onEnd }) {
  stopListening();
  if (!SpeechRecognitionAPI) {
    onError?.('Trình duyệt này chưa hỗ trợ micro. Hãy mở bằng Chrome hoặc Edge.');
    onEnd?.();
    return;
  }

  const recognition = new SpeechRecognitionAPI();
  recognition.lang = 'vi-VN';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  activeRecognition = recognition;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    onResult?.(transcript.trim());
  };

  recognition.onerror = (event) => {
    const map = {
      'not-allowed': 'Bạn cần bấm Cho phép (Allow) micro trên trình duyệt.',
      'no-speech': 'Máy chưa nghe thấy tiếng. Bé hãy nói to và rõ hơn một chút nhé!',
      network: 'Cần kết nối mạng ổn định để nhận diện giọng nói.',
    };
    onError?.(map[event.error] || `Lỗi micro: ${event.error}`);
  };

  recognition.onend = () => {
    activeRecognition = null;
    onEnd?.();
  };

  recognition.start();
}

function cleanWord(word) {
  return word
    .toLowerCase()
    .replace(/[.,!?;:"'()…–—-]/g, '')
    .trim();
}

export function evaluateReading(expectedSentence, spokenText) {
  const rawExpected = (expectedSentence || '').split(/\s+/).filter(Boolean);
  const spokenTokens = (spokenText || '')
    .split(/\s+/)
    .map(cleanWord)
    .filter(Boolean);

  const remainingSpoken = [...spokenTokens];
  const wordResults = rawExpected.map((origWord) => {
    const target = cleanWord(origWord);
    const idx = remainingSpoken.indexOf(target);
    if (idx !== -1) {
      remainingSpoken.splice(idx, 1);
      return { word: origWord, matched: true };
    }
    return { word: origWord, matched: false };
  });

  const matchedCount = wordResults.filter((w) => w.matched).length;
  const totalWords = wordResults.length || 1;
  const accuracyPct = Math.round((matchedCount / totalWords) * 100);

  let feedback = 'Cố lên bé ơi! Mình bấm "Đọc câu này" nghe mẫu rồi đọc lại thật chậm nhé.';
  if (accuracyPct >= 85) {
    feedback = 'Tuyệt vời quá! Bé đọc rất to, rõ và chuẩn!';
  } else if (accuracyPct >= 60) {
    feedback = 'Giỏi lắm! Bé đọc đúng phần lớn rồi, thử luyện lại vài từ màu cam nhé.';
  }

  return {
    matchedCount,
    totalWords,
    accuracyPct,
    wordResults,
    spokenText,
    feedback,
  };
}