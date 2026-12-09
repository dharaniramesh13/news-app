import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Link, useParams, useLocation } from "react-router-dom";
import { SECTIONS, STORIES } from "./data.js";

const sectionName = (id) => (SECTIONS.find((s) => s[0] === id) || [])[1] || id;
const breakingStories = STORIES.filter((s) => s.b);
const pathFor = (id) => (id === "home" ? "/" : `/${id}`);

function BreakingBar() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);
  const s = breakingStories[i % breakingStories.length];
  return (
    <div id="bar">
      <div className="wrap">
        <b>BREAKING</b>
        <Link to={`/story/${s.id}`}>{s.t}</Link>
      </div>
    </div>
  );
}

function Header() {
  const date = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  return (
    <>
      <header>
        <div className="wrap">
          <Link className="logo" to="/">Daybreak</Link>
          <span className="date">{date}</span>
        </div>
      </header>
      <nav aria-label="Sections">
        <div className="wrap">
          {SECTIONS.map(([id, name]) => (
            <NavLink key={id} to={pathFor(id)} end={id === "home"}>{name}</NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}

function Card({ s }) {
  return (
    <div className="item">
      <Link to={`/story/${s.id}`}>
        <span className={`tag ${s.b ? "live" : ""}`}>{s.b ? "Breaking" : sectionName(s.c)}</span>
        <h3>{s.t}</h3>
        <span className="meta">{s.m}</span>
      </Link>
    </div>
  );
}

function Home() {
  const [lead, ...rest] = STORIES;
  return (
    <>
      <div className="grid">
        <div className="lead">
          <Link to={`/story/${lead.id}`}>
            <span className="tag live">Breaking</span>
            <h1>{lead.t}</h1>
          </Link>
          <p>{lead.d}</p>
          <span className="meta">{lead.m}</span>
        </div>
        <div className="side">{rest.slice(0, 3).map((s) => <Card key={s.id} s={s} />)}</div>
      </div>
      <h2 className="sec">Latest</h2>
      <div>{rest.slice(3).map((s) => <Card key={s.id} s={s} />)}</div>
    </>
  );
}

function Breaking() {
  return (
    <>
      <h1 className="sans" style={{ marginTop: 0 }}>Breaking news</h1>
      <p className="meta">Newest first.</p>
      <ul className="tl">
        {breakingStories.map((s) => (
          <li key={s.id}>
            <span className="meta">{s.m}</span>
            <Link to={`/story/${s.id}`}><h3>{s.t}</h3></Link>
            <span>{s.d}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Section() {
  const { category } = useParams();
  if (!SECTIONS.some((s) => s[0] === category)) return <NotFound />;
  const list = STORIES.filter((s) => s.c === category);
  return (
    <>
      <h1 className="sans" style={{ marginTop: 0 }}>{sectionName(category)}</h1>
      {list.length ? (
        <div style={{ maxWidth: 720 }}>{list.map((s) => <Card key={s.id} s={s} />)}</div>
      ) : (
        <p>No stories in this section yet.</p>
      )}
    </>
  );
}

function Story() {
  const { id } = useParams();
  const s = STORIES.find((x) => x.id === Number(id));
  useEffect(() => {
    if (s) document.title = `${s.t} – Daybreak News`;
  }, [s]);
  if (!s) return <NotFound />;
  return (
    <article>
      <Link className="back" to={`/${s.c}`}>Back to {sectionName(s.c)}</Link>
      <br />
      <span className={`tag ${s.b ? "live" : ""}`}>{s.b ? "Breaking" : sectionName(s.c)}</span>
      <h1>{s.t}</h1>
      <p className="dek">{s.d}</p>
      <p className="meta">{s.m}</p>
      {s.p.map((x, i) => <p key={i}>{x}</p>)}
    </article>
  );
}

function NotFound() {
  return (
    <div className="empty">
      <h1 className="sans">Page not found</h1>
      <p>That page doesn’t exist. <Link to="/" style={{ color: "var(--accent)" }}>Go to top stories</Link>.</p>
    </div>
  );
}

function ThemeButton() {
  const toggle = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme
      ? r.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    r.dataset.theme = dark ? "light" : "dark";
  };
  return <button type="button" onClick={toggle}>Switch theme</button>;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pathname.startsWith("/story/")) {
      const id = pathname.slice(1) || "home";
      document.title = `${id === "home" ? "Top stories" : sectionName(id)} – Daybreak News`;
    }
  }, [pathname]);

  return (
    <>
      <BreakingBar />
      <Header />
      <main>
        <div className="wrap">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/breaking" element={<Breaking />} />
            <Route path="/story/:id" element={<Story />} />
            <Route path="/:category" element={<Section />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <footer>
        <div className="wrap">
          Sample stories for demonstration only. Connect a news API to show live headlines.
          <ThemeButton />
        </div>
      </footer>
    </>
  );
}
