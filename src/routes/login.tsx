import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole, ShieldCheck, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brand } from "@/components/ledger/shell";
import { demoLogin, DEMO_PHONE, DEMO_PIN, SESSION_KEY } from "@/lib/ledger";
import { pageHead } from "@/lib/metadata";
import shopImage from "@/assets/kirana-shop.jpg";
export const Route = createFileRoute("/login")({
  head: () =>
    pageHead(
      "Welcome",
      "Sign in to the Shop Ledger local demo. Simple customer credit, cash sales and repayments for your shop.",
    ),
  component: Login,
});
function Login() {
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!demoLogin(phone, pin)) {
      setError("Use the demo phone number 9876543210 and PIN 1234.");
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, "signed-in");
      navigate({ to: "/" });
    } catch {
      setError("Enable browser storage to open the demo.");
    }
  }
  return (
    <main className="login-page">
      <section className="login-brand-side">
        <div>
          <Brand />
        </div>
        <img
          src={shopImage}
          width={1024}
          height={1024}
          className="w-full max-w-[370px] mix-blend-multiply my-7"
          alt="A friendly neighbourhood kirana shop"
        />
        <h1 className="text-3xl text-primary font-bold text-center">Small shop. Clear accounts.</h1>
        <p className="login-tagline text-muted-foreground text-center mt-4 max-w-xs leading-7">
          A little less writing. A little more peace of mind.
        </p>
      </section>
      <section className="login-form-side">
        <span className="text-primary text-xs font-semibold uppercase mb-4">
          YOUR EVERYDAY SHOP COMPANION
        </span>
        <h2 className="text-3xl font-bold">Welcome back.</h2>
        <p className="text-muted-foreground mt-3 mb-8">Let’s get your shop’s accounts in order.</p>
        <form onSubmit={submit}>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="field">
            <label htmlFor="login-phone" className="field-label">
              Phone number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
              <Input
                id="login-phone"
                className="field-input pl-11"
                type="tel"
                inputMode="numeric"
                placeholder="Enter your 10-digit number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
                autoComplete="tel"
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="login-pin" className="field-label">
              4-digit PIN
            </label>
            <div className="relative">
              <LockKeyhole className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
              <Input
                id="login-pin"
                className="field-input pl-11"
                type="password"
                inputMode="numeric"
                placeholder="Enter your PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                maxLength={4}
                required
                autoComplete="current-password"
              />
            </div>
          </div>
          <Button className="w-full mt-1" size="lg" type="submit">
            Log in <ArrowRight />
          </Button>
        </form>
        <div className="mt-7 p-5 rounded-lg border border-border bg-secondary">
          <h3 className="text-sm font-semibold text-primary">Take a look around</h3>
          <p className="text-xs leading-6 text-muted-foreground mt-1">
            Demo phone: <strong className="text-foreground">{DEMO_PHONE}</strong>
            <br />
            Demo PIN: <strong className="text-foreground">{DEMO_PIN}</strong>
          </p>
          <Button
            variant="link"
            className="p-0 h-auto mt-2"
            onClick={() => {
              setPhone(DEMO_PHONE);
              setPin(DEMO_PIN);
              setError("");
            }}
          >
            Fill demo details <ArrowRight size={14} />
          </Button>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground mt-7">
          <ShieldCheck size={16} className="text-primary" />
          Demo only. Records stay in this browser, not in the cloud.
        </p>
      </section>
    </main>
  );
}
