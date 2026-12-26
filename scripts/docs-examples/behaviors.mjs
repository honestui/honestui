function closeForm(root, signal) {
  root.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement)) return;
    const dialog = event.target.closest("hui-dialog, hui-drawer");
    if (!dialog) return;
    event.preventDefault();
    dialog.removeAttribute("open");
  }, { signal });
}

function reviewProject(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("input", () => { status.textContent = ""; }, { signal });
  form.addEventListener("change", () => { status.textContent = ""; }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(form).get("name");
    const framework = form.querySelector(".hui-select-value")?.textContent?.trim();
    status.textContent = `Ready to create ${name} with ${framework}.`;
  }, { signal });
}

function filterInvoiceStatuses(root, signal) {
  const count = root.querySelector("[data-invoice-filter-count]");
  const clear = root.querySelector("[data-invoice-filter-clear]");
  const statuses = [...root.querySelectorAll("hui-checkbox")];
  if (!count || !clear) return;
  const update = () => {
    const selected = statuses.filter(status => status.hasAttribute("checked")).length;
    count.textContent = selected ? `Filters (${selected})` : "Filters";
  };
  root.addEventListener("change", update, { signal });
  clear.addEventListener("click", () => {
    for (const status of statuses) status.removeAttribute("checked");
    update();
  }, { signal });
}

function reportPhotoAction(root, signal) {
  const status = root.querySelector('[aria-live="polite"]');
  if (!status) return;
  root.addEventListener("click", event => {
    const action = event.target instanceof Element ? event.target.closest("[data-demo-status]") : null;
    if (action) status.textContent = action.getAttribute("data-demo-status");
  }, { signal });
}

function playRecordings(root, signal) {
  const title = root.querySelector("[data-playback-tracks]");
  const toggle = root.querySelector("[data-playback-toggle]");
  const play = toggle?.querySelector("svg");
  const pause = toggle?.querySelector("[data-playback-pause] svg");
  if (!title || !toggle || !play || !pause) return;
  const tracks = JSON.parse(title.getAttribute("data-playback-tracks") ?? "[]");
  let track = 0;
  toggle.addEventListener("click", () => {
    const playing = play.parentElement === toggle;
    if (playing) play.replaceWith(pause);
    else pause.replaceWith(play);
    toggle.setAttribute("aria-label", playing ? "Pause" : "Play");
  }, { signal });
  for (const button of root.querySelectorAll("[data-playback-step]")) {
    button.addEventListener("click", () => {
      track = (track + Number(button.getAttribute("data-playback-step")) + tracks.length) % tracks.length;
      title.textContent = tracks[track];
    }, { signal });
  }
}

function editDocumentView(root, signal) {
  const page = root.querySelector("[data-editor-page]");
  const count = root.querySelector("[data-editor-word-count]");
  const status = root.querySelector('[role="status"]');
  root.addEventListener("click", event => {
    const action = event.target instanceof Element ? event.target.closest("[data-demo-status]") : null;
    const message = action?.getAttribute("data-demo-status");
    if (status && message) status.textContent = message;
  }, { signal });
  root.addEventListener("change", event => {
    if (!(event instanceof CustomEvent)) return;
    const { value, checked } = event.detail ?? {};
    if (value === "word-count" && count instanceof HTMLElement) count.hidden = !checked;
    if (page && (value === "narrow" || value === "wide")) {
      page.classList.toggle("max-w-xs", value === "narrow");
      page.classList.toggle("max-w-full", value === "wide");
    }
  }, { signal });
}

function chooseCarouselPhoto(root, signal) {
  const carousel = root.querySelector("hui-carousel");
  const buttons = [...root.querySelectorAll("[data-carousel-thumbnail]")];
  if (!carousel) return;
  carousel.addEventListener("change", event => {
    if (!(event instanceof CustomEvent)) return;
    for (const [index, button] of buttons.entries()) {
      const active = index === event.detail.index;
      if (active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.classList.toggle("ring-2", active);
      button.classList.toggle("ring-foreground", active);
      button.classList.toggle("opacity-60", !active);
      button.classList.toggle("hover:opacity-100", !active);
    }
  }, { signal });
  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => carousel.goTo(index), { signal });
  }
}

function countCarouselSlides(root, signal) {
  const carousel = root.querySelector("hui-carousel");
  const counter = carousel?.querySelector("p[aria-hidden]");
  if (!carousel || !counter) return;
  carousel.addEventListener("change", event => {
    if (event instanceof CustomEvent) counter.textContent = `${event.detail.index + 1} / ${carousel.count}`;
  }, { signal });
}

function describeRouteDrawer(root, signal) {
  const drawer = root.querySelector("hui-drawer");
  const description = drawer?.querySelector("[data-route-snap-description]");
  const toggle = drawer?.querySelector(".hui-drawer-header button");
  const summary = drawer?.getAttribute("snap-point");
  if (!drawer || !description || !toggle || !summary) return;
  const sync = () => {
    const expanded = drawer.getAttribute("snap-point") === "1";
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Show summary" : "Show all stops";
    description.textContent = expanded
      ? "Drag down to return to the summary." : "Drag up to see every stop.";
  };
  drawer.addEventListener("snap-point-change", sync, { signal });
  toggle.addEventListener("click", () => {
    drawer.setAttribute("snap-point", drawer.getAttribute("snap-point") === "1" ? summary : "1");
    sync();
  }, { signal });
}

function resizeComparison(root, signal) {
  const group = root.querySelector("hui-resizable-panel-group");
  const panel = group?.querySelector(".hui-resizable-panel");
  const field = root.querySelector("hui-number-field");
  if (!group || !(panel instanceof HTMLElement) || !field) return;
  const sync = () => field.setAttribute("value", String(Math.round(group.sizes[0])));
  group.addEventListener("input", sync, { signal });
  group.addEventListener("change", sync, { signal });
  field.addEventListener("change", () => {
    const value = field.getAttribute("value");
    if (value) group.resizePanel(panel, Number(value));
    sync();
  }, { signal });
}

function toggleResizableChannels(root, signal) {
  const layout = root.querySelector("hui-resizable-panel-group");
  const panel = layout?.querySelector('[id="channels-sidebar"]');
  const button = root.querySelector("[data-resizable-toggle]");
  const label = button?.querySelector("[data-resizable-toggle-label]");
  if (!layout || !(panel instanceof HTMLElement) || !button || !label) return;
  const update = () => {
    const expanded = !panel.hasAttribute("data-collapsed");
    button.setAttribute("aria-expanded", String(expanded));
    label.textContent = expanded ? "Hide channels" : "Show channels";
  };
  button.addEventListener("click", () => layout.togglePanel(panel), { signal });
  const observer = new MutationObserver(update);
  observer.observe(panel, { attributeFilter: ["data-collapsed"] });
  signal?.addEventListener("abort", () => observer.disconnect(), { once: true });
  update();
}

function runPaletteCommand(root, signal) {
  const dialog = root.querySelector("hui-command-dialog");
  const status = root.querySelector('p[aria-live="polite"]');
  dialog?.addEventListener("select", event => {
    if (!(event instanceof CustomEvent)) return;
    const message = event.detail.item?.getAttribute("data-demo-status");
    if (!message) return;
    event.preventDefault();
    if (status) status.textContent = message;
    const input = dialog.querySelector("input[type=search]");
    if (input instanceof HTMLInputElement) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    dialog.removeAttribute("open");
  }, { signal });
}

function navigateCommandPages(root, signal) {
  const command = root.querySelector("hui-command");
  const cache = root.querySelector("[data-command-page-cache]");
  const input = command?.querySelector("input[type=search]");
  const status = root.querySelector('p[aria-live="polite"]');
  if (!command || !cache || !(input instanceof HTMLInputElement)) return;
  const navigate = (value = "home") => {
    const next = [...cache.querySelectorAll("[data-command-page]")].find(page => page.getAttribute("data-command-page") === value);
    const current = command.querySelector("[data-command-page]");
    if (!next || !current) return;
    current.replaceWith(next);
    cache.append(current);
    const isHome = value === "home";
    input.placeholder = isHome ? "Search commands…" : "Search appearance…";
    input.setAttribute("aria-label", isHome ? "Search commands" : "Search appearance options");
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  command.addEventListener("select", event => {
    if (!(event instanceof CustomEvent)) return;
    event.preventDefault();
    const item = event.detail.item;
    const message = item?.getAttribute("data-demo-status");
    const target = item?.getAttribute("data-command-next");
    if (status && message) status.textContent = message;
    if (target) navigate(target);
  }, { signal });
  input.addEventListener("keydown", event => {
    if (event.key !== "Backspace" || input.value || !command.querySelector('[data-command-page="appearance"]')) return;
    event.preventDefault();
    navigate();
  }, { signal });
}

function savePaymentNote(root, signal) {
  const panel = root.querySelector("hui-dialog");
  const status = root.querySelector('[role="status"]');
  const trigger = panel?.querySelector(".hui-dialog-trigger");
  const form = panel?.querySelector("form");
  const input = form?.querySelector("input");
  if (!panel || !status || !trigger || !form || !input) return;
  panel.addEventListener("toggle", event => {
    if (event instanceof CustomEvent && event.detail?.open) form.reset();
  }, { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const note = input.value.trim();
    input.defaultValue = note;
    status.textContent = note;
    trigger.textContent = "Edit payment note";
    panel.removeAttribute("open");
  }, { signal });
}

function editProfile(root, signal) {
  const status = root.querySelector('[role="status"]');
  const panel = root.querySelector("hui-sheet, hui-dialog");
  const form = panel?.querySelector("form");
  if (!status || !panel || !form) return;
  const fields = Array.from(form.querySelectorAll("input"));
  const saved = fields.map((field) => field.value);
  panel.addEventListener("toggle", (event) => {
    if (event.target !== panel || !(event instanceof CustomEvent) || event.detail?.open) return;
    fields.forEach((field, i) => { field.value = saved[i]; });
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach((field, i) => { saved[i] = field.value; });
    const data = new FormData(form);
    if (panel.localName === "hui-dialog") {
      status.children[0].textContent = String(data.get("name") ?? "");
      status.children[1].textContent = "@" + data.get("username");
    } else {
      status.replaceChildren("Signed in as ", String(data.get("name")));
    }
    panel.removeAttribute("open");
  }, { signal });
}

function sendMessage(root, signal) {
  root.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement)) return;
    event.preventDefault();
    const email = new FormData(event.target).get("email");
    const status = root.querySelector('[role="status"]');
    if (status) status.textContent = `Thanks. We will reply to ${email}.`;
  }, { signal });
}

function totalStayExtras(root, signal) {
  const fields = Array.from(root.querySelectorAll("hui-number-field[data-extra-price]"));
  const total = root.querySelector("[data-extra-total]");
  if (!total) return;
  for (const label of root.querySelectorAll("[data-extra-price-label]")) {
    label.replaceChildren("$", label.getAttribute("data-extra-price-label") ?? "", " per night");
  }
  const amount = document.createTextNode(total.textContent?.slice(1) ?? "");
  total.replaceChildren("$", amount);
  root.addEventListener("input", () => {
    const sum = fields.reduce((price, field) => price + Number(field.getAttribute("data-extra-price")) * Number(field.getAttribute("value") ?? 0), 0);
    amount.data = String(sum);
  }, { signal });
}

function saveStayLength(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const nights = Number(new FormData(form).get("nights"));
    if (!Number.isFinite(nights)) status.textContent = "Enter how many nights.";
    else if (nights < 1) status.textContent = "Stay at least 1 night.";
    else if (nights > 28) status.textContent = "Stays are limited to 28 nights.";
    else status.textContent = `Saved ${nights} nights.`;
  }, { signal });
}

function checkPasswordRules(root, signal) {
  const field = root.querySelector("hui-field");
  const password = field?.querySelector("input");
  const rules = field?.querySelectorAll("[data-password-rule]");
  if (!field || !password || !rules) return;
  password.addEventListener("input", () => {
    const value = password.value;
    const met = [value.length >= 12, /\d/.test(value), /[A-Z]/.test(value)];
    field.setAttribute("invalid", String(!met.every(Boolean)));
    rules.forEach((rule, index) => {
      const passed = met[index];
      rule.classList.toggle("text-[var(--hui-color-foreground-success-primary)]", passed);
      rule.classList.toggle("text-muted-foreground", !passed);
      rule.querySelector("[data-rule-check]")?.toggleAttribute("hidden", !passed);
      rule.querySelector("[data-rule-circle]")?.toggleAttribute("hidden", passed);
      const summary = rule.querySelector(".sr-only");
      if (summary) summary.textContent = passed ? "(met)" : "(not met)";
    });
  }, { signal });
}

function saveCompleteProfile(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const role = data.get("role");
    status.textContent = `Saved ${data.get("fullName")} (${data.get("email")})${role ? ` as ${role}` : ""}. Product news ${data.has("newsletter") ? "on" : "off"}.`;
  }, { signal });
}

function toggleCompanyDetails(root, signal) {
  const toggle = root.querySelector("hui-switch");
  const fieldset = root.querySelector("fieldset");
  if (!toggle || !fieldset) return;
  toggle.addEventListener("change", event => {
    if (!(event instanceof CustomEvent)) return;
    fieldset.disabled = !event.detail.checked;
    for (const field of fieldset.querySelectorAll("hui-field")) field.requestSync();
  }, { signal });
}

function validateShippingSpeed(root, signal) {
  const form = root.querySelector("form");
  const group = form?.querySelector("hui-radio-group");
  const error = form?.querySelector('[role="alert"]');
  const status = form?.querySelector('[role="status"]');
  if (!form || !group || !(error instanceof HTMLElement) || !status) return;
  const update = () => {
    status.textContent = "";
    if (signal?.aborted) return;
    const invalid = !group.value;
    error.hidden = !invalid;
    for (const radio of group.querySelectorAll(".hui-radio, input")) {
      if (invalid) {
        radio.setAttribute("aria-invalid", "true");
        radio.setAttribute("aria-describedby", error.id);
      } else {
        radio.removeAttribute("aria-invalid");
        radio.removeAttribute("aria-describedby");
      }
    }
  };
  group.addEventListener("change", () => queueMicrotask(update), { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    update();
    if (!group.value) group.querySelector("input")?.focus();
    else status.textContent = group.value === "express" ? "Express delivery selected." : "Standard delivery selected.";
  }, { signal });
}

function saveRadioFramework(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    status.textContent = `Saved: ${new FormData(form).get("framework")}`;
  }, { signal });
}

