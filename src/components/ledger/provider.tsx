import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { readLedger, persistLedger, type Ledger } from "@/lib/ledger";
import { isLanguage, translate, type Language, type TranslationKey } from "@/lib/i18n";
interface LedgerContext {
  ledger: Ledger;
  ready: boolean;
  storageError: string;
  update: (next: Ledger) => boolean;
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}
const Context = createContext<LedgerContext | undefined>(undefined);
export function LedgerProvider({ children }: { children: ReactNode }) {
  const [ledger, setLedger] = useState<Ledger>({ version: 1, customers: [], transactions: [] });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [language, setLanguageState] = useState<Language>("en");
  useEffect(() => {
    try {
      setLedger(readLedger());
      const saved = localStorage.getItem("shop-ledger-language");
      if (isLanguage(saved)) setLanguageState(saved);
    } catch (e) {
      setStorageError(
        e instanceof Error
          ? e.message
          : "This browser cannot save your ledger. Enable local storage.",
      );
    }
    setReady(true);
    const listener = (event: StorageEvent) => {
      if (event.key === "shop-ledger-v1") {
        try {
          setLedger(readLedger());
        } catch {
          setStorageError("Could not reload changes from another tab.");
        }
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  const update = (next: Ledger) => {
    if (storageError) {
      toast.error(storageError);
      return false;
    }
    try {
      persistLedger(next);
      setLedger(next);
      return true;
    } catch {
      toast.error("Your entry was not saved. Device storage may be full or unavailable.");
      return false;
    }
  };
  const setLanguage = (next: Language) => {
    try {
      localStorage.setItem("shop-ledger-language", next);
      setLanguageState(next);
      toast.success(translate(next, "savedLanguage"));
    } catch {
      toast.error("Could not save the language on this device.");
    }
  };
  return (
    <Context.Provider
      value={{
        ledger,
        ready,
        storageError,
        update,
        language,
        setLanguage,
        t: (key) => translate(language, key),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useLedger() {
  const value = useContext(Context);
  if (!value) throw new Error("LedgerProvider is required");
  return value;
}
