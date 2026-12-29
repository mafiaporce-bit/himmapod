package org.vosk
class Model(p: String) { val pointer: com.sun.jna.Pointer get() = TODO(); fun close() {} }
class Recognizer(m: Model, r: Float) { constructor(m: Model, r: Float, g: String) : this(m, r); fun close() {}; fun setWords(b: Boolean) {}; fun reset() {}; fun setMaxAlternatives(n: Int) {}; fun acceptWaveForm(b: ShortArray, n: Int) = true; val result: String get() = ""; val partialResult: String get() = ""; val finalResult: String get() = "" }