function validateEmail(root, signal) {
  root.addEventListener("input", (event) => {
    if (!(event.target instanceof HTMLInputElement) || event.target.type !== "email") return;
    event.target.closest("hui-field")?.setAttribute("invalid", String(!event.target.value.endsWith("@example.com")));
  }, { signal });
}

function checkUsername(root, signal) {
  const username = root.querySelector("input");
  if (!username) return;
  const reserved = ["admin", "root", "support"];
  username.addEventListener("input", () => {
    const taken = reserved.includes(username.value.toLowerCase());
    username.setCustomValidity(taken ? "That username is reserved. Try another." : "");
  }, { signal });
}

function saveShippingCountry(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const country = field?.querySelector("select");
  const status = form?.querySelector('[role="status"]');
  if (!form || !field || !country || !status) return;
  country.addEventListener("change", () => {
    field.setAttribute("invalid", "false");
    status.textContent = "";
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    field.setAttribute("invalid", String(!country.value));
    status.textContent = country.value ? "Country saved." : "";
  }, { signal });
}

function filterTasks(root, signal) {
  const [status, due] = root.querySelectorAll("select");
  const list = root.querySelector("ul");
  if (!status || !due || !list) return;
  const tasks = Array.from(list.querySelectorAll("[data-task-status]"));
  root.addEventListener("change", (event) => {
    if (event.target !== status && event.target !== due) return;
    const direction = due.value === "soonest" ? 1 : -1;
    const visible = tasks
      .filter(task => status.value === "all" || task.dataset.taskStatus === status.value)
      .sort((a, b) => direction * (Number(a.dataset.taskDay) - Number(b.dataset.taskDay)));
    list.replaceChildren(...visible);
  }, { signal });
}

function inviteTeamMember(root, signal) {
  const alert = root.querySelector(".hui-alert");
  const title = root.querySelector(".hui-alert-title");
  const description = root.querySelector(".hui-alert-description");
  const button = root.querySelector('button[type="submit"]');
  if (!alert || !title || !description || !button) return;
  root.addEventListener("input", () => {
    alert.setAttribute("data-variant", "info");
    title.textContent = "Before you invite";
    description.textContent = "Invitations expire after seven days. You can revoke one at any time.";
    button.textContent = "Send invite";
  }, { signal });
  root.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement)) return;
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]');
    if (!(email instanceof HTMLInputElement)) return;
    alert.setAttribute("data-variant", "success");
    title.textContent = "Invite sent";
    description.textContent = `${email.value} can now join from the email invitation.`;
    button.textContent = "Resend invite";
  }, { signal });
}

function validateAdvancedSettings(root, signal) {
  const form = root.querySelector("form");
  const timeout = root.querySelector("[data-timeout-control]");
  const panel = root.querySelector("hui-collapsible");
  const field = timeout?.closest("hui-field");
  const status = root.querySelector('[role="status"]');
  if (!form || !(timeout instanceof HTMLInputElement) || !panel || !field || !status) return;
  timeout.addEventListener("input", () => {
    field.setAttribute("invalid", "false");
    status.textContent = "";
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const seconds = Number(timeout.value);
    const invalid = !(seconds >= 1 && seconds <= 300);
    field.setAttribute("invalid", String(invalid));
    status.textContent = invalid ? "" : "Settings saved.";
    if (invalid) {
      panel.setAttribute("open", "");
      requestAnimationFrame(() => {
        if (!signal?.aborted) timeout.focus();
      });
    }
  }, { signal });
}

function changeWorkspaceRole(root, signal) {
  root.addEventListener("select", (event) => {
    if (!(event instanceof CustomEvent) || !(event.detail?.item instanceof HTMLElement)) return;
    const item = event.detail.item;
    const role = item.dataset.menuRole;
    const row = item.closest("tr");
    const label = row?.querySelector("[data-member-role]");
    if (!row || !label || !role) return;
    label.textContent = role;
    for (const option of row.querySelectorAll("[data-menu-role]")) {
      const selected = option === item;
      option.toggleAttribute("data-disabled", selected);
      if (selected) option.setAttribute("aria-disabled", "true");
      else option.removeAttribute("aria-disabled");
    }
  }, { signal });
}

function selectTableFiles(root, signal) {
  const parent = root.querySelector("[data-file-select-all]");
  const files = Array.from(root.querySelectorAll("[data-file-select]"));
  const status = root.querySelector('[role="status"]');
  if (!parent || !status) return;
  const count = document.createTextNode(String(files.filter(file => file.hasAttribute("checked")).length));
  status.replaceChildren(count, " of ", String(files.length), " selected");
  root.addEventListener("change", (event) => {
    if (event.target === parent) {
      for (const file of files) file.toggleAttribute("checked", parent.hasAttribute("checked"));
    } else if (!files.some(file => file === event.target)) return;
    let selected = 0;
    for (const file of files) {
      const checked = file.hasAttribute("checked");
      const row = file.closest("tr");
      if (checked) {
        selected++;
        row?.setAttribute("data-state", "selected");
      } else row?.removeAttribute("data-state");
    }
    parent.toggleAttribute("checked", selected === files.length);
    parent.toggleAttribute("indeterminate", selected > 0 && selected < files.length);
    count.data = String(selected);
  }, { signal });
}

function toggleUsageUnits(root, signal) {
  const button = root.querySelector("button");
  if (!button) return;
  const rows = Array.from(root.querySelectorAll("hui-meter"), meter => ({
    meter,
    output: meter.querySelector(".hui-meter-value"),
    count: meter.getAttribute("value-label") ?? "",
  }));
  let percentages = false;
  button.addEventListener("click", () => {
    percentages = !percentages;
    button.textContent = percentages ? "Show counts" : "Show %";
    for (const { meter, output, count } of rows) {
      if (percentages) {
        output?.removeAttribute("data-value-text");
        meter.removeAttribute("value-label");
      } else {
        output?.setAttribute("data-value-text", count);
        meter.setAttribute("value-label", count);
      }
    }
  }, { signal });
}

function trackWorkspaceSetup(root, signal) {
  const progress = root.querySelector("hui-progress");
  if (!progress) return;
  const tasks = Array.from(root.querySelectorAll("hui-checkbox"));
  root.addEventListener("change", (event) => {
    if (!tasks.some(task => task === event.target)) return;
    const complete = tasks.filter(task => task.hasAttribute("checked")).length;
    progress.setAttribute("value-text", `${complete} of ${tasks.length}`);
    progress.setAttribute("value-label", `${complete} of ${tasks.length} steps done`);
    progress.setAttribute("value", String(complete));
  }, { signal });
}

function toggleRevenueSkeleton(root, signal) {
  const card = root.querySelector("section");
  const status = card?.querySelector('[role="status"]');
  const loading = card?.querySelector("[data-revenue-loading]");
  const values = card?.querySelector("[data-revenue-values]");
  const button = root.querySelector("button");
  if (!card || !status || !loading || !values || !button) return;
  button.addEventListener("click", () => {
    const busy = card.getAttribute("aria-busy") !== "true";
    card.setAttribute("aria-busy", String(busy));
    loading.toggleAttribute("hidden", !busy);
    values.toggleAttribute("hidden", busy);
    status.textContent = busy ? "Loading revenue" : "Revenue loaded";
    button.textContent = busy ? "Show content" : "Show skeleton";
  }, { signal });
}

function importContacts(root, signal) {
  const progress = root.querySelector("hui-progress");
  const button = root.querySelector("button");
  const status = root.querySelector('[role="status"]');
  if (!progress || !button || !status) return;
  let timer = 0;
  let value = 0;
  function stop() {
    window.clearInterval(timer);
    timer = 0;
  }
  signal?.addEventListener("abort", stop, { once: true });
  button.addEventListener("click", () => {
    if (timer) {
      stop();
      button.textContent = "Resume";
      status.textContent = "Paused";
      return;
    }
    if (value === 100) value = 0;
    progress.setAttribute("value", String(value));
    button.textContent = "Pause";
    status.textContent = "Importing…";
    timer = window.setInterval(() => {
      value += 10;
      progress.setAttribute("value", String(value));
      if (value < 100) return;
      stop();
      button.textContent = "Run again";
      status.textContent = "Import complete";
    }, 400);
  }, { signal });
}

function sendFeedback(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const input = field?.querySelector("textarea");
  const status = root.querySelector('[role="status"]');
  if (!form || !field || !input || !status) return;
  const reset = () => {
    field.setAttribute("invalid", "false");
    status.textContent = "Tell us what would make this page better.";
  };
  root.addEventListener("toggle", (event) => {
    if (event instanceof CustomEvent && event.detail?.open) {
      form.reset();
      reset();
    }
  }, { signal });
  input.addEventListener("input", reset, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input.value.trim()) {
      field.setAttribute("invalid", "true");
      input.focus();
      return;
    }
    form.reset();
    status.textContent = "Thanks for trying the demo.";
  }, { signal });
}


function adjustZoom(root, signal) {
  const [increase, decrease, reset] = root.querySelectorAll("button");
  const label = root.querySelector("output");
  if (!increase || !decrease || !reset || !label) return;
  let zoom = 100;
  const render = () => {
    label.value = `${zoom}%`;
    increase.disabled = zoom === 200;
    decrease.disabled = zoom === 25;
  };
  increase.addEventListener("click", () => { zoom += 25; render(); }, { signal });
  decrease.addEventListener("click", () => { zoom -= 25; render(); }, { signal });
  reset.addEventListener("click", () => { zoom = 100; render(); }, { signal });
}

function addComment(root, signal) {
  const empty = root.querySelector(".hui-empty");
  const add = empty?.querySelector("button");
  const form = root.querySelector("form");
  const editor = form?.querySelector("textarea");
  const cancel = form?.querySelector('button[type="button"]');
  const post = form?.querySelector('button[type="submit"]');
  const message = root.querySelector('[role="status"]');
  const saved = message?.parentElement;
  const remove = saved?.querySelector("button");
  if (!(empty instanceof HTMLElement) || !add || !form || !editor || !cancel ||
      !(post instanceof HTMLButtonElement) || !message || !saved || !remove) return;
  const finish = (text = "") => {
    message.textContent = text;
    saved.hidden = !text;
    form.hidden = true;
    empty.hidden = Boolean(text);
    editor.value = "";
    post.disabled = true;
    (text ? remove : add).focus();
  };
  add.addEventListener("click", () => {
    empty.hidden = true;
    form.hidden = false;
    editor.focus();
  }, { signal });
  editor.addEventListener("input", () => { post.disabled = !editor.value.trim(); }, { signal });
  cancel.addEventListener("click", () => finish(), { signal });
  remove.addEventListener("click", () => finish(), { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    finish(editor.value.trim());
  }, { signal });
}

function changePreviewZoom(root, signal) {
  const label = root.querySelector("[data-zoom-label]");
  const increase = root.querySelector('[data-zoom-action="in"]');
  const decrease = root.querySelector('[data-zoom-action="out"]');
  if (!label || !increase || !decrease) return;
  let zoom = Number(label.textContent?.match(/\d+/)?.[0]);
  const value = document.createTextNode(String(zoom));
  label.replaceChildren("Zoom: ", value, "%");
  const limits = [{ item: increase, limit: 200 }, { item: decrease, limit: 50 }];
  root.addEventListener("select", event => {
    if (!(event instanceof CustomEvent) || !(event.detail?.item instanceof HTMLElement)) return;
    const action = event.detail.item.dataset.zoomAction;
    if (!action) return;
    zoom = action === "reset" ? 100 : zoom + (action === "in" ? 10 : -10);
    value.data = String(zoom);
    for (const { item, limit } of limits) {
      const disabled = zoom === limit;
      item.toggleAttribute("data-disabled", disabled);
      if (disabled) item.setAttribute("aria-disabled", "true");
      else item.removeAttribute("aria-disabled");
    }
  }, { signal });
}

function renameWorkspace(root, signal) {
  const popover = root.querySelector("hui-popover");
  const form = popover?.querySelector("form");
  const label = root.querySelector("[data-workspace-label]");
  const input = form?.querySelector("input");
  if (!popover || !form || !label || !input) return;
  form.addEventListener("invalid", event => event.preventDefault(), { capture: true, signal });
  popover.addEventListener("toggle", event => {
    if (event instanceof CustomEvent && event.detail?.open) form.reset();
  }, { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = input.value.trim();
    label.textContent = name;
    label.setAttribute("title", name);
    input.defaultValue = name;
    popover.removeAttribute("open");
  }, { signal });
}

function chooseLabelColor(root, signal) {
  const swatch = root.querySelector("[data-current-swatch]");
  const label = root.querySelector("[data-swatch-label]");
  const buttons = [...root.querySelectorAll("[data-swatch-class]")];
  if (!swatch || !label) return;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const item of buttons) {
        const selected = item === button;
        item.setAttribute("aria-pressed", String(selected));
        item.querySelector("svg")?.toggleAttribute("hidden", !selected);
        const color = item.getAttribute("data-swatch-class");
        if (color) swatch.classList.toggle(color, selected);
      }
      label.textContent = button.getAttribute("aria-label");
    }, { signal });
  }
}

function commandStatus(root, signal) {
  const status = root.querySelector('[aria-live="polite"]');
  if (!status) return;
  root.addEventListener("select", (event) => {
    if (!(event instanceof CustomEvent) || !(event.detail?.item instanceof HTMLElement)) return;
    if (event.detail.item.dataset.demoStatus) status.textContent = event.detail.item.dataset.demoStatus;
  }, { signal });
}

function confirmWorkspaceDeletion(root, signal) {
  const button = root.querySelector('.hui-alert-dialog-close[data-variant="destructive"]');
  if (!button) return;
  button.addEventListener("click", () => {
    const dialog = root.querySelector("hui-alert-dialog");
    dialog?.addEventListener("toggle", (event) => {
      if (!(event instanceof CustomEvent) || event.detail?.open !== false) return;
      const message = document.createElement("div");
      message.className = "hui-alert max-w-sm outline-none focus-visible:[outline:var(--hui-focus-ring)]";
      message.setAttribute("role", "alert");
      message.setAttribute("tabindex", "-1");
      message.setAttribute("data-variant", "success");
      message.innerHTML = '<div class="hui-alert-title">Workspace deleted</div><div class="hui-alert-description">The Design workspace and its sample data were removed.</div>';
      root.replaceChildren(message);
      message.focus();
    }, { signal, once: true });
  }, { signal });
}


