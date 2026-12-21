import { lazy, memo, Suspense, useEffect, useMemo, useState } from "react"
import { capabilities, experience, profile, projects, skills } from "./data/content"

// All the words that live in App.tsx. Edit them here.
const copy = {
  hello: "Hello, I'm",
  role: "Fullstack developer",
  lede: "I design and build web products that feel calm and run fast. Based in Dhaka, working with teams worldwide.",
  hint: ["Move through the grass. Click the van or the tree. Scroll to end the day.", "Drag through the grass. Tap the van or the tree. Scroll to end the day."],
  aboutTitle: "Less, but better",
  aboutSub: "my approach",
  about: [
    "I design and build fullstack web products, from database schema and APIs to interfaces that many people use. My work sits where design restraint meets engineering discipline.",
    "I care about type that sets correctly, motion that explains rather than decorates, and code the next person can read. If something can be removed without losing meaning, it goes.",
  ],
  stats: "3+ years, 40+ projects, clients across the world.",
  craftTitle: "From first wireframe to final pixel",
  craftSub: "what I do",
  craftLede: "I handle the whole surface and sweat the details most people never notice.",
  workTitle: ["Projects I've", "shipped"],
  contactTitle: ["Let's build something", "worth remembering."],
  contactText: "I take on a small number of projects at a time. Tell me what you're working on.",
  windows: ["The light goes soft around the van.", "Night settles over the meadow."],
}


// 0 = top of the page, 1 = bottom. The shader's day runs from golden hour (1) to night (3).
function useScroll<T>(pick: (p: number) => T): T {
  const [v, setV] = useState<T>(() => pick(0))
  useEffect(() => {
    let raf = 0
    const run = () => {
      raf = 0
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      setV(pick(Math.min(1, Math.max(0, scrollY / max))))
    }
    const on = () => { raf = raf || requestAnimationFrame(run) }
    run()
    addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf) }
  }, [])
  return v
}

// The shader (three.js) loads in its own chunk, so the CSS poster paints first on slow phones.
const MeadowSundown = lazy(() =>
  import("@/components/originkit/ui/meadow-sundown-custom-style").catch((e) => {
      console.error("Shader failed to load:", e)
      return { default: () => null }
    }),
)

// What the shader needs to know about the device, so framing and cost can adapt.
type Device = { portrait: boolean; coarse: boolean; low: boolean }
function readDevice(): Device {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return {
    portrait: innerHeight > innerWidth * 1.05,
    coarse: matchMedia("(pointer: coarse)").matches,
    low: (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData,
  }
}
function useDevice(): Device {
  const [d, setD] = useState<Device>(readDevice)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const n = readDevice()
        setD((o) => (o.portrait === n.portrait && o.coarse === n.coarse && o.low === n.low ? o : n))
      })
    }
    addEventListener("resize", on)
    addEventListener("orientationchange", on)
    return () => { removeEventListener("resize", on); removeEventListener("orientationchange", on); cancelAnimationFrame(raf) }
  }, [])
  return d
}

const Scene = memo(function Scene() {
  const p = useScroll((v) => Math.round(v * 400) / 400)
  const d = useDevice()
  // Portrait phones: cap how far the lens widens, otherwise the meadow shrinks to a sliver.
  const advanced = useMemo(
    () => ({ maxWiden: d.portrait ? 1.6 : 99, pixelRatio: d.coarse ? 1.6 : 1.3, detail: d.low ? 70 : 100 }),
    [d.portrait, d.coarse, d.low],
  )
  // The hero words now sit at the top, so the van and tree get the lower half. No tilt needed.
  const placement = useMemo(() => ({ tilt: 0 }), [])
  return (
    <div className="scene" aria-hidden="true" style={{ ["--p" as string]: p }}>
      <div className="poster" />
      <Suspense fallback={null}>
        <MeadowSundown
          background="transparent"
          day={{ start: 1 + 2 * p, scroll: "off" }}
          advanced={advanced}
          placement={placement}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 1 }}
        />
      </Suspense>
    </div>
  )
})

// Thin day-progress rail: a sun that sinks to a moon as you scroll.
function Rail() {
  const p = useScroll((v) => Math.round(v * 200) / 200)
  return (
    <div className="rail" aria-hidden="true">
      <i className="rail-dot" style={{ ["--p" as string]: p }} />
    </div>
  )
}

