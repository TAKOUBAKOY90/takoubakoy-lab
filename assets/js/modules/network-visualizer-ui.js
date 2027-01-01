/* ========================================
   TAKOUBAKOY LAB — Network Visualizer UI

   Version : 1.0.0
   Development target : Network Inspector 0.9.0

   Network Layout
   CIDR Tree
   Structured VLSM Visualization
   Network Workspace Integration

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const MAX_ENTRIES = 128;

  const MAX_TEXT_LENGTH = 32768;

  const MAX_LABEL_LENGTH = 128;

  const MAX_CIDR_LENGTH = 132;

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

    const getErrorMessage = error =>

      error instanceof Error

        ? error.message

        : "Une erreur est survenue.";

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

      #network-visualizer .nv-source {
        margin-top: 18px;
        overflow-wrap: anywhere;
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

          <p
            id="ni-visualizer-source"
            class="subnet-note nv-source"
            hidden>
          </p>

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

    const getVisualizerEngine = () => {

      const engine =

        globalThis.TAKOUBAKOY_NETWORK_VISUALIZER;

      if (

        !engine ||

        typeof engine.buildLayout !== "function" ||

        typeof engine.buildTree !== "function"

      ) {

        throw new Error(

          "Moteur de visualisation indisponible."

        );

      }

      return engine;

    };

    const clear = message => {

      get("results").hidden = true;

      get("layout").hidden = true;

      get("tree").hidden = true;

      get("source").hidden = true;

      get("source").textContent = "";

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

      if (value.length > MAX_TEXT_LENGTH) {

        throw new Error(

          "Liste trop longue."

        );

      }

      const lines = value

        .split(/\r\n|\n|\r/)

        .map(line => line.trim())

        .filter(Boolean);

      if (lines.length > MAX_ENTRIES) {

        throw new Error(

          "128 blocs maximum."

        );

      }

      return lines.map((line, index) => {

        /*
          Le dernier séparateur délimite le CIDR.

          Cette convention permet de conserver
          les noms de projets comportant eux-mêmes
          des points-virgules.
        */

        const separator = line.lastIndexOf(";");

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

          label.length > MAX_LABEL_LENGTH ||

          !cidr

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
       VALIDATION DES DONNÉES TRANSFÉRÉES
    ======================================== */

    const validateParent = parent => {

      if (

        typeof parent !== "string" ||

        !parent.trim() ||

        parent.length > MAX_CIDR_LENGTH

      ) {

        throw new Error(

          "Bloc CIDR parent invalide."

        );

      }

      return parent.trim();

    };

    const normalizeEntries = entries => {

      if (!Array.isArray(entries)) {

        throw new Error(

          "Les allocations transférées doivent constituer un tableau."

        );

      }

      if (entries.length > MAX_ENTRIES) {

        throw new Error(

          "128 blocs maximum."

        );

      }

      return entries.map((entry, index) => {

        if (

          !entry ||

          typeof entry !== "object" ||

          Array.isArray(entry) ||

          typeof entry.cidr !== "string"

        ) {

          throw new Error(

            `Allocation transférée ${index + 1} invalide.`

          );

        }

        const cidr = entry.cidr.trim();

        const rawLabel = entry.label ?? "";

        if (typeof rawLabel !== "string") {

          throw new Error(

            `Nom de l'allocation ${index + 1} invalide.`

          );

        }

        const label = rawLabel.trim();

        if (

          !cidr ||

          cidr.length > MAX_CIDR_LENGTH ||

          /[;\s]/.test(cidr) ||

          label.length > MAX_LABEL_LENGTH ||

          /[\u0000-\u001f\u007f]/.test(rawLabel)

        ) {

          throw new Error(

            `Allocation transférée ${index + 1} invalide.`

          );

        }

        return {

          label: label || cidr,

          cidr

        };

      });

    };

    const formatEntries = entries => {

      const text = entries

        .map(entry =>

          `${entry.label};${entry.cidr}`

        )

        .join("\n");

      if (text.length > MAX_TEXT_LENGTH) {

        throw new Error(

          "Liste trop longue."

        );

      }

      return text;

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
       CALCUL DE LA VISUALISATION
    ======================================== */

    const calculateVisualization = (
      parent,
      entries,
      mode
    ) => {

      const engine = getVisualizerEngine();

      if (mode === "tree") {

        return {

          mode,

          result: engine.buildTree(

            parent,

            entries

          )

        };

      }

      if (mode !== "layout") {

        throw new Error(

          "Mode de visualisation invalide."

        );

      }

      return {

        mode,

        result: engine.buildLayout(

          parent,

          entries

        )

      };

    };

    /* ========================================
       AFFICHAGE DU RÉSULTAT CALCULÉ
    ======================================== */

    const displayVisualization = (
      calculated,
      source = ""
    ) => {

      clear("Calcul en cours…");

      const {

        mode,

        result

      } = calculated;

      if (mode === "tree") {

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

        get("parent").textContent =

          result.parent.cidr;

        get("total").textContent =

          result.parent.total;

        renderLayout(result);

      }

      if (source) {

        get("source").textContent = source;

        get("source").hidden = false;

      }

      get("results").hidden = false;

      status.textContent =

        "Visualisation terminée.";

    };

    /* ========================================
       COMMANDE DE VISUALISATION MANUELLE
    ======================================== */

    const run = () => {

      clear("Calcul en cours…");

      try {

        const parent =

          get("parent-input").value;

        const entries = parseEntries(

          get("blocks-input").value

        );

        const mode = get("mode").value;

        const calculated = calculateVisualization(

          parent,

          entries,

          mode

        );

        displayVisualization(calculated);

      } catch (error) {

        clear(

          getErrorMessage(error)

        );

      }

    };

    /* ========================================
       VISUALISATION STRUCTURÉE

       Les données sont validées et calculées
       avant de remplacer les saisies actuelles.

       Les erreurs de validation ou de calcul
       ne remplacent pas la visualisation active.
    ======================================== */

    const loadStructuredVisualization = (

      parent,

      entries,

      source,

      mode = "layout"

    ) => {

      const normalizedParent =

        validateParent(parent);

      const normalizedEntries =

        normalizeEntries(entries);

      const text = formatEntries(

        normalizedEntries

      );

      const calculated = calculateVisualization(

        normalizedParent,

        normalizedEntries,

        mode

      );

      get("parent-input").value =

        normalizedParent;

      get("blocks-input").value = text;

      get("mode").value = mode;

      displayVisualization(

        calculated,

        source

      );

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
       IMPORTATION STRUCTURÉE DU PLAN VLSM

       Le résultat provient de l'interface
       publique de Network Inspector.

       Aucun résultat HTML n'est interprété.
    ======================================== */

    const loadVLSMPlan = () => {

      const inspector =

        globalThis.TAKOUBAKOY_NETWORK_INSPECTOR;

      if (

        !inspector ||

        typeof inspector.getVLSMPlan !== "function"

      ) {

        throw new Error(

          "Interface Network Inspector indisponible. Actualisez la page."

        );

      }

      const plan = inspector.getVLSMPlan();

      if (

        !plan ||

        plan.family !== "IPv4" ||

        !plan.parent ||

        !Array.isArray(plan.subnets) ||

        !plan.subnets.length

      ) {

        throw new Error(

          "Aucun plan VLSM valide à visualiser."

        );

      }

      const entries = plan.subnets.map(

        subnet => ({

          label: subnet.name,

          cidr: subnet.cidr

        })

      );

      loadStructuredVisualization(

        plan.parent.cidr,

        entries,

        "Source : VLSM Planner — copie du plan calculé.",

        "layout"

      );

      section.scrollIntoView({

        behavior: "auto",

        block: "start"

      });

    };

    /* ========================================
       COMMANDE VLSM HISTORIQUE
    ======================================== */

    const vlsmResults =

      byId("ni-vlsm-results");

    const vlsmList =

      byId("ni-vlsm-list");

    if (

      vlsmResults &&

      vlsmList &&

      !byId("ni-vlsm-visualize")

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

            loadVLSMPlan();

          } catch (error) {

            status.textContent =

              getErrorMessage(error);

            section.scrollIntoView({

              behavior: "auto",

              block: "start"

            });

          }

        }

      );

    }

    /* ========================================
       NETWORK WORKSPACE INTEGRATION

       Consomme une représentation de transfert
       produite par Network Workspace Bridge.

       Le contrôleur appelant doit vérifier
       la provenance et la révision du transfert
       avant d'appeler cette méthode.

       La géométrie des allocations est ensuite
       vérifiée par Network Visualizer.
    ======================================== */

    const loadProjectTransfer = transfer => {

      if (

        !transfer ||

        typeof transfer !== "object" ||

        Array.isArray(transfer) ||

        transfer.source !== "network-workspace" ||

        transfer.target !== "network-visualizer"

      ) {

        throw new Error(

          "Transfert Network Workspace incompatible."

        );

      }

      if (

        !Number.isSafeInteger(transfer.revision) ||

        transfer.revision < 1

      ) {

        throw new Error(

          "Révision du transfert invalide."

        );

      }

      if (

        typeof transfer.projectName !== "string" ||

        !transfer.projectName.trim() ||

        transfer.projectName.length > MAX_LABEL_LENGTH ||

        /[\u0000-\u001f\u007f]/.test(transfer.projectName)

      ) {

        throw new Error(

          "Nom du projet transféré invalide."

        );

      }

      if (transfer.isValid !== true) {

        throw new Error(

          "Le projet contient des conflits ou des allocations incompatibles."

        );

      }

      loadStructuredVisualization(

        transfer.parentCidr,

        transfer.allocations,

        `Source : Network Workspace — ${transfer.projectName} — Révision ${transfer.revision}. Copie indépendante du projet.`,

        "layout"

      );

      section.scrollIntoView({

        behavior: "auto",

        block: "start"

      });

      return true;

    };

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

    /* ========================================
       INTERFACE PUBLIQUE

       Network Visualizer UI

       Les autres contrôleurs peuvent
       transmettre un projet validé.

       Aucun accès direct aux éléments
       internes de calcul et d'affichage.
    ======================================== */

    globalThis.TAKOUBAKOY_NETWORK_VISUALIZER_UI =

      Object.freeze({

        version: VERSION,

        loadProjectTransfer

      });

  };

  /* ========================================
     INITIALISATION
  ======================================== */

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      init,

      {

        once: true

      }

    );

  } else {

    init();

  }

})();