function copyInviteLink(root, signal) {
  const input = root.querySelector("input");
  const button = root.querySelector("button");
  const label = button?.querySelector("[data-copy-label]");
  const ready = button?.querySelector("[data-copy-ready]");
  const done = button?.querySelector("[data-copy-done]");
  const status = root.querySelector('[role="status"]');
  if (!input || !button || !label || !ready || !done || !status) return;
  button.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(input.value);
      copied = true;
    } catch {
      if (!signal?.aborted) input.select();
    }
    if (signal?.aborted) return;
    ready.toggleAttribute("hidden", copied);
    done.toggleAttribute("hidden", !copied);
    label.textContent = copied ? "Copied" : "Copy";
    status.classList.toggle("sr-only", copied);
    status.textContent = copied ? "Link copied." : "Copy the selected link manually.";
  }, { signal });
}

function choosePublishAction(root, signal) {
  const status = root.querySelector('[role="status"]');
  if (!status) return;
  const publish = root.querySelector('button[data-demo-status]');
  publish?.addEventListener("click", () => {
    status.textContent = publish.getAttribute("data-demo-status");
  }, { signal });
  root.addEventListener("select", (event) => {
    if (event instanceof CustomEvent && event.detail?.item?.dataset.demoStatus) {
      status.textContent = event.detail.item.dataset.demoStatus;
    }
  }, { signal });
}

function editInputAddons(root, signal) {
  const [password, discount] = root.querySelectorAll("input");
  const toggle = root.querySelector('button[aria-label="Show password"]');
  const apply = discount?.closest("hui-input-group")?.querySelector("button");
  const status = root.querySelector('[role="status"]');
  if (!password || !discount || !toggle || !apply || !status) return;
  const shown = toggle.querySelector("[data-password-shown]");
  const hidden = toggle.querySelector("[data-password-hidden]");
  toggle.addEventListener("click", () => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(visible));
    shown?.toggleAttribute("hidden", !visible);
    hidden?.toggleAttribute("hidden", visible);
  }, { signal });
  discount.addEventListener("input", () => { apply.disabled = !discount.value; }, { signal });
  apply.addEventListener("click", () => { status.textContent = `${discount.value} applied.`; }, { signal });
}

function focusOrderSearch(root, signal) {
  const input = root.querySelector('input[type="search"]');
  if (!(input instanceof HTMLInputElement)) return;
  window.addEventListener("keydown", event => {
    if (event.key !== "/" || event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]")) return;
    event.preventDefault();
    input.focus();
  }, { signal });
}

function writeOrderReply(root, signal) {
  const reply = root.querySelector("textarea");
  const count = root.querySelector("[data-reply-count]");
  const send = root.querySelector("button");
  const status = root.querySelector('[role="status"]');
  if (!reply || !count || !send || !status) return;
  const refresh = () => {
    count.textContent = `${reply.maxLength - reply.value.length} characters left`;
    send.disabled = !reply.value;
  };
  reply.addEventListener("input", refresh, { signal });
  send.addEventListener("click", () => {
    reply.value = "";
    refresh();
    status.textContent = "Reply sent.";
  }, { signal });
}

function submitFramework(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const select = field?.querySelector("hui-select");
  const status = form?.querySelector('[role="status"]');
  if (!form || !field || !select || !status) return;
  select.addEventListener("change", () => field.setAttribute("invalid", "false"), { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const framework = new FormData(form).get("framework");
    field.setAttribute("invalid", String(!framework));
    status.textContent = framework ? `Submitted framework: ${framework}.` : "";
    const trigger = select.querySelector(".hui-select-trigger");
    if (!framework && trigger instanceof HTMLElement) trigger.focus();
  }, { signal });
}

function searchProducts(root, signal) {
  const input = root.querySelector('input[type="search"]');
  const clear = root.querySelector('button[aria-label="Clear search"]');
  const status = root.querySelector('[aria-live="polite"]');
  if (!(input instanceof HTMLInputElement) || !clear || !status) return;
  const addon = clear.closest(".hui-input-group-addon");
  const refresh = () => {
    addon?.toggleAttribute("hidden", !input.value);
    status.textContent = input.value ? `Searching for ${input.value}` : "Enter a product name.";
  };
  input.addEventListener("input", refresh, { signal });
  clear.addEventListener("click", () => {
    input.value = "";
    refresh();
    input.focus();
  }, { signal });
}

function changePage(root, signal) {
  const pages = root.querySelector(".hui-pagination-content");
  const pageLink = root.querySelector(".hui-pagination-link");
  const previous = root.querySelector(".hui-pagination-previous, .hui-pagination-first");
  const next = root.querySelector(".hui-pagination-next, .hui-pagination-last");
  const gap = root.querySelector(".hui-pagination-ellipsis");
  if (!pages || !(pageLink instanceof HTMLAnchorElement) || !(previous instanceof HTMLAnchorElement) || !(next instanceof HTMLAnchorElement) || !gap) return;
  const jumpToEnds = previous.classList.contains("hui-pagination-first");
  const lastPage = jumpToEnds ? Number(new URL(next.href).searchParams.get("page")) : 12;
  const secondaryClass = gap.closest("li")?.className ?? "hui-pagination-item";
  const href = (page) => `?page=${page}`;
  const setLink = (anchor, target) => {
    const disabled = target < 1 || target > lastPage;
    if (disabled) anchor.removeAttribute("href");
    else anchor.href = href(target);
    if (disabled) anchor.setAttribute("role", "link");
    else anchor.removeAttribute("role");
    anchor.toggleAttribute("data-disabled", disabled);
    anchor.setAttribute("aria-disabled", String(disabled));
  };
  const view = (page) => {
    setLink(previous, jumpToEnds && page > 1 ? 1 : page - 1);
    setLink(next, jumpToEnds && page < lastPage ? lastPage : page + 1);
    const first = jumpToEnds ? 1 : 2;
    const last = jumpToEnds ? lastPage : lastPage - 1;
    const start = Math.min(Math.max(first, page - 1), last - 2);
    const visible = [
      ...(jumpToEnds ? [] : [1]),
      ...(start > first ? [null] : []),
      start, start + 1, start + 2,
      ...(start + 2 < last ? [null] : []),
      ...(jumpToEnds ? [] : [lastPage]),
    ];
    for (const child of Array.from(pages.children).slice(1, -1)) child.remove();
    for (const entry of visible) {
      const item = document.createElement("li");
      item.className = entry === null || (!jumpToEnds && Math.abs(entry - page) > 1) ? secondaryClass : "hui-pagination-item";
      if (entry === null) item.append(gap.cloneNode(true));
      else {
        const link = pageLink.cloneNode(true);
        if (!(link instanceof HTMLAnchorElement)) continue;
        link.href = href(entry);
        link.setAttribute("aria-label", `Page ${entry}`);
        link.textContent = String(entry);
        if (entry === page) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
        link.toggleAttribute("data-active", entry === page);
        item.append(link);
      }
      next.closest("li")?.before(item);
    }
  };
  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !(event instanceof MouseEvent) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const page = Number(new URL(link.href).searchParams.get("page"));
    if (page < 1 || page > lastPage) return;
    event.preventDefault();
    view(page);
    const active = pages.querySelector('[aria-current="page"]');
    if (active instanceof HTMLElement) active.focus();
  }, { signal });
}


function changePaginationExample(root, signal) {
  const navigation = root.querySelector("nav.hui-pagination");
  if (!navigation) return;
  const pages = Array.from(navigation.querySelectorAll("a.hui-pagination-link"));
  const previous = navigation.querySelector("a.hui-pagination-previous");
  const next = navigation.querySelector("a.hui-pagination-next");
  const region = root.querySelector("[data-pagination-values]");
  const summary = region?.querySelector('[aria-live="polite"]');
  const rows = region?.querySelector("[data-pagination-rows]");
  const rowTemplate = rows?.firstElementChild;
  const values = JSON.parse(region?.getAttribute("data-pagination-values") ?? "[]");
  const pageSize = Number(region?.getAttribute("data-pagination-size") ?? "1");
  const disabledClasses = region?.getAttribute("data-pagination-disabled")?.split(" ") ?? [];
  const entryMode = Boolean(region && !rows);
  const param = entryMode ? "entry" : "page";
  const lastPage = region ? Math.ceil(values.length / pageSize) : pages.length;
  const initialLink = navigation.querySelector("a[href]");
  const initialHref = initialLink?.getAttribute("href") ?? "";
  const path = initialHref.split("?")[0];
  const renderBoundary = (link, target) => {
    if (!link) return;
    const disabled = target < 1 || target > lastPage;
    if (disabled) link.removeAttribute("href");
    else link.setAttribute("href", `${path}?${param}=${target}`);
    if (disabled) link.setAttribute("role", "link");
    else link.removeAttribute("role");
    if (entryMode) link.toggleAttribute("hidden", disabled);
    else {
      if (disabled) link.setAttribute("aria-disabled", "true");
      else link.removeAttribute("aria-disabled");
      for (const name of disabledClasses) link.classList.toggle(name, disabled);
    }
  };
  const renderResults = (page) => {
    if (!rows || !rowTemplate || !summary) return;
    const first = (page - 1) * pageSize;
    const visible = values.slice(first, first + pageSize);
    rows.replaceChildren();
    for (const text of visible) {
      const row = rowTemplate.cloneNode(false);
      row.textContent = text;
      rows.append(row);
    }
    summary.replaceChildren("Showing ", String(first + 1), " to ", String(first + visible.length), " of ", String(values.length));
  };
  renderResults(1);
  navigation.addEventListener("click", (event) => {
    if (!(event instanceof MouseEvent) || !(event.target instanceof Element) ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const page = Number(new URL(link.href).searchParams.get(param));
    if (page < 1 || page > lastPage) return;
    event.preventDefault();
    for (const option of pages) {
      const active = option.getAttribute("aria-label") === `Page ${page}`;
      option.toggleAttribute("data-active", active);
      if (active) option.setAttribute("aria-current", "page");
      else option.removeAttribute("aria-current");
    }
    renderBoundary(previous, page - 1);
    renderBoundary(next, page + 1);
    if (entryMode && summary) {
      const [title, date] = summary.children;
      const [titleText, dateText] = values[page - 1];
      title.textContent = titleText;
      date.textContent = dateText;
      const current = navigation.querySelector("[data-pagination-current]");
      if (current) current.textContent = String(page);
    }
    renderResults(page);
  }, { signal });
}

function changeDensity(root, signal) {
  const scope = root.querySelector('[data-testid="density-demo-table-scope"]');
  if (!scope) return;
  const buttons = root.querySelectorAll("button[data-density-option]");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-density-option");
      if (!value) return;
      scope.setAttribute("data-density", value);
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
        option.setAttribute("data-variant", option === button ? "secondary" : "ghost");
      }
    }, { signal });
  }
  scope.addEventListener("change", (event) => {
    if (!(event instanceof CustomEvent) || !(event.target instanceof Element) || !event.target.matches("hui-select")) return;
    const value = event.detail?.value || "all";
    for (const row of scope.querySelectorAll("tbody tr")) {
      row.toggleAttribute("hidden", value !== "all" && row.children[2]?.textContent !== value);
    }
  }, { signal });
  root.addEventListener("submit", (event) => event.preventDefault(), { signal });
}

function updateColorExample(root, signal) {
  const picker = root.querySelector("hui-color-picker-panel");
  if (!picker) return;
  function update(event) {
    if (!(event instanceof CustomEvent)) return;
    const { value, formats } = event.detail;
    for (const output of root.querySelectorAll("dd")) {
      const format = output.previousElementSibling?.textContent?.toLowerCase();
      if (format && formats[format]) output.textContent = formats[format];
    }
    const summary = root.querySelector("[data-color-summary]");
    const swatch = summary?.querySelector("[aria-hidden][style]");
    if (swatch instanceof HTMLElement) {
      swatch.style.backgroundColor = value;
      if (swatch.nextElementSibling) swatch.nextElementSibling.textContent = value;
    }
  }
  root.addEventListener("color-ready", update, { signal });
  root.addEventListener("color-change", update, { signal });
}

function updateSavedOrder(root, signal) {
  const summary = root.querySelector("[data-kanban-summary]");
  if (!summary) return;
  const stages = { "to-call": "To call", called: "Called", trial: "Trial booked", signed: "Signed", dropped: "Dropped" };
  root.addEventListener("items-change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const labels = [];
    for (const item of event.detail.items) {
      const stage = Object.entries(stages).find(([name]) => name === item.stage)?.[1];
      labels.push(`${item.name} (${stage ?? item.stage})`);
    }
    summary.textContent = `Saved order: ${labels.join(", ")}`;
  }, { signal });
}

async function chooseCalendarPreset(root, signal) {
  await customElements.whenDefined("hui-calendar-picker");
  const calendar = root.querySelector("hui-calendar-picker");
  if (signal?.aborted || !calendar || !("options" in calendar)) return;
  const buttons = [...root.querySelectorAll("[data-preset-days]")];
  const dateFor = (button) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + Number(button.getAttribute("data-preset-days")));
    return date;
  };
  const update = (date) => {
    for (const button of buttons) {
      const active = date instanceof Date && dateFor(button).toDateString() === date.toDateString();
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("data-variant", active ? "secondary" : "ghost");
    }
  };
  const options = calendar.options ?? JSON.parse(calendar.querySelector("script")?.textContent ?? "{}");
  calendar.options = { ...options, onMonthChange: (month) => {
    calendar.options = { ...calendar.options, month };
  } };
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const date = dateFor(button);
      calendar.options = { ...calendar.options, selected: date, month: date };
      update(date);
    }, { signal });
  }
  calendar.addEventListener("calendar-select", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const selected = event.detail.value;
    calendar.options = { ...calendar.options, selected };
    update(selected);
  }, { signal });
}

async function labelCalendarEvents(root, signal) {
  await customElements.whenDefined("hui-calendar-picker");
  const calendar = root.querySelector("hui-calendar-picker");
  if (signal?.aborted || !calendar || !("options" in calendar)) return;
  const options = calendar.options ?? JSON.parse(calendar.querySelector("script")?.textContent ?? "{}");
  calendar.options = {
    ...options,
    labels: {
      labelDayButton: (day, modifiers) => [
        day.toLocaleDateString("en-US", { dateStyle: "full" }),
        modifiers.deadline && "deadline",
        modifiers.timeOff && "time off",
      ].filter(Boolean).join(", "),
    },
  };
}

async function updateDeliveryDays(root, signal) {
  await customElements.whenDefined("hui-calendar-picker");
  const calendar = root.querySelector("hui-calendar-picker");
  if (signal?.aborted || !calendar || !("options" in calendar)) return;
  const options = calendar.options ?? JSON.parse(calendar.querySelector("script")?.textContent ?? "{}");
  calendar.options = { ...options, footer: (dates) => `${dates?.length ?? 0} of 5 delivery days chosen.` };
}