// Which section is on screen, for the nav highlight.
function useActive(): string {
  const [id, setId] = useState("")
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-nav]")]
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setId((e.target as HTMLElement).dataset.nav || "")),
      { rootMargin: "-40% 0px -55% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
  return id
}

const Nav = () => {
  const active = useActive()
  return (
    <header className="nav">
      <nav className="links" aria-label="Sections">
        {["about", "work", "contact"].map((id) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{id}</a>
        ))}
      </nav>
      <div className="nav-r">
        <a className="talk" href="#contact">Let's talk <span aria-hidden="true">↗</span></a>
        <span className="role">{copy.role}</span>
      </div>
    </header>
  )
}

const Hero = () => (
  <section className="hero" id="top">
    <div className="hero-in ambient">
      <h1>
        <span className="hello">{copy.hello}</span>
        <span className="name">{profile.name}</span>
      </h1>
      <p className="lede">{copy.lede}</p>
    </div>
    <p className="hint">
      <span className="hint-fine">{copy.hint[0]}</span>
      <span className="hint-touch">{copy.hint[1]}</span>
    </p>
  </section>
)

const Head = ({ title, sub }: { title: React.ReactNode; sub?: string }) => (
  <div className="head ambient">
    <h2>{title}</h2>
    {sub && <p className="sub">{sub}</p>}
  </div>
)

const About = () => (
  <section className="sec" id="about" data-nav="about">
    <div className="cols">
      <Head title={copy.aboutTitle} sub={copy.aboutSub} />
      <div className="body ambient">
        {copy.about.map((t) => <p key={t}>{t}</p>)}
        <p className="dim">{copy.stats}</p>
        <ol className="time">
          {experience.map(([when, role, where]) => (
            <li key={when}><span className="when">{when}</span><b>{role}</b><span className="dim">{where}</span></li>
          ))}
        </ol>
      </div>
    </div>
  </section>
)

const Craft = () => (
  <section className="sec" id="craft" data-nav="about">
    <div className="cols">
      <Head title={copy.craftTitle} sub={copy.craftSub} />
      <div className="body ambient">
        <p>{copy.craftLede}</p>
        <dl className="rows">
          {capabilities.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
        <p className="dim small">{skills}</p>
      </div>
    </div>
  </section>
)

const Work = () => {
  const live = projects.filter((p) => p.url).length
  return (
    <section className="sec" id="work" data-nav="work">
      <div className="cols">
        <div className="head ambient">
          <h2>{copy.workTitle[0]} <em>{copy.workTitle[1]}</em></h2>
          <p className="lede-s">{live} are live today. More case studies are on the way.</p>
        </div>
        <ol className="works">
          {projects.map((p, i) => (
            <li key={p.title}>
              <span className="num" aria-hidden="true">{String(i + 1).padStart(2, "0")}.</span>
              <div className="ambient">
                <h3>{p.title}</h3>
                <span className="kind">{p.kind}</span>
                <p>{p.text}</p>
                {p.url ? (
                  <a className="visit" href={p.url} target="_blank" rel="noreferrer">Visit live site <span aria-hidden="true">↗</span></a>
                ) : (
                  <span className="visit soon">Live link soon</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const Contact = () => (
  <section className="contact" id="contact" data-nav="contact">
    <div className="contact-in ambient">
      <h2 className="big">{copy.contactTitle[0]} <em>{copy.contactTitle[1]}</em></h2>
      <p className="mute">{copy.contactText}</p>
      <p className="ulinks">
        <a href={profile.whatsapp} target="_blank" rel="noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
        <a href={`mailto:${profile.email}`}>Email <span aria-hidden="true">↗</span></a>
        {profile.socials.map(([n, u]) => (
          <a key={n} href={u} target="_blank" rel="noreferrer">{n} <span aria-hidden="true">↗</span></a>
        ))}
      </p>
      <footer className="foot">
        <span>Designed &amp; developed by <b className="hand-s">{profile.name}</b></span>
        <span>© 2026 · All rights reserved</span>
      </footer>
    </div>
  </section>
)

const Window = ({ children }: { children: string }) => (
  <div className="window"><p>{children}</p></div>
)

export default function App() {
  return (
    <>
      <Scene />
      <Rail />
      <Nav />
      <main>
        <Hero />
        <About />
        <Window>{copy.windows[0]}</Window>
        <Craft />
        <Work />
        <Window>{copy.windows[1]}</Window>
        <Contact />
      </main>
    </>
  )
}
