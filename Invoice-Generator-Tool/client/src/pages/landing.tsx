import { Button } from "@/components/ui/button";
import { CreditCard, Check, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
            <CreditCard className="w-8 h-8" />
            <span>Invoicely</span>
          </div>
          <a href="/api/login">
            <Button>Sign In</Button>
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 lg:py-32 overflow-hidden">
          <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-in slide-in-from-left-8 fade-in duration-700">
              <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight">
                Invoicing made <span className="text-primary italic">beautiful</span>.
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Create professional invoices in seconds, manage clients, and track payments with style. The simplest way to get paid.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/api/login">
                  <Button size="lg" className="w-full sm:w-auto text-lg h-12 px-8">
                    Get Started <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </a>
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-12 px-8">
                  View Demo
                </Button>
              </div>
              <div className="flex gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Free forever plan</span>
                </div>
              </div>
            </div>
            
            <div className="relative animate-in slide-in-from-right-8 fade-in duration-700 delay-200">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-[2rem] blur-3xl -z-10" />
              <img 
                src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&q=80"
                alt="Dashboard Preview" 
                className="rounded-xl shadow-2xl border border-white/20 rotate-2 hover:rotate-0 transition-all duration-500"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: "Smart Dashboard", desc: "Track revenue and pending payments at a glance." },
                { title: "Client Management", desc: "Keep all your client details organized in one place." },
                { title: "PDF Generation", desc: "Download and print professional invoices instantly." }
              ].map((feature, i) => (
                <div key={i} className="bg-card p-8 rounded-2xl shadow-lg border border-border/50 hover:-translate-y-1 transition-transform duration-300">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                    <Check className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t bg-card text-center text-muted-foreground">
        <div className="container mx-auto px-6">
          <p>© 2026 Invoicely.</p>
        </div>
      </footer>
    </div>
  );
}