async function updateAppointment(root, signal) {
  await customElements.whenDefined("hui-calendar-picker");
  const calendar = root.querySelector("hui-calendar-picker");
  if (signal?.aborted || !calendar || !("options" in calendar)) return;
  const options = calendar.options ?? JSON.parse(calendar.querySelector("script")?.textContent ?? "{}");
  calendar.options = {
    ...options,
    footer: (date) => date
      ? `Appointment on ${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}.`
      : "Weekdays only, up to two months ahead.",
  };
}

function updateDateRange(root, signal) {
  const summary = root.querySelector("p[aria-live]");
  const calendar = root.querySelector("hui-calendar-picker");
  if (!summary || !calendar) return;
  calendar.addEventListener("calendar-select", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const range = event.detail.value;
    const nights = range?.from && range.to
      ? Math.round((range.to.getTime() - range.from.getTime()) / 86400000)
      : 0;
    summary.textContent = range?.from && range.to
      ? `${nights} ${nights === 1 ? "night" : "nights"} selected`
      : "Choose a check-out date";
  }, { signal });
}

function updateDeliveryDate(root, signal) {
  const label = root.querySelector("[data-calendar-label]");
  const calendar = root.querySelector("hui-calendar-picker");
  const popover = root.querySelector("hui-popover");
  if (!label || !calendar || !popover) return;
  calendar.addEventListener("calendar-select", (event) => {
    if (!(event instanceof CustomEvent) || !(event.detail.value instanceof Date)) return;
    label.textContent = event.detail.value.toLocaleDateString("en-US", { dateStyle: "long" });
    popover.removeAttribute("open");
  }, { signal });
}

function autocompleteLimit(root, signal) {
  const autocomplete = root.querySelector("hui-autocomplete");
  const status = root.querySelector(".hui-autocomplete-status");
  if (!autocomplete || !status) return;
  const update = (count, visible) => {
    const remaining = count - visible;
    status.toggleAttribute("hidden", remaining <= 0);
    status.textContent = remaining > 0 ? `${remaining} more. Keep typing to narrow the list.` : "";
  };
  const count = autocomplete.querySelectorAll(".hui-autocomplete-item").length;
  update(count, Math.min(count, Number(autocomplete.getAttribute("limit"))));
  autocomplete.addEventListener("filter", (event) => {
    if (event instanceof CustomEvent) update(event.detail.count, event.detail.visible);
  }, { signal });
}

function submitListboxForm(root, signal) {
  const form = root.querySelector("form");
  const field = root.querySelector("hui-field");
  const box = root.querySelector("hui-autocomplete, hui-combobox");
  const input = box?.querySelector("input");
  const status = form?.querySelector('[role="status"]:not(.hui-autocomplete-empty, .hui-combobox-empty)');
  if (!form || !field || !box || !input || !status) return;
  const autocomplete = box.matches("hui-autocomplete");
  const clearError = () => {
    field.setAttribute("invalid", "false");
    if (autocomplete) status.textContent = "";
  };
  box.addEventListener("change", clearError, { signal });
  if (autocomplete) {
    const suggestions = Array.from(box.querySelectorAll(".hui-autocomplete-item"), item => item.textContent?.trim().toLowerCase() ?? "");
    const hasSuggestions = () => suggestions.some(label => label.includes(input.value.trim().toLowerCase()));
    input.addEventListener("input", () => {
      clearError();
      if (!hasSuggestions()) box.removeAttribute("open");
    }, { signal });
    box.addEventListener("before-toggle", (event) => {
      if (event instanceof CustomEvent && event.detail.open && !hasSuggestions()) event.preventDefault();
    }, { signal });
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = "value" in box && typeof box.value === "string" ? box.value : "";
    const missing = autocomplete ? input.value.trim() === "" : selected === "";
    field.setAttribute("invalid", String(missing));
    if (missing) {
      status.textContent = "";
      if (autocomplete) input.focus();
      return;
    }
    const option = box.querySelector(`[role="option"][data-value="${CSS.escape(selected)}"]`);
    status.textContent = autocomplete ? `Trip to ${input.value} saved.` : `Issue assigned to ${option?.textContent?.trim() ?? selected}.`;
  }, { signal });
}

async function searchListbox(root, signal) {
  const tag = root.querySelector("hui-autocomplete, hui-combobox")?.localName;
  if (tag !== "hui-autocomplete" && tag !== "hui-combobox") return;
  await customElements.whenDefined(tag);
  const box = root.querySelector(tag);
  const input = box?.querySelector("input");
  const popup = box?.querySelector(`.${tag}-popup`);
  const loading = popup?.querySelector("[data-listbox-loading]");
  const error = popup?.querySelector("[data-listbox-error]");
  const message = popup?.querySelector("[data-listbox-message]");
  if (signal?.aborted || !box || !("filter" in box) || !input || !popup || !loading || !message) return;
  const autocomplete = tag === "hui-autocomplete";
  const options = [...popup.querySelectorAll(`.${tag}-item`)];
  let timer;
  box.filter = () => false;

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const query = autocomplete ? input.value : input.value.trim();
    message.toggleAttribute("hidden", Boolean(query));
    loading.toggleAttribute("hidden", !query);
    error?.setAttribute("hidden", "");
    if (autocomplete) popup.setAttribute("aria-busy", String(Boolean(query)));
    if (!query) {
      box.filter = () => false;
      if (autocomplete) box.removeAttribute("open");
      else message.textContent = "Type a name to search the directory.";
      return;
    }
    timer = setTimeout(() => {
      loading.setAttribute("hidden", "");
      if (autocomplete) popup.setAttribute("aria-busy", "false");
      const key = query.toLowerCase();
      const failed = autocomplete && key === "error";
      const results = failed ? [] : options.filter(option => option.textContent?.toLowerCase().includes(key));
      box.filter = (_, option) => results.includes(option);
      if (failed) {
        error?.removeAttribute("hidden");
        return;
      }
      message.removeAttribute("hidden");
      const count = results.length;
      message.textContent = autocomplete
        ? count === 0 ? "No suggestions. You can still use this city." : `${count} ${count === 1 ? "suggestion" : "suggestions"}`
        : count === 0 ? `No one named “${query}”.` : `${count} ${count === 1 ? "person" : "people"} found`;
    }, autocomplete ? 700 : 900);
  }, { signal });
  signal?.addEventListener("abort", () => clearTimeout(timer), { once: true });
}

function submitFormSummary(root, signal) {
  const form = root.querySelector("form[data-form-summary]");
  const status = form?.querySelector('[role="status"]');
  if (!(form instanceof HTMLFormElement) || !status) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const emails = data.getAll("emails");
    switch (form.getAttribute("data-form-summary")) {
      case "form-newsletter":
        status.textContent = `Subscribed ${data.get("email")}.`;
        break;
      case "form-profile-card":
        status.textContent = `Saved ${data.get("firstName")} ${data.get("lastName")} with ${emails.length} email ${emails.length === 1 ? "type" : "types"}.`;
        break;
      case "checkbox-group-form":
        status.textContent = emails.length ? `Saved: ${emails.join(", ")}.` : "Saved. You will not receive any emails.";
        break;
    }
  }, { signal });
}

function validateTerms(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const checkbox = field?.querySelector("hui-checkbox");
  const status = form?.querySelector('[role="status"]');
  if (!form || !field || !checkbox || !status) return;
  checkbox.addEventListener("change", () => {
    field.setAttribute("invalid", "false");
    status.textContent = "";
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const control = checkbox.querySelector("input");
    const accepted = Boolean(control?.checked);
    field.setAttribute("invalid", String(!accepted));
    status.textContent = accepted ? "Account created." : "";
    if (!accepted) control?.focus();
  }, { signal });
}

function reserveUsername(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const error = field?.querySelector(".hui-field-error");
  const button = form?.querySelector('button[type="submit"]');
  const spinner = button?.querySelector("[data-form-spinner]");
  const status = form?.querySelector('[aria-live="polite"]');
  if (!form || !field || !error || !(button instanceof HTMLButtonElement) || !spinner || !status) return;
  field.addEventListener("input", () => {
    field.setAttribute("invalid", "false");
    error.textContent = "";
    status.textContent = "";
  }, { signal });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.hasAttribute("data-loading")) return;
    const username = String(new FormData(form).get("username") ?? "");
    field.setAttribute("invalid", "false");
    error.textContent = "";
    status.textContent = "";
    button.setAttribute("aria-disabled", "true");
    button.setAttribute("aria-busy", "true");
    button.setAttribute("data-loading", "");
    spinner.removeAttribute("hidden");
    await new Promise(resolve => setTimeout(resolve, 700));
    if (signal?.aborted) return;
    const taken = ["admin", "support", "root"].includes(username.toLowerCase());
    button.removeAttribute("aria-disabled");
    button.removeAttribute("aria-busy");
    button.removeAttribute("data-loading");
    spinner.setAttribute("hidden", "");
    if (new FormData(form).get("username") !== username) return;
    field.setAttribute("invalid", String(taken));
    error.textContent = taken ? `${username} is already taken. Try another one.` : "";
    status.textContent = taken ? "" : `Reserved ${username}.`;
  }, { signal });
}

function validateDetails(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[aria-live="polite"]');
  if (!form || !status) return;
  const fields = Array.from(form.querySelectorAll("hui-field[name]"));
  form.addEventListener("input", (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    const field = event.target.closest("hui-field");
    if (!field) return;
    field.setAttribute("invalid", "false");
    const error = field.querySelector(".hui-field-error");
    if (error) error.textContent = "";
    status.textContent = "";
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const age = Number(data.get("age"));
    const errors = {
      name: data.get("name") ? "" : "Enter your name.",
      age: !Number.isFinite(age) ? "Enter your age as a number." : age <= 0 ? "Enter an age above zero." : "",
    };
    for (const field of fields) {
      const message = field.getAttribute("name") === "age" ? errors.age : errors.name;
      field.setAttribute("invalid", String(Boolean(message)));
      const error = field.querySelector(".hui-field-error");
      if (error) error.textContent = message;
    }
    status.textContent = errors.name || errors.age ? "Check the highlighted fields." : "Details saved.";
  }, { signal });
}

function reviewAccountSecurity(root, signal) {
  const alert = root.querySelector(".hui-alert");
  const summary = root.querySelector("[data-alert-summary]");
  const title = alert?.querySelector(".hui-alert-title");
  const description = alert?.querySelector(".hui-alert-description");
  const buttons = alert?.querySelectorAll("button");
  if (!summary || !alert || !title || !description || buttons?.length !== 2) return;
  const [later, confirm] = buttons;
  let state = "review";
  const render = (next) => {
    state = next;
    const secured = state === "secured";
    const postponed = state === "later";
    alert.setAttribute("data-variant", secured ? "success" : postponed ? "warning" : "info");
    for (const icon of alert.querySelectorAll("[data-alert-icon]")) {
      icon.toggleAttribute("hidden", icon.getAttribute("data-alert-icon") !== state);
    }
    summary.textContent = secured ? "On" : "Off";
    title.textContent = secured ? "Two-step verification is on" : postponed ? "Two-step verification is still off" : "Protect your account";
    description.textContent = secured ? "New devices now require an additional sign-in step."
      : postponed ? "You can return to this setup whenever you are ready." : "Require a second step when someone signs in on a new device.";
    later.toggleAttribute("hidden", secured);
    later.textContent = postponed ? "Review setup" : "Later";
    confirm.toggleAttribute("hidden", postponed);
    confirm.textContent = secured ? "Reset example" : "Turn on";
  };
  later.addEventListener("click", () => render(state === "later" ? "review" : "later"), { signal });
  confirm.addEventListener("click", () => render(state === "secured" ? "review" : "secured"), { signal });
}

function testWebhook(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const input = field?.querySelector("input");
  const alert = form?.querySelector(".hui-alert");
  const title = alert?.querySelector(".hui-alert-title");
  const description = alert?.querySelector(".hui-alert-description");
  const button = form?.querySelector('button[type="submit"]');
  if (!form || !field || !input || !alert || !title || !description || !button) return;
  const render = (connected) => {
    const variant = connected ? "success" : "error";
    alert.setAttribute("data-variant", variant);
    for (const icon of alert.querySelectorAll("[data-alert-icon]")) {
      icon.toggleAttribute("hidden", icon.getAttribute("data-alert-icon") !== variant);
    }
    title.textContent = connected ? "Webhook connected" : "Connection failed";
    description.textContent = connected ? "The endpoint is ready to receive workspace events."
      : "Enter a secure URL that starts with https://, then try again.";
    button.textContent = connected ? "Test again" : "Test connection";
  };
  const secure = () => input.value.startsWith("https://");
  input.addEventListener("input", () => {
    field.setAttribute("invalid", String(!secure()));
    render(false);
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render(secure());
  }, { signal });
}

function editDisplayName(root, signal) {
  const form = root.querySelector("form");
  const alert = form?.querySelector(".hui-alert");
  const button = form?.querySelector("button");
  const input = form?.querySelector("input");
  if (!form || !alert || !button || !input) return;
  const render = (saved) => {
    alert.toggleAttribute("hidden", !saved);
    button.type = saved ? "button" : "submit";
    button.textContent = saved ? "Edit profile" : "Save changes";
  };
  input.addEventListener("input", () => render(false), { signal });
  button.addEventListener("click", (event) => {
    if (button.type !== "button") return;
    event.preventDefault();
    render(false);
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render(true);
  }, { signal });
}

