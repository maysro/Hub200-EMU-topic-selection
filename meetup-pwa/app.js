const { useState, useEffect } = React;

/* ---------------------------------------------------------------------- */
/*  Design tokens                                                         */
/* ---------------------------------------------------------------------- */
const INK = "#232323";
const PAPER = "#F2F4EF";
const CARD = "#FFFFFF";
const LINE = "#DCDFD6";
const MUTED = "#6B6F63";

const TRACKS = [
  { name: "Confidence / Daily Life", short: "Confidence", color: "#3E7C7B" },
  { name: "Work / Study", short: "Work", color: "#2E4374" },
  { name: "Debate / Opinions", short: "Debate", color: "#B5563B" },
  { name: "Fun / Social", short: "Fun", color: "#D9A441" },
];
const trackColor = (name) => (TRACKS.find((t) => t.name === name) || TRACKS[0]).color;

const SCORE_CATS = [
  { key: "practical", label: "Practical value", q: "Does this help people in real life?" },
  { key: "conversation", label: "Conversation potential", q: "Can people talk about it for 60–90 min?" },
  { key: "flexibility", label: "Level flexibility", q: "Can beginners and advanced both join?" },
  { key: "marketing", label: "Marketing strength", q: "Is it easy to promote clearly on Instagram?" },
  { key: "freshness", label: "Freshness", q: "Is it different from recent sessions?" },
  { key: "activity", label: "Activity potential", q: "Can we build a game, debate, roleplay, or challenge?" },
];
const emptyScores = () => SCORE_CATS.reduce((acc, c) => ({ ...acc, [c.key]: 0 }), {});
const scoreTotal = (s) => SCORE_CATS.reduce((sum, c) => sum + (s?.[c.key] || 0), 0);
const decision = (total) => {
  if (total >= 24) return { label: "Strong — use it soon", color: "#3E7C7B" };
  if (total >= 18) return { label: "Usable — sharpen the angle first", color: "#D9A441" };
  return { label: "Not ready yet", color: "#B5563B" };
};

const CHECKLIST_QUESTIONS = [
  "Does this topic match English Meetup's purpose?",
  "Can beginners speak about it?",
  "Can advanced speakers be challenged?",
  "Can we create a strong activity from it?",
  "Can we market it clearly?",
  "Is it different from last week?",
  "Does it help rebuild trust or attendance?",
  "Can the host run it without stress?",
  "Does it have a clear session goal?",
  "Does it have a clear main question?",
];

const FIFTH_WEEK_FORMATS = [
  "Open Mic Night",
  "Game Night",
  "Speed Conversation Night",
  "Community Stories Night",
  "Guest Speaker Night",
];

const uid = () => Math.random().toString(36).slice(2, 10);

/* Emoji-based icons so the app needs zero extra dependencies. */
const Icon = ({ children, size = 16 }) => (
  <span style={{ fontSize: size, lineHeight: 1, display: "inline-block" }}>{children}</span>
);

/* ---------------------------------------------------------------------- */
/*  Shared UI bits                                                         */
/* ---------------------------------------------------------------------- */
function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: MUTED, letterSpacing: 0.3, textTransform: "uppercase" }}>
        {label}
      </span>
      <div style={{ marginTop: 6 }}>{children}</div>
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  border: `1px solid ${LINE}`,
  borderRadius: 10,
  padding: "10px 12px",
  fontSize: 15,
  fontFamily: "Inter, sans-serif",
  color: INK,
  background: "#FBFBF9",
  outline: "none",
};

