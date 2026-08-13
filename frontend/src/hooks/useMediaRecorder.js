import { useRef, useState, useCallback } from "react";

export const useMediaRecorder = (videoRef) => {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  const startMedia = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err) {
      setError("Camera/microphone permission denied");
      console.error(err);
    }
  }, [videoRef]);

  const stopMedia = useCallback(() => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
  }, [stream]);

  return { stream, error, startMedia, stopMedia };
};