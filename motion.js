// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Press: one duck. Press: many ducks. Press: the room turns over
  const H = `<path d="M-60 10Q-84-10-78-34Q-50-20-20-22Q-30-80 14-84Q58-82 54-36Q50-14 56 6Q50 46-4 46T-60 10Z" fill="#ffd400"/><path d="M50-52L92-44L52-26Z" fill="#ff7a1a"/><circle cx="26" cy="-52" r="7" fill="#14213d"/><path d="M-40 2Q-20 26 14 8" stroke="#14213d" stroke-width="6" fill="none" stroke-linecap="round" opacity=".45"/>`, L2 = [[300, 0.27], [120, 0.52], [470, 0.54], [220, 0.56], [390, 0.58], [70, 0.6], [530, 0.62], [310, 0.64], [170, 0.66], [440, 0.68]]; $("dk").innerHTML = L2.map((_, i) => `<g>${H.replaceAll("#ffd400", ["#ffd400", "#ff9ecb", "#ffd400", "#fcfeff"][i % 4])}</g>`).join(""); const E = [...$("dk").children];
  function scene(p) {
    const hit = (a) => { const q = part(p, a, a + 0.04), b = part(p, a + 0.05, a + 0.1); return q * (1 - b); }, f = Math.max(hit(0.21), hit(0.47), hit(0.52), hit(0.57), hit(0.74)), t = part(p, 0.78, 0.9); $("cp").setAttribute("transform", `translate(0 ${Math.max(0, f - 0.4) * 50})`);
    $("fg").setAttribute("transform", `translate(${268 + (1 - f) * 30 + t * 500} ${278 - (1 - f) * 120 + Math.max(0, f - 0.4) * 46 - t * 300}) rotate(${(1 - f) * 6})`); const e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); $("rm").setAttribute("transform", `rotate(${e * 180} 300 300)`);
    E.forEach((el, i) => { const [x, a] = L2[i], q = part(p, a, a + 0.09), y = -90 + q * q * (i ? 560 + (i % 3) * -26 : 420 + 130), b = q >= 1 ? Math.abs(Math.sin((p - a) * 60)) * 14 * (1 - part(p, a + 0.09, a + 0.2)) : 0, s = i ? 0.62 : 0.72, x2 = i ? x : x + part(p, 0.32, 0.36) * -170; el.setAttribute("transform", `translate(${x2} ${y - b - Math.sin(t * Math.PI) * 200}) rotate(${(i % 2 ? 1 : -1) * t * 360}) scale(${i % 2 ? -s : s} ${s})`); });
  }
  const AT = [0, 0.22, 0.48, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
