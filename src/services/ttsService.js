let currentAudio = null;
let stopRequested = false;
const audioUrlCache = new Map();

export const VOICE_OPTIONS = [
  { id: 'hn-quynhanh', label: 'Miền Bắc', desc: 'Cô Quỳnh Anh (dịu nhẹ)' },
  { id: 'hue-maingoc', label: 'Miền Trung', desc: 'Cô Mai Ngọc (ấm áp)' },
  { id: 'hcm-diemmy', label: 'Miền Nam', desc: 'Cô Diễm My (ngọt ngào)' },
];

export const DEFAULT_VOICE = VOICE_OPTIONS[0].id;

export function stopSpeech() {
  stopRequested = true;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

async function fetchTtsAudioUrl(text, speed = 0.9, voice = DEFAULT_VOICE) {
  const safeSpeed = Math.min(1.2, Math.max(0.8, Number(speed) || 0.9));
  const safeVoice = voice || DEFAULT_VOICE;
  const cacheKey = `${safeVoice}|${safeSpeed}|${text}`;

  if (audioUrlCache.has(cacheKey)) {
    return audioUrlCache.get(cacheKey);
  }

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice: safeVoice, speed: safeSpeed }),
  });

  if (!res.ok) {
    throw new Error(`TTS error ${res.status}: ${await res.text()}`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  audioUrlCache.set(cacheKey, url);
  return url;
}

export async function speakText(text, rate = 0.9, voice = DEFAULT_VOICE, onEnd) {
  stopSpeech();
  stopRequested = false;
  if (!text) {
    onEnd?.();
    return;
  }

  try {
    const url = await fetchTtsAudioUrl(text, rate, voice);
    if (stopRequested) return;

    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      if (!stopRequested) onEnd?.();
    };
    audio.onerror = () => onEnd?.();
    await audio.play();
  } catch (err) {
    console.error('Lỗi phát giọng đọc Viettel AI:', err);
    onEnd?.();
  }
}

export function playLessonHybrid({
  lesson,
  startIndex = 0,
  rate = 0.9,
  voice = DEFAULT_VOICE,
  onSentenceChange,
  onEnd,
}) {
  stopSpeech();
  stopRequested = false;

  const sentences = lesson?.sentences || [];
  if (sentences.length === 0) {
    onEnd?.();
    return;
  }

  const playFrom = async (index) => {
    if (stopRequested || index >= sentences.length) {
      onEnd?.();
      return;
    }
    onSentenceChange?.(index);

    try {
      const url = await fetchTtsAudioUrl(sentences[index].text, rate, voice);
      if (stopRequested) return;

      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended = () => {
        if (!stopRequested) playFrom(index + 1);
      };
      audio.onerror = () => onEnd?.();
      await audio.play();
    } catch (err) {
      console.error('Lỗi phát bài đọc:', err);
      onEnd?.();
    }
  };

  playFrom(startIndex);
}