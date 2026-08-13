const FILLER_WORDS = ["um", "uh", "like", "literally", "you know", "basically", "actually"];

export const calculateFluency = (transcript, durationInSeconds) => {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const wpm = durationInSeconds > 0 ? Math.round((wordCount / durationInSeconds) * 60) : 0;

  const lowerTranscript = transcript.toLowerCase();
  let fillerCount = 0;
  FILLER_WORDS.forEach((filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, "g");
    fillerCount += (lowerTranscript.match(regex) || []).length;
  });

  const fillerPenalty = Math.min(fillerCount * 2, 40);
  const paceScore = wpm >= 120 && wpm <= 160 ? 100 : Math.max(0, 100 - Math.abs(140 - wpm));
  const fluencyScore = Math.max(0, Math.round((paceScore - fillerPenalty)));

  return { wpm, fillerCount, fluencyScore };
};