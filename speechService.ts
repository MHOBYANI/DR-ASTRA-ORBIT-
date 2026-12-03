export function stopSpeaking(setIsAiSpeaking?: (speaking: boolean) => void): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (setIsAiSpeaking) {
    setIsAiSpeaking(false);
  }
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/⚠️\s*/g, '')
    .replace(/\n+/g, '. ');
}

export function speakText(
  text: string,
  voiceEnabled: boolean,
  setIsAiSpeaking: (speaking: boolean) => void
): void {
  if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) {
    setIsAiSpeaking(false);
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanTextForSpeech(text));
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  utterance.onstart = () => setIsAiSpeaking(true);
  utterance.onend = () => setIsAiSpeaking(false);
  utterance.onerror = () => setIsAiSpeaking(false);
  window.speechSynthesis.speak(utterance);
}

interface VoiceRecognitionCallbacks {
  isListening: boolean;
  setIsListening: (listening: boolean) => void;
  setAiInput: (text: string) => void;
  onTranscript: (text: string) => void;
}

export function startOrToggleVoiceListening({
  isListening,
  setIsListening,
  setAiInput,
  onTranscript,
}: VoiceRecognitionCallbacks): void {
  if (typeof window === 'undefined') return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Speech Recognition API is not supported in this browser environment. Please type your message.');
    return;
  }

  if (isListening) {
    setIsListening(false);
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onresult = (event) => {
    const speechToText = event.results[0][0].transcript;
    setAiInput(speechToText);
    setIsListening(false);
    onTranscript(speechToText);
  };

  recognition.onerror = () => {
    setIsListening(false);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  try {
    recognition.start();
  } catch (err) {
    setIsListening(false);
  }
}
