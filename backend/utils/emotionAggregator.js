export const aggregateEmotions = (emotionSamples) => {
  if (!emotionSamples.length) return null;

  const totals = {};
  emotionSamples.forEach((sample) => {
    Object.entries(sample).forEach(([emotion, value]) => {
      totals[emotion] = (totals[emotion] || 0) + value;
    });
  });

  const averaged = {};
  Object.entries(totals).forEach(([emotion, sum]) => {
    averaged[emotion] = sum / emotionSamples.length;
  });

  // Derive higher-level context scores
  const confidence = ((averaged.happy || 0) + (averaged.neutral || 0)) / 2;
  const nervousness = ((averaged.fearful || 0) + (averaged.sad || 0)) / 2;
  const engagement = 1 - (averaged.neutral || 0); // more variation = more engaged

  return {
    raw: averaged,
    confidence: Math.round(confidence * 100),
    nervousness: Math.round(nervousness * 100),
    engagement: Math.round(engagement * 100),
  };
};