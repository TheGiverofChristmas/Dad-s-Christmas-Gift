(() => {
  const storageKey = "vice-city-case-progress-v1";
  const cluePages = ["clue-1.html", "clue-2.html", "clue-3.html", "clue-4.html", "clue-5.html"];
  let saved = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (parsed && typeof parsed === "object") saved = parsed;
  } catch { saved = {}; }
  let step = Number.isInteger(saved.step) ? Math.min(Math.max(saved.step, 0), cluePages.length) : 0;
  let started = saved.started === true;
  const store = () => {
    try { localStorage.setItem(storageKey, JSON.stringify({ step, started })); } catch { /* The case remains usable without persistence. */ }
  };

  const page = document.body.dataset.page || "home";
  const clueIndex = page.startsWith("clue") ? Number(page.split("-")[1]) - 1 : -1;

  if (started && clueIndex >= 0 && clueIndex > step) {
    window.location.replace(cluePages[Math.min(step, cluePages.length - 1)]);
  } else if (!started && clueIndex >= 0) {
    window.location.replace("index.html");
  } else if (page === "final" && (!started || step < cluePages.length)) {
    window.location.replace(started ? cluePages[Math.min(step, cluePages.length - 1)] : "index.html");
  }

  const progress = document.querySelector(".progress");
  if (progress) {
    progress.setAttribute("aria-label", `${step} of ${cluePages.length} clues solved`);
    cluePages.forEach((path, index) => {
      const button = progress.querySelector(`[data-clue="${index + 1}"]`);
      if (!button) return;
      button.classList.toggle("done", index < step);
      button.classList.toggle("current", index === clueIndex);
      button.disabled = !started || index > step;
      button.setAttribute("aria-label", `Clue ${index + 1}${index < step ? ", solved" : index === clueIndex ? ", current" : ", locked"}`);
      button.addEventListener("click", () => {
        if (!button.disabled) window.location.href = path;
      });
    });
  }

  document.querySelectorAll(".restart").forEach(button => {
    button.addEventListener("click", () => {
      step = 0;
      started = false;
      store();
      window.location.href = "index.html";
    });
  });

  const begin = document.getElementById("begin");
  if (begin) {
    if (started) {
      begin.textContent = step === cluePages.length ? "View the surprise" : "Continue the case";
    }
    begin.addEventListener("click", () => {
      if (!started) {
        started = true;
        step = 0;
        store();
      }
      window.location.href = step === cluePages.length ? "final.html" : cluePages[step];
    });
  }

  const hintButton = document.querySelector("[data-hint-toggle]");
  if (hintButton) {
    hintButton.addEventListener("click", () => {
      const hint = document.querySelector("[data-hint]");
      const isHidden = hint.hidden;
      hint.hidden = !isHidden;
      hintButton.textContent = isHidden ? "Hide hint" : "Need a hint?";
    });
  }

  const form = document.getElementById("answer-form");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const input = document.getElementById("answer");
      const feedback = document.getElementById("feedback");
      const guess = input.value.trim().toUpperCase().replace(/\s+/g, " ");
      const answers = (form.dataset.answers || form.dataset.answer).split("|").map(answer => answer.trim().toUpperCase().replace(/\s+/g, " "));
      if (answers.includes(guess)) {
        step = Math.max(step, clueIndex + 1);
        started = true;
        store();
        const nextPage = clueIndex + 1 < cluePages.length ? cluePages[clueIndex + 1] : "final.html";
        const completionDialog = document.createElement("dialog");
        completionDialog.className = "success-dialog";
        completionDialog.setAttribute("aria-labelledby", "completion-title");
        completionDialog.setAttribute("aria-describedby", "completion-message");

        const title = document.createElement("h2");
        title.id = "completion-title";
        title.textContent = clueIndex + 1 < cluePages.length ? "Clue solved!" : "Case closed!";

        const message = document.createElement("p");
        message.id = "completion-message";
        message.textContent = clueIndex + 1 < cluePages.length
          ? "Correct. You’ve uncovered the next piece of the case."
          : "Correct. You’ve solved every clue. The surprise is ready.";

        const proceed = document.createElement("button");
        proceed.className = "button";
        proceed.type = "button";
        proceed.textContent = clueIndex + 1 < cluePages.length ? "Proceed to next clue" : "Reveal the surprise";
        proceed.addEventListener("click", () => {
          window.location.href = nextPage;
        });

        completionDialog.append(title, message, proceed);
        document.body.append(completionDialog);
        completionDialog.showModal();
      } else {
        feedback.textContent = "Not quite. Look over the evidence and give it another shot.";
        input.focus();
      }
    });
  }
})();
