// Emotion Aggregator for facial recognition samples
export const processEmotionSamples = (samples) => {
  if (!samples || samples.length === 0) {
    return {
      dominantEmotion: "Neutral",
      confidenceScore: 80,
      nervousnessScore: 20,
      emotionsBreakdown: { neutral: 1 },
    };
  }

  const emotionTotals = {
    happy: 0,
    sad: 0,
    angry: 0,
    fearful: 0,
    disgusted: 0,
    surprised: 0,
    neutral: 0,
  };

  samples.forEach((sample) => {
    Object.keys(emotionTotals).forEach((key) => {
      if (sample[key] !== undefined) {
        emotionTotals[key] += sample[key];
      }
    });
  });

  const totalSamples = samples.length;
  const averages = {};
  let dominant = "neutral";
  let maxScore = -1;

  Object.keys(emotionTotals).forEach((key) => {
    averages[key] = emotionTotals[key] / totalSamples;
    if (averages[key] > maxScore) {
      maxScore = averages[key];
      dominant = key;
    }
  });

  // Calculate Confidence Score: High happy + neutral, low fearful + sad + angry
  const positiveTrait = (averages.happy || 0) * 1.2 + (averages.neutral || 0) * 0.9;
  const negativeTrait = (averages.fearful || 0) * 1.5 + (averages.sad || 0) * 1.1 + (averages.angry || 0) * 1.2;

  const confidenceScore = Math.min(
    100,
    Math.max(30, Math.round((positiveTrait / (positiveTrait + negativeTrait + 0.01)) * 100))
  );

  const nervousnessScore = Math.min(
    100,
    Math.max(10, Math.round(((averages.fearful + averages.surprised * 0.5) / 1.5) * 100))
  );

  return {
    dominantEmotion: dominant.charAt(0).toUpperCase() + dominant.slice(1),
    confidenceScore,
    nervousnessScore,
    emotionsBreakdown: averages,
  };
};
