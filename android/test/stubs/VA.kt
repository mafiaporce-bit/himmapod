package org.vosk.android
interface RecognitionListener { fun onPartialResult(h: String?); fun onResult(h: String?); fun onFinalResult(h: String?); fun onError(e: Exception?); fun onTimeout() }
class SpeechService(r: org.vosk.Recognizer, s: Float) { fun startListening(l: RecognitionListener) = true; fun stop() = true; fun shutdown() {}; fun setPause(b: Boolean) {}; fun cancel() = true }
