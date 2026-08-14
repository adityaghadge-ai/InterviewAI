import { useEffect, useRef, useState, useCallback } from "react";

export const useSpeechRecognition = () => {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalText += event.results[i][0].transcript + " ";
        }
      }
      if (finalText) setTranscript((prev) => prev + finalText);
    };

    recognition.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted" || e.error === "network") {
        return;
      }
      console.warn("Speech recognition notice:", e.error);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !listening) {
      try {
        recognitionRef.current.start();
        setListening(true);
      } catch (err) {
        if (err.name !== "InvalidStateError") {
          console.warn("Speech recognition start notice:", err);
        }
      }
    }
  }, [listening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && listening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // Ignore stop errors if already inactive
      }
      setListening(false);
    }
  }, [listening]);

  const resetTranscript = useCallback(() => setTranscript(""), []);

  return { transcript, listening, startListening, stopListening, resetTranscript };
};