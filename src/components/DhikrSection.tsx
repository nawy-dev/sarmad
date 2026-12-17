import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { TASBIH_PHRASES } from "../data/dhikr";

const STORAGE_KEY = "sarmad-dhikr-v1";
type Goal = 33 | 100 | 0; // 0 = مفتوح

type StoredState = {
  phraseId: string;
  goal: Goal;
  count: number;
  day: string;
};

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function defaultState(): StoredState {
  return {
    phraseId: TASBIH_PHRASES[0].id,
    goal: 33,
    count: 0,
    day: todayKey(),
  };
}

function loadState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const base = defaultState();
    const sameDay = parsed.day === base.day;
    return {
      phraseId:
        typeof parsed.phraseId === "string" &&
        TASBIH_PHRASES.some((phrase) => phrase.id === parsed.phraseId)
          ? parsed.phraseId
          : base.phraseId,
      goal: parsed.goal === 100 || parsed.goal === 0 ? parsed.goal : 33,
      count: sameDay && typeof parsed.count === "number" ? Math.max(0, parsed.count) : 0,
      day: base.day,
    };
  } catch {
    return defaultState();
  }
}

function toArabicNumber(value: number): string {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

export function DhikrSection() {
  const [state, setState] = useState<StoredState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // التخزين المحلي اختياري؛ الذكر يعمل بدونه.
    }
  }, [state]);

  const phrase = useMemo(
    () => TASBIH_PHRASES.find((item) => item.id === state.phraseId) ?? TASBIH_PHRASES[0],
    [state.phraseId],
  );
  const goalReached = state.goal > 0 && state.count >= state.goal;
  const progressPercent =
    state.goal > 0 ? Math.min(100, (state.count / state.goal) * 100) : 0;

  function tapTasbih() {
    setState((prev) => {
      const next = prev.count + 1;
      if (prev.goal > 0 && next === prev.goal && "vibrate" in navigator) {
        navigator.vibrate(60);
      }
      return { ...prev, count: next, day: todayKey() };
    });
  }


  return (
    <section className="dhikr-section" id="dhikr" aria-labelledby="dhikr-heading">
      <header className="reading-section-heading">
        <h2 id="dhikr-heading">ذكر</h2>
        <span className="quran-reference">سبحة</span>
      </header>
      <p className="dhikr-intro">لو ناوي على ذكر… خلّيه عادة. عدّك محفوظ على جهازك، ويعمل دون اتصال بعد أول زيارة.</p>

      <div className="tasbih-phrases" role="group" aria-label="اختيار الذكر">
        {TASBIH_PHRASES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === phrase.id ? "dhikr-chip dhikr-chip--active" : "dhikr-chip"}
            aria-pressed={item.id === phrase.id}
            onClick={() => setState((prev) => ({ ...prev, phraseId: item.id, count: 0 }))}
          >
            {item.text}
          </button>
        ))}
      </div>

      <div className="tasbih-goals" role="group" aria-label="هدف العدّ">
        {([33, 100, 0] as Goal[]).map((goal) => (
          <button
            key={goal}
            type="button"
            className={state.goal === goal ? "dhikr-chip dhikr-chip--active" : "dhikr-chip"}
            aria-pressed={state.goal === goal}
            onClick={() => setState((prev) => ({ ...prev, goal }))}
          >
            {goal === 0 ? "مفتوح" : toArabicNumber(goal)}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={`tasbih-button${goalReached ? " tasbih-button--done" : ""}`}
        onClick={tapTasbih}
        aria-label={`سبحة: ${phrase.text}، العدد ${state.count}`}
        style={{ "--tasbih-progress": `${progressPercent}%` } as React.CSSProperties}
      >
        <span className="tasbih-phrase" lang="ar">{phrase.text}</span>
        <span className="tasbih-count">{toArabicNumber(state.count)}</span>
        <span className="tasbih-hint">
          {goalReached
            ? "بلغت هدفك، تقبّل الله"
            : state.goal > 0
              ? `الهدف ${toArabicNumber(state.goal)} · اضغط للعدّ`
              : "اضغط للعدّ"}
        </span>
      </button>
      <div className="tasbih-actions">
        <span className="adhkar-source">{phrase.source}</span>
        <button
          type="button"
          className="dhikr-reset"
          onClick={() => setState((prev) => ({ ...prev, count: 0 }))}
        >
          <RotateCcw size={14} aria-hidden="true" /> تصفير السبحة
        </button>
      </div>

    </section>
  );
}
