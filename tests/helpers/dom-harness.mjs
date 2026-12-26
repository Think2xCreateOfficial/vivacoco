import vm from "node:vm";

class FakeClassList {
  constructor(initial = []) {
    this.set = new Set(initial);
  }
  add(...tokens) {
    tokens.forEach((t) => this.set.add(t));
  }
  remove(...tokens) {
    tokens.forEach((t) => this.set.delete(t));
  }
  toggle(token, force) {
    if (force === undefined) {
      if (this.set.has(token)) {
        this.set.delete(token);
        return false;
      }
      this.set.add(token);
      return true;
    }
    if (force) {
      this.set.add(token);
      return true;
    }
    this.set.delete(token);
    return false;
  }
  contains(token) {
    return this.set.has(token);
  }
}

class FakeNode {}

class FakeElement extends FakeNode {
  constructor(
    tagName,
    {
      id = "",
      classes = [],
      attrs = {},
      name = "",
      type = "",
      value = "",
      disabled = false,
      hidden = false,
      required = false,
    } = {},
  ) {
    super();
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this.classList = new FakeClassList(classes);
    this.attributes = new Map(Object.entries(attrs));
    this.dataset = {};
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("data-")) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        this.dataset[camel] = v;
      }
    }
    this.name = name;
    this.type = type;
    this.value = value;
    this.defaultValue = value;
    this.checked = Boolean(attrs.checked);
    this.defaultChecked = this.checked;
    this.disabled = disabled;
    this.hidden = hidden;
    this.required = required;
    this.inert = false;
    this.textContent = "";
    this.innerHTML = "";
    this.style = { setProperty() {} };
    this.children = [];
    this.parentElement = null;
    this.listeners = new Map();
    this.validationMessage = "";
    this.min = "";
    this.minLength = attrs.minlength ? Number(attrs.minlength) : -1;
    this.maxLength = attrs.maxlength ? Number(attrs.maxlength) : -1;
    this.offsetTop = 0;
    this.offsetHeight = 600;
    this.offsetLeft = 0;
    this.clientWidth = 500;
    this.clientHeight = 500;
    this.complete = false;
    this.naturalWidth = 0;
  }

  append(...nodes) {
    for (const node of nodes) {
      node.parentElement = this;
      this.children.push(node);
    }
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }

  removeEventListener(type, fn) {
    const list = this.listeners.get(type);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx >= 0) list.splice(idx, 1);
  }

  setAttribute(k, v) {
    this.attributes.set(k, String(v));
  }
  getAttribute(k) {
    return this.attributes.has(k) ? this.attributes.get(k) : null;
  }
  hasAttribute(k) {
    return this.attributes.has(k);
  }
  removeAttribute(k) {
    this.attributes.delete(k);
  }

  contains(other) {
    if (!other) return false;
    if (other === this) return true;
    return this.children.some((c) => c.contains(other));
  }

  _walkDescendants() {
    const out = [];
    for (const c of this.children) {
      out.push(c, ...c._walkDescendants());
    }
    return out;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector) {
    const parts = selector.split(",").map((s) => s.trim());
    const descendants = this._walkDescendants();
    const out = [];
    for (const part of parts) {
      if (part.includes(" ")) {
        const tokens = part.split(/\s+/);
        const parents = descendants.filter((el) => el.matches(tokens[0]));
        const rest = tokens.slice(1).join(" ");
        for (const el of descendants) {
          if (parents.some((p) => p !== el && p.contains(el)) && el.matches(rest)) {
            if (!out.includes(el)) out.push(el);
          }
        }
      } else {
        for (const el of descendants) {
          if (el.matches(part) && !out.includes(el)) out.push(el);
        }
      }
    }
    return out;
  }

  matches(selector) {
    const s = selector.trim();
    if (s.startsWith("#")) return this.id === s.slice(1);
    if (s.startsWith(".")) return this.classList.contains(s.slice(1));
    if (s === 'select[name="frequency"]') {
      return this.tagName === "SELECT" && this.name === "frequency";
    }
    if (s === 'input:not([type="radio"])' || s === "input:not([type=radio])") {
      return this.tagName === "INPUT" && this.type !== "radio";
    }
    if (s === 'input:not([name="website"])' || s === "input:not([name=website])") {
      return this.tagName === "INPUT" && this.name !== "website";
    }
    if (s === "input:checked") {
      return this.tagName === "INPUT" && this.checked;
    }
    if (s === 'button[type="submit"]' || s === "button[type=submit]") {
      return this.tagName === "BUTTON" && this.type === "submit";
    }
    if (s === '[data-modal="faq"]') {
      return this.getAttribute("data-modal") === "faq";
    }
    if (s.startsWith("[") && s.endsWith("]")) {
      return this.hasAttribute(s.slice(1, -1));
    }
    return this.tagName === s.toUpperCase();
  }

  setCustomValidity(msg) {
    this.validationMessage = String(msg ?? "");
  }

  checkValidity() {
    if (this.disabled) return true;
    if (this.validationMessage) return false;
    if (this.required && !String(this.value ?? "").trim()) return false;
    if (this.minLength > 0 && String(this.value ?? "").length < this.minLength) return false;
    if (this.type === "number") {
      const n = Number(this.value);
      if (!Number.isFinite(n) || n < 1 || n > 1000000) return false;
    }
    if (this.type === "date" && this.min && this.value && this.value < this.min) return false;
    return true;
  }

  reportValidity() {
    const ok = this.checkValidity();
    if (!ok) {
      this.dispatch("invalid", { target: this, cancelable: true });
    }
    return ok;
  }

  focus() {
    if (this._ownerDoc) this._ownerDoc.activeElement = this;
  }

  getContext() {
    return null;
  }

  getBoundingClientRect() {
    return { top: 200, bottom: 500, left: 0, right: 500, width: 500, height: 300 };
  }

  dispatch(type, event = {}) {
    const evt = {
      type,
      target: this,
      currentTarget: this,
      defaultPrevented: false,
      propagationStopped: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopImmediatePropagation() {
        this.propagationStopped = true;
      },
      stopPropagation() {},
      ...event,
    };

    const listeners = this.listeners.get(type) ?? [];
    for (const fn of [...listeners]) {
      const res = fn.call(this, evt);
      if (res && typeof res.then === "function") {
        evt._result = res;
      }
      if (evt.propagationStopped) return evt;
    }
    const propHandler = this[`on${type}`];
    if (typeof propHandler === "function") {
      evt._result = propHandler.call(this, evt);
    }
    if (type === "input" || type === "change") {
      let parent = this.parentElement;
      while (parent) {
        const pListeners = parent.listeners.get(type) ?? [];
        for (const fn of [...pListeners]) fn.call(parent, evt);
        const pProp = parent[`on${type}`];
        if (typeof pProp === "function") pProp.call(parent, evt);
        parent = parent.parentElement;
      }
    }
    return evt;
  }

  click() {
    if (this.disabled) return;
    if (this.type === "submit" && this._form) {
      this._form.submit();
      return;
    }
    this.dispatch("click", { button: 0 });
  }
}