function runPendingDialog(root, signal) {
  const dialog = root.querySelector("hui-alert-dialog, hui-dialog");
  const form = dialog?.querySelector("form");
  const submit = dialog?.querySelector('button[data-dialog-action], button[type="submit"]');
  const spinner = submit?.querySelector("[data-form-spinner]");
  const cancel = dialog?.querySelector("button.hui-dialog-close, button.hui-alert-dialog-close");
  const input = form?.querySelector("input");
  const status = root.querySelector('p[role="status"]');
  if (!dialog || !spinner || !status || !(submit instanceof HTMLButtonElement) ||
    !(cancel instanceof HTMLButtonElement)) return;
  const failure = dialog.querySelector("[data-dialog-failure]");
  const footer = dialog.querySelector(".hui-alert-dialog-footer");
  failure?.removeAttribute("hidden");
  failure?.remove();
  let attempts = 0;
  let timer = 0;
  let pending = false;
  const setPending = (value) => {
    pending = value;
    // The guard in save prevents a second request without dropping focus.
    submit.setAttribute("aria-disabled", String(value));
    submit.setAttribute("aria-busy", String(value));
    submit.toggleAttribute("data-loading", value);
    cancel.disabled = value;
    if (input) input.readOnly = value;
    spinner.toggleAttribute("hidden", !value);
  };
  dialog.addEventListener("before-toggle", (event) => {
    if (!(event instanceof CustomEvent) || event.target !== dialog) return;
    if (!event.detail.open && pending) event.preventDefault();
    if (event.detail.open && input) input.value = "";
    if (event.detail.open && failure) {
      attempts = 0;
      failure.remove();
    }
  }, { signal });
  const save = (event) => {
    event.preventDefault();
    if (pending) return;
    const email = input?.value ?? "";
    if (form) status.textContent = "";
    failure?.remove();
    setPending(true);
    timer = window.setTimeout(() => {
      setPending(false);
      if (failure && ++attempts === 1) {
        footer?.before(failure);
        return;
      }
      dialog.removeAttribute("open");
      if (input) input.value = "";
      status.textContent = form ? `Invitation sent to ${email}.` : "Dana was removed.";
    }, 1200);
  };
  if (form) form.addEventListener("submit", save, { signal });
  else submit.addEventListener("click", save, { signal });
  signal?.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
}

function confirmTypedName(root, signal) {
  const dialog = root.querySelector("hui-alert-dialog");
  const form = dialog?.querySelector("form");
  const input = form?.querySelector("input");
  const submit = form?.querySelector('button[type="submit"]');
  const status = root.querySelector('p[role="status"]');
  if (!dialog || !form || !input || !(submit instanceof HTMLButtonElement) || !status) return;
  const project = form.getAttribute("data-confirm-text");
  const sync = () => { submit.disabled = input.value !== project; };
  dialog.addEventListener("before-toggle", (event) => {
    if (!(event instanceof CustomEvent) || event.target !== dialog || !event.detail.open) return;
    input.value = "";
    sync();
  }, { signal });
  input.addEventListener("input", sync, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value !== project) return;
    dialog.removeAttribute("open");
    status.textContent = `${project} was deleted.`;
  }, { signal });
}

function confirmDraft(root, signal) {
  const dialog = root.querySelector("hui-dialog");
  const confirm = dialog?.querySelector("hui-alert-dialog");
  const input = dialog?.querySelector("textarea");
  const form = dialog?.querySelector("form");
  const discard = confirm?.querySelector('button:not(.hui-alert-dialog-close)');
  if (!dialog || !confirm || !input || !form || !discard) return;
  const closeDraft = () => {
    input.value = "";
    confirm.removeAttribute("open");
    dialog.removeAttribute("open");
  };
  dialog.addEventListener("before-toggle", (event) => {
    if (!(event instanceof CustomEvent) || event.target !== dialog || event.detail.open || !input.value) return;
    event.preventDefault();
    confirm.setAttribute("open", "");
  }, { signal });
  discard.addEventListener("click", closeDraft, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    closeDraft();
  }, { signal });
}

function openDialogFromMenu(root, signal) {
  const menu = root.querySelector("hui-menu");
  const dialog = root.querySelector("hui-dialog");
  if (!menu || !dialog) return;
  menu.addEventListener("select", () => {
    dialog.setAttribute("open", "");
  }, { signal });
}

function formatRecoveryCode(root, signal) {
  const otp = root.querySelector("hui-otp-field");
  const description = root.querySelector(".hui-field-description");
  if (!otp || !description) return;
  const instructions = description.textContent;
  otp.addEventListener("input", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const code = event.detail.value;
    description.textContent = code.length === 8
      ? `Ready to verify ${code.slice(0, 4)}-${code.slice(4)}.`
      : instructions;
  }, { signal });
}

function verifyCompleteCode(root, signal) {
  const otp = root.querySelector("hui-otp-field");
  const pending = root.querySelector("[data-otp-checking]");
  const status = root.querySelector("[data-otp-status]");
  if (!otp || !pending || !status) return;
  let timer = 0;
  otp.addEventListener("change", () => {
    otp.setAttribute("readonly", "");
    pending.removeAttribute("hidden");
    status.setAttribute("hidden", "");
    timer = window.setTimeout(() => {
      pending.setAttribute("hidden", "");
      status.removeAttribute("hidden");
      status.textContent = "Code accepted. You’re signed in.";
    }, 1200);
  }, { once: true, signal });
  signal?.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
}

function verifyMaskedCode(root, signal) {
  const form = root.querySelector("form");
  const field = form?.querySelector("hui-field");
  const otp = field?.querySelector("hui-otp-field");
  const error = field?.querySelector(".hui-field-error");
  const status = field?.querySelector('[aria-live="polite"]');
  if (!form || !field || !otp || !error || !status) return;
  const expected = form.getAttribute("data-otp-expected");
  const instructions = status.textContent;
  otp.addEventListener("input", () => {
    field.setAttribute("invalid", "false");
  }, { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const matches = new FormData(form).get("loginCode") === expected;
    field.setAttribute("invalid", String(!matches));
    status.textContent = matches ? "Code verified. You’re signed in." : instructions;
  }, { signal });
}

function saveSliderOnCommit(root, signal) {
  const slider = root.querySelector("hui-slider");
  const status = root.querySelector('[role="status"]');
  if (!slider || !status) return;
  slider.addEventListener("change", (event) => {
    if (event instanceof CustomEvent) status.textContent = `Saved: ${event.detail.value} minutes`;
  }, { signal });
}

function syncSliderWidth(root, signal) {
  const slider = root.querySelector("hui-slider");
  const number = root.querySelector("hui-number-field");
  const input = number?.querySelector("input");
  if (!slider || !number || !input) return;
  slider.addEventListener("input", (event) => {
    if (event instanceof CustomEvent) number.setAttribute("value", String(event.detail.value));
  }, { signal });
  input.addEventListener("input", () => {
    const value = input.value || slider.getAttribute("min") || "200";
    slider.setAttribute("value", value);
    if (!input.value) number.setAttribute("value", value);
  }, { signal });
}

function saveSliderVolume(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = `Volume saved at ${new FormData(form).get("volume")}.`;
  }, { signal });
}

function reviewInvoices(root, signal) {
  const tabs = root.querySelector("hui-tabs");
  const button = tabs?.querySelector("[data-select-tab]");
  button?.addEventListener("click", () => {
    const value = button.getAttribute("data-select-tab");
    const tab = value && tabs?.querySelector(`.hui-tabs-trigger[data-value="${CSS.escape(value)}"]`);
    if (tab instanceof HTMLButtonElement) tab.click();
  }, { signal });
}

function chooseLocalFile(root, signal) {
  const input = root.querySelector('input[type="file"]');
  const [choose, clear] = root.querySelectorAll("button");
  const title = root.querySelector('[role="status"]');
  if (!(input instanceof HTMLInputElement) || !choose || !clear || !title) return;
  const initial = title.textContent;
  const refresh = () => {
    const name = input.files?.[0]?.name;
    title.textContent = name || initial;
    clear.hidden = !name;
  };
  choose.addEventListener("click", () => input.click(), { signal });
  input.addEventListener("change", refresh, { signal });
  clear.addEventListener("click", () => {
    input.value = "";
    refresh();
    choose.focus();
  }, { signal });
}

function saveWithSpinner(root, signal) {
  const button = root.querySelector("button[data-save-duration]");
  const spinner = button?.querySelector("[data-form-spinner]");
  const label = button?.querySelector("[data-save-label]");
  const status = root.querySelector('[aria-live="polite"]');
  if (!(button instanceof HTMLButtonElement) || !spinner || !status) return;
  const duration = Number(button.dataset.saveDuration);
  let timer = 0;
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-busy") === "true") return;
    // Keep focus on the initiating button while the save is in progress.
    button.setAttribute("aria-disabled", "true");
    button.setAttribute("aria-busy", "true");
    button.setAttribute("data-loading", "");
    spinner.removeAttribute("hidden");
    if (label) label.textContent = "Saving changes…";
    status.textContent = label ? "" : "Saving…";
    timer = window.setTimeout(() => {
      button.removeAttribute("aria-disabled");
      button.setAttribute("aria-busy", "false");
      button.removeAttribute("data-loading");
      spinner.setAttribute("hidden", "");
      if (label) label.textContent = "Save changes";
      status.textContent = label ? "All changes saved." : "Changes saved.";
    }, duration);
  }, { signal });
  signal?.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
}

function createProfile(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[aria-live="polite"]');
  if (!form || !status) return;
  const instructions = status.textContent;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(form).get("name");
    status.textContent = name ? `Created profile for ${name}.` : instructions;
  }, { signal });
  form.addEventListener("reset", () => { status.textContent = instructions; }, { signal });
}

function showStorage(root, signal) {
  const card = root.querySelector(".hui-card");
  const button = card?.querySelector("button");
  const loading = card?.querySelector("[data-storage-loading]");
  const values = card?.querySelector("[data-storage-values]");
  if (!card || !button || !loading || !values) return;
  button.addEventListener("click", () => {
    const pending = card.getAttribute("aria-busy") !== "true";
    card.setAttribute("aria-busy", String(pending));
    loading.toggleAttribute("hidden", !pending);
    values.toggleAttribute("hidden", pending);
    button.textContent = pending ? "Show data" : "Show loading";
  }, { signal });
}

function controlAccordion(root, signal) {
  const accordion = root.querySelector("hui-accordion");
  const button = root.querySelector("button.hui-button");
  const status = root.querySelector("p");
  if (!accordion || !button || !status) return;
  const sections = Array.from(accordion.querySelectorAll(".hui-accordion-item"), item => item.getAttribute("data-value"));
  const refresh = () => {
    const count = (accordion.getAttribute("value") ?? "").split(",").filter(Boolean).length;
    button.textContent = count === sections.length ? "Close all" : "Open all";
    status.replaceChildren(String(count), " of ", String(sections.length), " open");
  };
  accordion.addEventListener("change", refresh, { signal });
  button.addEventListener("click", () => {
    accordion.setAttribute("value", button.textContent === "Close all" ? "" : sections.join(","));
    refresh();
  }, { signal });
  refresh();
}

function inviteByEmail(root, signal) {
  const status = root.querySelector('[role="status"]');
  const form = root.querySelector("form");
  if (!status || !form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = new FormData(form).get("email");
    status.textContent = `Invitation sent to ${email}.`;
  }, { signal });
}

function updateMarketingPreference(root, signal) {
  const preference = root.querySelector("hui-switch");
  const spinner = root.querySelector("[data-preference-spinner]");
  const status = root.querySelector('[role="status"]');
  if (!preference || !spinner || !status) return;
  let timer;
  signal?.addEventListener("abort", () => clearTimeout(timer), { once: true });
  preference.addEventListener("change", (event) => {
    if (!(event instanceof CustomEvent) || typeof event.detail?.checked !== "boolean") return;
    const enabled = event.detail.checked;
    preference.setAttribute("readonly", "");
    spinner.hidden = false;
    status.textContent = "Saving…";
    timer = setTimeout(() => {
      preference.setAttribute("checked", "");
      preference.removeAttribute("readonly");
      spinner.hidden = true;
      status.textContent = enabled ? "On" : "Couldn't save. Try again.";
    }, 800);
  }, { signal });
}

function saveMarketingPreference(root, signal) {
  const form = root.querySelector("form");
  const status = form?.querySelector('[role="status"]');
  if (!form || !status) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const enabled = new FormData(form).has("marketing");
    status.textContent = `Saved. Marketing emails are ${enabled ? "on" : "off"}.`;
  }, { signal });
}

function filterInvoices(root, signal) {
  const body = root.querySelector("tbody");
  const empty = body?.querySelector("[data-invoice-empty]");
  const rows = Array.from(body?.querySelectorAll("[data-invoice-status]") ?? []);
  const filters = root.querySelectorAll("[aria-pressed][data-invoice-filter]");
  if (!body || !empty) return;
  for (const row of rows) {
    row.remove();
    row.removeAttribute("hidden");
  }
  root.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-invoice-filter]") : null;
    const filter = button?.getAttribute("data-invoice-filter");
    if (!filter) return;
    for (const item of filters) {
      const selected = item.getAttribute("data-invoice-filter") === filter;
      item.setAttribute("aria-pressed", String(selected));
      item.setAttribute("data-variant", selected ? "secondary" : "ghost");
    }
    const visible = rows.filter(row => filter === "All" || row.getAttribute("data-invoice-status") === filter);
    body.replaceChildren(...(visible.length ? visible : [empty]));
  }, { signal });
}

function changeFileView(root, signal) {
  const group = root.querySelector("hui-toggle-group");
  const files = root.querySelector("ul");
  if (!group || !files) return;
  let view = group.getAttribute("value");
  group.addEventListener("change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const next = event.detail.value;
    if (!next) {
      if (view) group.setAttribute("value", view);
      return;
    }
    view = next;
    const grid = view === "grid";
    files.className = grid ? "grid min-h-40 grid-cols-2 content-start gap-2" : "grid min-h-40 content-start gap-1";
    for (const file of files.children) {
      file.className = grid
        ? "flex h-18 items-end rounded-md bg-muted p-3 text-sm"
        : "rounded-md bg-muted px-3 py-1.5 text-sm";
    }
  }, { signal });
}

function countStatuses(root, signal) {
  const group = root.querySelector("hui-toggle-group");
  const status = root.querySelector('[role="status"]');
  if (!group || !status) return;
  group.addEventListener("change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const count = event.detail.value.length;
    status.textContent = count ? `Showing ${count} of 3 statuses` : "Showing every task";
  }, { signal });
}

function countCharacters(root, signal) {
  const textarea = root.querySelector("textarea");
  const counter = root.querySelector("p");
  if (!textarea || !counter) return;
  textarea.addEventListener("input", () => {
    counter.textContent = `${textarea.maxLength - textarea.value.length} characters left`;
  }, { signal });
}

function submitTextarea(root, signal) {
  const form = root.querySelector("form");
  const textarea = form?.querySelector("textarea");
  const field = textarea?.closest("hui-field");
  const status = form?.querySelector('[role="status"]');
  if (!form || !textarea || !field || !status) return;
  textarea.addEventListener("input", () => field.setAttribute("invalid", "false"), { signal });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = String(new FormData(form).get("message") ?? "");
    const valid = Boolean(message.trim());
    field.setAttribute("invalid", String(!valid));
    status.textContent = valid ? `Message sent (${message.length} characters).` : "";
    if (!valid) textarea.focus();
  }, { signal });
}

