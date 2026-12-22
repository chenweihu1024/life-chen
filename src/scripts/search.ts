type SearchItem = {
  id: string;
  section: string;
  sectionLabel: string;
  title: string;
  description: string;
  body: string;
  href: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function highlight(text: string, query: string) {
  const source = text ?? "";
  if (!query) return escapeHtml(source);
  const lower = source.toLowerCase();
  const needle = query.toLowerCase();
  let cursor = 0;
  let html = "";
  while (cursor < source.length) {
    const found = lower.indexOf(needle, cursor);
    if (found === -1) {
      html += escapeHtml(source.slice(cursor));
      break;
    }
    html += escapeHtml(source.slice(cursor, found));
    html += `<mark>${escapeHtml(source.slice(found, found + query.length))}</mark>`;
    cursor = found + query.length;
  }
  return html;
}

function matches(item: SearchItem, query: string) {
  if (!query) return true;
  const haystack = `${item.title} ${item.description} ${item.body} ${item.sectionLabel}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function shownDescription(item: SearchItem, query: string) {
  if (!query) return item.description;
  const needle = query.toLowerCase();
  if (item.title.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle)) {
    return item.description;
  }
  const body = item.body || "";
  const found = body.toLowerCase().indexOf(needle);
  if (found === -1) return item.description;
  const start = Math.max(0, found - 18);
  const end = Math.min(body.length, found + query.length + 54);
  return `${start > 0 ? "…" : ""}${body.slice(start, end).trim()}${end < body.length ? "…" : ""}`;
}

function stickBelowNav(root: HTMLElement) {
  const top = document.querySelector<HTMLElement>(".top");
  if (!top) return;
  const gap = 10;
  root.style.setProperty(
    "--search-stick-top",
    `${Math.ceil(top.getBoundingClientRect().height) + gap}px`,
  );
}

function mountSearch() {
  const root = document.querySelector<HTMLElement>("[data-search]");
  if (!root || root.dataset.ready === "1") return;
  root.dataset.ready = "1";
  stickBelowNav(root);
  window.addEventListener("resize", () => stickBelowNav(root));

  const dataEl = document.getElementById("search-index");
  const items = JSON.parse(dataEl?.textContent || "[]") as SearchItem[];
  const input = root.querySelector<HTMLInputElement>("[data-search-input]");
  const countEl = root.querySelector<HTMLElement>("[data-search-count]");
  const listEl = root.querySelector<HTMLElement>("[data-search-list]");
  const headingEl = root.querySelector<HTMLElement>("[data-search-heading]");
  const totalEl = root.querySelector<HTMLElement>("[data-search-total]");
  const filters = [...root.querySelectorAll<HTMLButtonElement>("[data-search-filter]")];
  if (!input || !countEl || !listEl || !headingEl || !totalEl) return;

  let section = "all";

  const render = () => {
    const query = input.value.trim();
    const scoped = items.filter((item) => section === "all" || item.section === section);
    const shown = scoped.filter((item) => matches(item, query));
    const label = filters.find((button) => button.dataset.searchFilter === section)?.textContent || "全部";

    countEl.textContent = query
      ? `共 ${scoped.length} 条，匹配 ${shown.length} 条`
      : `共 ${scoped.length} 条`;
    headingEl.textContent = query ? "搜索结果" : "全部条目";
    totalEl.textContent = `${shown.length} 条`;

    if (!shown.length) {
      listEl.innerHTML = `<p class="search-empty">${query ? "没有找到相符的内容。" : "这一栏暂时没有内容。"}</p>`;
      return;
    }

    listEl.innerHTML = shown
      .map(
        (item) => `
          <a class="search-hit" href="${escapeHtml(item.href)}">
            <span class="search-hit-main">
              <span class="search-hit-title">${highlight(item.title, query)}</span>
              <span class="search-hit-desc">${highlight(shownDescription(item, query), query)}</span>
            </span>
            <span class="search-hit-section">·${escapeHtml(item.sectionLabel)}</span>
          </a>
        `,
      )
      .join("");
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      section = button.dataset.searchFilter || "all";
      filters.forEach((item) => {
        const on = item === button;
        item.classList.toggle("is-on", on);
        item.setAttribute("aria-pressed", on ? "true" : "false");
      });
      render();
    });
  });

  input.addEventListener("input", render);
  render();
  input.focus();
}

document.addEventListener("astro:page-load", mountSearch);