class FakeInputElement extends FakeElement {
  constructor(opts = {}) {
    super("input", opts);
  }
}
class FakeSelectElement extends FakeElement {
  constructor(opts = {}) {
    super("select", opts);
  }
}
class FakeButtonElement extends FakeElement {
  constructor(opts = {}) {
    super("button", opts);
  }
}

export function createAppHarness({
  appSource,
  fetchImpl,
  initialPath = "/",
  onLine = true,
} = {}) {
  const elements = [];
  const docListeners = new Map();
  const body = new FakeElement("body");
  const doc = {
    hidden: false,
    readyState: "complete",
    activeElement: null,
    fullscreenEnabled: false,
    fullscreenElement: null,
    fonts: { ready: Promise.resolve() },
    documentElement: new FakeElement("html"),
    body,
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = docListeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] ?? null;
    },
    querySelectorAll(sel) {
      return sel
        .split(",")
        .map((s) => s.trim())
        .flatMap((part) => queryOne(part));
    },
  };
  doc.documentElement.scrollHeight = 4000;

  function register(el) {
    el._ownerDoc = doc;
    elements.push(el);
    return el;
  }

  function make(tag, opts = {}) {
    if (tag === "input") return register(new FakeInputElement(opts));
    if (tag === "select") return register(new FakeSelectElement(opts));
    if (tag === "button") return register(new FakeButtonElement(opts));
    return register(new FakeElement(tag, opts));
  }

  function queryOne(sel) {
    if (sel.includes(" ") && !sel.startsWith("[")) {
      const parts = sel.split(/\s+/);
      const roots = queryOne(parts[0]);
      return elements.filter(
        (el) => roots.some((r) => r.contains(el)) && el.matches(parts.slice(1).join(" ")),
      );
    }
    if (sel.startsWith("#")) return elements.filter((e) => e.id === sel.slice(1));
    if (sel.startsWith(".")) return elements.filter((e) => e.classList.contains(sel.slice(1)));
    if (sel.startsWith("[")) {
      const attr = sel.slice(1, -1);
      return elements.filter((e) => e.hasAttribute(attr));
    }
    return elements.filter((e) => e.tagName.toLowerCase() === sel.toLowerCase());
  }

  const header = make("header", { classes: ["day"] });
  const nav = make("nav", { id: "nav" });
  ["/", "/product", "/about", "/blog", "/contact"].forEach((href) => {
    const b = make("a", { attrs: { href } });
    nav.append(b);
  });
  const cartLink = make("a", { id: "header-cart-link", attrs: { href: "/cart" } });
  const cartCount = make("span", { id: "header-cart-count" });
  cartCount.textContent = "0";
  cartLink.append(cartCount);
  const waHeaderCta = make("a", { id: "header-whatsapp-cta", attrs: { href: "/product/order" } });
  const menu = make("button", { classes: ["menu"] });
  header.append(nav, cartLink, waHeaderCta, menu);

  const main = make("main", { id: "main-content" });
  const filmStory = make("section", { id: "film-story" });
  filmStory.offsetTop = 2000;
  filmStory.offsetHeight = 1500;
  const film = make("div", { id: "film" });
  const jump = make("button", { id: "jump" });
  jump.append(make("span"));
  const controls = make("div", { classes: ["controls"] });
  const toggle = make("button", { id: "toggle" });
  toggle.append(make("path"));
  const full = make("button", { id: "full" });
  full.append(make("path"));
  const reel = make("div", { id: "reel" });
  [0, 1, 2, 3].forEach(() => reel.append(make("button")));
  const layer0 = make("div", { classes: ["layer", "first"] });
  const layer1 = make("div", { classes: ["layer", "scene"] });
  const layer2 = make("div", { classes: ["layer", "scene"] });
  const layer3 = make("div", { classes: ["layer", "final"] });
  const word0 = make("section", { classes: ["lead"] });
  const word1 = make("section", { classes: ["chapter"] });
  const word2 = make("section", { classes: ["chapter"] });
  const word3 = make("section", { classes: ["ready"] });
  filmStory.append(film, layer0, layer1, layer2, layer3, word0, word1, word2, word3, jump, controls, reel);
  main.append(filmStory);

  const demo = make("section", { id: "open", attrs: { "data-worker-url": "/assets/worker.js" } });
  demo.offsetTop = 4000;
  demo.offsetHeight = 1200;
  const stage = make("div", { classes: ["stage"] });
  const demoCanvas = make("canvas");
  const demoFallback = make("img", { classes: ["demo-fallback"], hidden: true });
  const stepsDiv = make("div", { classes: ["steps"] });
  [0, 1, 2].forEach(() => stepsDiv.append(make("button")));
  const stepMeter = make("div", { classes: ["step-meter"] });
  stepMeter.append(make("b"));
  demo.append(
    stage,
    demoCanvas,
    demoFallback,
    stepsDiv,
    stepMeter,
    make("button", { id: "auto" }),
    make("button", { id: "reset" }),
    make("p", { id: "hint" }),
  );

  const moments = make("section", { id: "moments" });
  moments.offsetTop = 5500;
  moments.offsetHeight = 1200;
  const gallery = make("div", { classes: ["gallery"] });
  const panels = make("div", { classes: ["panels"] });
  const tabs = make("div", { classes: ["tabs"] });
  const slideProg = make("div", { classes: ["slide-progress"] });
  slideProg.append(make("b"));
  const presetBtns = [];
  ["Home", "Café or hotel", "Event"].forEach((use) => {
    tabs.append(make("button"));
    const art = make("article");
    const btn = make("button", { attrs: { "data-use": use } });
    presetBtns.push(btn);
    art.append(btn);
    panels.append(art);
  });
  gallery.append(tabs, panels, slideProg);
  moments.append(gallery);

  const orders = make("section", { id: "orders" });
  orders.offsetTop = 7000;
  const quoteSteps = make("div", { id: "quoteSteps" });
  const countStep = make("span", { id: "countStep" });
  const lineStep = make("div", { classes: ["lineStep"] });
  lineStep.append(make("i"));
  const quoteTitle = make("h2", { id: "quoteTitle" });
  const quoteHelp = make("p", { id: "quoteHelp" });
  const quoteTop = make("div", { classes: ["quoteTop"] });
  quoteSteps.append(quoteTop, countStep, lineStep, quoteTitle, quoteHelp);

  const form = make("form", { id: "quote" });
  const where = make("div", { id: "where", classes: ["pane"] });
  const who = make("div", { id: "who", classes: ["pane"], hidden: true });

  const purposes = ["Home", "Event", "Café or hotel", "Retail or distribution"].map((val, i) => {
    const r = make("input", {
      name: "purpose",
      type: "radio",
      value: val,
      attrs: i === 0 ? { checked: "checked" } : {},
    });
    r._form = form;
    return r;
  });
  const purposeGroup = {
    get value() {
      return purposes.find((r) => r.checked)?.value ?? "Home";
    },
    set value(v) {
      purposes.forEach((r) => {
        r.checked = r.value === v;
      });
    },
  };

  const city = make("input", { name: "city", type: "text", value: "", required: true, attrs: { minlength: "2", maxlength: "90" } });
  const amountLabel = make("label", { id: "amount" });
  amountLabel.append(make("span"));
  const quantity = make("input", { name: "quantity", type: "number", value: "", required: true });

  const eventLabel = make("label", { classes: ["event"], hidden: true });
  const eventDate = make("input", { name: "eventDate", type: "date", disabled: true, required: true });
  eventLabel.append(eventDate);

  const companyLabel = make("label", { classes: ["trade"], hidden: true });
  const company = make("input", { name: "company", type: "text", disabled: true, required: true, attrs: { minlength: "2", maxlength: "100" } });
  companyLabel.append(company);

  const freqLabel = make("label", { classes: ["trade"], hidden: true });
  const frequency = make("select", { name: "frequency", value: "Once", disabled: true, required: true });
  freqLabel.append(frequency);

  const continueQuote = make("button", { id: "continueQuote", type: "button" });
  where.append(...purposes, city, amountLabel, quantity, eventLabel, companyLabel, freqLabel, continueQuote);

  const summary = make("b", { id: "summary" });
  const subSummary = make("span", { id: "subSummary" });
  const changeOrder = make("button", { id: "changeOrder", type: "button" });
  const nameInput = make("input", { name: "name", type: "text", disabled: true, required: true, attrs: { minlength: "2", maxlength: "80" } });
  const phoneInput = make("input", { name: "phone", type: "tel", disabled: true, required: true, attrs: { minlength: "10", maxlength: "22" } });
  const notesInput = make("input", { name: "notes", type: "text", disabled: true, attrs: { maxlength: "500" } });
  const websiteInput = make("input", { name: "website", type: "text", hidden: true });
  const submitBtn = make("button", { type: "submit" });
  submitBtn.textContent = "Request a quote";
  submitBtn._form = form;
  who.append(summary, subSummary, changeOrder, nameInput, phoneInput, notesInput, websiteInput, submitBtn);

  const errorBox = make("div", { id: "error" });
  form.append(where, who, errorBox);

  const allControls = [...purposes, city, quantity, eventDate, company, frequency, nameInput, phoneInput, notesInput, websiteInput];
  allControls.forEach((c) => {
    c._form = form;
  });

  form.elements = {
    purpose: purposeGroup,
    city,
    quantity,
    eventDate,
    company,
    frequency,
    name: nameInput,
    phone: phoneInput,
    notes: notesInput,
    website: websiteInput,
    namedItem(k) {
      return this[k] ?? null;
    },
  };
  form.reset = () => {
    purposes.forEach((r, idx) => {
      r.checked = idx === 0;
    });
    for (const c of [city, quantity, eventDate, company, nameInput, phoneInput, notesInput, websiteInput]) {
      c.value = c.defaultValue;
    }
    frequency.value = "Once";
  };
  form.submit = async () => {
    const evt = form.dispatch("submit", { target: form, cancelable: true });
    if (evt._result && typeof evt._result.then === "function") {
      return await evt._result;
    }
    if (!evt.defaultPrevented && !evt.propagationStopped && typeof form.onsubmit === "function") {
      return await form.onsubmit(evt);
    }
  };

  const thanks = make("div", { id: "thanks", hidden: true });
  thanks.append(make("p"));
  const again = make("button", { id: "again", type: "button" });
  thanks.append(again);
  const topBtn = make("a", { id: "top", attrs: { "data-page": "0" } });
  orders.append(quoteSteps, form, thanks, topBtn);

  class FakeFormData {
    constructor(f) {
      const entries = [];
      if (!purposes.some((r) => r.disabled)) {
        entries.push(["purpose", f.elements.purpose.value]);
      }
      for (const ctrl of [city, quantity, eventDate, company, frequency, nameInput, phoneInput, notesInput, websiteInput]) {
        if (!ctrl.disabled && ctrl.name) {
          entries.push([ctrl.name, String(ctrl.value ?? "")]);
        }
      }
      this._entries = entries;
    }
    get(name) {
      const pair = this._entries.find(([k]) => k === name);
      return pair ? pair[1] : null;
    }
    entries() {
      return this._entries[Symbol.iterator]();
    }
    [Symbol.iterator]() {
      return this._entries[Symbol.iterator]();
    }
  }

  const imageRequests = [];
  class FakeImage {
    set src(val) {
      this._src = val;
      imageRequests.push(val);
    }
    get src() {
      return this._src ?? "";
    }
  }

  const windowListeners = new Map();
  let uuidCounter = 0;
  const ctx = {
    Node: FakeNode,
    HTMLElement: FakeElement,
    HTMLInputElement: FakeInputElement,
    HTMLSelectElement: FakeSelectElement,
    HTMLButtonElement: FakeButtonElement,
    HTMLDetailsElement: FakeElement,
    CustomEvent: class FakeCustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    Image: FakeImage,
    document: doc,
    window: null,
    location: { pathname: initialPath, hash: "", search: "" },
    history: {
      scrollRestoration: "auto",
      pushState(_s, _t, url) {
        ctx.location.pathname = url;
      },
      replaceState(_s, _t, url) {
        ctx.location.pathname = url;
      },
    },
    navigator: { onLine },
    scrollY: 0,
    innerHeight: 900,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    scrollTo: () => {},
    performance: { now: () => 100 },
    FormData: FakeFormData,
    AbortSignal: {
      timeout(ms) {
        return { timeoutMs: ms };
      },
    },
    crypto: {
      randomUUID() {
        uuidCounter += 1;
        return `00000000-0000-4000-8000-${String(uuidCounter).padStart(12, "0")}`;
      },
    },
    fetch: fetchImpl,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = windowListeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatchEvent() {},
    setTimeout,
    clearTimeout,
    console,
  };
  ctx.window = ctx;

  vm.runInNewContext(appSource, ctx);

  return {
    ctx,
    doc,
    form,
    where,
    who,
    continueQuote,
    changeOrder,
    submitBtn,
    errorBox,
    thanks,
    again,
    presetBtns,
    imageRequests,
    fields: form.elements,
    dispatchDOMContentLoaded() {
      for (const fn of windowListeners.get("DOMContentLoaded") ?? []) fn();
    },
  };
}