async function selectChartSeries(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  if (signal?.aborted || !chart || !("options" in chart)) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const choices = Array.from(root.querySelectorAll("button[data-chart-choice]"));
  const summary = root.querySelector('[aria-live="polite"]');
  const type = chart.getAttribute("type");
  for (const count of root.querySelectorAll("[data-chart-kilos]")) count.replaceChildren(count.getAttribute("data-chart-kilos") ?? "", "M kg");
  for (const percentage of root.querySelectorAll("[data-chart-percent]")) {
    percentage.replaceChildren("(", percentage.getAttribute("data-chart-percent") ?? "", "%)");
  }
  const totals = new Map();
  if (summary) {
    for (const key of Object.keys(options.config)) {
      let total = 0;
      for (const row of options.data) total += Number(row[key]);
      totals.set(key, total);
    }
  }
  let selected = type === "pie" ? options.selectedSector : options.selectedDataKey;
  const select = (key = "") => {
    selected = key || null;
    if (type === "pie") chart.options = { ...options, selectedSector: selected };
    if (type === "area" || type === "radar") chart.options = { ...options, selectedDataKey: selected };
    for (const choice of choices) {
      const active = choice.getAttribute("data-chart-choice") === key;
      if (choice.hasAttribute("aria-pressed")) choice.setAttribute("aria-pressed", String(active));
      if (choice.hasAttribute("data-chart-dim")) choice.classList.toggle("opacity-40", Boolean(selected) && !active);
    }
    if (summary) {
      const total = selected ? totals.get(selected) : Array.from(totals.values()).reduce((sum, value) => sum + value, 0);
      const label = selected ? options.config[selected].label : "All orders";
      summary.textContent = `${label}: ${total} this week`;
    }
  };
  chart.addEventListener("chart-selection-change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    select(event.detail?.dataKey ?? event.detail ?? "");
  }, { signal });
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      const key = choice.getAttribute("data-chart-choice") ?? "";
      select((type === "pie" || choice.hasAttribute("data-chart-dim")) && key === selected ? "" : key);
    }, { signal });
  }
}

async function cycleGauge(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const button = root.querySelector("button[data-chart-readings]");
  if (signal?.aborted || !chart || !("options" in chart) || !button) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const readings = (button.getAttribute("data-chart-readings") ?? "").split(",").map(Number);
  let index = 0;
  button.addEventListener("click", () => {
    index = (index + 1) % readings.length;
    chart.options = { ...options, value: readings[index] };
  }, { signal });
}

async function selectFunnelStage(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const summary = root.querySelector('[aria-live="polite"]');
  if (signal?.aborted || !chart || !("options" in chart) || !summary) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const choices = Array.from(root.querySelectorAll("button[data-chart-stage]"));
  const select = (index = 0) => {
    const row = options.data[index];
    if (!row) return;
    for (const choice of choices) {
      const active = Number(choice.getAttribute("data-chart-stage")) === index;
      choice.setAttribute("data-variant", active ? "default" : "outline");
      choice.setAttribute("aria-pressed", String(active));
    }
    summary.textContent = row.note;
  };
  for (const choice of choices) {
    choice.addEventListener("click", () => select(Number(choice.getAttribute("data-chart-stage"))), { signal });
  }
  chart.addEventListener("chart-stage-click", (event) => {
    if (event instanceof CustomEvent) select(event.detail.index);
  }, { signal });
}

async function selectReferrer(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const caption = root.querySelector("span[data-chart-caption]");
  const value = root.querySelector("span[data-chart-total]");
  if (signal?.aborted || !chart || !("options" in chart) || !caption || !value) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const visits = new Map();
  let total = 0;
  for (const row of options.data) {
    visits.set(row.source, row.visits);
    total += row.visits;
  }
  let selected = options.selectedName;
  chart.addEventListener("chart-value-change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    selected = selected === event.detail.name ? null : event.detail.name;
    chart.options = { ...options, selectedName: selected };
    caption.textContent = selected ? `Visits from ${selected}` : "All visits";
    value.textContent = (selected ? visits.get(selected) ?? 0 : total).toLocaleString();
  }, { signal });
}

async function selectBackup(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const summary = root.querySelector('[aria-live="polite"]');
  const label = summary?.querySelector("span");
  if (signal?.aborted || !chart || !("options" in chart) || !summary || !label) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const select = (index = 0) => {
    const run = options.data[index];
    if (!run) return;
    label.replaceChildren(run.night, ": ", options.config[run.status].label, ".");
    summary.replaceChildren(label, " ", run.note);
  };
  select(Number(summary.getAttribute("data-chart-start")));
  chart.addEventListener("chart-block-click", (event) => {
    if (event instanceof CustomEvent) select(event.detail.index);
  }, { signal });
}

async function selectContributionDay(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const previous = root.querySelector('button[data-chart-step="-1"]');
  const next = root.querySelector('button[data-chart-step="1"]');
  const summary = root.querySelector('[aria-live="polite"]');
  const date = summary?.firstElementChild;
  const orders = summary?.lastElementChild;
  if (signal?.aborted || !chart || !("options" in chart) || !summary || !date || !orders ||
    !(previous instanceof HTMLButtonElement) || !(next instanceof HTMLButtonElement)) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  let index = Number(summary.getAttribute("data-chart-start"));
  const byDate = new Map();
  for (const [position, row] of options.data.entries()) byDate.set(row.date, position);
  const select = (position = index) => {
    const row = options.data[position];
    if (!row) return;
    index = position;
    date.textContent = new Date(row.date + "T00:00:00Z").toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric", timeZone: "UTC",
    });
    orders.replaceChildren(String(row.orders), " orders shipped");
    previous.disabled = index === 0;
    next.disabled = index === options.data.length - 1;
  };
  previous.addEventListener("click", () => select(index - 1), { signal });
  next.addEventListener("click", () => select(index + 1), { signal });
  chart.addEventListener("chart-day-click", (event) => {
    if (event instanceof CustomEvent && byDate.has(event.detail.date)) select(byDate.get(event.detail.date));
  }, { signal });
}

async function selectScatterPoint(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const menu = root.querySelector("select");
  const summary = root.querySelector('[aria-live="polite"]');
  if (signal?.aborted || !chart || !("options" in chart) || !menu || !summary) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const parks = new Map();
  for (const row of options.data) parks.set(row.park, row);
  const showSummary = (name = "") => {
    const park = parks.get(name);
    if (park) summary.replaceChildren(String(park.trails), " km of trails, ", String(park.visitors), "k visitors a month");
  };
  showSummary(menu.value);
  const select = (name = "") => {
    const park = parks.get(name);
    if (!park) return;
    menu.value = name;
    const parts = Array.from(options.parts, entry => {
      if (!entry || typeof entry !== "object" || !("part" in entry) || entry.part !== "ReferenceDot") return entry;
      return { ...entry, x: park.trails, y: park.visitors, label: park.park };
    });
    chart.options = { ...options, parts };
    showSummary(name);
  };
  menu.addEventListener("change", () => select(menu.value), { signal });
  chart.addEventListener("chart-point-click", (event) => {
    if (event instanceof CustomEvent) select(event.detail.datum.park);
  }, { signal });
}

async function chooseGaugeStation(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  if (signal?.aborted || !chart || !("options" in chart)) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const choices = Array.from(root.querySelectorAll("button[data-chart-reading]"));
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
      chart.options = { ...options, value: Number(choice.getAttribute("data-chart-reading")) };
    }, { signal });
  }
}

async function sizeInventory(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  if (signal?.aborted || !chart || !("options" in chart)) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const choices = Array.from(root.querySelectorAll("button[data-stock-measure]"));
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      const rows = JSON.parse(choice.getAttribute("data-stock-rows") ?? "[]");
      const groups = new Map();
      for (const [group, name, value] of rows) {
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push({ name, value });
      }
      const data = Array.from(groups, ([name, children]) => ({ name, children }));
      const stockValue = choice.getAttribute("data-stock-measure") === "value";
      const valueFormatter = { type: "number", prefix: stockValue ? "$" : "", suffix: stockValue ? "k" : " m²" };
      const parts = Array.from(options.parts, entry => entry && typeof entry === "object" ? { ...entry, valueFormatter } : entry);
      chart.options = { ...options, data, parts };
      for (const button of choices) {
        const active = button === choice;
        button.setAttribute("aria-pressed", String(active));
        button.classList.toggle("opacity-40", !active);
        button.classList.toggle("hover:opacity-70", !active);
      }
    }, { signal });
  }
}

function showPipelineBuild(root, signal) {
  const build = root.querySelector("[data-build-number]");
  const result = root.querySelector("[data-build-result]");
  if (!build || !result) return;
  root.addEventListener("chart-block-click", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const run = event.detail.datum;
    build.textContent = run.run.slice(1);
    result.textContent = run.reason;
    result.className = run.state === "failed" ? "text-[#E43861]" : "text-primary";
  }, { signal });
}

function showMeetingTime(root, signal) {
  const summary = root.querySelector("[data-chart-days]");
  const time = summary?.firstElementChild;
  const availability = summary?.lastElementChild;
  const dot = availability?.firstElementChild;
  if (!summary || !time || !availability || !dot) return;
  const days = new Map(JSON.parse(summary.getAttribute("data-chart-days") ?? "[]"));
  const show = (day = "", hour = "", people = 0) => {
    time.replaceChildren(String(days.get(day) ?? day), " at ", hour, ":00");
    availability.replaceChildren(dot, String(people), " of 10 free");
  };
  const [day, hour, people] = JSON.parse(summary.getAttribute("data-current-slot") ?? "[]");
  show(day, hour, people);
  root.addEventListener("chart-cell-click", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const slot = event.detail.datum;
    show(slot.day, slot.hour, slot.people);
  }, { signal });
}

async function selectErrorRoute(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const share = root.querySelector("[data-error-share]");
  const cause = root.querySelector("[data-error-cause]");
  const release = root.querySelector("[data-error-release]");
  if (signal?.aborted || !chart || !("options" in chart) || !share || !cause || !release) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  let total = 0;
  const routes = new Map();
  for (const row of options.data) {
    routes.set(row.route, row);
    total += row.errors;
  }
  chart.addEventListener("chart-value-change", (event) => {
    if (!(event instanceof CustomEvent)) return;
    const row = routes.get(event.detail.name);
    if (!row) return;
    chart.options = { ...options, selectedName: row.route };
    share.replaceChildren(String(Math.round(row.errors / total * 100)), "%");
    cause.textContent = row.cause;
    release.textContent = row.release;
  }, { signal });
}

async function showChartRange(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const summary = root.querySelector('[aria-live="polite"]');
  if (signal?.aborted || !chart || !("options" in chart) || !summary) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const render = (start = 0, end = options.data.length - 1) => {
    const rows = options.data.slice(start, end + 1);
    if (!rows.length) return;
    let visitors = 0;
    for (const row of rows) visitors += row.members + row.guests;
    summary.replaceChildren(rows[0].date, " to ", rows.at(-1).date, ":", " ",
      visitors.toLocaleString("en-US"), " visitors");
  };
  render();
  chart.addEventListener("chart-range-change", (event) => {
    if (event instanceof CustomEvent) render(event.detail.startIndex, event.detail.endIndex);
  }, { signal });
}

// The portable examples use the same option and part names as their React sources.
async function chooseChartOption(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const control = root.querySelector("[data-chart-option]");
  const option = control?.getAttribute("data-chart-option");
  if (signal?.aborted || !chart || !control || !option || !("options" in chart)) return;
  const choices = control.querySelectorAll("button");
  const original = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
      const value = choice.value === "true" ? true : choice.value === "false" ? false : Number(choice.value);
      if (option === "summaryShare") {
        const cells = Array.from(root.querySelectorAll("[data-count]"));
        const total = cells.reduce((sum, cell) => sum + Number(cell.getAttribute("data-count")), 0);
        for (const cell of cells) {
          const count = Number(cell.getAttribute("data-count"));
          cell.textContent = value ? (100 * count / total).toFixed(1) + "%" : String(count);
        }
      } else if (option === "sortGain") {
        const data = [...original.data].sort((a, b) => value ? (b.end - b.start) - (a.end - a.start) : b.end - a.end);
        chart.options = { ...original, data };
      } else {
        const [target, prop] = option.split(".");
        const setting = option === "Line.curveType" ? (value ? "smooth" : "linear")
          : option === "Rings.sort" ? (value ? "descending" : "none")
          : option === "layout" ? (value ? "circular" : "fixed") : value;
        const next = { ...original, parts: [...original.parts] };
        if (!prop) next[target] = setting;
        else for (const [index, part] of next.parts.entries()) {
          if (part.part === target) next.parts[index] = { ...part, [prop]: setting };
        }
        chart.options = next;
      }
    }, { signal });
  }
}

async function chooseChartRange(root, signal) {
  await customElements.whenDefined("hui-chart");
  const chart = root.querySelector("hui-chart");
  const controls = root.querySelector("[data-chart-days]");
  if (signal?.aborted || !chart || !("options" in chart) || !controls) return;
  const options = chart.options ?? JSON.parse(chart.querySelector("script")?.textContent ?? "{}");
  const days = JSON.parse(controls.getAttribute("data-chart-days") ?? "[]");
  const rows = Array.from(days, entry => {
    const [date, members, guests] = Array.isArray(entry) ? entry : [];
    return { date, members, guests };
  });
  const choices = Array.from(controls.querySelectorAll("button[data-chart-limit]"));
  for (const choice of choices) {
    const limit = choice.getAttribute("data-chart-limit") ?? "";
    choice.replaceChildren("Last ", limit, " days");
    choice.addEventListener("click", () => {
      for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
      chart.options = { ...options, data: rows.slice(-Number(limit)) };
    }, { signal });
  }
}

function formatWaterfallTotals(root, signal) {
  if (signal?.aborted) return;
  for (const cell of root.querySelectorAll("tbody td:last-child")) {
    const total = cell.textContent?.trim() ?? "";
    if (total.startsWith("$") && total.endsWith("k")) cell.replaceChildren("$", total.slice(1, -1), "k");
  }
}

function toggleOverdueInvoices(root, signal) {
  const table = root.querySelector("table");
  const button = root.querySelector("button");
  if (!table || !button) return;
  const [empty, invoices] = table.tBodies;
  button.addEventListener("click", () => {
    const showAll = invoices.hidden;
    empty.hidden = showAll;
    invoices.hidden = !showAll;
    table.setAttribute("aria-label", showAll ? "All invoices" : "Overdue invoices");
    button.textContent = showAll ? "Show overdue only" : "Show all invoices";
  }, { signal });
}

