// Speech Analyzer for Web Speech API transcription analysis
const FILLER_WORDS = ["um", "uh", "like", "basically", "you know", "literally", "actually", "i mean", "sort of", "kind of"];

export const analyzeSpeechFluency = (transcriptText, durationInSeconds = 30) => {
  if (!transcriptText || transcriptText.trim() === "") {
    return {
      wpm: 0,
      fillerWordCount: 0,
      fluencyScore: 70,
      fillerWordsFound: [],
    };
  }

  const words = transcriptText.toLowerCase().replace(/[^\w\s]/gi, "").split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const minutes = Math.max(0.1, durationInSeconds / 60);
  const wpm = Math.round(wordCount / minutes);

  let fillerWordCount = 0;
  const fillerWordsFoundMap = {};

  words.forEach((word) => {
    if (FILLER_WORDS.includes(word)) {
      fillerWordCount++;
      fillerWordsFoundMap[word] = (fillerWordsFoundMap[word] || 0) + 1;
    }
  });

  // Calculate Fluency Score based on ideal WPM range (120-160) and low filler ratio
  let wpmPenalty = 0;
  if (wpm < 90) wpmPenalty = (90 - wpm) * 0.4;
  else if (wpm > 180) wpmPenalty = (wpm - 180) * 0.4;

  const fillerRatio = wordCount > 0 ? (fillerWordCount / wordCount) * 100 : 0;
  const fillerPenalty = fillerRatio * 5;

  const fluencyScore = Math.min(100, Math.max(20, Math.round(100 - wpmPenalty - fillerPenalty)));

  return {
    wpm,
    fillerWordCount,
    fluencyScore,
    fillerWordsFound: Object.keys(fillerWordsFoundMap),
  };
};
