(() => {
  const projects = Array.isArray(window.VAULT_PROJECTS) ? window.VAULT_PROJECTS : [];
  const grid = document.getElementById("projectGrid");
  const search = document.getElementById("searchInput");
  const filters = document.getElementById("filters");
  const sort = document.getElementById("sortSelect");
  const empty = document.getElementById("emptyState");
  const sectionCount = document.getElementById("sectionCount");
  const countAll = document.getElementById("countAll");
  let activeFilter = "Todos";

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function card(project, index) {
    const hasLink = typeof project.officialUrl === "string" && /^https?:\/\//i.test(project.officialUrl);
    const action = hasLink
      ? `<a class="download-btn" href="${escapeHtml(project.officialUrl)}" target="_blank" rel="noopener noreferrer">DESCARGA OFICIAL ↗</a>`
      : `<span class="download-btn disabled" aria-disabled="true" title="Agregá officialUrl en projects.js">PRÓXIMAMENTE</span>`;
    return `
      <article class="project-card">
        <div class="card-art">
          <span class="card-index">ARCHIVO Nº ${String(index + 1).padStart(3, "0")}</span>
          <span class="card-category">${escapeHtml(project.category)}</span>
          <span class="card-symbol">${escapeHtml(project.symbol || "✦")}</span>
        </div>
        <div class="card-content">
          <div class="card-title-row">
            <h3 class="card-title">${escapeHtml(project.name)}</h3>
            <span class="version">${escapeHtml(project.version || "")}</span>
          </div>
          <p class="card-description">${escapeHtml(project.description)}</p>
          <div class="card-meta"><span>${escapeHtml(project.platform || "Plataforma no especificada")}</span></div>
          <div class="card-actions"><span class="platform">${escapeHtml(project.id || "PROYECTO")}</span>${action}</div>
        </div>
      </article>`;
  }

  function render() {
    const term = search.value.trim().toLocaleLowerCase("es");
    let visible = projects.filter(project => {
      const matchesFilter = activeFilter === "Todos"
        || (activeFilter === "En desarrollo" && /desarrollo|prototipo/i.test(project.version || ""))
        || project.category === activeFilter;
      const haystack = [project.name, project.description, project.category, project.platform].join(" ").toLocaleLowerCase("es");
      return matchesFilter && haystack.includes(term);
    });

    if (sort.value === "az") visible.sort((a, b) => a.name.localeCompare(b.name, "es"));
    if (sort.value === "newest") visible.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    if (sort.value === "featured") visible.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    grid.innerHTML = visible.map((project, index) => card(project, index)).join("");
    empty.hidden = visible.length !== 0;
    grid.hidden = visible.length === 0;
    sectionCount.textContent = `(${visible.length})`;
    countAll.textContent = projects.length;
  }

  filters.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    filters.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
  document.getElementById("searchForm").addEventListener("submit", event => { event.preventDefault(); render(); });
  search.addEventListener("input", render);
  sort.addEventListener("change", render);
  document.getElementById("clearSearch").addEventListener("click", () => {
    search.value = "";
    activeFilter = "Todos";
    filters.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item.dataset.filter === "Todos"));
    render();
  });

  // Formulario de contacto: FormSubmit entrega los mensajes al correo del creador.
  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");
  const contactSubmit = document.getElementById("contactSubmit");
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    contactStatus.textContent = "Enviando tu mensaje...";
    contactStatus.classList.remove("error");
    contactSubmit.disabled = true;
    contactSubmit.textContent = "ENVIANDO...";

    try {
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());
      const response = await fetch("https://formsubmit.co/ajax/sirnightbear200@outlook.com.ar", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || result.success === "false" || result.success === false) {
        throw new Error(result.message || "No se pudo enviar el mensaje.");
      }
      contactForm.reset();
      contactStatus.textContent = "¡Mensaje enviado! Gracias por comunicarte con The Nighty's Vault.";
    } catch (error) {
      contactStatus.textContent = "No pudimos enviar el mensaje. Revisá tu conexión e intentá nuevamente.";
      contactStatus.classList.add("error");
    } finally {
      contactSubmit.disabled = false;
      contactSubmit.textContent = "ENVIAR MENSAJE ↗";
    }
  });

  render();
})();
