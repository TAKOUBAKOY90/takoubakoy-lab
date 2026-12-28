/* ========================================
   TAKOUBAKOY LAB — Network Visualizer UI

   Version : 1.0.0

   Network Layout
   CIDR Tree
   VLSM Visualization
======================================== */

(() => {
  "use strict";

  const init = () => {

    const root = document.getElementById(
      "network-inspector"
    );

    const anchor = document.getElementById(
      "url-codec"
    );

    if (
      !root ||
      !anchor ||
      root.querySelector("#network-visualizer")
    ) return;

    const byId = id =>
      document.getElementById(id);

    const make = (tag, text, className) => {

      const el = document.createElement(tag);

      if (text !== undefined) {
        el.textContent = text;
      }

      if (className) {
        el.className = className;
      }

      return el;
    };

    /* ========================================
       DESIGN SYSTEM
    ======================================== */

    const style = make("style");

    style.textContent = `

      #network-visualizer .nv-chart {
        position: relative;
        height: 48px;
        margin: 18px 0;
        overflow: hidden;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        background: var(--bg-secondary, #0c1522);
      }

      #network-visualizer .nv-segment {
        position: absolute;
        top: 0;
        bottom: 0;
        box-shadow: inset -1px 0 rgba(8,11,18,.45);
      }

      #network-visualizer .nv-allocated {
        background: #368bdd;
      }

      #network-visualizer .nv-free {
        background: repeating-linear-gradient(
          135deg,
          #253348 0 6px,
          #34465e 6px 12px
        );
      }

      #network-visualizer .nv-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin: 12px 0;
        font-size: .85rem;
        color: var(--text-muted);
      }

      #network-visualizer .nv-legend span::before {
        content: "";
        display: inline-block;
        width: 14px;
        height: 14px;
        margin-right: 7px;
        border-radius: 3px;
        vertical-align: middle;
        background: #368bdd;
      }

      #network-visualizer .nv-legend span:last-child::before {
        background: #34465e;
      }

      #network-visualizer .nv-list {
        list-style: none;
        padding: 0;
        margin: 16px 0 0;
        display: grid;
        gap: 10px;
      }

      #network-visualizer .nv-row {
        padding: 14px;
        border: 1px solid var(--border-color);
        border-left: 3px solid #368bdd;
        border-radius: 8px;
        background: var(--bg-secondary, #0c1522);
        min-width: 0;
        overflow-wrap: anywhere;
      }

      #network-visualizer .nv-row-free {
        border-left-color: #708099;
      }

      #network-visualizer .nv-row strong {
        display: block;
        margin-bottom: 6px;
      }

      #network-visualizer .nv-meta {
        font-family: monospace;
        font-size: .85rem;
        line-height: 1.7;
        overflow-wrap: anywhere;
        margin: 0;
      }

      #network-visualizer .nv-tree-level {
        list-style: none;
        margin: 8px 0;
        padding: 0;
      }

      #network-visualizer .nv-tree-indent {
        margin-inline-start: 10px;
      }

      #network-visualizer .nv-tree-level > li {
        border-left: 2px solid var(--border-color);
        padding: 6px 0 6px 8px;
        overflow-wrap: anywhere;
      }

      #network-visualizer .nv-tree-level > li.nv-deep {
        border-left: 0;
        padding-inline-start: 0;
      }

      #network-visualizer summary {
        cursor: pointer;
        color: var(--text-main);
      }

      #network-visualizer .nv-tiny {
        margin-top: 12px;
      }

      #network-visualizer .nv-import {
        margin-top: 12px;
      }

    `;

    document.head.append(style);

    /* ========================================
       INTERFACE UTILISATEUR
    ======================================== */

    const section = make(
      "section",
      undefined,
      "inspector-section"
    );

    section.id = "network-visualizer";

    section.innerHTML = `

      <div class="section-heading">

        <h2>Network Visualizer</h2>

        <p>
          Visualisez la répartition des blocs IPv4
          et IPv6 ou leur hiérarchie CIDR.
        </p>

      </div>

      <div class="inspector-panel">

        <form
          id="ni-visualizer-form"
          class="inspector-form"
          autocomplete="off">

          <label for="ni-visualizer-parent-input">
            Bloc CIDR parent
          </label>

          <input
            id="ni-visualizer-parent-input"
            type="text"
            maxlength="132"
            placeholder="192.168.1.0/24"
            autocapitalize="none"
            spellcheck="false"
            required>

          <label for="ni-visualizer-mode">
            Représentation
          </label>

          <select id="ni-visualizer-mode">

            <option value="layout">
              Répartition des adresses
            </option>

            <option value="tree">
              Arborescence CIDR
            </option>

          </select>

          <label for="ni-visualizer-blocks-input">
            Blocs à représenter
          </label>

          <textarea
            id="ni-visualizer-blocks-input"
            class="planner-textarea"
            maxlength="32768"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Administration;192.168.1.0/25&#10;Dev;192.168.1.128/26"
            aria-describedby="ni-visualizer-help"></textarea>

          <p
            id="ni-visualizer-help"
            class="inspector-help">

            Un bloc par ligne : CIDR ou Nom;CIDR.
            Maximum 128 blocs.

            En mode répartition, les blocs
            doivent être disjoints.

            Le mode arborescence accepte
            les inclusions.

          </p>

          <div class="inspector-actions">

            <button type="submit"
                    class="primary-link">

              Visualiser
              <span aria-hidden="true">→</span>

            </button>

            <button
              type="button"
              id="ni-visualizer-example"
              class="primary-link">

              Charger un exemple

            </button>

          </div>

        </form>

        <p
          id="ni-visualizer-status"
          class="inspector-status"
          role="status">

          En attente d'un bloc CIDR.

        </p>

        <div
          id="ni-visualizer-results"
          class="inspector-results"
          hidden>

          <h3 id="ni-visualizer-title">
            Résultats de la visualisation
          </h3>

          <dl class="inspector-result-grid">

            <div class="inspector-result inspector-result-wide converter-value">

              <dt>Bloc parent normalisé</dt>
              <dd id="ni-visualizer-parent"></dd>

            </div>

            <div class="inspector-result inspector-result-wide analyzer-number">

              <dt>Nombre exact d'adresses</dt>
              <dd id="ni-visualizer-total"></dd>

            </div>

            <div id="ni-visualizer-allocated-card"
                 class="inspector-result analyzer-number">

              <dt>Adresses allouées aux blocs</dt>
              <dd id="ni-visualizer-allocated"></dd>

            </div>

            <div id="ni-visualizer-free-card"
                 class="inspector-result analyzer-number">

              <dt>Adresses non allouées aux blocs</dt>
              <dd id="ni-visualizer-free"></dd>

            </div>

          </dl>

          <div id="ni-visualizer-layout" hidden>

            <div
              id="ni-visualizer-chart"
              class="nv-chart"
              aria-hidden="true">
            </div>

            <p class="nv-legend">

              <span>Alloué aux blocs</span>

              <span>Non alloué aux blocs</span>

            </p>

            <p class="inspector-help nv-tiny">

              Le graphique est proportionnel avec
              une précision d'affichage limitée.

              La liste ci-dessous conserve toutes
              les limites et capacités exactes.

            </p>

            <ul
              id="ni-visualizer-list"
              class="nv-list">
            </ul>

          </div>

          <div id="ni-visualizer-tree" hidden>
          </div>

          <p class="subnet-note">

            La représentation est mathématique.
            Elle n'indique pas quelles adresses
            sont réellement disponibles ou utilisées.

            Les visualisations ne sont pas incluses
            dans le rapport TXT actuel.

          </p>

        </div>

      </div>

    `;

    anchor.before(section);

    /* ========================================
       NAVIGATION INTERNE
    ======================================== */

    const nav = root.querySelector(
      ".inspector-navigation"
    );

    if (nav) {

      const link = make(
        "a",
        "Visualisation réseau"
      );

      link.href = "#network-visualizer";

      const codecLink = nav.querySelector(
        'a[href="#url-codec"]'
      );

      if (codecLink) {

        codecLink.before(link);

      } else {

        nav.append(link);
      }
    }

    /* ========================================
       UTILITAIRES
    ======================================== */

    const get = name =>
      byId("ni-visualizer-" + name);

    const form = get("form");

    const status = get("status");

    const clear = message => {

      get("results").hidden = true;

      get("layout").hidden = true;

      get("tree").hidden = true;

      for (const name of [

        "chart",

        "list",

        "tree"

      ]) {

        get(name).replaceChildren();
      }

      for (const name of [

        "parent",

        "total",

        "allocated",

        "free"

      ]) {

        get(name).textContent = "";
      }

      status.textContent = message;
    };

    /* ========================================
       ANALYSE DES SAISIES
    ======================================== */

    const parseEntries = value => {

      if (value.length > 32768) {

        throw new Error(
          "Liste trop longue."
        );
      }

      const lines = value

        .split(/\r?\n/)

        .map(line => line.trim())

        .filter(Boolean);

      if (lines.length > 128) {

        throw new Error(
          "128 blocs maximum."
        );
      }

      return lines.map((line, index) => {

        const separator = line.indexOf(";");

        if (separator < 0) {

          return {
            cidr: line
          };
        }

        const label = line
          .slice(0, separator)
          .trim();

        const cidr = line
          .slice(separator + 1)
          .trim();

        if (
          !label ||

          label.length > 128 ||

          !cidr ||

          cidr.includes(";")
        ) {

          throw new Error(
            `Ligne ${index + 1} invalide : utilisez Nom;CIDR.`
          );
        }

        return {

          label,

          cidr
        };
      });
    };

    /* ========================================
       REPRÉSENTATION GRAPHIQUE
    ======================================== */

    const renderLayout = result => {

      get("allocated").textContent =
        result.allocated;

      get("free").textContent =
        result.unallocated;

      get("allocated-card").hidden = false;

      get("free-card").hidden = false;

      for (const segment of result.segments) {

        const isFree =
          segment.kind === "free";

        const mark = make(

          "div",

          undefined,

          "nv-segment " +

          (isFree ? "nv-free" : "nv-allocated")

        );

        mark.style.left =
          segment.startPercent + "%";

        mark.style.width =

          (
            segment.endPercent -
            segment.startPercent
          ) + "%";

        get("chart").append(mark);

        const row = make(

          "li",

          undefined,

          "nv-row" +

          (isFree ? " nv-row-free" : "")

        );

        const label =

          segment.cidr &&
          segment.label !== segment.cidr

            ? segment.label + " — " + segment.cidr

            : segment.label;

        row.append(
          make("strong", label)
        );

        row.append(
          make(

            "p",

            segment.first +
            " → " +
            segment.last,

            "nv-meta"

          )
        );

        row.append(
          make(

            "p",

            segment.count + " adresses",

            "nv-meta"

          )
        );

        get("list").append(row);
      }

      get("layout").hidden = false;
    };

    /* ========================================
       ARBORESCENCE CIDR
    ======================================== */

    const treeList = (node, depth = 0) => {

      const list = make(

        "ul",

        undefined,

        "nv-tree-level" +

        (
          depth > 0 && depth <= 4

            ? " nv-tree-indent"

            : ""
        )

      );

      const row = make(

        "li",

        undefined,

        depth > 4
          ? "nv-deep"
          : undefined

      );

      const label =

        node.label === node.cidr

          ? node.cidr

          : node.label + " — " + node.cidr;

      const details = make("details");

      details.open = depth === 0;

      details.append(
        make("summary", label)
      );

      details.append(
        make(

          "p",

          node.first + " → " + node.last,

          "nv-meta"

        )
      );

      details.append(
        make(

          "p",

          node.total + " adresses",

          "nv-meta"

        )
      );

      for (const child of node.children) {

        details.append(
          treeList(child, depth + 1)
        );
      }

      row.append(details);

      list.append(row);

      return list;
    };

    /* ========================================
       COMMANDE DE VISUALISATION
    ======================================== */

    const run = () => {

      clear("Calcul en cours…");

      try {

        const engine =
          window.TAKOUBAKOY_NETWORK_VISUALIZER;

        if (!engine) {

          throw new Error(
            "Moteur de visualisation indisponible."
          );
        }

        const parent =
          get("parent-input").value;

        const entries = parseEntries(
          get("blocks-input").value
        );

        const mode = get("mode").value;

        if (mode === "tree") {

          const result = engine.buildTree(

            parent,

            entries

          );

          get("parent").textContent =
            result.cidr;

          get("total").textContent =
            result.total;

          get("allocated-card").hidden = true;

          get("free-card").hidden = true;

          get("tree").append(
            treeList(result)
          );

          get("tree").hidden = false;

        } else {

          const result = engine.buildLayout(

            parent,

            entries

          );

          get("parent").textContent =
            result.parent.cidr;

          get("total").textContent =
            result.parent.total;

          renderLayout(result);
        }

        get("results").hidden = false;

        status.textContent =
          "Visualisation terminée.";

      } catch (error) {

        clear(error.message);
      }
    };

    /* ========================================
       ÉVÉNEMENTS DU FORMULAIRE
    ======================================== */

    form.addEventListener(
      "submit",
      event => {

        event.preventDefault();

        run();
      }
    );

    form.addEventListener(
      "input",
      () => {

        clear(
          "Saisie modifiée. Relancez la visualisation."
        );
      }
    );

    get("mode").addEventListener(
      "change",
      () => {

        clear(
          "Mode modifié. Relancez la visualisation."
        );
      }
    );

    /* ========================================
       EXEMPLE INTÉGRÉ
    ======================================== */

    get("example").addEventListener(
      "click",
      () => {

        get("parent-input").value =
          "192.168.1.0/24";

        get("mode").value =
          "layout";

        get("blocks-input").value = [

          "Administration;192.168.1.0/25",

          "Dev;192.168.1.128/26",

          "Invités;192.168.1.192/27",

          "Maintenance;192.168.1.224/28"

        ].join("\n");

        run();
      }
    );

    /* ========================================
       IMPORTATION DU PLAN VLSM
    ======================================== */

    const vlsmResults =
      byId("ni-vlsm-results");

    const vlsmList =
      byId("ni-vlsm-list");

    const vlsmParent =
      byId("ni-vlsm-parent");

    if (
      vlsmResults &&
      vlsmList &&
      vlsmParent
    ) {

      const actions = make(

        "div",

        undefined,

        "inspector-actions nv-import"

      );

      const button = make(

        "button",

        "Visualiser le plan VLSM",

        "primary-link"

      );

      button.type = "button";

      button.id = "ni-vlsm-visualize";

      actions.append(button);

      vlsmList.after(actions);

      button.addEventListener(
        "click",
        () => {

          if (vlsmResults.hidden) return;

          try {

            const entries = Array.from(
              vlsmList.children
            ).map(row => {

              const heading =
                row.querySelector("strong");

              const title =
                heading?.textContent.trim() || "";

              const match =
                /((?:\d{1,3}\.){3}\d{1,3}\/\d{1,2})$/
                  .exec(title);

              if (!match) {

                throw new Error(
                  "Plan VLSM non reconnu. Utilisez la saisie manuelle."
                );
              }

              const label = title

                .slice(0, match.index)

                .replace(/[\s—–:;-]+$/, "")

                .trim();

              const safe = label

                .replace(/[;\r\n]/g, " ")

                .slice(0, 128)

                .trim();

              return safe

                ? safe + ";" + match[1]

                : match[1];
            });

            if (!entries.length) {

              throw new Error(
                "Aucun bloc VLSM à visualiser."
              );
            }

            get("parent-input").value =
              vlsmParent.textContent.trim();

            get("blocks-input").value =
              entries.join("\n");

            get("mode").value =
              "layout";

            run();

          } catch (error) {

            clear(error.message);
          }

          section.scrollIntoView({

            block: "start"

          });
        }
      );
    }

    /* ========================================
       RÉINITIALISATION GÉNÉRALE
    ======================================== */

    byId("ni-reset")?.addEventListener(
      "click",
      () => {

        form.reset();

        clear(
          "En attente d'un bloc CIDR."
        );
      }
    );

  };

  /* ========================================
     INITIALISATION
  ======================================== */

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      init,

      { once: true }

    );

  } else {

    init();
  }

})();