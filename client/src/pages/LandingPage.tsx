import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Trophy,
  Smartphone,
  BarChart3,
  Bell,
  Globe,
  Zap,
  Shield,
  Star,
  ChevronDown,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Download,
  Play,
  CheckCircle2,
  Clock,
  Users,
  Target,
  Heart,
} from "lucide-react";

// ─── Countdown Timer ──────────────────────────────────────────────────────────
function useCountdown(targetDate: string | null) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();

    const tick = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

// ─── App Mockup ───────────────────────────────────────────────────────────────
function AppMockup() {
  return (
    <motion.div
      animate={{ y: [0, -12, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="relative mx-auto w-[280px] sm:w-[320px]"
    >
      {/* Phone frame */}
      <div className="relative bg-[#0d0d0d] rounded-[40px] border-2 border-[#2a2a2a] shadow-2xl overflow-hidden"
        style={{ boxShadow: "0 0 60px rgba(34,197,94,0.15), 0 40px 80px rgba(0,0,0,0.6)" }}>
        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-4 pb-2">
          <span className="text-white text-xs font-medium">Quinta-feira, 25 Jun 2026</span>
          <span className="text-white text-xs">12:48</span>
        </div>
        {/* App header */}
        <div className="px-4 pb-2 border-b border-[#1a1a1a]">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-green-400" />
            <span className="text-white font-bold text-sm">WIDCUP 2026</span>
          </div>
        </div>
        {/* Live match */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-semibold">PARTIDA AO VIVO</span>
          </div>
          <div className="bg-[#111] rounded-xl p-3 mb-3">
            <div className="flex items-center justify-between">
              <div className="text-center">
                <div className="text-2xl mb-1">🇧🇷</div>
                <div className="text-white text-xs font-semibold">Brasil</div>
                <div className="text-[#666] text-xs">87'</div>
              </div>
              <div className="text-center">
                <div className="text-white font-black text-3xl tracking-tight">2 × 1</div>
                <div className="text-[#666] text-xs mt-1">67'</div>
                <div className="text-[#666] text-xs">SoFi Stadium</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🇫🇷</div>
                <div className="text-white text-xs font-semibold">França</div>
                <div className="text-[#666] text-xs">87'</div>
              </div>
            </div>
          </div>
          {/* Next games */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#888] text-xs">Próximos Jogos</span>
            <span className="text-green-400 text-xs">Ver todos</span>
          </div>
          {[
            { flag1: "🇦🇷", flag2: "🇪🇸", time: "16:00" },
            { flag1: "🇩🇪", flag2: "🇵🇹", time: "19:00" },
            { flag1: "🇺🇸", flag2: "🇲🇽", time: "22:00" },
          ].map((game, i) => (
            <div key={i} className="flex items-center justify-between py-1.5 border-b border-[#1a1a1a] last:border-0">
              <span className="text-sm">{game.flag1}</span>
              <span className="text-[#888] text-xs">{game.time}</span>
              <span className="text-sm">{game.flag2}</span>
            </div>
          ))}
        </div>
        {/* Bottom nav */}
        <div className="flex items-center justify-around px-4 py-3 border-t border-[#1a1a1a]">
          {["🏠", "📅", "🏆", "❤️", "⚙️"].map((icon, i) => (
            <div key={i} className={`text-lg ${i === 0 ? "opacity-100" : "opacity-40"}`}>{icon}</div>
          ))}
        </div>
      </div>
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-[40px] pointer-events-none"
        style={{ boxShadow: "inset 0 0 40px rgba(34,197,94,0.05)" }} />
    </motion.div>
  );
}

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-[#1f1f1f] rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-[#111] transition-colors"
      >
        <span className="text-white font-medium">{question}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 text-gray-400 text-sm leading-relaxed border-t border-[#1f1f1f]">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LandingPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const waitlistRef = useRef<HTMLDivElement>(null);

  const { data: appStatus } = trpc.appStatus.get.useQuery();
  const { data: downloadFiles } = trpc.appStatus.getDownloadFiles.useQuery();
  const registerMutation = trpc.waitlist.register.useMutation();
  const trackDownload = trpc.downloads.trackAndGet.useMutation();
  const countdown = useCountdown(appStatus?.prelaunchDate ?? null);

  const status = appStatus?.status || "development";
  const isPublished = status === "published";
  const isPrelaunch = status === "prelaunch";

  const scrollToWaitlist = () => {
    waitlistRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);
    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        country: country.trim() || undefined,
        language: navigator.language,
      });
      setSubmitted(true);
      toast.success("Cadastro realizado com sucesso! 🎉");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao realizar cadastro";
      if (message.includes("já está cadastrado")) {
        toast.info(message);
      } else {
        toast.error(message || "Não foi possível concluir seu cadastro. Tente novamente.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (platform: "android" | "ios") => {
    try {
      const result = await trackDownload.mutateAsync({ platform });
      const a = document.createElement("a");
      a.href = result.url;
      a.download = result.filename;
      a.click();
    } catch {
      toast.error("Arquivo não disponível no momento.");
    }
  };

  const features = [
    { icon: Play, title: "Jogos ao vivo", desc: "Acompanhe todos os jogos em tempo real com detalhes completos." },
    { icon: BarChart3, title: "Estatísticas", desc: "Estatísticas completas e atualizadas de cada partida e jogadores." },
    { icon: Trophy, title: "Classificações", desc: "Tabelas, grupos e mata-mata sempre atualizados em tempo real." },
    { icon: Bell, title: "Notificações", desc: "Receba alertas de gols, cartões, início e fim dos jogos e muito mais." },
    { icon: Smartphone, title: "Widgets", desc: "Widgets incríveis para acompanhar tudo direto da tela inicial." },
    { icon: Globe, title: "Multi-idioma", desc: "Disponível em vários idiomas para você de qualquer lugar." },
  ];

  const screenshots = [
    { title: "Partida ao Vivo", emoji: "⚽" },
    { title: "Calendário", emoji: "📅" },
    { title: "Competições", emoji: "🏆" },
    { title: "Estatísticas", emoji: "📊" },
    { title: "Favoritos", emoji: "❤️" },
    { title: "Configurações", emoji: "⚙️" },
  ];

  const roadmap = [
    { title: "Interface e navegação", status: "done" },
    { title: "Jogos ao vivo (dados mock)", status: "done" },
    { title: "Widgets", status: "progress" },
    { title: "Integração com API em tempo real", status: "soon" },
    { title: "Versão oficial para Android e iOS", status: "soon" },
  ];

  const faqs = [
    { q: "O WidCup será gratuito?", a: "Sim! O WidCup 2026 será completamente gratuito para download e uso. Nosso objetivo é que todos os fãs de futebol possam acompanhar a Copa do Mundo 2026 sem nenhum custo." },
    { q: "Quando será lançado?", a: "Estamos trabalhando para lançar o WidCup antes do início da Copa do Mundo FIFA 2026. Cadastre-se na lista de espera para ser avisado assim que estiver disponível." },
    { q: "Quais plataformas serão suportadas?", a: "O WidCup estará disponível para Android e iOS. Estamos priorizando a experiência mobile para que você possa acompanhar os jogos de qualquer lugar." },
    { q: "Como receberei o aviso do lançamento?", a: "Ao se cadastrar na lista de espera, você receberá automaticamente um e-mail assim que o aplicativo for lançado. Simples assim!" },
    { q: "O aplicativo funciona offline?", a: "Algumas funcionalidades como estatísticas salvas e configurações funcionam offline. Para dados ao vivo e atualizações em tempo real, é necessária conexão com a internet." },
    { q: "Como posso entrar em contato?", a: "Você pode nos contatar através das redes sociais ou pelo e-mail contato@widcup.app. Estamos sempre disponíveis para ouvir sugestões e feedback." },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-['Inter',sans-serif]">
      {/* ─── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#1a1a1a]">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-green-400" />
            <span className="font-black text-xl tracking-tight">
              WIDCUP <span className="text-green-400">2026</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {[
              { label: "Início", href: "#" },
              { label: "Recursos", href: "#recursos" },
              { label: "Screenshots", href: "#screenshots" },
              { label: "Roadmap", href: "#roadmap" },
              { label: "Sobre", href: "#sobre" },
            ].map((item) => (
              <a key={item.label} href={item.href}
                className="text-gray-400 hover:text-white text-sm transition-colors">
                {item.label}
              </a>
            ))}
          </div>
          <Button
            onClick={scrollToWaitlist}
            className="bg-transparent border border-green-400 text-green-400 hover:bg-green-400 hover:text-black font-semibold text-sm px-5 py-2 rounded-lg transition-all"
          >
            {isPublished ? "Baixar agora" : "Entrar na lista"}
          </Button>
        </div>
      </nav>

      {/* ─── Hero Section ────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-green-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-2 mb-6">
                <div className={`w-2 h-2 rounded-full animate-pulse ${isPublished ? 'bg-green-400' : isPrelaunch ? 'bg-blue-400' : 'bg-yellow-400'}`} />
                <span className={`text-sm font-semibold uppercase tracking-wider ${isPublished ? 'text-green-400' : isPrelaunch ? 'text-blue-400' : 'text-yellow-400'}`}>
                  {isPublished ? 'Disponível agora' : isPrelaunch ? 'Pré-lançamento' : 'Em desenvolvimento'}
                </span>
              </div>
              <h1 className="text-5xl sm:text-6xl font-black leading-tight mb-6">
                {appStatus?.heroTitle ? (
                  <>{appStatus.heroTitle.split('\n').map((line, i) => (
                    <span key={i}>{i > 0 && <br />}{line.includes('palma') ? <><span className="text-green-400">{line}</span></> : line}</span>
                  ))}</>
                ) : (
                  <>A Copa do Mundo{" "}<span className="text-green-400">na palma da sua mão.</span></>
                )}
              </h1>
              <p className="text-gray-400 text-lg leading-relaxed mb-8 max-w-lg">
                {appStatus?.heroSubtitle || 'Acompanhe todos os jogos ao vivo, estatísticas, classificações, notificações e muito mais. Tudo em tempo real.'}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={scrollToWaitlist}
                  className="bg-green-400 hover:bg-green-300 text-black font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all"
                >
                  <Mail className="w-4 h-4" />
                  {isPublished ? "Baixar agora" : "Entrar na lista de espera"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => document.getElementById("screenshots")?.scrollIntoView({ behavior: "smooth" })}
                  className="border-[#2a2a2a] text-white hover:bg-[#1a1a1a] font-semibold px-6 py-3 rounded-xl flex items-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  Ver Screenshots
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center"
            >
              <AppMockup />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Waitlist / Download / Prelaunch Section ─────────────────────────── */}
      <section ref={waitlistRef} id="waitlist" className="py-16 bg-[#0d0d0d] border-y border-[#1a1a1a]">
        <div className="container">
          {isPublished ? (
            /* Download Section */
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
              <h2 className="text-3xl font-black mb-3">Baixe o WidCup 2026</h2>
              <p className="text-gray-400 mb-8">Disponível agora para Android e iOS</p>
              <div className="flex flex-wrap justify-center gap-4">
                {downloadFiles?.android && (
                  <Button
                    onClick={() => handleDownload("android")}
                    className="bg-green-400 hover:bg-green-300 text-black font-bold px-8 py-4 rounded-xl flex items-center gap-3 text-lg"
                  >
                    <Download className="w-5 h-5" />
                    <div className="text-left">
                      <div className="text-xs opacity-70">Baixar para</div>
                      <div>Android</div>
                    </div>
                  </Button>
                )}
                {downloadFiles?.ios && (
                  <Button
                    onClick={() => handleDownload("ios")}
                    className="bg-white hover:bg-gray-100 text-black font-bold px-8 py-4 rounded-xl flex items-center gap-3 text-lg"
                  >
                    <Download className="w-5 h-5" />
                    <div className="text-left">
                      <div className="text-xs opacity-70">Baixar para</div>
                      <div>iOS</div>
                    </div>
                  </Button>
                )}
              </div>
            </motion.div>
          ) : isPrelaunch && appStatus?.prelaunchDate ? (
            /* Prelaunch Countdown */
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
              <p className="text-green-400 font-semibold mb-3">🚀 O WidCup será lançado em breve!</p>
              <h2 className="text-3xl font-black mb-8">Contagem regressiva para o lançamento</h2>
              <div className="flex justify-center gap-4 mb-10">
                {[
                  { label: "Dias", value: countdown.days },
                  { label: "Horas", value: countdown.hours },
                  { label: "Minutos", value: countdown.minutes },
                  { label: "Segundos", value: countdown.seconds },
                ].map((item) => (
                  <div key={item.label} className="bg-[#111] border border-[#1f1f1f] rounded-2xl p-5 min-w-[80px] text-center">
                    <div className="text-4xl font-black text-green-400 tabular-nums">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-gray-500 text-xs mt-1">{item.label}</div>
                  </div>
                ))}
              </div>
              {/* Also show waitlist form during prelaunch */}
              {!submitted && (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-12" required />
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Seu melhor e-mail" className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-12" required />
                  <Button type="submit" disabled={submitting} className="bg-green-400 hover:bg-green-300 text-black font-bold h-12 px-6 whitespace-nowrap">
                    {submitting ? "Enviando..." : "Quero ser avisado!"}
                  </Button>
                </form>
              )}
            </motion.div>
          ) : (
            /* Waitlist Section */
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-400/10 rounded-xl flex items-center justify-center">
                    <Mail className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-white font-bold">Seja o primeiro a saber</p>
                    <p className="text-green-400 text-sm font-semibold">quando o app for lançado!</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm">
                  Deixe seu nome e e-mail e receba notificações exclusivas.
                </p>
              </div>

              <div>
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 bg-green-400/10 border border-green-400/30 rounded-xl p-5"
                  >
                    <CheckCircle2 className="w-8 h-8 text-green-400 flex-shrink-0" />
                    <div>
                      <p className="text-white font-semibold">Cadastro realizado com sucesso!</p>
                      <p className="text-gray-400 text-sm">Você receberá um e-mail assim que o WidCup for lançado.</p>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="flex gap-3">
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome"
                        className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-12"
                        required
                      />
                      <Input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        type="email"
                        placeholder="Seu melhor e-mail"
                        className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-12"
                        required
                      />
                    </div>
                    <div className="flex gap-3">
                      <Input
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Seu país (opcional)"
                        className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-12 flex-1"
                      />
                      <Button
                        type="submit"
                        disabled={submitting}
                        className="bg-green-400 hover:bg-green-300 text-black font-bold h-12 px-6 rounded-xl transition-all whitespace-nowrap"
                      >
                        {submitting ? "Enviando..." : "Quero ser avisado!"}
                      </Button>
                    </div>
                    <p className="text-gray-600 text-xs">🔒 Seus dados estão seguros conosco. Não enviamos spam.</p>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────────────────────────── */}
      <section id="recursos" className="py-24">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">Recursos Principais</p>
            <h2 className="text-4xl font-black mb-4">
              Tudo o que você precisa para não<br />perder nada da Copa do Mundo 2026.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-6 hover:border-green-400/30 transition-colors"
              >
                <div className="w-12 h-12 bg-green-400/10 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="text-white font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Screenshots ─────────────────────────────────────────────────────── */}
      <section id="screenshots" className="py-24 bg-[#0d0d0d] border-y border-[#1a1a1a]">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">Screenshots</p>
            <h2 className="text-4xl font-black">Conheça o app por dentro</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {screenshots.map((screen, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#111] border border-[#1f1f1f] rounded-2xl overflow-hidden aspect-[9/16] flex flex-col items-center justify-center hover:border-green-400/30 transition-colors cursor-pointer"
              >
                <div className="text-4xl mb-3">{screen.emoji}</div>
                <p className="text-gray-400 text-xs font-medium text-center px-2">{screen.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Stats ───────────────────────────────────────────────────────────── */}
      <section className="py-16 border-b border-[#1a1a1a]">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: "🎮", value: "64", label: "Partidas" },
              { icon: "⚽", value: "48", label: "Seleções" },
              { icon: "🏆", value: "1", label: "Objetivo: Ser o melhor app da Copa!" },
              { icon: "👥", value: "100%", label: "Feito com paixão" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-4xl font-black text-green-400 mb-1">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Roadmap + About ─────────────────────────────────────────────────── */}
      <section id="roadmap" className="py-24">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-16">
            {/* Roadmap */}
            <div>
              <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">Roadmap</p>
              <h2 className="text-3xl font-black mb-8">Acompanhe nosso progresso</h2>
              <div className="space-y-4">
                {roadmap.map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      item.status === "done" ? "bg-green-400" :
                      item.status === "progress" ? "bg-yellow-400" : "bg-[#2a2a2a]"
                    }`} />
                    <span className="text-white flex-1">{item.title}</span>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      item.status === "done" ? "bg-green-400/10 text-green-400" :
                      item.status === "progress" ? "bg-yellow-400/10 text-yellow-400" :
                      "bg-[#1a1a1a] text-gray-500"
                    }`}>
                      {item.status === "done" ? "Concluído" : item.status === "progress" ? "Em andamento" : "Em breve"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* About */}
            <div id="sobre">
              <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">Sobre o WidCup 2026</p>
              <h2 className="text-3xl font-black mb-6">Feito para os fãs de futebol</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                O WidCup 2026 é um aplicativo criado para entregar a melhor experiência durante a Copa do Mundo FIFA 2026.
              </p>
              <p className="text-gray-400 leading-relaxed mb-8">
                Nosso objetivo é simples: deixar você mais perto de cada lance, cada gol e cada emoção.
              </p>
              <div className="flex items-center gap-4 bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5">
                <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center text-xl">
                  YG
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Desenvolvido por</p>
                  <p className="text-white font-bold">Ytallo Gabriel</p>
                  <p className="text-gray-500 text-sm">Desenvolvedor Full Stack</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-24 bg-[#0d0d0d] border-y border-[#1a1a1a]">
        <div className="container max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-3">Perguntas Frequentes</h2>
            <p className="text-gray-400">Tudo que você precisa saber sobre o WidCup 2026</p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FAQItem key={i} question={faq.q} answer={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="py-16 border-t border-[#1a1a1a]">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-green-400" />
                <span className="font-black text-lg">WIDCUP <span className="text-green-400">2026</span></span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">A Copa do Mundo na palma da sua mão.</p>
            </div>

            {/* Links */}
            <div>
              <p className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Links</p>
              <div className="space-y-2">
                {["Início", "Recursos", "Roadmap", "Sobre"].map((link) => (
                  <a key={link} href="#" className="block text-gray-500 hover:text-white text-sm transition-colors">{link}</a>
                ))}
              </div>
            </div>

            {/* Suporte */}
            <div>
              <p className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Suporte</p>
              <div className="space-y-2">
                {["Contato", "Privacidade", "Termos de Uso"].map((link) => (
                  <a key={link} href="#" className="block text-gray-500 hover:text-white text-sm transition-colors">{link}</a>
                ))}
              </div>
            </div>

            {/* Social */}
            <div>
              <p className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Siga-nos</p>
              <div className="flex gap-3">
                {[
                  { icon: Twitter, href: appStatus?.socialTwitter || "#" },
                  { icon: Instagram, href: appStatus?.socialInstagram || "#" },
                  { icon: Youtube, href: appStatus?.socialYoutube || "#" },
                ].map((social, i) => (
                  <a key={i} href={social.href} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 bg-[#111] border border-[#1f1f1f] rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:border-green-400/50 transition-all">
                    <social.icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#1a1a1a] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-600 text-sm">© {new Date().getFullYear()} WidCup 2026. Todos os direitos reservados.</p>
            <p className="text-gray-600 text-sm flex items-center gap-1">
              Feito com <Heart className="w-3 h-3 text-red-500 fill-red-500" /> por Ytallo.dev
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
