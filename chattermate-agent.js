(() => {
  if (window.ChatterMateAgent) return;

  // Optional: your own server route, e.g. "/v1/ai/storefront/chat".
  // Never put CHATTERMATE_API_KEY in this file.
  const ENDPOINT = window.CHATTERMATE_ENDPOINT || "";
  const CHIPS = ["Show me products", "Find headphones", "Products under $100", "Track my order"];

  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      :host{--bg:light-dark(#f8fafc,#111a2e);--soft:light-dark(#e9edf5,#1c2844);--text:light-dark(#0f172a,#e2e8f0);--muted:light-dark(#475569,#a3b1c6);--line:light-dark(#cbd5e1,#33415c);--accent:#4f46e5;font:15px/1.5 system-ui,sans-serif}
      *{box-sizing:border-box}
      button,input{font:inherit}
      button{min-height:44px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--text);padding:8px 14px;cursor:pointer;transition:transform .15s}
      button:hover{transform:translateY(-1px)}
      button:focus-visible,input:focus-visible{outline:3px solid #818cf8;outline-offset:2px}
      .primary{background:var(--accent);border-color:var(--accent);color:#f8fafc;font-weight:600}
      .launch{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;padding:12px 20px;box-shadow:0 10px 30px rgba(79,70,229,.4)}
      .panel{position:fixed;right:16px;bottom:16px;z-index:2147483001;width:min(390px,calc(100vw - 32px));height:min(620px,calc(100dvh - 32px));display:flex;flex-direction:column;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(15,23,42,.45)}
      [hidden]{display:none!important}
      header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--line)}
      header small{display:block;color:var(--muted)}
      .log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
      .msg{max-width:88%;padding:10px 13px;border-radius:14px;background:var(--soft);white-space:pre-wrap;overflow-wrap:anywhere}
      .user{align-self:flex-end;background:var(--accent);color:#f8fafc}
      .item{border:1px solid var(--line);border-radius:14px;padding:12px}
      .item p{margin:2px 0 10px;color:var(--muted)}
      .actions,.chips{display:flex;gap:8px;flex-wrap:wrap}
      .chips{padding:0 16px 10px}
      .chips button{font-size:13px;padding:6px 12px}
      form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--line)}
      input{flex:1;min-width:0;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--soft);color:var(--text)}
      input::placeholder{color:var(--muted);opacity:1}
      @media(prefers-reduced-motion:reduce){button{transition:none}}
    </style>
    <button class="launch primary" aria-haspopup="dialog">Ask ChatterMate</button>
    <section class="panel" role="dialog" aria-label="ChatterMate shopping agent" hidden>
      <header><div><strong>ChatterMate.ai Agent</strong><small class="mode"></small></div><button class="close">Close</button></header>
      <div class="log" role="log" aria-live="polite"></div>
      <div class="chips"></div>
      <form><input aria-label="Message" placeholder="Ask about a product" maxlength="500" autocomplete="off"><button class="primary">Send</button></form>
    </section>`;
  document.body.append(host);

  const $ = (selector) => root.querySelector(selector);
  const panel = $(".panel");
  const launcher = $(".launch");
  const log = $(".log");
  const input = $("input");
  let busy = false;
  $(".mode").textContent = ENDPOINT ? "Connected to store server" : "Demo mode";

  function add(node) {
    log.append(node);
    log.scrollTop = log.scrollHeight;
    return node;
  }

  function say(text, user = false) {
    const node = document.createElement("div");
    node.className = user ? "msg user" : "msg";
    node.textContent = text;
    return add(node);
  }

  function button(label, action, primary = false) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    if (primary) node.className = "primary";
    node.addEventListener("click", action);
    return node;
  }

  // Products come from the cards on the page, so names and prices are not invented.
  function products() {
    return [...document.querySelectorAll(".product-card")].map((card) => {
      const text = card.textContent.replace(/\s+/g, " ").trim();
      const title = card.querySelector(".product-title")?.textContent.trim();
      const price = card.querySelector(".price-value")?.textContent.trim()
        || text.match(/\$[\d,]+(?:\.\d{2})?/)?.[0] || "";
      return { card, title, price, text: text.toLowerCase(), amount: Number(price.replace(/[^\d.]/g, "")) };
    }).filter((product) => product.title);
  }

  function confirmAdd(title) {
    const box = document.createElement("div");
    box.className = "item";
    const question = document.createElement("p");
    question.textContent = `Add "${title}" to your cart?`;
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      button("Yes, add it", () => {
        const product = products().find((entry) => entry.title === title);
        const target = product && [...product.card.querySelectorAll("button")]
          .find((entry) => /add/i.test(entry.textContent) && !entry.disabled);
        box.remove();
        if (!target) return say("I couldn't find an available Add to Cart button for that product.");
        target.click();
        say(`I sent "${title}" to the store's cart. Please check the cart to confirm.`);
      }, true),
      button("Cancel", () => { box.remove(); say("Okay, nothing was added."); })
    );
    box.append(question, actions);
    add(box);
  }

  function showProduct(product) {
    const box = document.createElement("div");
    box.className = "item";
    const title = document.createElement("strong");
    title.textContent = product.title;
    const price = document.createElement("p");
    price.textContent = product.price || "See product card for price";
    box.append(title, price, button("Add to cart", () => confirmAdd(product.title), true));
    add(box);
  }

  function demoReply(message) {
    const query = message.toLowerCase();
    if (/order|track|return|refund/.test(query)) {
      return say("Order and return lookup needs the store server, which isn't connected in this demo. Please use the Customer Portal.");
    }
    const all = products();
    if (!all.length) return say("I can't see any product cards right now. Open the Storefront tab and try again.");

    const limit = query.match(/(?:under|below|less than)\s*\$?\s*(\d+)/);
    const ignored = new Set(["show", "find", "the", "and", "for", "with", "products", "product", "under", "below", "less", "than", "want", "need", "please"]);
    const words = (query.match(/[\p{L}\p{N}]+/gu) || [])
      .filter((word) => word.length > 2 && !ignored.has(word) && !/^\d+$/.test(word))
      .map((word) => word.replace(/s$/, ""));
    let matches = limit ? all.filter((product) => product.amount > 0 && product.amount <= Number(limit[1])) : all;
    if (words.length) matches = matches.filter((product) => words.some((word) => product.text.includes(word)));
    if (!matches.length) return say("I couldn't find a match in the products shown. Try a product type or a different budget.");
    say("Here's what I found in the store:");
    matches.slice(0, 3).forEach(showProduct);
  }

  async function serverReply(message) {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (typeof data.message !== "string") throw new Error("Unexpected response");
    say(data.message);
  }

  async function send(text) {
    const message = text.trim();
    if (!message || busy) return;
    busy = true;
    input.value = "";
    say(message, true);
    const typing = say("Typing…");
    try {
      if (ENDPOINT) await serverReply(message);
      else {
        await new Promise((resolve) => setTimeout(resolve, 350));
        demoReply(message);
      }
    } catch {
      say("I couldn't reach the assistant. Please try again.");
    } finally {
      typing.remove();
      busy = false;
    }
  }

  function open() {
    panel.hidden = false;
    launcher.hidden = true;
    input.focus();
  }

  function close() {
    panel.hidden = true;
    launcher.hidden = false;
    launcher.focus();
  }

  CHIPS.forEach((chip) => $(".chips").append(button(chip, () => send(chip))));
  launcher.addEventListener("click", open);
  $(".close").addEventListener("click", close);
  panel.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  $("form").addEventListener("submit", (event) => { event.preventDefault(); send(input.value); });

  say("Hi! Tell me what you're looking for, or pick a suggestion below.");
  window.ChatterMateAgent = { open, close };
})();