(() => {
  const $ = (id) => document.getElementById(id);

  const form = $("form");
  const submitBtn = $("submit");
  const errorBox = $("error");
  const bmiLine = $("bmi-line");

  const gauge = document.querySelector(".gauge");
  const needle = $("needle");
  const verdict = $("verdict");
  const verdictLabel = $("verdict-label");
  const verdictSub = $("verdict-sub");
  const probsBox = $("probs");
  const probsList = $("probs-list");

  const MESSAGES = {
    low: "Low premium category. The profile shows relatively little risk.",
    medium: "Medium premium category. The profile shows a moderate level of risk.",
    high: "High premium category. The profile shows a higher level of risk.",
  };

  /* ---------- API status ---------- */
  async function checkHealth() {
    const box = $("status");
    const text = $("status-text");
    try {
      const res = await fetch("/health");
      const data = await res.json();
      if (data.status === "OK" && data.model_loaded) {
        box.className = "status ok";
        text.textContent = `API online · model v${data.version}`;
      } else {
        box.className = "status bad";
        text.textContent = "API up, model not loaded";
      }
    } catch {
      box.className = "status bad";
      text.textContent = "API offline";
    }
  }

  /* ---------- live BMI preview ---------- */
  function updateBmi() {
    const w = parseFloat($("weight").value);
    const h = parseFloat($("height").value);
    if (w > 0 && h > 0) {
      const bmi = w / (h * h);
      bmiLine.innerHTML = `Your BMI is <b>${bmi.toFixed(1)}</b>.`;
    } else {
      bmiLine.textContent = "BMI appears once weight and height are filled in.";
    }
  }
  $("weight").addEventListener("input", updateBmi);
  $("height").addEventListener("input", updateBmi);

  /* ---------- validation ---------- */
  function readForm() {
    const payload = {
      age: parseInt($("age").value, 10),
      weight: parseFloat($("weight").value),
      height: parseFloat($("height").value),
      income_lpa: parseFloat($("income_lpa").value),
      smoker: $("smoker").checked,
      city: $("city").value.trim(),
      occupation: $("occupation").value,
    };

    const bad = [];
    if (!(payload.age > 0 && payload.age < 120)) bad.push("age");
    if (!(payload.weight > 0)) bad.push("weight");
    if (!(payload.height > 0 && payload.height < 2.5)) bad.push("height");
    if (!(payload.income_lpa > 0)) bad.push("income_lpa");
    if (!payload.city) bad.push("city");
    if (!payload.occupation) bad.push("occupation");

    document.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid"));
    bad.forEach((id) => $(id).closest(".field").classList.add("invalid"));

    return { payload, bad };
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  /* FastAPI sends 422 errors as {detail: [{loc, msg}, ...]}, and your 500 handler sends a plain string. */
  function explainError(status, body) {
    if (status === 422 && body && Array.isArray(body.detail)) {
      return body.detail
        .map((d) => `${(d.loc || []).slice(1).join(".") || "input"}: ${d.msg}`)
        .join("  |  ");
    }
    if (typeof body === "string") return body;
    return `Request failed (status ${status}).`;
  }

  /* ---------- rendering ---------- */
  function renderResult(result) {
    const category = String(result.predicted_category);
    const key = category.toLowerCase();
    const probs = result.class_probabilities || {};

    // needle: -60° (low) … 0° (medium) … +60° (high), weighted by the model's probabilities
    const pLow = probs[Object.keys(probs).find((k) => k.toLowerCase() === "low")] || 0;
    const pHigh = probs[Object.keys(probs).find((k) => k.toLowerCase() === "high")] || 0;
    const angle = 60 * (pHigh - pLow);

    gauge.dataset.active = key;
    needle.style.transform = `rotate(${angle}deg)`;

    verdict.className = `verdict ${key}`;
    verdictLabel.textContent = `${category} premium`;
    verdictSub.textContent =
      (MESSAGES[key] || "") + ` Confidence ${(result.confidence * 100).toFixed(1)}%.`;

    // probability bars
    probsList.innerHTML = "";
    const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
    sorted.forEach(([name, p], i) => {
      const li = document.createElement("li");
      li.className = "prob-row" + (i === 0 ? " top" : "");
      li.innerHTML = `
        <span class="name"></span>
        <div class="bar"><i class="${name.toLowerCase()}"></i></div>
        <span class="pct">${(p * 100).toFixed(1)}%</span>`;
      li.querySelector(".name").textContent = name;
      probsList.appendChild(li);
      // animate width on next frame
      requestAnimationFrame(() =>
        requestAnimationFrame(() => (li.querySelector("i").style.width = `${p * 100}%`))
      );
    });
    probsBox.hidden = false;
  }

  /* ---------- submit ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const { payload, bad } = readForm();
    if (bad.length) {
      showError("Some fields are empty or out of range. Check the ones outlined in red.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add("loading");
    submitBtn.querySelector(".label").textContent = "Predicting…";

    try {
      const res = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => null);

      if (!res.ok) {
        showError(explainError(res.status, body));
        return;
      }
      renderResult(body.response);
    } catch {
      showError("Could not reach the API. Is uvicorn running?");
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove("loading");
      submitBtn.querySelector(".label").textContent = "Predict premium category";
    }
  });

  checkHealth();
})();
