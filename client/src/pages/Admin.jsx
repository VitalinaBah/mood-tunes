import { useState, useEffect, useMemo } from "react";
import { Users, Music2, LogOut, Search, Heart, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const ACCENT = "#06B6D4";

const MOOD_COLORS = {
  happy: "#F59E0B", sad: "#6366F1", energetic: "#F97316",
  relaxed: "#10B981", angry: "#EF4444", romantic: "#EC4899",
};
const MOOD_UA = {
  happy: "Щасливий", sad: "Сумний", energetic: "Енергійний",
  relaxed: "Розслаблений", angry: "Злий", romantic: "Романтичний",
};
const MOOD_EMOJI = {
  happy: "😊", sad: "😢", energetic: "⚡",
  relaxed: "😌", angry: "😠", romantic: "💕",
};

const AVATAR_COLORS = [
  "#06B6D4","#8B5CF6","#F59E0B","#10B981",
  "#F97316","#EC4899","#6366F1","#EF4444",
];

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const NAV = [
  { id: "users",  icon: Users,  label: "Користувачі" },
  { id: "tracks", icon: Music2, label: "Топ треки" },
];

function Sidebar({ active, setActive, onLogout, adminName }) {
  return (
    <aside
      className="flex flex-col border-r border-white/10 bg-[#0d0d0d]"
      style={{ width: 200, minWidth: 200, height: "100vh", position: "sticky", top: 0 }}
    >
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <Music2 size={18} style={{ color: ACCENT }} />
          <span className="font-mono font-bold text-white tracking-tight">MoodTunes</span>
        </div>
        <span className="mt-1 inline-block rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-gray-400 tracking-widest uppercase">
          admin
        </span>
      </div>

      <nav className="flex-1 px-2 py-3">
        {NAV.map(({ id, icon: Icon, label }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`mb-0.5 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-all text-left ${
                isActive ? "text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
              style={isActive ? { backgroundColor: `${ACCENT}22`, color: ACCENT } : {}}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full font-bold text-xs text-white" style={{ backgroundColor: ACCENT }}>
            {adminName ? adminName.charAt(0).toUpperCase() : "A"}
          </div>
          <span className="text-sm text-gray-400">{adminName || "Admin"}</span>
          <button
            onClick={onLogout}
            title="Вийти"
            aria-label="Вийти з адмін-панелі"
            className="ml-auto text-gray-600 hover:text-red-400 transition-colors"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─── VIEW 1: USERS ───────────────────────────────────────────────────────────
function UsersView() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [expandedId, setExpandedId] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    api.get("/admin/users")
      .then((r) => setUsers(r.data.users || []))
      .catch(() => setError("Не вдалося завантажити користувачів"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = users.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );
    if (sort === "newest")   list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sort === "oldest")   list = [...list].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (sort === "sessions") list = [...list].sort((a, b) => b.sessions - a.sessions);
    if (sort === "likes")    list = [...list].sort((a, b) => b.likes - a.likes);
    return list;
  }, [users, search, sort]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-xl font-bold text-white">Користувачі</h1>
        {!loading && (
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs text-gray-400">
            {users.length} всього
          </span>
        )}
      </div>

      <div className="mb-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Пошук за іменем або email..."
            className="w-full rounded-lg border border-white/10 bg-[#111] py-2 pl-8 pr-3 text-sm text-white placeholder-gray-600 focus:border-cyan-500/50 focus:outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#111] px-3 py-2 text-sm text-gray-300 focus:outline-none"
        >
          <option value="newest">Найновіші</option>
          <option value="oldest">Найстаріші</option>
          <option value="sessions">Більше сесій</option>
          <option value="likes">Більше лайків</option>
        </select>
      </div>

      {loading && (
        <div className="flex flex-col gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg border border-white/10 bg-[#111]" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {!loading && !error && (
        <>
          <div className="overflow-hidden rounded-lg border border-white/10 bg-[#111]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {["#", "Користувач", "Email", "Сесій", "Лайків", "Реєстрація"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-mono text-[10px] uppercase tracking-wider text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-600">Немає користувачів</td>
                  </tr>
                ) : paginated.map((u, idx) => {
                  const color = AVATAR_COLORS[(idx) % AVATAR_COLORS.length];
                  const isOpen = expandedId === u.id;
                  const joined = new Date(u.createdAt).toLocaleDateString("uk-UA");
                  return (
                    <tr
                      key={u.id}
                      onClick={() => setExpandedId(isOpen ? null : u.id)}
                      className="cursor-pointer border-b border-white/5 last:border-0 transition-colors hover:bg-white/5"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">
                        {(page - 1) * PER_PAGE + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: color }}
                          >
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-gray-200">{u.name}</span>
                          <span className="text-gray-600">{isOpen ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{u.email}</td>
                      <td className="px-4 py-3 text-white">{u.sessions}</td>
                      <td className="px-4 py-3 text-white">{u.likes}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{joined}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="font-mono text-xs text-gray-600">
              {filtered.length === 0
                ? "0 результатів"
                : `${(page-1)*PER_PAGE+1}–${Math.min(page*PER_PAGE, filtered.length)} з ${filtered.length}`}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border border-white/10 px-2 py-1 text-xs text-gray-400 hover:bg-white/5 disabled:opacity-30"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-white/10 px-2 py-1 text-xs text-gray-400 hover:bg-white/5 disabled:opacity-30"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── VIEW 2: TOP TRACKS ──────────────────────────────────────────────────────
function TracksView() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/admin/tracks")
      .then((r) => setTracks(r.data.tracks || []))
      .catch(() => setError("Не вдалося завантажити треки"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? tracks : tracks.filter((t) => t.mood === filter);
  const maxLikes = tracks[0]?.likes || 1;

  const MOODS_PRESENT = ["all", ...new Set(tracks.map((t) => t.mood).filter(Boolean))];

  const GRAD_COLORS = [
    ["#06B6D4","#3B82F6"], ["#8B5CF6","#EC4899"], ["#F59E0B","#F97316"],
    ["#10B981","#06B6D4"], ["#EF4444","#F97316"], ["#EC4899","#8B5CF6"],
  ];

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-xl font-bold text-white">Топ треки</h1>
        {!loading && (
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs text-gray-400">
            за всіма лайками
          </span>
        )}
      </div>

      {!loading && tracks.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {MOODS_PRESENT.map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                filter === m ? "border-transparent text-white" : "border-white/10 text-gray-400 hover:border-white/20"
              }`}
              style={filter === m ? { backgroundColor: m === "all" ? ACCENT : MOOD_COLORS[m] } : {}}
            >
              {m === "all" ? "Всі" : `${MOOD_EMOJI[m] || ""} ${MOOD_UA[m] || m}`}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="flex flex-col gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg border border-white/10 bg-[#111]" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-lg border border-white/10 bg-[#111] px-4 py-12 text-center text-gray-600">
          {tracks.length === 0 ? "Ще немає лайків — спочатку потестуй додаток" : "Немає треків для цього настрою"}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="flex flex-col gap-2">
          {filtered.map((t, idx) => {
            const barWidth = Math.round((t.likes / maxLikes) * 100);
            const moodColor = MOOD_COLORS[t.mood] || ACCENT;
            const [g1, g2] = GRAD_COLORS[idx % GRAD_COLORS.length];

            return (
              <div key={t._id} className="relative overflow-hidden rounded-lg border border-white/10 bg-[#111]">
                <div
                  className="absolute inset-y-0 left-0 opacity-[0.07]"
                  style={{ width: `${barWidth}%`, backgroundColor: moodColor }}
                />
                <div className="relative flex items-center gap-3 px-4 py-3">
                  <span className="w-6 flex-shrink-0 text-right font-mono text-xs text-gray-600">
                    #{idx + 1}
                  </span>
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded"
                    style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
                  >
                    <Music2 size={14} className="text-white/70" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-white">{t.trackName}</div>
                    <div className="truncate text-sm text-gray-500">{t.artist}</div>
                  </div>
                  {t.mood && (
                    <span
                      className="flex-shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{ backgroundColor: `${moodColor}22`, color: moodColor }}
                    >
                      {MOOD_EMOJI[t.mood]} {MOOD_UA[t.mood] || t.mood}
                    </span>
                  )}
                  <div className="flex flex-shrink-0 items-center gap-1" style={{ color: "#EC4899" }}>
                    <Heart size={13} fill="#EC4899" />
                    <span className="font-mono text-sm font-bold">{t.likes}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [view, setView] = useState("users");
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-white">
      <Sidebar active={view} setActive={setView} onLogout={handleLogout} adminName={user?.name} />
      <main className="flex-1 overflow-y-auto px-8 py-8">
        {view === "users"  && <UsersView />}
        {view === "tracks" && <TracksView />}
      </main>
    </div>
  );
}
