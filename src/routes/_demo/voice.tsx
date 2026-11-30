import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mic, Square, Globe, Check, RotateCcw, Keyboard, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLedger } from "@/components/ledger/provider";
import { TransactionForm } from "@/components/ledger/forms";
import { languages, type Language } from "@/lib/i18n";
import { getSpeechConstructor, parseVoice, type SpeechRecognizer } from "@/lib/voice";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/_demo/voice")({
  head: () =>
    pageHead(
      "Voice entry",
      "Speak a transaction in English, Tamil, Hindi, Telugu or Malayalam, then review and confirm before saving.",
    ),
  component: Voice,
});
function Voice() {
  const { ledger, language, t } = useLedger();
  const [recognitionLanguage, setRecognitionLanguage] = useState<Language>(language);
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<ReturnType<typeof parseVoice> | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [saved, setSaved] = useState(false);
  const recognition = useRef<SpeechRecognizer | null>(null);
  useEffect(() => {
    setSupported(Boolean(getSpeechConstructor()));
    return () => {
      if (recognition.current) {
        recognition.current.onresult = null;
        recognition.current.onerror = null;
        recognition.current.onend = null;
        recognition.current.abort();
      }
    };
  }, []);
  function review(text = transcript) {
    if (!text.trim()) {
      setError("Speak an entry or type your words below, then review it.");
      return;
    }
    setDraft(parseVoice(text, ledger.customers));
    setFormVersion((v) => v + 1);
    setSaved(false);
  }
  function start() {
    const Constructor = getSpeechConstructor();
    if (!Constructor) {
      setError("Speech recognition is not supported in this browser. Use the manual form below.");
      return;
    }
    setError("");
    setTranscript("");
    setSaved(false);
    setDraft(null);
    const speech = new Constructor();
    speech.lang = languages.find((l) => l.id === recognitionLanguage)?.locale ?? "en-IN";
    speech.continuous = false;
    speech.interimResults = true;
    let finalText = "";
    speech.onresult = (event) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i]?.[0].transcript ?? "";
      }
      setTranscript(text);
      finalText = text;
    };
    speech.onerror = (event) => {
      setListening(false);
      setError(
        event.error === "not-allowed"
          ? "Microphone access was denied. Allow it in your browser or enter the transaction manually."
          : event.error === "no-speech"
            ? "No speech was heard. Try again or enter your words manually."
            : event.error === "language-not-supported"
              ? "This recognition language is unavailable in your browser. Try another language or use manual entry."
              : `Speech recognition stopped (${event.error}). You can still enter the transaction manually.`,
      );
    };
    speech.onend = () => {
      setListening(false);
      if (finalText.trim()) {
        setDraft(parseVoice(finalText, ledger.customers));
        setFormVersion((v) => v + 1);
      }
    };
    recognition.current = speech;
    try {
      speech.start();
      setListening(true);
    } catch {
      setError("The microphone could not start. Try again or use manual entry.");
      setListening(false);
    }
  }
  function reset() {
    if (recognition.current) {
      recognition.current.onend = null;
      recognition.current.onresult = null;
      recognition.current.abort();
    }
    setListening(false);
    setTranscript("");
    setDraft(null);
    setError("");
    setSaved(false);
    setFormVersion((v) => v + 1);
  }
  return (
    <main className="page">
      <h1 className="page-title">{t("voicePageTitle")}</h1>
      <p className="page-subtitle">{t("voicePageSubtitle")}</p>
      <div className="voice-grid">
        <section className="panel p-7">
          <div className="flex items-center gap-2 text-primary text-xs font-semibold">
            <Mic size={16} />
            {t("voice").toUpperCase()}
          </div>
          <div className="mt-6">
            <label className="field-label flex items-center gap-2" htmlFor="recognition-language">
              <Globe size={15} />
              {t("language")}
            </label>
            <select
              id="recognition-language"
              className="field-select"
              value={recognitionLanguage}
              disabled={listening}
              onChange={(e) => setRecognitionLanguage(e.target.value as Language)}
            >
              {languages.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.native} — {l.name}
                </option>
              ))}
            </select>
          </div>
          <div className="text-center py-4">
            <Button
              variant="voice"
              className={`mic-button ${listening ? "listening" : ""}`}
              onClick={listening ? () => recognition.current?.stop() : start}
              disabled={!supported}
              aria-label={listening ? t("stop") : t("start")}
            >
              <Mic />
            </Button>
            <h2 className="font-semibold text-lg mt-7">
              {listening ? t("listening") : t("ready")}
            </h2>
            <p className="text-muted-foreground text-xs mt-2">
              {supported
                ? "Microphone permission is required."
                : "Voice recognition is unavailable in this browser."}
            </p>
            <div className="flex justify-center mt-5 gap-3">
              {listening ? (
                <Button variant="outline" size="lg" onClick={() => recognition.current?.stop()}>
                  <Square />
                  {t("stop")}
                </Button>
              ) : (
                <Button size="lg" onClick={start} disabled={!supported}>
                  <Mic />
                  {t("start")}
                </Button>
              )}
              <Button
                variant="outline"
                title="Reset entry"
                aria-label="Reset entry"
                size="lg"
                onClick={reset}
              >
                <RotateCcw />
              </Button>
            </div>
          </div>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          {!supported && (
            <p className="text-sm text-muted-foreground bg-muted p-4 rounded-md mb-5">
              Use the manual transaction form. You can also type an entry below. Browser voice
              support varies by language and may require internet access.
            </p>
          )}
          <div className="field mt-4">
            <label htmlFor="voice-transcript" className="field-label">
              {t("transcript")}
            </label>
            <textarea
              id="voice-transcript"
              className="field-select min-h-28 resize-y leading-6"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={t("voiceExample")}
              disabled={listening}
            />
          </div>
          <Button
            variant="outline"
            className="w-full"
            size="lg"
            onClick={() => review()}
            disabled={listening}
          >
            <ArrowRight />
            {t("review")}
          </Button>
        </section>
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="section-title">{t("review")}</h2>
            <span className="text-xs text-muted-foreground flex gap-1 items-center">
              <Check size={14} className="text-primary" />
              Always confirm first
            </span>
          </div>
          <div className="panel p-6">
            {saved ? (
              <div className="text-center py-14">
                <Check className="mx-auto text-primary mb-4" size={40} />
                <h3 className="text-lg font-semibold">{t("transactionSaved")}</h3>
                <Button variant="outline" className="mt-6" onClick={reset}>
                  <Mic />
                  New entry
                </Button>
              </div>
            ) : draft || !supported ? (
              <TransactionForm
                key={formVersion}
                {...(draft ? { initial: draft } : {})}
                voice
                onClose={reset}
                onSaved={() => setSaved(true)}
              />
            ) : (
              <div className="text-center py-14">
                <span className="stat-icon bg-secondary text-primary mx-auto">
                  <Check size={20} />
                </span>
                <h3 className="font-semibold mt-4">Your next entry starts here.</h3>
                <p className="text-muted-foreground text-sm mt-3 leading-6">{t("voiceExample")}</p>
                <Button
                  variant="outline"
                  className="mt-7"
                  onClick={() => {
                    setDraft({
                      customerId: "",
                      amount: undefined,
                      type: undefined,
                      description: "",
                      needsCorrection: false,
                    });
                    setFormVersion((v) => v + 1);
                  }}
                >
                  <Keyboard />
                  {t("manual")}
                </Button>
              </div>
            )}
          </div>
          <div className="mt-5 text-xs text-muted-foreground leading-6 px-1">
            <p>
              <strong className="text-credit">{t("credit")}</strong> · Goods bought now, paid later.
            </p>
            <p>
              <strong className="text-debit">{t("debit")}</strong> · A cash sale; no increase in
              credit.
            </p>
            <p>
              <strong className="text-primary">{t("repayment")}</strong> · A payment towards
              existing credit.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
