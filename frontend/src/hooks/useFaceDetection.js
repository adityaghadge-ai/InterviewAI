import { useEffect, useRef, useState, useCallback } from "react";
import * as faceapi from "face-api.js";

export const useFaceDetection = (videoRef) => {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [emotionSamples, setEmotionSamples] = useState([]);
  const [currentEmotions, setCurrentEmotions] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    const loadModels = async () => {
      const modelLocations = [
        "https://justadudewhohacks.github.io/face-api.js/models",
        "https://cdn.jsdelivr.net/gh/cbrandolino/cam-emotion@master/public/models",
        "/models",
      ];

      for (const uri of modelLocations) {
        try {
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(uri),
            faceapi.nets.faceExpressionNet.loadFromUri(uri),
          ]);
          setModelsLoaded(true);
          console.log(`face-api models loaded successfully from ${uri}`);
          return;
        } catch (err) {
          console.warn(`Failed to load face-api models from ${uri}, trying next...`, err);
        }
      }
    };
    loadModels();
  }, []);

  const startDetection = useCallback(() => {
    if (!modelsLoaded || !videoRef.current) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

      try {
        const detection = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 }))
          .withFaceExpressions();

        if (detection?.expressions) {
          setCurrentEmotions(detection.expressions);
          setEmotionSamples((prev) => [...prev, detection.expressions]);
        }
      } catch (err) {
        // Silently skip frame if video element is re-rendering
      }
    }, 2000);
  }, [modelsLoaded, videoRef]);

  const stopDetection = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => () => stopDetection(), [stopDetection]);

  return { modelsLoaded, emotionSamples, currentEmotions, startDetection, stopDetection };
};