function TextInput(props) {
  return <input {...props} style={{ ...inputStyle, ...(props.style || {}) }} />;
}
function TextArea(props) {
  return <textarea {...props} style={{ ...inputStyle, minHeight: 64, resize: "vertical", ...(props.style || {}) }} />;
}
function Select({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={onChange} style={{ ...inputStyle, appearance: "none" }}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

function PrimaryButton({ children, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? "#B9BDAF" : INK,
        color: "#FBFBF9",
        border: "none",
        borderRadius: 10,
        padding: "12px 18px",
        fontSize: 14,
        fontWeight: 600,
        cursor: disabled ? "default" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, style }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        color: MUTED,
        border: `1px solid ${LINE}`,
        borderRadius: 10,
        padding: "10px 14px",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function Section({ title, eyebrow, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      {eyebrow && (
        <div style={{ fontSize: 12, fontWeight: 700, color: MUTED, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
          {eyebrow}
        </div>
      )}
      {title && (
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, fontWeight: 600, color: INK, marginBottom: 12 }}>
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

function ScoreStamp({ total }) {
  const d = decision(total);
  return (
    <div
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        border: `2px solid ${d.color}`,
        color: d.color,
        borderRadius: 8,
        padding: "3px 8px",
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 12,
        fontWeight: 700,
        transform: "rotate(3deg)",
        background: "rgba(255,255,255,0.9)",
      }}
    >
      {total}/30
    </div>
  );
}

function ScoreSliders({ scores, onChange }) {
  return (
    <div>
      {SCORE_CATS.map((c) => (
        <div key={c.key} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{c.label}</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 700, color: "#3E7C7B" }}>
              {scores[c.key] || 0}
            </span>
          </div>
          <div style={{ fontSize: 12, color: MUTED, marginBottom: 6 }}>{c.q}</div>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={scores[c.key] || 0}
            onChange={(e) => onChange(c.key, Number(e.target.value))}
            style={{ width: "100%", accentColor: "#3E7C7B" }}
          />
        </div>
      ))}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</div>
      <div>{value}</div>
    </div>
  );
}

function TrackChip({ label, active, onClick, color }) {
  return (
    <button
      onClick={onClick}
      style={{
        flexShrink: 0,
        border: `1px solid ${active ? color : LINE}`,
        background: active ? color : "transparent",
        color: active ? "#fff" : MUTED,
        borderRadius: 999,
        padding: "6px 14px",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function EmptyState({ text }) {
  return (
    <div style={{ border: `1px dashed ${LINE}`, borderRadius: 14, padding: "24px 18px", textAlign: "center", color: MUTED, fontSize: 14, marginBottom: 14 }}>
      {text}
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(35,35,35,0.4)", display: "flex", alignItems: "flex-end", zIndex: 50 }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: PAPER, width: "100%", maxHeight: "88vh", overflowY: "auto", borderRadius: "18px 18px 0 0", padding: "18px 18px 28px" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 19, fontWeight: 600 }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
            <Icon size={20}>×</Icon>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function YesNoButton({ active, onClick, label, color }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: `1px solid ${active ? color : LINE}`,
        background: active ? color : "transparent",
        color: active ? "#fff" : MUTED,
        borderRadius: 8,
        padding: "6px 12px",
        fontSize: 12,
        fontWeight: 700,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tab: Topic Bank                                                       */
/* ---------------------------------------------------------------------- */
function TopicBank({ topics, setTopics }) {
  const [showForm, setShowForm] = useState(false);
  const [filterTrack, setFilterTrack] = useState("");
  const [expanded, setExpanded] = useState(null);
  const blankTopic = () => ({
    id: null, name: "", track: TRACKS[0].name, mainGoal: "", whyAttend: "",
    activity: "", levelFit: "", marketingStrength: "Medium", notes: "", scores: emptyScores(),
  });
  const [draft, setDraft] = useState(blankTopic());

  function openNew() { setDraft(blankTopic()); setShowForm(true); }
  function openEdit(t) { setDraft(t); setShowForm(true); }
  function saveDraft() {
    if (!draft.name.trim()) return;
    const next = draft.id ? topics.map((t) => (t.id === draft.id ? draft : t)) : [...topics, { ...draft, id: uid() }];
    setTopics(next);
    setShowForm(false);
  }
  function removeTopic(id) { setTopics(topics.filter((t) => t.id !== id)); }

  const visible = filterTrack ? topics.filter((t) => t.track === filterTrack) : topics;

  return (
    <div>
      <Section eyebrow="Shared with the whole team" title="Topic Bank">
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 14 }}>
          <TrackChip label="All" active={!filterTrack} onClick={() => setFilterTrack("")} color={INK} />
          {TRACKS.map((t) => (
            <TrackChip key={t.name} label={t.short} active={filterTrack === t.name} onClick={() => setFilterTrack(t.name)} color={t.color} />
          ))}
        </div>

        {visible.length === 0 && (
          <EmptyState text="No topics here yet. Add one before your next monthly meeting so the team isn't picking from memory." />
        )}

        {visible.map((t) => {
          const total = scoreTotal(t.scores);
          const isOpen = expanded === t.id;
          return (
            <div key={t.id} style={{ position: "relative", background: CARD, border: `1px solid ${LINE}`, borderRadius: 14, marginBottom: 12, overflow: "hidden" }}>
              <div style={{ height: 6, background: trackColor(t.track) }} />
              <div style={{ padding: 16, paddingTop: 14 }}>
                {total > 0 && <ScoreStamp total={total} />}
                <div style={{ fontSize: 11, fontWeight: 700, color: trackColor(t.track), textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {t.track}
                </div>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, fontWeight: 600, marginTop: 2, marginRight: 60 }}>{t.name}</div>
                {t.mainGoal && <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{t.mainGoal}</div>}

                <button
                  onClick={() => setExpanded(isOpen ? null : t.id)}
                  style={{ background: "none", border: "none", padding: 0, marginTop: 10, color: MUTED, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}
                >
                  {isOpen ? "Hide details" : "Show details"} <Icon size={12}>{isOpen ? "▴" : "▾"}</Icon>
                </button>

                {isOpen && (
                  <div style={{ marginTop: 12, borderTop: `1px solid ${LINE}`, paddingTop: 12, fontSize: 13, color: INK, lineHeight: 1.5 }}>
                    {t.whyAttend && <DetailRow label="Why people would attend" value={t.whyAttend} />}
                    {t.activity && <DetailRow label="Best activity" value={t.activity} />}
                    {t.levelFit && <DetailRow label="English level fit" value={t.levelFit} />}
                    {t.marketingStrength && <DetailRow label="Marketing strength" value={t.marketingStrength} />}
                    {t.notes && <DetailRow label="Notes" value={t.notes} />}
                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                      <GhostButton onClick={() => openEdit(t)}>Edit</GhostButton>
                      <GhostButton onClick={() => removeTopic(t.id)} style={{ color: "#B5563B", borderColor: "#EAD3CB" }}>
                        <Icon size={13}>🗑</Icon> Remove
                      </GhostButton>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <PrimaryButton onClick={openNew} style={{ width: "100%", justifyContent: "center" }}>
          <Icon size={16}>＋</Icon> Add a topic
        </PrimaryButton>
      </Section>

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title={draft.id ? "Edit topic" : "New topic"}>
          <Field label="Topic name">
            <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Job Interview Practice Night" />
          </Field>
          <Field label="Track">
            <Select value={draft.track} onChange={(e) => setDraft({ ...draft, track: e.target.value })} options={TRACKS.map((t) => t.name)} />
          </Field>
          <Field label="Main goal">
            <TextInput value={draft.mainGoal} onChange={(e) => setDraft({ ...draft, mainGoal: e.target.value })} placeholder="What should people leave able to do?" />
          </Field>
          <Field label="Why people would attend">
            <TextArea value={draft.whyAttend} onChange={(e) => setDraft({ ...draft, whyAttend: e.target.value })} />
          </Field>
          <Field label="Best activity">
            <TextInput value={draft.activity} onChange={(e) => setDraft({ ...draft, activity: e.target.value })} placeholder="Roleplay, debate, ranking game…" />
          </Field>
          <Field label="English level fit">
            <TextInput value={draft.levelFit} onChange={(e) => setDraft({ ...draft, levelFit: e.target.value })} placeholder="e.g. A2–B2" />
          </Field>
          <Field label="Marketing strength">
            <Select value={draft.marketingStrength} onChange={(e) => setDraft({ ...draft, marketingStrength: e.target.value })} options={["High", "Medium", "Low"]} />
          </Field>
          <Field label="Notes">
            <TextArea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
          </Field>

          <div style={{ fontSize: 12, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 6, marginBottom: 4 }}>
            Score (optional — you can also do this from the Score tab)
          </div>
          <ScoreSliders scores={draft.scores} onChange={(key, val) => setDraft({ ...draft, scores: { ...draft.scores, [key]: val } })} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: MUTED }}>Total</span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, color: decision(scoreTotal(draft.scores)).color }}>
              {scoreTotal(draft.scores)}/30 — {decision(scoreTotal(draft.scores)).label}
            </span>
          </div>

          <PrimaryButton onClick={saveDraft} disabled={!draft.name.trim()} style={{ width: "100%", justifyContent: "center" }}>
            Save topic
          </PrimaryButton>
        </Modal>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tab: Score calculator                                                 */
/* ---------------------------------------------------------------------- */
function ScoreTab({ topics, setTopics }) {
  const [mode, setMode] = useState("existing");
  const [selectedId, setSelectedId] = useState("");
  const [newName, setNewName] = useState("");
  const [newTrack, setNewTrack] = useState(TRACKS[0].name);
  const [scores, setScores] = useState(emptyScores());

  useEffect(() => {
    if (mode === "existing" && selectedId) {
      const t = topics.find((x) => x.id === selectedId);
      if (t) setScores(t.scores || emptyScores());
    }
  }, [selectedId, mode]);

  const total = scoreTotal(scores);
  const d = decision(total);

  function saveToExisting() {
    if (!selectedId) return;
    setTopics(topics.map((t) => (t.id === selectedId ? { ...t, scores } : t)));
  }
  function saveAsNew() {
    if (!newName.trim()) return;
    setTopics([...topics, { id: uid(), name: newName, track: newTrack, mainGoal: "", whyAttend: "", activity: "", levelFit: "", marketingStrength: "Medium", notes: "", scores }]);
    setNewName("");
    setScores(emptyScores());
  }

  return (
    <Section eyebrow="1–5 per category · 30 max" title="Score a Topic">
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <TrackChip label="Score existing" active={mode === "existing"} onClick={() => setMode("existing")} color={INK} />
        <TrackChip label="Score something new" active={mode === "new"} onClick={() => setMode("new")} color={INK} />
      </div>

      {mode === "existing" ? (
        topics.length === 0 ? (
          <EmptyState text="Add a topic to the bank first, or switch to 'Score something new'." />
        ) : (
          <Field label="Choose a topic">
            <Select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} options={topics.map((t) => t.name)} placeholder="Select a topic…" />
          </Field>
        )
      ) : (
        <>
          <Field label="Topic name">
            <TextInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Colors" />
          </Field>
          <Field label="Track">
            <Select value={newTrack} onChange={(e) => setNewTrack(e.target.value)} options={TRACKS.map((t) => t.name)} />
          </Field>
        </>
      )}

      <ScoreSliders scores={scores} onChange={(key, val) => setScores({ ...scores, [key]: val })} />

      <div style={{ border: `2px solid ${d.color}`, borderRadius: 12, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 16 }}>
        <span style={{ fontWeight: 700, color: d.color }}>{d.label}</span>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, fontSize: 18, color: d.color }}>{total}/30</span>
      </div>

      {mode === "existing" ? (
        <PrimaryButton onClick={saveToExisting} disabled={!selectedId} style={{ width: "100%", justifyContent: "center" }}>
          Save score to this topic
        </PrimaryButton>
      ) : (
        <PrimaryButton onClick={saveAsNew} disabled={!newName.trim()} style={{ width: "100%", justifyContent: "center" }}>
          <Icon size={16}>＋</Icon> Add to Topic Bank with this score
        </PrimaryButton>
      )}
    </Section>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tab: Session concept builder                                         */
/* ---------------------------------------------------------------------- */
function ConceptTab({ concepts, setConcepts, topics }) {
  const blank = { id: null, topic: "", mainQuestion: "", sessionGoal: "", mainActivity: "", beginnerQ: "", intermediateQ: "", advancedQ: "", hook: "" };
  const [draft, setDraft] = useState(blank);
  const [expanded, setExpanded] = useState(null);

  function save() {
    if (!draft.topic.trim()) return;
    const next = draft.id ? concepts.map((c) => (c.id === draft.id ? draft : c)) : [...concepts, { ...draft, id: uid() }];
    setConcepts(next);
    setDraft(blank);
  }
  function remove(id) { setConcepts(concepts.filter((c) => c.id !== id)); }
  const missing = [
    !draft.beginnerQ && "beginner question",
    !draft.intermediateQ && "intermediate question",
    !draft.advancedQ && "advanced challenge",
    !draft.mainActivity && "a strong activity",
  ].filter(Boolean);

  return (
    <div>
      <Section eyebrow="The 3-level test" title="Session Concept Builder">
        <Field label="Topic">
          <TextInput list="topic-options" value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value })} placeholder="e.g. Social Media" />
          <datalist id="topic-options">
            {topics.map((t) => <option key={t.id} value={t.name} />)}
          </datalist>
        </Field>
        <Field label="Main question">
          <TextInput value={draft.mainQuestion} onChange={(e) => setDraft({ ...draft, mainQuestion: e.target.value })} placeholder="Is social media helping us connect or making us lonely?" />
        </Field>
        <Field label="Session goal">
          <TextInput value={draft.sessionGoal} onChange={(e) => setDraft({ ...draft, sessionGoal: e.target.value })} />
        </Field>
        <Field label="Main activity">
          <TextInput value={draft.mainActivity} onChange={(e) => setDraft({ ...draft, mainActivity: e.target.value })} placeholder="Agree/disagree table debate" />
        </Field>
        <Field label="Beginner-friendly question">
          <TextInput value={draft.beginnerQ} onChange={(e) => setDraft({ ...draft, beginnerQ: e.target.value })} />
        </Field>
        <Field label="Intermediate question">
          <TextInput value={draft.intermediateQ} onChange={(e) => setDraft({ ...draft, intermediateQ: e.target.value })} />
        </Field>
        <Field label="Advanced challenge">
          <TextInput value={draft.advancedQ} onChange={(e) => setDraft({ ...draft, advancedQ: e.target.value })} />
        </Field>
        <Field label="Instagram hook">
          <TextInput value={draft.hook} onChange={(e) => setDraft({ ...draft, hook: e.target.value })} placeholder="Can you defend your opinion in English?" />
        </Field>

        {missing.length > 0 && draft.topic && (
          <div style={{ fontSize: 12, color: "#B5563B", marginBottom: 10 }}>Not ready yet — still needs {missing.join(", ")}.</div>
        )}

        <PrimaryButton onClick={save} disabled={!draft.topic.trim()} style={{ width: "100%", justifyContent: "center" }}>
          <Icon size={16}>＋</Icon> Save concept
        </PrimaryButton>
      </Section>

      <Section title="Saved concepts">
        {concepts.length === 0 && <EmptyState text="No session concepts yet. Build one above from an approved topic." />}
        {concepts.map((c) => {
          const isOpen = expanded === c.id;
          return (
            <div key={c.id} style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 17, fontWeight: 600 }}>{c.topic}</div>
              {c.mainQuestion && <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>{c.mainQuestion}</div>}
              <button onClick={() => setExpanded(isOpen ? null : c.id)} style={{ background: "none", border: "none", padding: 0, marginTop: 10, color: MUTED, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
                {isOpen ? "Hide" : "Show"} <Icon size={12}>{isOpen ? "▴" : "▾"}</Icon>
              </button>
              {isOpen && (
                <div style={{ marginTop: 10, borderTop: `1px solid ${LINE}`, paddingTop: 10, fontSize: 13, lineHeight: 1.6 }}>
                  {c.sessionGoal && <DetailRow label="Session goal" value={c.sessionGoal} />}
                  {c.mainActivity && <DetailRow label="Main activity" value={c.mainActivity} />}
                  {c.beginnerQ && <DetailRow label="Beginner" value={c.beginnerQ} />}
                  {c.intermediateQ && <DetailRow label="Intermediate" value={c.intermediateQ} />}
                  {c.advancedQ && <DetailRow label="Advanced" value={c.advancedQ} />}
                  {c.hook && <DetailRow label="Instagram hook" value={c.hook} />}
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <GhostButton onClick={() => setDraft(c)}>Edit</GhostButton>
                    <GhostButton onClick={() => remove(c.id)} style={{ color: "#B5563B", borderColor: "#EAD3CB" }}>
                      <Icon size={13}>🗑</Icon> Remove
                    </GhostButton>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Section>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tab: Monthly calendar builder                                        */
/* ---------------------------------------------------------------------- */
function blankWeek(track) { return { track, topic: "", goal: "", activity: "", hook: "", owner: "" }; }

function CalendarTab({ calendars, setCalendars }) {
  const blankCal = () => ({ id: null, month: "", mainGoal: "", weeks: TRACKS.map((t) => blankWeek(t.name)), fifthWeek: "" });
  const [draft, setDraft] = useState(blankCal());
  const [expanded, setExpanded] = useState(null);

  function updateWeek(i, patch) {
    setDraft({ ...draft, weeks: draft.weeks.map((w, idx) => (idx === i ? { ...w, ...patch } : w)) });
  }
  function save() {
    if (!draft.month.trim()) return;
    const next = draft.id ? calendars.map((c) => (c.id === draft.id ? draft : c)) : [...calendars, { ...draft, id: uid() }];
    setCalendars(next);
    setDraft(blankCal());
  }
  function remove(id) { setCalendars(calendars.filter((c) => c.id !== id)); }

  return (
    <div>
      <Section eyebrow="Chosen monthly, not week by week" title="Monthly Calendar">
        <Field label="Month">
          <TextInput value={draft.month} onChange={(e) => setDraft({ ...draft, month: e.target.value })} placeholder="e.g. August 2026" />
        </Field>
        <Field label="Main goal of the month">
          <TextInput value={draft.mainGoal} onChange={(e) => setDraft({ ...draft, mainGoal: e.target.value })} />
        </Field>

        {draft.weeks.map((w, i) => (
          <div key={i} style={{ border: `1px solid ${LINE}`, borderRadius: 12, padding: 14, marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: trackColor(w.track) }} />
              <span style={{ fontSize: 13, fontWeight: 700 }}>Week {i + 1}</span>
            </div>
            <Field label="Track">
              <Select value={w.track} onChange={(e) => updateWeek(i, { track: e.target.value })} options={TRACKS.map((t) => t.name)} />
            </Field>
            <Field label="Topic"><TextInput value={w.topic} onChange={(e) => updateWeek(i, { topic: e.target.value })} /></Field>
            <Field label="Session goal"><TextInput value={w.goal} onChange={(e) => updateWeek(i, { goal: e.target.value })} /></Field>
            <Field label="Main activity"><TextInput value={w.activity} onChange={(e) => updateWeek(i, { activity: e.target.value })} /></Field>
            <Field label="Marketing hook"><TextInput value={w.hook} onChange={(e) => updateWeek(i, { hook: e.target.value })} /></Field>
            <Field label="Content owner"><TextInput value={w.owner} onChange={(e) => updateWeek(i, { owner: e.target.value })} /></Field>
          </div>
        ))}

        <Field label="Fifth Tuesday? (optional special format)">
          <Select value={draft.fifthWeek} onChange={(e) => setDraft({ ...draft, fifthWeek: e.target.value })} options={FIFTH_WEEK_FORMATS} placeholder="None this month" />
        </Field>

        <PrimaryButton onClick={save} disabled={!draft.month.trim()} style={{ width: "100%", justifyContent: "center" }}>
          <Icon size={16}>＋</Icon> Save calendar
        </PrimaryButton>
      </Section>

      <Section title="Saved calendars">
        {calendars.length === 0 && <EmptyState text="No monthly calendar yet. Build one above once each track has an approved topic." />}
        {calendars.map((c) => {
          const isOpen = expanded === c.id;
          return (
            <div key={c.id} style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, fontWeight: 600 }}>{c.month}</div>
              {c.mainGoal && <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>{c.mainGoal}</div>}
              <button onClick={() => setExpanded(isOpen ? null : c.id)} style={{ background: "none", border: "none", padding: 0, marginTop: 10, color: MUTED, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
                {isOpen ? "Hide weeks" : "Show weeks"} <Icon size={12}>{isOpen ? "▴" : "▾"}</Icon>
              </button>
              {isOpen && (
                <div style={{ marginTop: 10, borderTop: `1px solid ${LINE}`, paddingTop: 10 }}>
                  {c.weeks.map((w, i) => (
                    <div key={i} style={{ marginBottom: 10, paddingLeft: 10, borderLeft: `3px solid ${trackColor(w.track)}` }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: trackColor(w.track), textTransform: "uppercase" }}>Week {i + 1} · {w.track}</div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{w.topic || "—"}</div>
                      {w.goal && <div style={{ fontSize: 13, color: MUTED }}>{w.goal}</div>}
                      {w.activity && <div style={{ fontSize: 13 }}>Activity: {w.activity}</div>}
                      {w.hook && <div style={{ fontSize: 13, fontStyle: "italic" }}>"{w.hook}"</div>}
                      {w.owner && <div style={{ fontSize: 12, color: MUTED }}>Owner: {w.owner}</div>}
                    </div>
                  ))}
                  {c.fifthWeek && <div style={{ fontSize: 13, marginTop: 8 }}><strong>5th Tuesday:</strong> {c.fifthWeek}</div>}
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <GhostButton onClick={() => setDraft(c)}>Edit</GhostButton>
                    <GhostButton onClick={() => remove(c.id)} style={{ color: "#B5563B", borderColor: "#EAD3CB" }}>
                      <Icon size={13}>🗑</Icon> Remove
                    </GhostButton>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Section>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tab: Approval checklist                                              */
/* ---------------------------------------------------------------------- */
function ChecklistTab() {
  const [topicName, setTopicName] = useState("");
  const [answers, setAnswers] = useState(Array(CHECKLIST_QUESTIONS.length).fill(null));

  const noCount = answers.filter((a) => a === false).length;
  const answeredCount = answers.filter((a) => a !== null).length;
  const verdict = answeredCount < CHECKLIST_QUESTIONS.length ? null
    : noCount > 2 ? { label: "Improve the angle, or choose another topic", color: "#B5563B" }
    : { label: "Approved", color: "#3E7C7B" };

  function toggle(i, val) { const next = [...answers]; next[i] = val; setAnswers(next); }
  function reset() { setTopicName(""); setAnswers(Array(CHECKLIST_QUESTIONS.length).fill(null)); }

  return (
    <Section eyebrow="Approve only if yes to most questions" title="Topic Approval Checklist">
      <Field label="Topic being checked (optional)">
        <TextInput value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="e.g. Football, Teamwork, and Passion" />
      </Field>

      {CHECKLIST_QUESTIONS.map((q, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: i < CHECKLIST_QUESTIONS.length - 1 ? `1px solid ${LINE}` : "none" }}>
          <span style={{ fontSize: 14, flex: 1, paddingRight: 12 }}>{q}</span>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <YesNoButton active={answers[i] === true} onClick={() => toggle(i, true)} label="Yes" color="#3E7C7B" />
            <YesNoButton active={answers[i] === false} onClick={() => toggle(i, false)} label="No" color="#B5563B" />
          </div>
        </div>
      ))}

      <div style={{ marginTop: 16, marginBottom: 12, border: `2px solid ${verdict ? verdict.color : LINE}`, borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
        {verdict ? <span style={{ fontWeight: 700, color: verdict.color }}>{verdict.label}</span>
          : <span style={{ color: MUTED, fontSize: 13 }}>{answeredCount}/{CHECKLIST_QUESTIONS.length} answered — answer all to see the verdict</span>}
      </div>

      <GhostButton onClick={reset} style={{ width: "100%", justifyContent: "center" }}>Reset checklist</GhostButton>
    </Section>
  );
}

/* ---------------------------------------------------------------------- */
/*  App shell                                                             */
/* ---------------------------------------------------------------------- */
const NAV = [
  { key: "bank", label: "Bank", icon: "📚" },
  { key: "score", label: "Score", icon: "🏷️" },
  { key: "concept", label: "Concept", icon: "📝" },
  { key: "calendar", label: "Calendar", icon: "📅" },
  { key: "checklist", label: "Checklist", icon: "✅" },
];

function App() {
  const [tab, setTab] = useState("bank");
  const [loaded, setLoaded] = useState(false);
  const [topics, setTopicsState] = useState([]);
  const [concepts, setConceptsState] = useState([]);
  const [calendars, setCalendarsState] = useState([]);
  const isShared = window.APP_STORAGE.isShared;

  useEffect(() => {
    (async () => {
      const state = await window.APP_STORAGE.loadAll();
      setTopicsState(state.topics || []);
      setConceptsState(state.concepts || []);
      setCalendarsState(state.calendars || []);
      setLoaded(true);
    })();
  }, []);

  // Persist whenever any array changes, once initial load has finished.
  useEffect(() => {
    if (!loaded) return;
    window.APP_STORAGE.saveAll({ topics, concepts, calendars });
  }, [topics, concepts, calendars, loaded]);

  return (
    <div style={{ background: PAPER, minHeight: "100vh", fontFamily: "Inter, sans-serif", color: INK }}>
      <div style={{ position: "sticky", top: 0, background: PAPER, zIndex: 10, borderBottom: `1px solid ${LINE}`, padding: "18px 18px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
          <Icon size={13}>👥</Icon> {isShared ? "Hub200 · shared with the team" : "Hub200 · saved on this device only"}
        </div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 24, fontWeight: 700 }}>English Meetup Planner</div>
        <div style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>Stop choosing topics randomly. Choose session experiences.</div>
        {!isShared && (
          <div style={{ fontSize: 12, color: "#B5563B", marginTop: 8 }}>
            Not synced across phones yet — add JSONBin keys in config.js to share this with the team.
          </div>
        )}
      </div>

      <div style={{ padding: "18px 16px 100px", maxWidth: 520, margin: "0 auto" }}>
        {!loaded ? (
          <div style={{ color: MUTED, fontSize: 14, textAlign: "center", padding: "40px 0" }}>Loading topic bank…</div>
        ) : (
          <>
            {tab === "bank" && <TopicBank topics={topics} setTopics={setTopicsState} />}
            {tab === "score" && <ScoreTab topics={topics} setTopics={setTopicsState} />}
            {tab === "concept" && <ConceptTab concepts={concepts} setConcepts={setConceptsState} topics={topics} />}
            {tab === "calendar" && <CalendarTab calendars={calendars} setCalendars={setCalendarsState} />}
            {tab === "checklist" && <ChecklistTab />}
          </>
        )}
      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#FFFFFF", borderTop: `1px solid ${LINE}`, display: "flex", padding: "8px 6px calc(8px + env(safe-area-inset-bottom))" }}>
        {NAV.map((n) => {
          const active = tab === n.key;
          return (
            <button key={n.key} onClick={() => setTab(n.key)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 2px", cursor: "pointer", color: active ? INK : "#B9BDAF" }}>
              <Icon size={20}>{n.icon}</Icon>
              <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>{n.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