function sortPages(root, signal) {
  const table = root.querySelector("table");
  const body = table?.tBodies[0];
  if (!table || !body) return;
  const headers = [...table.querySelectorAll("th")];
  for (const [index, header] of headers.entries()) {
    header.querySelector("button")?.addEventListener("click", () => {
      const direction = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      for (const other of headers) {
        if (other === header) other.setAttribute("aria-sort", direction);
        else other.removeAttribute("aria-sort");
        other.querySelector("button")?.toggleAttribute("data-sorted", other === header);
        const state = other === header ? direction : "none";
        for (const icon of other.querySelectorAll("[data-direction]")) {
          icon.toggleAttribute("hidden", icon.getAttribute("data-direction") !== state);
        }
      }
      const rows = [...body.rows].sort((a, b) => {
        const left = a.cells[index].textContent ?? "";
        const right = b.cells[index].textContent ?? "";
        const order = index === 0
          ? left.localeCompare(right)
          : parseFloat(left.replaceAll(",", "")) - parseFloat(right.replaceAll(",", ""));
        return direction === "ascending" ? order : -order;
      });
      body.append(...rows);
    }, { signal });
  }
}

function removeBadges(root, signal) {
  const badges = [...root.querySelectorAll(".hui-badge")];
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "hui-button";
  reset.dataset.variant = "ghost";
  reset.dataset.size = "xs";
  reset.textContent = "Reset";
  reset.hidden = true;
  badges.at(-1)?.after(reset);
  for (const badge of badges) {
    badge.querySelector(".hui-badge-close")?.addEventListener("click", () => {
      const visible = badges.filter((item) => !item.hasAttribute("hidden"));
      const index = visible.indexOf(badge);
      const next = (visible[index + 1] ?? visible[index - 1])?.querySelector("button");
      badge.setAttribute("hidden", "");
      reset.hidden = false;
      (next ?? reset).focus();
    }, { signal });
  }
  reset.addEventListener("click", () => {
    for (const badge of badges) badge.removeAttribute("hidden");
    reset.hidden = true;
    badges[0]?.querySelector("button")?.focus();
  }, { signal });
}

function dismissAlerts(root, signal) {
  const alerts = [...root.querySelectorAll(".hui-alert")];
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "hui-button justify-self-center";
  reset.dataset.variant = "outline";
  reset.dataset.size = "sm";
  reset.textContent = "Restore alerts";
  reset.hidden = true;
  alerts.at(-1)?.after(reset);
  for (const alert of alerts) {
    alert.querySelector(".hui-alert-close")?.addEventListener("click", () => {
      alert.setAttribute("hidden", "");
      const next = alerts.find((item) => !item.hasAttribute("hidden"))?.querySelector("button");
      if (!next) reset.hidden = false;
      (next ?? reset).focus();
    }, { signal });
  }
  reset.addEventListener("click", () => {
    for (const alert of alerts) alert.removeAttribute("hidden");
    reset.hidden = true;
    alerts[0]?.querySelector("button")?.focus();
  }, { signal });
}

function togglePixelPreview(root, signal) {
  const shader = root.querySelector("hui-shader");
  const button = root.querySelector("button");
  if (!shader || !button) return;
  button.addEventListener("click", () => {
    const shown = shader.getAttribute("pixel-size") !== "1";
    shader.setAttribute("pixel-size", shown ? "1" : "32");
    shader.setAttribute("alt", shown ? "Blue and orange apartment buildings against a clear sky." : "Hidden preview.");
    button.textContent = shown ? "Hide the photo" : "Show the photo";
  }, { signal });
}

function toggleShimmerStatus(root, signal) {
  const shader = root.querySelector("hui-shader");
  const caption = shader?.querySelector("[data-shimmer-caption]");
  const button = root.querySelector("button");
  if (!shader || !caption || !button) return;
  button.addEventListener("click", () => {
    const active = shader.getAttribute("active") === "false";
    shader.setAttribute("active", String(active));
    caption.textContent = active ? "Reading three files…" : "Read three files";
    button.textContent = active ? "Finish" : "Start again";
  }, { signal });
}

function submitGlowingPrompt(root, signal) {
  const shader = root.querySelector("hui-shader");
  const form = shader?.querySelector("form");
  const prompt = form?.querySelector("textarea");
  const button = form?.querySelector("button");
  const caption = root.querySelector('[aria-live="polite"]');
  if (!shader || !form || !prompt || !button || !caption) return;
  let timer = 0;
  const show = (thinking = false) => {
    shader.setAttribute("active", String(thinking));
    prompt.readOnly = thinking;
    button.disabled = thinking || !prompt.value.trim();
    button.setAttribute("aria-label", thinking ? "Generating" : "Send");
    caption.textContent = thinking ? "Thinking…" : "Type a prompt and press Enter.";
  };
  prompt.addEventListener("input", () => { button.disabled = prompt.readOnly || !prompt.value.trim(); }, { signal });
  prompt.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    form.requestSubmit();
  }, { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (prompt.readOnly || !prompt.value.trim()) return;
    show(true);
    timer = window.setTimeout(() => {
      prompt.value = "";
      show();
    }, 3200);
  }, { signal });
  signal?.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
}

async function useOrbMicrophone(root, signal) {
  await customElements.whenDefined("hui-shader");
  const shader = root.querySelector("hui-shader");
  const button = root.querySelector("button");
  const caption = root.querySelector("p");
  if (signal?.aborted || !shader || !("options" in shader) || !button || !caption) return;
  let stream = new MediaStream();
  let listening = false;
  let requesting = false;
  const stop = () => {
    stream.getTracks().forEach(track => track.stop());
    stream = new MediaStream();
    listening = false;
    shader.options = { state: "idle", stream: null };
    button.textContent = "Use microphone";
    button.setAttribute("data-variant", "default");
    caption.textContent = "Nothing is recorded.";
  };
  button.addEventListener("click", async () => {
    if (requesting) return;
    if (listening) {
      stop();
      return;
    }
    caption.removeAttribute("role");
    caption.textContent = "Nothing is recorded.";
    requesting = true;
    try {
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (signal?.aborted) {
        microphone.getTracks().forEach(track => track.stop());
        return;
      }
      stream = microphone;
      listening = true;
      shader.options = { state: "listening", stream };
      button.textContent = "Stop";
      button.setAttribute("data-variant", "secondary");
      caption.textContent = "Speak, and the surface follows your voice.";
    } catch {
      if (signal?.aborted) return;
      caption.setAttribute("role", "alert");
      caption.textContent = "The microphone is unavailable or was not allowed.";
    } finally {
      requesting = false;
    }
  }, { signal });
  signal?.addEventListener("abort", () => stream.getTracks().forEach(track => track.stop()), { once: true });
}

function moveGlassToolbar(root, signal) {
  const area = root.querySelector("[data-glass-area]");
  const position = area?.querySelector("[data-glass-position]");
  const handle = position?.querySelector('button[aria-label="Move toolbar"]');
  if (!(area instanceof HTMLElement) || !(position instanceof HTMLElement) || !(handle instanceof HTMLButtonElement)) return;
  const axes = { x: 0, y: 0 };
  const drag = { pointer: -1, x: 0, y: 0, startX: 0, startY: 0 };
  const moves = new Map([
    ["ArrowLeft", [-16, 0]], ["ArrowRight", [16, 0]],
    ["ArrowUp", [0, -16]], ["ArrowDown", [0, 16]],
  ]);
  const move = (x = 0, y = 0) => {
    const glass = position.querySelector('[data-slot="liquid-glass"]') ?? handle.closest('[role="toolbar"]');
    if (!(glass instanceof HTMLElement)) return;
    const maxX = Math.max(0, (area.clientWidth - glass.offsetWidth) / 2 - 12);
    const maxY = Math.max(0, (area.clientHeight - glass.offsetHeight) / 2 - 12);
    axes.x = Math.min(Math.max(x, -maxX), maxX);
    axes.y = Math.min(Math.max(y, -maxY), maxY);
    position.style.transform = `translate(${axes.x}px, ${axes.y}px)`;
  };
  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    Object.assign(drag, { pointer: event.pointerId, x: event.clientX, y: event.clientY, startX: axes.x, startY: axes.y });
  }, { signal });
  handle.addEventListener("pointermove", event => {
    if (event.pointerId !== drag.pointer) return;
    move(drag.startX + event.clientX - drag.x, drag.startY + event.clientY - drag.y);
  }, { signal });
  handle.addEventListener("lostpointercapture", () => { drag.pointer = -1; }, { signal });
  handle.addEventListener("keydown", event => {
    const delta = moves.get(event.key);
    if (!delta) return;
    event.preventDefault();
    move(axes.x + delta[0], axes.y + delta[1]);
  }, { signal });
  for (const tool of position.querySelectorAll("button[aria-pressed]")) {
    tool.addEventListener("click", () => {
      tool.setAttribute("aria-pressed", String(tool.getAttribute("aria-pressed") !== "true"));
    }, { signal });
  }
}

function publishRelease(root, signal) {
  const status = root.querySelector('[role="status"]');
  root.addEventListener("click", event => {
    const action = event.target instanceof Element && event.target.closest("[data-demo-status]");
    if (action instanceof HTMLElement && status) status.textContent = action.dataset.demoStatus ?? "";
  }, { signal });
}

function cropPhoto(root, signal) {
  const frame = root.querySelector(".hui-aspect-ratio");
  const choices = root.querySelectorAll("button[data-ratio]");
  for (const button of choices) {
    button.addEventListener("click", () => {
      if (frame instanceof HTMLElement) frame.style.aspectRatio = button.getAttribute("data-ratio") ?? "";
      for (const choice of choices) {
        choice.setAttribute("aria-pressed", String(choice === button));
        choice.setAttribute("data-variant", choice === button ? "secondary" : "ghost");
      }
    }, { signal });
  }
}

function validateSignInEmail(root, signal) {
  const input = root.querySelector('input[type="email"]');
  const hint = root.querySelector('[role="status"]');
  if (!(input instanceof HTMLInputElement) || !(hint instanceof HTMLElement)) return;
  const description = hint.textContent;
  const update = () => {
    const invalid = input.validity.typeMismatch;
    input.setAttribute("aria-invalid", String(invalid));
    hint.textContent = invalid ? "Use the format name@example.com." : description;
    hint.style.color = invalid ? "var(--hui-color-foreground-danger-primary)" : "";
  };
  input.addEventListener("blur", update, { signal });
  input.addEventListener("input", () => { if (input.validity.valid) update(); }, { signal });
}

function showGuestTotal(root, signal) {
  const guests = root.querySelector("hui-number-field");
  const amount = root.querySelector("output");
  if (!guests || !amount) return;
  guests.addEventListener("input", () => {
    const value = guests.getAttribute("value");
    amount.textContent = value ? "$" + Number(value) * 48 : "—";
  }, { signal });
}

function mixOpacity(root, signal) {
  const tint = root.querySelector("[data-opacity-preview]");
  root.querySelector("hui-slider")?.addEventListener("input", event => {
    if (tint instanceof HTMLElement && event instanceof CustomEvent) tint.style.opacity = String(event.detail.value / 100);
  }, { signal });
}

function showLength(root, signal) {
  const text = root.querySelector("textarea");
  const count = root.querySelector("[data-description-length]");
  if (!text || !count) return;
  text.addEventListener("input", () => {
    count.textContent = text.value.length + " / " + text.maxLength;
  }, { signal });
}

function copyPageLink(root, signal) {
  const status = root.querySelector('[role="status"]');
  if (!status) return;
  root.querySelector('button[aria-label="Copy link"]')?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      status.textContent = "Copied";
    } catch {
      status.textContent = "Copy the address from your browser";
    }
  }, { signal });
}

function playbackMenu(root, signal) {
  const status = root.querySelector('[role="status"]');
  const title = status?.querySelector("[data-track]");
  const detail = status?.querySelector("p");
  if (!(title instanceof HTMLElement) || !title.dataset.track || !detail) return;
  const tracks = JSON.parse(title.dataset.track);
  let index = 0;
  let playing = false;
  root.addEventListener("select", event => {
    const action = event instanceof CustomEvent && event.detail?.item;
    if (!(action instanceof HTMLElement)) return;
    const command = action.dataset.playback;
    if (!command) return;
    if (command === "play" || command === "pause") {
      playing = command === "play";
      for (const item of root.querySelectorAll('[data-playback="play"], [data-playback="pause"]')) {
        const disabled = item === action;
        item.toggleAttribute("data-disabled", disabled);
        item.toggleAttribute("disabled", disabled);
        item.setAttribute("aria-disabled", String(disabled));
      }
    } else if (command === "next" || command === "previous") {
      index = (index + (command === "next" ? 1 : -1) + tracks.length) % tracks.length;
      title.textContent = tracks[index];
    } else {
      detail.textContent = "Added to " + action.textContent.trim();
      return;
    }
    detail.textContent = playing ? "Playing" : "Paused";
  }, { signal });
}

