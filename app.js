const PAL = [
  "#e84393",
  "#0984e3",
  "#d63031",
  "#e67e22",
  "#00b894",
  "#0097a7",
  "#6c5ce7",
  "#a0522d",
  "#f39c12",
  "#27ae60",
  "#fd79a8",
  "#636e72",
];
const LA = "A-Za-zÀ-ÿ",
  GE = "\u10A0-\u10FF";
const $ = (s) => document.querySelector(s),
  st = $("#stage");
let bk = 0,
  sel = new Set([0]),
  mode = 0;
const sh = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const short = (s) => s.replace(/\s*\([^)]*,[^)]*,[^)]*\)/g, "");
/* clean text for exercises: no Spanish inside Georgian answers, no hints in notes */
const kaQ = (k) => {
  let s = k.replace(
    new RegExp(`\\s*\\([^()]*(?:[${LA}]|მაგ\\.|შეადარე)[^()]*\\)`, "g"),
    "",
  );
  if (new RegExp(`[${GE}]`).test(s))
    s = s.replace(new RegExp(`[¿¡]*[${LA}][^${GE}]*`, "g"), "");
  s = s.replace(/\s+/g, " ").replace(/^[\s,;:\/\-–—]+|[\s,;:\/\-–—]+$/g, "");
  return s || k.trim();
};
const esQ = (s) =>
  short(s)
    .replace(new RegExp(`\\s*\\([^()]*[${GE}][^()]*\\)`, "g"), "")
    .replace(/\s*\([^()]*\/[^()]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
const head = (s) =>
  esQ(s)
    .replace(/\(.*?\)/g, "")
    .split("/")[0]
    .trim()
    .toLowerCase()
    .replace(/^[¿¡]+|[?!.…:,]+$/g, "");
const say = (t) => {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(esQ(t).replace(/\(.*?\)/g, ""));
    u.lang = "es-ES";
    speechSynthesis.speak(u);
  } catch (e) {}
};
const fit = (s, ref) => {
  const i = s.search(/[A-Za-zÀ-ÿ]/),
    R = ref.search(/[A-Za-zÀ-ÿ]/);
  if (i < 0) return s;
  const up = R >= 0 && ref[R] !== ref[R].toLowerCase();
  return (
    s.slice(0, i) +
    (up ? s[i].toUpperCase() : s[i].toLowerCase()) +
    s.slice(i + 1)
  );
};
const geo = (s) => /[\u10A0-\u10FF]/.test(s);
const cls = (x) => {
  const e = x.qe,
    h = head(x.es);
  return /\d/.test(e)
    ? "d"
    : /^¿/.test(e)
      ? "q"
      : /^¡/.test(e)
        ? "x"
        : /^\S+(ar|er|ir|ír|arse|erse|irse)$/.test(h)
          ? "v"
          : h.split(/\s+/).length > 2
            ? "p"
            : "n";
};
const blockAll = () =>
  B[bk].s.flatMap((s, i) =>
    s.w.map((w) => ({
      es: w[0],
      ka: w[1],
      e: w[2] || "",
      si: i,
      qe: esQ(w[0]),
      qk: kaQ(w[1]),
    })),
  );
const pool = () => blockAll().filter((x) => sel.has(x.si));
const okq = (x) => x.ka && x.qk && x.qe;
const el = (t, c, x, f) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  if (f) e.onclick = f;
  return e;
};
const put = (...n) => st.replaceChildren(...n);
const W = (x, c) => el("div", "w" + (x.length > 38 ? " l" : ""), x, c);
const stars = (r) => "⭐".repeat(r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1);
function session(items, size, run) {
  let Q = sh(items);
  const total = items.length;
  let round = 0;
  const next = () => {
    if (!Q.length)
      return put(
        el("div", "big", "🏁"),
        el("div", "w", "ყველა სიტყვა გავიარეთ! 🎉"),
        el("p", "inf", total + " ერთეული"),
        el("button", "opt", "🔁 თავიდან", go),
      );
    const ch = Q.splice(0, size);
    round++;
    run(ch, round, (r, line, wrong) => {
      Q.push(...wrong);
      put(
        el("div", "big", stars(r)),
        el(
          "div",
          "w",
          r >= 0.8
            ? "შესანიშნავია! 🏆"
            : r >= 0.5
              ? "კარგია! 👏"
              : "არაუშავს, ვივარჯიშოთ! 💪",
        ),
        el("p", "inf", `${line} · დარჩა: ${Q.length}`),
        el(
          "button",
          "opt",
          Q.length ? "▶ შემდეგი რაუნდი" : "🏁 დასრულება",
          next,
        ),
      );
    });
  };
  next();
}
function cards() {
  let L = pool(),
    i = 0,
    f = 0,
    dir = 0;
  const c = () => {
    const w = L[i],
      front = dir ? w.qk : w.es,
      back = dir ? w.es : w.ka || "(თარგმანი ფაილში არ არის)";
    const k = el("div", "fc", null, () => {
      f = !f;
      c();
    });
    if (!f) {
      if (dir && w.e) k.append(el("div", "big", w.e));
      k.append(W(front));
    } else {
      k.append(W(back));
      if (w.e && !dir) k.append(el("div", "big", w.e));
    }
    const n = el("div", "nav");
    n.append(
      el("button", "opt", "◀", () => {
        i = (i + L.length - 1) % L.length;
        f = 0;
        c();
      }),
      el("button", "opt", "🔊", () => say(w.es)),
      el("button", "opt", "🔀", () => {
        L = sh(L);
        i = 0;
        f = 0;
        c();
      }),
      el("button", "opt", dir ? "KA→ES" : "ES→KA", () => {
        dir = 1 - dir;
        f = 0;
        c();
      }),
      el("button", "opt", "▶", () => {
        i = (i + 1) % L.length;
        f = 0;
        c();
      }),
    );
    put(el("p", "inf", `${i + 1}/${L.length} · დააჭირე ბარათს 👆`), k, n);
  };
  c();
}
function distract(w, r) {
  const tx = (x) => (r ? fit(x.qe, w.qe) : x.qk),
    c0 = tx(w),
    hw = head(w.es);
  const sc = (x) =>
    (geo(x.ka) == geo(w.ka) ? 0 : 5000) +
    (cls(x) == cls(w) ? 0 : 1000) +
    Math.abs(tx(x).length - c0.length) +
    Math.random() * 6 +
    (x.si == w.si ? 0 : 2);
  const seen = new Set([c0]),
    out = [];
  blockAll()
    .filter((x) => okq(x) && x.qk !== w.qk && tx(x) !== c0 && head(x.es) !== hw)
    .map((x) => [sc(x), x])
    .sort((a, b) => a[0] - b[0])
    .forEach(([_, x]) => {
      if (out.length < 3 && !seen.has(tx(x))) {
        seen.add(tx(x));
        out.push(x);
      }
    });
  return out;
}
function quiz() {
  session(pool().filter(okq), 10, (ch, rd, done) => {
    let i = 0,
      sc = 0,
      k = 0,
      wr = [];
    const q = () => {
      if (i >= ch.length) return done(sc / ch.length, `${sc}/${ch.length}`, wr);
      const w = ch[i],
        r = Math.random() < 0.5,
        tx = (x) => (r ? fit(x.qe, w.qe) : x.qk);
      let lock = 0;
      const o = sh([w, ...distract(w, r)]).map((x) => {
        const b = el("button", "opt", tx(x));
        b.onclick = () => {
          if (lock) return;
          lock = 1;
          say(w.es);
          if (x === w) {
            b.classList.add("ok");
            sc++;
            k++;
          } else {
            b.classList.add("no");
            k = 0;
            wr.push(w);
            [...st.querySelectorAll(".opt")]
              .find((z) => z.textContent === tx(w))
              .classList.add("ok");
          }
          setTimeout(() => {
            i++;
            q();
          }, 1200);
        };
        return b;
      });
      put(
        el(
          "p",
          "inf",
          `რაუნდი ${rd} · ${i + 1}/${ch.length} · ⭐ ${sc}${k > 2 ? " 🔥" + k : ""}`,
        ),
        ...(r && w.e ? [el("div", "big", w.e)] : []),
        r ? W(w.qk) : W(w.qe, () => say(w.es)),
        ...o,
      );
    };
    q();
  });
}
function mem() {
  session(pool().filter(okq), 6, (L0, rd, done) => {
    const sk = new Set(),
      L = [],
      dup = [];
    L0.forEach((w) => {
      if (sk.has(w.qk) || sk.has(w.qe)) {
        dup.push(w);
      } else {
        sk.add(w.qk);
        sk.add(w.qe);
        L.push(w);
      }
    });
    let open = [],
      moves = 0,
      found = 0,
      busy = 0;
    const inf = el("p", "inf", `რაუნდი ${rd} · 🃏 0`),
      g = el("div", "grid");
    sh(
      L.flatMap((w) => [
        { w, t: w.qe, a: 1 },
        { w, t: w.qk },
      ]),
    ).forEach((c) => {
      const b = el("div", "mc", "❓", () => {
        if (busy || b.classList.contains("up") || b.classList.contains("done"))
          return;
        b.classList.add("up");
        b.textContent = c.t;
        if (c.a) say(c.w.es);
        open.push([b, c]);
        if (open.length == 2) {
          moves++;
          inf.textContent = `რაუნდი ${rd} · 🃏 ${moves}`;
          const [[b1, c1], [b2, c2]] = open;
          open = [];
          if (c1.w === c2.w) {
            b1.className = b2.className = "mc done";
            if (++found == L.length)
              setTimeout(
                () =>
                  done(
                    Math.min(1, (L.length * 1.5) / moves),
                    `სვლები: ${moves}`,
                    dup,
                  ),
                700,
              );
          } else {
            busy = 1;
            setTimeout(() => {
              [b1, b2].forEach((x) => {
                x.className = "mc";
                x.textContent = "❓";
              });
              busy = 0;
            }, 1000);
          }
        }
      });
      g.append(b);
    });
    put(inf, g);
  });
}
function spell() {
  const sk = new Set(),
    it = pool()
      .filter((x) => okq(x) && /^[a-záéíóúñü]{3,13}$/.test(head(x.es)))
      .filter((x) => !sk.has(head(x.es)) && sk.add(head(x.es)));
  if (!it.length)
    return put(
      el(
        "p",
        "inf",
        "ამ არჩევანში ერთსიტყვიანი სიტყვები არაა — აირჩიე სხვა თემა",
      ),
    );
  session(it, 8, (ch, rd, done) => {
    let i = 0,
      s = 0,
      wr = [];
    const q = () => {
      if (i >= ch.length) return done(s / ch.length, `${s}/${ch.length}`, wr);
      const w = ch[i],
        h = head(w.es),
        T = sh([...h]);
      let a = [],
        bad = 0,
        lock = 0;
      const d = () => {
        const sl = el("div", "row"),
          tl = el("div", "row");
        T.forEach((_, k) =>
          sl.append(
            k < a.length
              ? el("span", "t s", T[a[k]], () => {
                  if (!lock) {
                    a.splice(k, 1);
                    d();
                  }
                })
              : el("span", "t s", "_"),
          ),
        );
        T.forEach((c, j) =>
          tl.append(
            el("span", "t" + (a.includes(j) ? " x" : ""), c, () => {
              if (lock) return;
              a.push(j);
              if (a.length < T.length) return d();
              const ok = a.map((x) => T[x]).join("") === h;
              d();
              lock = 1;
              const r = st.querySelectorAll(".row")[0];
              if (ok) {
                r.querySelectorAll(".t").forEach((x) => x.classList.add("ok"));
                say(h);
                if (!bad) s++;
                else wr.push(w);
                setTimeout(() => {
                  i++;
                  q();
                }, 1100);
              } else {
                bad = 1;
                r.classList.add("shake");
                r.querySelectorAll(".t").forEach((x) => x.classList.add("no"));
                setTimeout(() => {
                  a = [];
                  lock = 0;
                  d();
                }, 700);
              }
            }),
          ),
        );
        put(
          el("p", "inf", `რაუნდი ${rd} · ${i + 1}/${ch.length} · ⭐ ${s}`),
          ...(w.e ? [el("div", "big", w.e)] : []),
          W(w.qk),
          sl,
          tl,
          el("button", "opt", "🔊", () => say(h)),
          el("button", "opt", "⏭️ გამოტოვება", () => {
            wr.push(w);
            i++;
            q();
          }),
        );
      };
      d();
    };
    q();
  });
}
const go = () => [cards, quiz, mem, spell][mode]();
function draw() {
  const tb = $("#tabs");
  tb.replaceChildren();
  B.forEach((b, i) => {
    const x = el("button", i == bk ? "on" : "", `${b.t} · ${b.sub}`, () => {
      bk = i;
      sel = new Set([0]);
      draw();
      go();
    });
    x.style.setProperty("--c", b.c);
    tb.append(x);
  });
  const c = $("#chips");
  c.replaceChildren();
  const S = B[bk].s,
    n = S.reduce((a, s) => a + s.w.length, 0);
  const a = el(
    "button",
    "chip" + (sel.size == S.length ? " on" : ""),
    `🌈 მთელი ბლოკი (${n})`,
    () => {
      sel = new Set(sel.size == S.length ? [0] : S.keys());
      draw();
      go();
    },
  );
  a.style.setProperty("--c", "#6c5ce7");
  c.append(a);
  S.forEach((t, i) => {
    const b = el(
      "button",
      "chip" + (sel.has(i) ? " on" : ""),
      `${t.n} (${t.w.length})`,
      () => {
        sel.has(i) ? sel.size > 1 && sel.delete(i) : sel.add(i);
        draw();
        go();
      },
    );
    b.style.setProperty("--c", PAL[i % PAL.length]);
    c.append(b);
  });
  const m = $("#modes");
  m.replaceChildren();
  ["🃏 ბარათები", "🎯 ქვიზი", "🧩 მეხსიერება", "✍️ ასოები"].forEach((n, i) =>
    m.append(
      el("button", i == mode ? "on" : "", n, () => {
        mode = i;
        draw();
        go();
      }),
    ),
  );
}
draw();
go();
