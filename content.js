(() => {
  "use strict";

  // The content script is intentionally inert outside the MITS survey area.
  if (!location.pathname.includes("/survey/user")) return;

  const STORE = {
    queue: "mits_assistant_queue",
    index: "mits_assistant_index",
    active: "mits_assistant_active",
    prepared: "mits_assistant_prepared"
  };

  const readQueue = () => {
    try { return JSON.parse(sessionStorage.getItem(STORE.queue) || "[]"); }
    catch { return []; }
  };
  const write = (key, value) => sessionStorage.setItem(key, String(value));
  const removeRun = () => {
    [STORE.queue, STORE.index, STORE.active, STORE.prepared]
      .forEach(key => sessionStorage.removeItem(key));
  };

  function makePanel(id, title, body) {
    document.getElementById(id)?.remove();
    const panel = document.createElement("section");
    panel.id = id;
    panel.innerHTML = `<h2>${title}</h2><div class="mits-body">${body}</div>`;
    document.body.appendChild(panel);
    return panel;
  }

  function showNotice(message) {
    const panel = makePanel(
      "mits-assistant-panel",
      "MITS Survey Assistant",
      `<p>${message}</p><button class="mits-secondary" data-action="close">Close</button>`
    );
    panel.querySelector('[data-action="close"]').onclick = () => panel.remove();
  }

  function moveToNext() {
    const queue = readQueue();
    const index = Number(sessionStorage.getItem(STORE.index) || 0);

    if (index >= queue.length) {
      removeRun();
      showNotice("Queue complete. All surveys in this batch have been processed.");
      return;
    }

    write(STORE.index, index + 1);
    location.assign(queue[index]);
  }

  function radioGroups() {
    const groups = new Map();
    document.querySelectorAll('input[type="radio"]').forEach((radio, i) => {
      const key = radio.name || `unnamed_${i}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(radio);
    });
    return groups;
  }

  function optionText(radio) {
    const labels = Array.from(radio.labels || [])
      .map(label => label.innerText || label.textContent || "")
      .join(" ").trim();
    return labels || radio.parentElement?.innerText || "";
  }

  function prepareAnswers() {
    const groups = radioGroups();
    if (!groups.size) {
      write(STORE.active, "false");
      showNotice("No radio-button questions were detected. The batch has been paused.");
      return false;
    }

    let selectedCount = 0;
    for (const radios of groups.values()) {
      const options = radios.map(radio => ({ radio, text: optionText(radio) }));
      const neutral = options.find(option => /\bneutral\b/i.test(option.text));
      const middleIndex = Math.floor((options.length - 1) / 2);
      const chosen = neutral || options[middleIndex];
      if (chosen && !chosen.radio.checked) chosen.radio.click();
      selectedCount++;
    }

    write(STORE.prepared, location.pathname.split("/").pop());
    showReview(selectedCount);
    return true;
  }

  function showReview(questionCount) {
    const existing = document.getElementById("mits-assistant-confirm");
    existing?.remove();

    const panel = makePanel(
      "mits-assistant-confirm",
      "Review this survey",
      `<p>Preselected answers for <strong>${questionCount}</strong> question group(s), preferring an option labelled “Neutral” and otherwise the middle option.</p>
       <p><strong>Check every answer on the page.</strong> Nothing will be submitted until you confirm below.</p>
       <p class="mits-small">If any selection is inaccurate, change it on the page before continuing.</p>
       <button class="mits-primary" data-action="submit">Confirm and submit</button>
       <button class="mits-secondary" data-action="pause">Pause batch</button>`
    );

    panel.querySelector('[data-action="submit"]').onclick = () => {
      const submit = document.querySelector('button[type="submit"][name="yt0"], input[type="submit"][name="yt0"], button[type="submit"]');
      if (!submit) {
        write(STORE.active, "false");
        showNotice("Submit control not found. The batch has been paused; no submission was attempted.");
        return;
      }

      // Advance only after the user explicitly confirms this page.
      panel.remove();
      submit.click();

      // If the portal stays on this page after submit, stop rather than risk a duplicate.
      window.setTimeout(() => {
        if (location.pathname.includes("/survey/user/answer/")) {
          write(STORE.active, "false");
          showNotice("The page did not navigate after submission. Automation paused to avoid a duplicate submission. Check the portal's submission status.");
        }
      }, 3500);
    };

    panel.querySelector('[data-action="pause"]').onclick = () => {
      write(STORE.active, "false");
      panel.remove();
      showNotice("Batch paused. Your current selections have not been submitted.");
    };
  }

  function processAnswerPage() {
    if (sessionStorage.getItem(STORE.active) !== "true") return;
    const surveyId = location.pathname.split("/").pop();
    if (sessionStorage.getItem(STORE.prepared) === surveyId) {
      write(STORE.active, "false");
      showNotice("This survey was already prepared in this tab. Batch paused to prevent duplicate handling.");
      return;
    }
    prepareAnswers();
  }

  function startBatch() {
    const links = [...document.querySelectorAll('a[href*="/survey/user/answer/"]')];
    const queue = [...new Set(links.map(link => link.href))];

    if (!queue.length) {
      showNotice("No survey links were found on this page.");
      return;
    }

    const panel = makePanel(
      "mits-assistant-panel",
      "Start survey batch?",
      `<p>Found <strong>${queue.length}</strong> survey link(s).</p>
       <p>The extension will preselect Neutral/middle options on each survey, then wait for your review and confirmation before submission.</p>
       <button class="mits-primary" data-action="start">Start batch</button>
       <button class="mits-secondary" data-action="cancel">Cancel</button>`
    );

    panel.querySelector('[data-action="start"]').onclick = () => {
      sessionStorage.setItem(STORE.queue, JSON.stringify(queue));
      write(STORE.index, 0);
      write(STORE.active, "true");
      sessionStorage.removeItem(STORE.prepared);
      panel.remove();
      moveToNext();
    };
    panel.querySelector('[data-action="cancel"]').onclick = () => panel.remove();
  }

  if (/\/survey\/user\/answer\//.test(location.pathname)) {
    processAnswerPage();
    return;
  }

  if (sessionStorage.getItem(STORE.active) === "true") {
    // A list page may be revisited during navigation; continue the existing queue.
    window.setTimeout(moveToNext, 700);
    return;
  }

  if (document.getElementById("mits-assistant-launcher")) return;
  const launcher = document.createElement("button");
  launcher.id = "mits-assistant-launcher";
  launcher.type = "button";
  launcher.textContent = "MITS Survey Assistant";
  launcher.addEventListener("click", startBatch);
  document.body.appendChild(launcher);
})();