export const behaviors = {
  "alert-dismissible": { handlers: ["onClick", "onOpenChange"], setup: dismissAlerts },
  "table-empty": { handlers: ["onClick"], setup: toggleOverdueInvoices },
  "table-sortable": { setup: sortPages },
  "badge-removable": { handlers: ["onClick"], setup: removeBadges },
  "button-demo": { handlers: ["onClick"], setup: publishRelease, status: true },
  "aspect-ratio-demo": { handlers: ["onClick"], setup: cropPhoto },
  "input-demo": { handlers: ["onBlur", "onChange"], setup: validateSignInEmail },
  "number-field-demo": { handlers: ["onValueChange"], setup: showGuestTotal },
  "slider-demo": { handlers: ["onValueChange"], setup: mixOpacity },
  "textarea-demo": { handlers: ["onChange"], setup: showLength },
  "tooltip-demo": { handlers: ["onClick"], setup: copyPageLink },
  "menu-demo": { handlers: ["onClick"], setup: playbackMenu },
  "pixelate-preview": { handlers: ["onClick"], setup: togglePixelPreview },
  "shimmer-text-status": { handlers: ["onClick"], setup: toggleShimmerStatus },
  "pulsing-border-ai-input": { handlers: ["onSubmit", "onChange", "onKeyDown"], setup: submitGlowingPrompt },
  "audio-orb-microphone": { handlers: ["onClick"], setup: useOrbMicrophone },
  "liquid-glass-draggable": { handlers: ["onPointerDown", "onPointerMove", "onPointerUp", "onPointerCancel", "onKeyDown", "onClick"], setup: moveGlassToolbar },
  "ex-table-echarts-waterfall-chart": { handlers: [], setup: formatWaterfallTotals },
  "b-vendors-echarts-radar-chart": { handlers: ["onSelectionChange", "onClick"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "b-market-share-echarts-pie-chart": { handlers: ["onSelectionChange", "onClick"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "b-latency-echarts-area-chart": { handlers: ["onSelectionChange", "onClick"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "b-air-echarts-gauge-chart": { handlers: ["onClick"], setup: chooseGaugeStation },
  "b-latency-echarts-histogram": { handlers: ["onClick"], chartOption: "binWidth", setup: chooseChartOption },
  "b-support-echarts-box-plot": { handlers: ["onClick"], chartOption: "Boxes.showOutliers", setup: chooseChartOption },
  "b-commute-echarts-violin-plot": { handlers: ["onClick"], chartOption: "Violins.bandwidth", setup: chooseChartOption },
  "b-rooms-echarts-range-bar-chart": { handlers: ["onClick"], chartOption: "Bars.showMarker", setup: chooseChartOption },
  "b-roadmap-echarts-gantt-chart": { handlers: ["onClick"], chartOption: "Tasks.showProgress", setup: chooseChartOption },
  "b-adoption-echarts-dumbbell-chart": { handlers: ["onClick"], chartOption: "sortGain", setup: chooseChartOption },
  "b-traffic-echarts-bump-chart": { handlers: ["onClick"], chartOption: "Line.curveType", setup: chooseChartOption },
  "b-retail-echarts-slope-chart": { handlers: ["onClick"], chartOption: "Labels.showValues", setup: chooseChartOption },
  "b-release-echarts-waffle-chart": { handlers: ["onClick"], chartOption: "summaryShare", setup: chooseChartOption },
  "b-library-echarts-sunburst-chart": { handlers: ["onClick"], chartOption: "Rings.sort", setup: chooseChartOption },
  "b-handoffs-echarts-network-graph": { handlers: ["onClick"], chartOption: "layout", setup: chooseChartOption },
  "b-coverage-echarts-choropleth-map": { handlers: ["onClick"], chartOption: "Regions.showLabels", setup: chooseChartOption },
  "b-inventory-echarts-treemap": { handlers: ["onClick"], setup: sizeInventory },
  "b-pipelines-echarts-tracker": { handlers: ["onBlockClick"], chartEvent: "onBlockClick", setup: showPipelineBuild },
  "b-meeting-echarts-heatmap": { handlers: ["onCellClick"], chartEvent: "onCellClick", setup: showMeetingTime },
  "b-errors-echarts-bar-list": { handlers: ["onValueChange"], chartEvent: "onValueChange", setup: selectErrorRoute },
  "ex-brush-range-echarts-area-chart": { handlers: ["onChange"], chartEvent: "onChange", setup: showChartRange },
  "ex-range-presets-echarts-area-chart": { handlers: ["onClick"], setup: chooseChartRange },
  "ex-selection-echarts-line-chart": { handlers: ["onSelectionChange"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "ex-selection-echarts-bar-chart": { handlers: ["onSelectionChange"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "ex-selection-echarts-area-chart": { handlers: ["onSelectionChange", "onClick"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "ex-selection-echarts-pie-chart": { handlers: ["onSelectionChange", "onClick"], chartEvent: "onSelectionChange", setup: selectChartSeries },
  "ex-needle-echarts-gauge-chart": { handlers: ["onClick"], setup: cycleGauge },
  "ex-select-echarts-funnel-chart": { handlers: ["onStageClick", "onClick"], chartEvent: "onStageClick", setup: selectFunnelStage },
  "ex-selectable-echarts-bar-list": { handlers: ["onValueChange"], chartEvent: "onValueChange", setup: selectReferrer },
  "ex-select-echarts-tracker": { handlers: ["onBlockClick"], chartEvent: "onBlockClick", setup: selectBackup },
  "ex-select-echarts-contribution-graph": { handlers: ["onDayClick", "onClick"], chartEvent: "onDayClick", setup: selectContributionDay },
  "ex-point-click-echarts-scatter-chart": { handlers: ["onPointClick", "onChange"], chartEvent: "onPointClick", setup: selectScatterPoint },
  "input-with-button": { handlers: ["onSubmit"], setup: inviteByEmail },
  "empty-demo": { handlers: ["onClick", "onChange"], setup: chooseLocalFile },
  "empty-invite-team": { handlers: ["onSubmit"], setup: inviteByEmail },
  "empty-filtered-results": { handlers: ["onClick"], setup: filterInvoices },
  "switch-pending": { handlers: ["onCheckedChange"], setup: updateMarketingPreference },
  "switch-form": { handlers: ["onSubmit"], setup: saveMarketingPreference },
  "button-async-action": { handlers: ["onClick"], setup: saveWithSpinner },
  "spinner-button": { handlers: ["onClick"], setup: saveWithSpinner },
  "button-form-submit": { handlers: ["onSubmit", "onClick"], setup: createProfile },
  "card-loading": { handlers: ["onClick"], setup: showStorage },
  "accordion-controlled": { handlers: ["onClick", "onValueChange"], setup: controlAccordion },
  "tabs-controlled": { handlers: ["onValueChange", "onClick"], setup: reviewInvoices },
  "toggle-view-mode": { handlers: ["onValueChange"], setup: changeFileView },
  "toggle-group-multiple": { handlers: ["onValueChange"], setup: countStatuses },
  "textarea-counter": { handlers: ["onChange"], setup: countCharacters },
  "textarea-form": { handlers: ["onSubmit", "onChange"], setup: submitTextarea },
  "slider-commit": { handlers: ["onValueCommitted"], setup: saveSliderOnCommit },
  "slider-with-number-field": { handlers: ["onValueChange"], setup: syncSliderWidth },
  "slider-form": { handlers: ["onSubmit"], setup: saveSliderVolume },
  "otp-field-alphanumeric": { handlers: ["onValueChange"], setup: formatRecoveryCode },
  "otp-field-auto-verify": { handlers: ["onValueComplete"], setup: verifyCompleteCode },
  "otp-field-invalid": { handlers: ["onSubmit", "onValueChange"], setup: verifyMaskedCode },
  "pagination-compact": { handlers: ["onClick"], setup: changePaginationExample },
  "pagination-mini": { handlers: [], setup: changePaginationExample },
  "pagination-results": { handlers: [], setup: changePaginationExample },
  "dialog-form-submit": { handlers: ["onSubmit", "onOpenChange"], setup: runPendingDialog },
  "alert-dialog-async": { handlers: ["onClick", "onOpenChange"], setup: runPendingDialog },
  "alert-dialog-type-to-confirm": { handlers: ["onSubmit", "onChange", "onOpenChange"], setup: confirmTypedName },
  "dialog-close-confirmation": { handlers: ["onSubmit", "onChange", "onClick", "onOpenChange"], setup: confirmDraft },
  "dialog-from-menu": { handlers: ["onClick", "onOpenChange"], setup: openDialogFromMenu },
  "alert-with-icon-action": { handlers: ["onClick"], setup: reviewAccountSecurity },
  "alert-error": { handlers: ["onSubmit", "onChange"], setup: testWebhook },
  "alert-success": { handlers: ["onClick", "onSubmit", "onChange"], setup: editDisplayName },
  "checkbox-form": { handlers: ["onCheckedChange", "onSubmit"], setup: validateTerms },
  "checkbox-group-form": { handlers: ["onSubmit"], setup: submitFormSummary },
  "form-newsletter": { handlers: ["onSubmit"], setup: submitFormSummary },
  "form-profile-card": { handlers: ["onSubmit"], setup: submitFormSummary },
  "form-server-error": { handlers: ["onSubmit", "onChange"], setup: reserveUsername },
  "form-zod": { handlers: ["onSubmit", "onChange"], setup: validateDetails },
  "autocomplete-limit": { handlers: ["onValueChange"], setup: autocompleteLimit },
  "autocomplete-form": { handlers: ["onValueChange", "onSubmit"], setup: submitListboxForm },
  "combobox-form": { handlers: ["onValueChange", "onSubmit"], setup: submitListboxForm },
  "autocomplete-async": { handlers: ["onValueChange"], setup: searchListbox },
  "combobox-async": { handlers: ["onInputValueChange"], setup: searchListbox },
  "calendar-presets": { handlers: ["onSelect", "onMonthChange", "onClick"], setup: chooseCalendarPreset },
  "calendar-events": { setup: labelCalendarEvents },
  "calendar-multiple": { handlers: ["onSelect"], setup: updateDeliveryDays },
  "calendar-disabled-dates": { handlers: ["onSelect"], setup: updateAppointment },
  "calendar-range": { handlers: ["onSelect"], setup: updateDateRange },
  "calendar-popover": { handlers: ["onSelect"], setup: updateDeliveryDate },
  "kanban-list-save-moves": { handlers: ["onItemsChange"], setup: updateSavedOrder },
  "color-picker-controlled": { handlers: ["onValueChange"], setup: updateColorExample },
  "color-picker-formats": { handlers: ["onValueChange", "onModeChange"], setup: updateColorExample },
  "color-picker-popover": { handlers: ["onValueChange"], setup: updateColorExample },
  "alert-dialog-demo": { handlers: ["onClick"], setup: confirmWorkspaceDeletion },
  "alert-demo": { handlers: ["onSubmit", "onChange"], setup: inviteTeamMember },
  "card-demo": { handlers: ["onSubmit", "onChange", "onValueChange"], setup: reviewProject },
  "group-vertical": { handlers: ["onClick"], setup: adjustZoom },
  "empty-compact": { handlers: ["onClick", "onSubmit", "onChange"], setup: addComment },
  "command-demo": { handlers: ["onClick"], setup: commandStatus, status: true },
  "command-footer": { handlers: ["onClick"], setup: commandStatus, status: true },
  "dialog-mobile-sheet": { handlers: ["onSubmit"], setup: savePaymentNote },
  "context-menu-search": { handlers: ["onClick"], setup: commandStatus, status: true },
  "context-menu-file-rows": { handlers: ["onClick"], setup: commandStatus, status: true },
  "menu-close-on-click": { handlers: ["onClick"], setup: changePreviewZoom },
  "popover-edit-name": { handlers: ["onSubmit", "onInvalid"], setup: renameWorkspace },
  "popover-color-swatch": { handlers: ["onClick"], setup: chooseLabelColor },
  "context-menu-demo": { handlers: ["onClick"], setup: commandStatus, status: true },
  "density-demo": { handlers: ["onClick", "onValueChange", "onSubmit"], setup: changeDensity },
  "dialog-demo": { handlers: ["onSubmit"], setup: editProfile },
  "drawer-demo": { handlers: ["onSubmit"], setup: closeForm },
  "group-with-input": { handlers: ["onClick"], setup: copyInviteLink },
  "group-split-button": { handlers: ["onClick"], setup: choosePublishAction, status: true },
  "input-group-buttons": { handlers: ["onClick", "onChange"], setup: editInputAddons },
  "input-group-kbd": { handlers: [], setup: focusOrderSearch },
  "input-group-textarea": { handlers: ["onClick", "onChange"], setup: writeOrderReply },
  "select-form": { handlers: ["onSubmit", "onValueChange"], setup: submitFramework },
  "native-select-field": { handlers: ["onSubmit", "onChange"], setup: saveShippingCountry },
  "native-select-toolbar": { handlers: ["onChange"], setup: filterTasks },
  "number-field-ticket-count": { handlers: ["onValueChange"], setup: totalStayExtras },
  "number-field-form": { handlers: ["onSubmit"], setup: saveStayLength },
  "field-validity": { handlers: [], setup: checkPasswordRules },
  "field-complete-form": { handlers: ["onSubmit"], setup: saveCompleteProfile },
  "fieldset-disabled": { handlers: ["onCheckedChange"], setup: toggleCompanyDetails },
  "radio-group-error": { handlers: ["onSubmit", "onValueChange"], setup: validateShippingSpeed },
  "radio-group-form": { handlers: ["onSubmit"], setup: saveRadioFramework },
  "field-validate": { handlers: [], setup: checkUsername },
  "field-demo": { handlers: ["onChange"], setup: validateEmail },
  "form-demo": { handlers: ["onSubmit"], setup: sendMessage },
  "input-group-search": { handlers: ["onChange", "onClick"], setup: searchProducts },
  "pagination-demo": { handlers: [], setup: changePage },
  "pagination-full": { handlers: [], setup: changePage },
  "popover-demo": { handlers: ["onSubmit", "onChange"], setup: sendFeedback },
  "collapsible-advanced-settings": { handlers: ["onSubmit", "onChange"], setup: validateAdvancedSettings },
  "table-user-roles": { handlers: ["onClick"], setup: changeWorkspaceRole },
  "table-selection": { handlers: ["onCheckedChange"], setup: selectTableFiles },
  "meter-plan-usage": { handlers: ["onClick"], setup: toggleUsageUnits },
  "progress-onboarding": { handlers: ["onCheckedChange"], setup: trackWorkspaceSetup },
  "skeleton-dashboard-card": { handlers: ["onClick"], setup: toggleRevenueSkeleton },
  "progress-demo": { handlers: ["onClick"], setup: importContacts },
  "sheet-filters": { handlers: ["onCheckedChange", "onClick"], setup: filterInvoiceStatuses },
  "drawer-action-sheet": { handlers: ["onClick"], setup: reportPhotoAction, status: true },
  "toolbar-media-controls": { handlers: ["onClick"], setup: playRecordings },
  "menubar-editor": { handlers: ["onClick", "onCheckedChange", "onValueChange"], setup: editDocumentView, status: true },
  "carousel-dots": { handlers: [], setup: countCarouselSlides },
  "carousel-thumbnails": { handlers: ["onClick"], setup: chooseCarouselPhoto },
  "resizable-with-handle": { handlers: ["onValueChange", "onResize"], setup: resizeComparison },
  "resizable-collapsible": { handlers: ["onClick", "onCollapse", "onExpand"], setup: toggleResizableChannels },
  "drawer-snap-points": { handlers: ["onSnapPointChange", "onClick"], setup: describeRouteDrawer },
  "command-dialog": { handlers: ["onClick"], setup: runPaletteCommand, status: true },
  "command-pages": { handlers: ["onClick", "onKeyDown", "onValueChange"], setup: navigateCommandPages, status: true },
  "sheet-demo": { handlers: ["onSubmit"], setup: editProfile },
};

export function setupDemo(name, root, signal) {
  return behaviors[name]?.setup(root, signal);
}
