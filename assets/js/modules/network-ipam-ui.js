/* ========================================
   TAKOUBAKOY LAB — Advanced IPAM Interface

   Version : 1.0.0

   Network Inspector v0.8.0

   IP Range Analyzer
   Range to CIDR
   CIDR Exclusion
   Network Conflict Analyzer
   Address Space Manager
   Network Project Manager

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const PAGE_SIZE = 32;

  const MAX_FILE_BYTES = 1048576;

  const MAX_TEXT_LENGTH = 32768;

  /* ========================================
     INITIALISATION
  ======================================== */

  const initIPAM = () => {

    const root = document.getElementById(

      "network-inspector"

    );

    if (!root) return;

    if (

      root.querySelector("#ip-range-analyzer")

    ) return;

    const modules = [];

    const reference = root.querySelector(

      "#url-codec"

    ) || root.querySelector(

      "#inspector-report"

    );

    const navigation = root.querySelector(

      ".inspector-navigation"

    );

    /* ========================================
       UTILITAIRES DOM
    ======================================== */

    const createElement = (

      tag,

      className = "",

      content = null

    ) => {

      const element = document.createElement(tag);

      if (className) {

        element.className = className;

      }

      if (content !== null) {

        element.textContent = String(content);

      }

      return element;
    };

    const append = (parent, ...children) => {

      parent.append(...children);

      return parent;
    };

    const createButton = (

      text,

      type = "button"

    ) => {

      const button = createElement(

        "button",

        "primary-link",

        text

      );

      button.type = type;

      return button;
    };

    const setStatus = (module, message) => {

      module.status.textContent = message;

    };

    const getErrorMessage = error =>

      error instanceof Error

        ? error.message

        : "Une erreur est survenue.";

    /* ========================================
       RÉCUPÉRATION DES MOTEURS
    ======================================== */

    const getEngine = (name, methods) => {

      const engine = globalThis[name];

      if (

        !engine ||

        methods.some(

          method =>

            typeof engine[method] !== "function"

        )

      ) {

        throw new Error(

          "Le moteur correspondant n'est pas disponible. Actualisez la page."

        );
      }

      return engine;
    };

    const getIPAM = () =>

      getEngine(

        "TAKOUBAKOY_NETWORK_IPAM",

        [

          "analyzeRange",

          "rangeToCIDR",

          "excludeCIDR",

          "analyzeConflicts"

        ]

      );

    const getSpaceManager = () =>

      getEngine(

        "TAKOUBAKOY_NETWORK_ADDRESS_SPACE",

        [

          "analyzeSpace",

          "suggestAllocation"

        ]

      );

    const getProjectManager = () =>

      getEngine(

        "TAKOUBAKOY_NETWORK_PROJECT_MANAGER",

        [

          "createProject",

          "updateProject",

          "analyzeProject",

          "validateProject",

          "exportProject",

          "importProject"

        ]

      );

    /* ========================================
       CRÉATION DES CHAMPS
    ======================================== */

    const createField = (

      module,

      id,

      labelText,

      placeholder,

      options = {}

    ) => {

      const label = createElement(

        "label",

        "",

        labelText

      );

      label.htmlFor = id;

      const field = createElement(

        options.multiline ? "textarea" : "input"

      );

      field.id = id;

      if (!options.multiline) {

        field.type = "text";

      }

      field.placeholder = placeholder;

      field.maxLength =

        options.maxLength || 132;

      field.required =

        options.required !== false;

      field.autocomplete = "off";

      field.spellcheck = false;

      field.setAttribute(

        "autocapitalize",

        "none"

      );

      if (options.multiline) {

        field.classList.add(

          "planner-textarea"

        );

      }

      if (options.numeric) {

        field.inputMode = "numeric";

      }

      append(

        module.form,

        label,

        field

      );

      module.fields.push(field);

      return field;
    };

    const addHelp = (module, message) => {

      const help = createElement(

        "p",

        "inspector-help",

        message

      );

      module.form.append(help);

      return help;
    };

    const createActions = module => {

      const actions = createElement(

        "div",

        "inspector-actions"

      );

      module.form.append(actions);

      return actions;
    };

    /* ========================================
       CRÉATION D'UN MODULE
    ======================================== */

    const createModule = (

      id,

      title,

      navigationTitle,

      description,

      initialStatus

    ) => {

      const section = createElement(

        "section",

        "inspector-section ipam-section"

      );

      section.id = id;

      const heading = createElement(

        "div",

        "section-heading"

      );

      append(

        heading,

        createElement("h2", "", title),

        createElement("p", "", description)

      );

      const panel = createElement(

        "div",

        "inspector-panel"

      );

      const form = createElement(

        "form",

        "inspector-form"

      );

      form.id = `ni-${id}-form`;

      form.autocomplete = "off";

      const status = createElement(

        "p",

        "inspector-status",

        initialStatus

      );

      status.id = `ni-${id}-status`;

      status.setAttribute(

        "role",

        "status"

      );

      const results = createElement(

        "div",

        "inspector-results"

      );

      results.id = `ni-${id}-results`;

      results.hidden = true;

      append(

        panel,

        form,

        status,

        results

      );

      append(

        section,

        heading,

        panel

      );

      if (reference) {

        reference.before(section);

      } else {

        root.append(section);

      }

      if (navigation) {

        const link = createElement(

          "a",

          "",

          navigationTitle

        );

        link.href = "#" + id;

        const beforeLink = navigation.querySelector(

          'a[href="#url-codec"], a[href="#inspector-report"]'

        );

        if (beforeLink) {

          beforeLink.before(link);

        } else {

          navigation.append(link);

        }

      }

      const module = {

        id,

        section,

        form,

        results,

        status,

        initialStatus,

        fields: [],

        onInvalidate: null,

        onReset: null

      };

      modules.push(module);

      return module;
    };

    /* ========================================
       GESTION DES RÉSULTATS
    ======================================== */

    const clearResults = module => {

      module.results.replaceChildren();

      module.results.hidden = true;

    };

    const bindModule = (module, handler) => {

      module.form.addEventListener(

        "submit",

        event => {

          event.preventDefault();

          clearResults(module);

          try {

            handler();

            module.results.hidden = false;

          } catch (error) {

            clearResults(module);

            setStatus(

              module,

              getErrorMessage(error)

            );

          }

        }

      );

      for (const field of module.fields) {

        field.addEventListener(

          "input",

          () => {

            clearResults(module);

            if (module.onInvalidate) {

              module.onInvalidate();

            }

            setStatus(

              module,

              "Saisie modifiée. Relancez l'analyse."

            );

          }

        );

      }

    };

    /* ========================================
       AFFICHAGE DES INDICATEURS
    ======================================== */

    const renderSummary = (

      target,

      title,

      entries

    ) => {

      const heading = createElement(

        "h3",

        "",

        title

      );

      const grid = createElement(

        "dl",

        "inspector-result-grid"

      );

      for (const entry of entries) {

        const [label, value, highlight] = entry;

        const card = createElement(

          "div",

          highlight

            ? "inspector-result inspector-result-highlight"

            : "inspector-result"

        );

        append(

          card,

          createElement("dt", "", label),

          createElement("dd", "", value ?? "Non disponible")

        );

        grid.append(card);

      }

      append(

        target,

        heading,

        grid

      );

    };

    /* ========================================
       LISTES PAGINÉES

       Limite de 32 éléments affichés
       simultanément dans le navigateur.
    ======================================== */

    const renderPagedList = (

      target,

      title,

      entries,

      transform

    ) => {

      const group = createElement(

        "div",

        "subnet-group"

      );

      group.append(

        createElement("h4", "", title)

      );

      if (!entries.length) {

        group.append(

          createElement(

            "p",

            "inspector-help",

            "Aucun élément."

          )

        );

        target.append(group);

        return;

      }

      const info = createElement(

        "p",

        "inspector-help"

      );

      info.setAttribute(

        "role",

        "status"

      );

      const list = createElement(

        "ul",

        "inspector-plan-list"

      );

      const controls = createElement(

        "div",

        "planner-pagination"

      );

      controls.setAttribute(

        "role",

        "group"

      );

      controls.setAttribute(

        "aria-label",

        `Pagination — ${title}`

      );

      const previous = createButton(

        "← Précédent"

      );

      const next = createButton(

        "Suivant →"

      );

      append(

        controls,

        previous,

        next

      );

      let page = 0;

      const pageCount = Math.ceil(

        entries.length / PAGE_SIZE

      );

      const renderPage = () => {

        const start = page * PAGE_SIZE;

        const end = Math.min(

          start + PAGE_SIZE,

          entries.length

        );

        list.replaceChildren();

        const fragment = document.createDocumentFragment();

        for (

          let index = start;

          index < end;

          index++

        ) {

          const entry = transform(

            entries[index],

            index

          );

          const item = createElement(

            "li",

            "inspector-plan-row"

          );

          item.append(

            createElement(

              "strong",

              "",

              entry.title

            )

          );

          const details = createElement(

            "dl",

            "inspector-plan-details"

          );

          for (const [label, value] of entry.fields) {

            append(

              details,

              createElement("dt", "", label),

              createElement(

                "dd",

                "",

                value ?? "Non disponible"

              )

            );

          }

          item.append(details);

          fragment.append(item);

        }

        list.append(fragment);

        info.textContent =

          `Éléments ${start + 1} à ${end} sur ${entries.length} — Page ${page + 1}/${pageCount}`;

        previous.disabled = page === 0;

        next.disabled = page + 1 >= pageCount;

      };

      previous.addEventListener(

        "click",

        () => {

          if (page > 0) {

            page--;

            renderPage();

          }

        }

      );

      next.addEventListener(

        "click",

        () => {

          if (page + 1 < pageCount) {

            page++;

            renderPage();

          }

        }

      );

      append(

        group,

        info,

        controls,

        list

      );

      controls.hidden = pageCount <= 1;

      target.append(group);

      renderPage();

    };

    const renderBlocks = (

      target,

      title,

      blocks

    ) => {

      renderPagedList(

        target,

        title,

        blocks,

        block => ({

          title: block.cidr,

          fields: [

            ["Première adresse", block.first],

            ["Dernière adresse", block.last],

            ["Nombre d'adresses", block.total]

          ]

        })

      );

    };

    /* ========================================
       LECTURE DES ALLOCATIONS
    ======================================== */

    const readLines = value => {

      if (value.length > MAX_TEXT_LENGTH) {

        throw new Error(

          "La limite de saisie est dépassée."

        );

      }

      return value

        .split(/\r\n|\n|\r/)

        .map(line => line.trim())

        .filter(Boolean);

    };

    const readAllocations = value =>

      readLines(value).map((line, index) => {

        const separator = line.lastIndexOf(";");

        if (separator < 0) {

          return {

            label: `Bloc ${index + 1}`,

            cidr: line

          };

        }

        const label = line

          .slice(0, separator)

          .trim();

        const cidr = line

          .slice(separator + 1)

          .trim();

        if (!cidr) {

          throw new Error(

            `Allocation ${index + 1} : le préfixe CIDR est manquant.`

          );

        }

        return {

          label: label || `Bloc ${index + 1}`,

          cidr

        };

      });

    /* ========================================
       LIBELLÉS DES DIAGNOSTICS
    ======================================== */

    const relationLabel = relation => ({

      duplicate: "Blocs identiques",

      "a-contains-b": "Le bloc A contient le bloc B",

      "b-contains-a": "Le bloc B contient le bloc A"

    })[relation] || relation;

    const allocationStatus = status => ({

      allocated: "Allocation compatible",

      conflict: "Allocation impliquée dans un conflit",

      invalid: "Allocation incompatible"

    })[status] || status;

    const spaceStatus = status => ({

      empty: "Espace sans allocation",

      available: "Espace disponible",

      full: "Espace entièrement alloué",

      conflicting: "Conflits détectés",

      invalid: "Allocations incompatibles",

      "invalid-and-conflicting":

        "Conflits et allocations incompatibles"

    })[status] || status;

    /* ========================================
       AFFICHAGE DES CONFLITS
    ======================================== */

    const renderDiagnostics = (

      target,

      analysis

    ) => {

      renderPagedList(

        target,

        "Conflits d'adressage",

        analysis.conflicts,

        conflict => ({

          title:

            `${conflict.aLabel} / ${conflict.bLabel}`,

          fields: [

            ["Bloc A", conflict.aCidr],

            ["Bloc B", conflict.bCidr],

            [

              "Relation",

              relationLabel(conflict.relation)

            ],

            ["Intersection", conflict.intersection],

            ["Adresses communes", conflict.commonCount]

          ]

        })

      );

      renderPagedList(

        target,

        "Allocations incompatibles",

        analysis.issues,

        issue => ({

          title: issue.label,

          fields: [

            ["Bloc", issue.cidr],

            ["Diagnostic", issue.message]

          ]

        })

      );

    };

    /* ========================================
       AFFICHAGE ADDRESS SPACE MANAGER
    ======================================== */

    const renderSpace = (

      target,

      analysis

    ) => {

      renderSummary(

        target,

        "État de l'espace d'adressage",

        [

          ["Famille IP", analysis.family],

          ["Réseau parent", analysis.parent.cidr, true],

          ["Statut", spaceStatus(analysis.status)],

          ["Capacité totale", analysis.capacity.total, true],

          ["Adresses déclarées", analysis.capacity.declared],

          ["Adresses allouées distinctes", analysis.capacity.allocated, true],

          ["Adresses libres", analysis.capacity.free, true],

          ["Occurrences d'allocation excédentaires", analysis.capacity.redundantClaims],

          [

            "Taux d'occupation",

            analysis.utilization.allocatedPercent + " %",

            true

          ],

          [

            "Taux d'espace libre",

            analysis.utilization.freePercent + " %"

          ],

          ["Allocations", analysis.allocationCount],

          ["Allocations compatibles", analysis.validAllocationCount],

          ["Conflits", analysis.conflictCount],

          ["Incompatibilités", analysis.issueCount],

          ["Blocs libres", analysis.freeBlockCount]

        ]

      );

      target.append(

        createElement(

          "p",

          "subnet-note",

          "Les pourcentages sont tronqués à quatre décimales. Les capacités sont exactes. Les espaces libres sont calculés à partir des allocations compatibles déclarées et ne garantissent pas la disponibilité réelle des adresses."

        )

      );

      renderPagedList(

        target,

        "Allocations déclarées",

        analysis.allocations,

        allocation => ({

          title: allocation.label,

          fields: [

            ["Bloc CIDR", allocation.cidr],

            ["Capacité", allocation.total],

            ["Statut", allocationStatus(allocation.status)],

            [

              "Diagnostic",

              allocation.issueMessage || "Aucune incompatibilité de famille ou de réseau parent"

            ]

          ]

        })

      );

      renderBlocks(

        target,

        "Union des blocs alloués",

        analysis.allocatedBlocks

      );

      renderBlocks(

        target,

        "Blocs libres",

        analysis.freeBlocks

      );

      renderDiagnostics(

        target,

        analysis

      );

    };

    /* ========================================
       MODULE 01 — IP RANGE ANALYZER
    ======================================== */

    const rangeModule = createModule(

      "ip-range-analyzer",

      "IP Range Analyzer",

      "Analyse de plages IP",

      "Analysez les limites et la capacité exacte d'une plage IPv4 ou IPv6.",

      "En attente de deux adresses IP."

    );

    const rangeFirst = createField(

      rangeModule,

      "ni-range-first-input",

      "Première adresse",

      "192.168.1.10"

    );

    const rangeLast = createField(

      rangeModule,

      "ni-range-last-input",

      "Dernière adresse",

      "192.168.1.30"

    );

    addHelp(

      rangeModule,

      "Les deux adresses doivent appartenir à la même famille IP. Les limites de la plage sont incluses."

    );

    createActions(rangeModule).append(

      createButton("Analyser la plage", "submit")

    );

    bindModule(rangeModule, () => {

      const result = getIPAM().analyzeRange(

        rangeFirst.value,

        rangeLast.value

      );

      renderSummary(

        rangeModule.results,

        "Résultats de l'analyse",

        [

          ["Famille", result.family],

          ["Nombre de bits", result.bits],

          ["Première adresse", result.first],

          ["Dernière adresse", result.last],

          ["Nombre exact d'adresses", result.total, true],

          ["CIDR englobant", result.coveringBlock.cidr, true],

          ["Capacité du CIDR englobant", result.coveringBlock.total],

          ["Adresses supplémentaires", result.extraAddresses],

          ["Correspondance CIDR exacte", result.exactCIDR ? "Oui" : "Non"]

        ]

      );

      setStatus(

        rangeModule,

        "Analyse de la plage terminée."

      );

    });

    /* ========================================
       MODULE 02 — RANGE TO CIDR
    ======================================== */

    const conversionModule = createModule(

      "range-to-cidr",

      "Range to CIDR",

      "Plage vers CIDR",

      "Convertissez une plage IP en un ensemble minimal de blocs CIDR couvrant exactement les adresses demandées.",

      "En attente d'une plage IP."

    );

    const conversionFirst = createField(

      conversionModule,

      "ni-range-cidr-first-input",

      "Première adresse",

      "192.168.1.10"

    );

    const conversionLast = createField(

      conversionModule,

      "ni-range-cidr-last-input",

      "Dernière adresse",

      "192.168.1.30"

    );

    createActions(conversionModule).append(

      createButton("Convertir en blocs CIDR", "submit")

    );

    bindModule(conversionModule, () => {

      const result = getIPAM().rangeToCIDR(

        conversionFirst.value,

        conversionLast.value

      );

      renderSummary(

        conversionModule.results,

        "Résultats de la conversion",

        [

          ["Famille IP", result.family],

          ["Première adresse", result.first],

          ["Dernière adresse", result.last],

          ["Adresses couvertes", result.total, true],

          ["Nombre minimal de blocs", result.count, true],

          ["Couverture exacte", result.exact ? "Oui" : "Non"]

        ]

      );

      renderBlocks(

        conversionModule.results,

        "Blocs CIDR résultants",

        result.blocks

      );

      setStatus(

        conversionModule,

        "Conversion exacte terminée."

      );

    });

    /* ========================================
       MODULE 03 — CIDR EXCLUSION
    ======================================== */

    const exclusionModule = createModule(

      "cidr-exclusion",

      "CIDR Exclusion",

      "Exclusion CIDR",

      "Soustrayez des blocs IPv4 ou IPv6 à un réseau parent et déterminez les adresses restantes.",

      "En attente d'un bloc parent."

    );

    const exclusionParent = createField(

      exclusionModule,

      "ni-exclusion-parent-input",

      "Réseau parent",

      "192.168.1.0/24"

    );

    const exclusionEntries = createField(

      exclusionModule,

      "ni-exclusion-entries-input",

      "Blocs à exclure",

      "192.168.1.64/26\n192.168.1.192/27",

      {

        multiline: true,

        required: false,

        maxLength: MAX_TEXT_LENGTH

      }

    );

    addHelp(

      exclusionModule,

      "Saisissez jusqu'à 256 blocs, un par ligne. Tous doivent être inclus dans le réseau parent."

    );

    createActions(exclusionModule).append(

      createButton("Calculer les exclusions", "submit")

    );

    bindModule(exclusionModule, () => {

      const result = getIPAM().excludeCIDR(

        exclusionParent.value,

        readLines(exclusionEntries.value)

      );

      renderSummary(

        exclusionModule.results,

        "Résultats de la soustraction",

        [

          ["Famille IP", result.family],

          ["Réseau parent", result.parent.cidr],

          ["Capacité totale", result.parent.total],

          ["Adresses exclues", result.excludedTotal, true],

          ["Adresses restantes", result.remainingTotal, true],

          ["Exclusions déclarées", result.inputCount],

          ["Blocs exclus normalisés", result.excludedCount],

          ["Blocs restants", result.count]

        ]

      );

      renderBlocks(

        exclusionModule.results,

        "Blocs exclus",

        result.excludedBlocks

      );

      renderBlocks(

        exclusionModule.results,

        "Blocs restants",

        result.blocks

      );

      setStatus(

        exclusionModule,

        "Soustraction CIDR terminée."

      );

    });

    /* ========================================
       MODULE 04 — NETWORK CONFLICT ANALYZER
    ======================================== */

    const conflictModule = createModule(

      "network-conflict-analyzer",

      "Network Conflict Analyzer",

      "Conflits d'adressage",

      "Identifiez les doublons, les inclusions et les allocations incompatibles dans un plan réseau.",

      "En attente d'un plan d'adressage."

    );

    const conflictParent = createField(

      conflictModule,

      "ni-conflict-parent-input",

      "Réseau parent",

      "192.168.1.0/24"

    );

    const conflictEntries = createField(

      conflictModule,

      "ni-conflict-entries-input",

      "Allocations",

      "Administration;192.168.1.0/25\nDev;192.168.1.64/26",

      {

        multiline: true,

        required: false,

        maxLength: MAX_TEXT_LENGTH

      }

    );

    addHelp(

      conflictModule,

      "Saisissez jusqu'à 128 allocations au format Nom;CIDR. Un bloc CIDR seul est également accepté."

    );

    createActions(conflictModule).append(

      createButton("Analyser les conflits", "submit")

    );

    bindModule(conflictModule, () => {

      const result = getIPAM().analyzeConflicts(

        conflictParent.value,

        readAllocations(conflictEntries.value)

      );

      renderSummary(

        conflictModule.results,

        "Diagnostic du plan d'adressage",

        [

          ["Famille IP", result.family],

          ["Réseau parent", result.parent.cidr],

          ["Allocations", result.inputCount],

          ["Allocations compatibles", result.validCount],

          ["Allocations incompatibles", result.invalidCount],

          ["Conflits par paires", result.conflictCount, true],

          ["Doublons", result.duplicateCount],

          ["Inclusions", result.inclusionCount],

          ["Allocations impliquées", result.conflictingAllocationCount],

          ["Plan valide", result.isValid ? "Oui" : "Non", true]

        ]

      );

      renderDiagnostics(

        conflictModule.results,

        result

      );

      setStatus(

        conflictModule,

        result.isValid

          ? "Aucun conflit ni incompatibilité détecté."

          : "Le plan contient des anomalies à examiner."

      );

    });

    /* ========================================
       MODULE 05 — ADDRESS SPACE MANAGER
    ======================================== */

    const spaceModule = createModule(

      "address-space-manager",

      "Address Space Manager",

      "Gestion de l'adressage",

      "Analysez l'occupation des espaces IPv4 et IPv6, les allocations, les conflits et les blocs disponibles.",

      "En attente d'un espace d'adressage."

    );

    const spaceParent = createField(

      spaceModule,

      "ni-space-parent-input",

      "Réseau parent",

      "192.168.1.0/24"

    );

    const spaceEntries = createField(

      spaceModule,

      "ni-space-entries-input",

      "Allocations",

      "Administration;192.168.1.0/25\nDev;192.168.1.128/26",

      {

        multiline: true,

        required: false,

        maxLength: MAX_TEXT_LENGTH

      }

    );

    const spacePrefix = createField(

      spaceModule,

      "ni-space-prefix-input",

      "Préfixe souhaité pour une nouvelle allocation (facultatif)",

      "28",

      {

        required: false,

        maxLength: 4,

        numeric: true

      }

    );

    addHelp(

      spaceModule,

      "Utilisez le format Nom;CIDR pour les allocations. Le préfixe facultatif permet de rechercher le premier bloc libre compatible."

    );

    createActions(spaceModule).append(

      createButton("Analyser l'espace d'adressage", "submit")

    );

    bindModule(spaceModule, () => {

      const manager = getSpaceManager();

      const entries = readAllocations(

        spaceEntries.value

      );

      const result = manager.analyzeSpace(

        spaceParent.value,

        entries

      );

      let suggestion = null;

      const prefix = spacePrefix.value.trim();

      if (prefix && result.isValid) {

        suggestion = manager.suggestAllocation(

          spaceParent.value,

          entries,

          prefix

        );

      }

      renderSpace(

        spaceModule.results,

        result

      );

      if (suggestion) {

        const group = createElement(

          "div",

          "subnet-group"

        );

        renderSummary(

          group,

          "Suggestion d'allocation",

          [

            ["Préfixe demandé", "/" + suggestion.prefix],

            ["Adresses demandées", suggestion.requiredAddresses],

            ["Bloc disponible", suggestion.available ? "Oui" : "Non"],

            [

              "Suggestion",

              suggestion.suggestion?.cidr ||

                "Aucun bloc compatible",

              true

            ],

            [

              "Bloc libre source",

              suggestion.suggestion?.sourceBlock ||

                "Non applicable"

            ]

          ]

        );

        spaceModule.results.append(group);

      }

      if (prefix && !result.isValid) {

        spaceModule.results.append(

          createElement(

            "p",

            "subnet-note",

            "La suggestion d'allocation est désactivée tant que le plan contient des conflits ou incompatibilités."

          )

        );

      }

      setStatus(

        spaceModule,

        "Analyse de l'espace d'adressage terminée."

      );

    });

    /* ========================================
       MODULE 06 — NETWORK PROJECT MANAGER
    ======================================== */

    const projectModule = createModule(

      "network-project-manager",

      "Network Project Manager",

      "Projets réseau",

      "Créez, modifiez, sauvegardez et restaurez vos projets d'adressage IPv4 et IPv6 au format JSON.",

      "En attente d'un projet réseau."

    );

    const projectName = createField(

      projectModule,

      "ni-project-name-input",

      "Nom du projet",

      "Infrastructure TAKOUBAKOY LAB",

      { maxLength: 128 }

    );

    const projectDescription = createField(

      projectModule,

      "ni-project-description-input",

      "Description",

      "Plan d'adressage du laboratoire",

      {

        multiline: true,

        required: false,

        maxLength: 4096

      }

    );

    const projectParent = createField(

      projectModule,

      "ni-project-parent-input",

      "Réseau parent",

      "192.168.10.0/24"

    );

    const projectEntries = createField(

      projectModule,

      "ni-project-entries-input",

      "Allocations",

      "Serveurs;192.168.10.0/26\nAdministration;192.168.10.64/26",

      {

        multiline: true,

        required: false,

        maxLength: MAX_TEXT_LENGTH

      }

    );

    addHelp(

      projectModule,

      "Une allocation par ligne au format Nom;CIDR. Modifiez la liste pour ajouter, corriger ou supprimer un sous-réseau."

    );

    const projectActions = createActions(

      projectModule

    );

    const validateButton = createButton(

      "Valider le projet",

      "submit"

    );

    const exportButton = createButton(

      "Sauvegarder le projet JSON"

    );

    exportButton.id = "ni-project-export";

    exportButton.disabled = true;

    const newButton = createButton(

      "Nouveau projet"

    );

    newButton.id = "ni-project-new";

    append(

      projectActions,

      validateButton,

      exportButton,

      newButton

    );

    /* Champ d'importation */

    const fileLabel = createElement(

      "label",

      "",

      "Importer un projet JSON"

    );

    fileLabel.htmlFor = "ni-project-file-input";

    const fileInput = createElement("input");

    fileInput.type = "file";

    fileInput.id = "ni-project-file-input";

    fileInput.accept = ".json,application/json";

    const importButton = createButton(

      "Restaurer le projet"

    );

    importButton.id = "ni-project-import";

    append(

      projectModule.form,

      fileLabel,

      fileInput,

      importButton

    );

    addHelp(

      projectModule,

      "Les projets sont sauvegardés dans des fichiers locaux. Un fichier importé remplace le brouillon actuel. Aucun historique persistant automatique n'est créé."

    );

    /* ========================================
       ÉTAT DU GESTIONNAIRE DE PROJETS
    ======================================== */

    let currentProject = null;

    let validatedProject = null;

    let projectRevision = 0;

    const invalidateProject = () => {

      projectRevision++;

      validatedProject = null;

      exportButton.disabled = true;

    };

    const readProjectFields = () => ({

      name: projectName.value,

      description: projectDescription.value,

      parentCidr: projectParent.value,

      allocations: readAllocations(

        projectEntries.value

      )

    });

    const setProjectFields = project => {

      projectName.value = project.name;

      projectDescription.value = project.description;

      projectParent.value = project.parentCidr;

      projectEntries.value = project.allocations

        .map(allocation =>

          `${allocation.label};${allocation.cidr}`

        )

        .join("\n");

    };

    const renderProject = validation => {

      const {

        project,

        analysis

      } = validation;

      clearResults(projectModule);

      renderSummary(

        projectModule.results,

        "Informations du projet",

        [

          ["Nom", project.name, true],

          ["Description", project.description || "Aucune"],

          ["Réseau parent", project.parentCidr],

          ["Version du schéma", project.schemaVersion],

          ["Date de création", project.createdAt],

          ["Dernière modification", project.updatedAt],

          ["Plan valide", analysis.isValid ? "Oui" : "Non", true]

        ]

      );

      const group = createElement(

        "div",

        "subnet-group"

      );

      renderSpace(

        group,

        analysis

      );

      projectModule.results.append(group);

      projectModule.results.hidden = false;

      currentProject = project;

      validatedProject = project;

      exportButton.disabled = false;

      setStatus(

        projectModule,

        analysis.isValid

          ? "Projet validé et prêt à être sauvegardé."

          : "Projet analysé. Des anomalies sont présentes. Le projet peut être sauvegardé comme brouillon."

      );

    };

    /* ========================================
       VALIDATION DU PROJET
    ======================================== */

    projectModule.onInvalidate =

      invalidateProject;

    bindModule(projectModule, () => {

      invalidateProject();

      const manager = getProjectManager();

      const fields = readProjectFields();

      const project = currentProject

        ? manager.updateProject(

            currentProject,

            fields

          )

        : manager.createProject(fields);

      const validation = manager.validateProject(

        project

      );

      setProjectFields(validation.project);

      renderProject(validation);

    });

    /* ========================================
       TÉLÉCHARGEMENT JSON LOCAL
    ======================================== */

    const downloadJSON = content => {

      const blob = new Blob(

        [content],

        {

          type: "application/json;charset=utf-8"

        }

      );

      const objectURL = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectURL;

      link.download = "takoubakoy-network-project.json";

      try {

        document.body.append(link);

        link.click();

      } finally {

        link.remove();

        setTimeout(

          () => URL.revokeObjectURL(objectURL),

          1000

        );

      }

    };

    exportButton.addEventListener(

      "click",

      () => {

        if (!validatedProject) return;

        try {

          const content = getProjectManager()

            .exportProject(validatedProject);

          downloadJSON(content);

          setStatus(

            projectModule,

            "Fichier JSON généré localement."

          );

        } catch (error) {

          setStatus(

            projectModule,

            getErrorMessage(error)

          );

        }

      }

    );

    /* ========================================
       RESTAURATION DU PROJET
    ======================================== */

    importButton.addEventListener(

      "click",

      async () => {

        const file = fileInput.files?.[0];

        if (!file) {

          setStatus(

            projectModule,

            "Sélectionnez un fichier JSON."

          );

          return;

        }

        if (file.size > MAX_FILE_BYTES) {

          setStatus(

            projectModule,

            "Le fichier sélectionné dépasse la limite de taille."

          );

          return;

        }

        /*
          Un résultat d'importation ancien
          ne doit pas remplacer une saisie
          ou un projet plus récent.
        */

        const revision = ++projectRevision;

        exportButton.disabled = true;

        setStatus(

          projectModule,

          "Lecture et validation du fichier JSON..."

        );

        try {

          const content = await file.text();

          if (revision !== projectRevision) {

            return;

          }

          const restored = getProjectManager()

            .importProject(content);

          if (revision !== projectRevision) {

            return;

          }

          setProjectFields(restored.project);

          renderProject(restored);

          fileInput.value = "";

          setStatus(

            projectModule,

            restored.analysis.isValid

              ? "Projet restauré avec succès."

              : "Projet restauré. Des anomalies sont présentes dans les allocations."

          );

        } catch (error) {

          if (revision !== projectRevision) {

            return;

          }

          exportButton.disabled =

            !validatedProject;

          setStatus(

            projectModule,

            getErrorMessage(error)

          );

        }

      }

    );

    /* ========================================
       NOUVEAU PROJET
    ======================================== */

    const resetProject = () => {

      currentProject = null;

      invalidateProject();

      projectModule.form.reset();

      clearResults(projectModule);

      setStatus(

        projectModule,

        projectModule.initialStatus

      );

    };

    projectModule.onReset = resetProject;

    newButton.addEventListener(

      "click",

      resetProject

    );

    /* ========================================
       RÉINITIALISATION GÉNÉRALE IPAM
    ======================================== */

    const resetIPAM = () => {

      for (const module of modules) {

        module.form.reset();

        clearResults(module);

        if (module.onReset) {

          module.onReset();

        }

        setStatus(

          module,

          module.initialStatus

        );

      }

    };

    const resetButton = root.querySelector(

      "#ni-reset"

    );

    resetButton?.addEventListener(

      "click",

      resetIPAM

    );

    /* ========================================
       INTERFACE PUBLIQUE
    ======================================== */

    globalThis.TAKOUBAKOY_NETWORK_IPAM_UI =

      Object.freeze({

        version: VERSION

      });

  };

  /* ========================================
     CHARGEMENT
  ======================================== */

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      initIPAM,

      { once: true }

    );

  } else {

    initIPAM();

  }

})();