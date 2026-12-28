/* ========================================
   TAKOUBAKOY LAB
   Digital Independence

   NETWORK EXPORTER UI
   Version 1.0.0

   JSON & CSV Integration
======================================== */

(() => {

  "use strict";

  function init() {

    const root = document.getElementById(
      "network-inspector"
    );

    const txt = document.getElementById(
      "ni-export"
    );

    if (

      !root ||

      !txt ||

      !root.contains(txt) ||

      document.getElementById("ni-export-json")

    ) return;

    /* ========================================
       UTILITAIRES
    ======================================== */

    const get = id => {

      const element = document.getElementById(id);

      if (!element || !root.contains(element)) {

        throw new Error(
          "Champ de résultat indisponible : " + id
        );

      }

      return element;

    };

    const read = (type, field) =>

      get(
        "ni-" + type + "-" + field
      ).textContent.trim();

    /* ========================================
       PRÉCISION NUMÉRIQUE
    ======================================== */

    const integer = value => {

      const digits = String(value).replace(
        /[\s\u00a0\u202f]/g,
        ""
      );

      if (!/^\d+$/.test(digits)) {

        throw new Error(
          "Valeur entière invalide."
        );

      }

      return BigInt(digits).toString(10);

    };

    const prefix = value =>

      integer(
        value.replace(/^\//, "")
      );

    const yesNo = value => {

      if (/^Oui(?:\s|$)/.test(value)) {

        return true;

      }

      if (/^Non(?:\s|$)/.test(value)) {

        return false;

      }

      throw new Error(
        "Résultat booléen invalide."
      );

    };

    /* ========================================
       EXTRACTION DES RÉSULTATS VALIDÉS
    ======================================== */

    const simple = (type, fields) => {

      const result = {};

      for (const [key, source, convert] of fields) {

        const value = read(type, source);

        result[key] = convert

          ? convert(value)

          : value;

      }

      return result;

    };

    /* ========================================
       EXTRACTION DES PLANS D'ADRESSAGE
    ======================================== */

    function listRecords(
      type,
      fields,
      splitTitle = false
    ) {

      return Array.from(

        get("ni-" + type + "-list").children,

        row => {

          const heading = row.querySelector("strong");

          if (!heading) {

            throw new Error(
              "Bloc CIDR indisponible."
            );

          }

          const title = heading.textContent;

          const terms = Array.from(
            row.querySelectorAll("dt")
          );

          const values = Array.from(
            row.querySelectorAll("dd")
          );

          if (terms.length !== values.length) {

            throw new Error(
              "Structure du plan invalide."
            );

          }

          const data = new Map(

            terms.map((term, index) => [

              term.textContent.trim(),

              values[index].textContent.trim()

            ])

          );

          const result = {

            record_type: "subnet"

          };

          if (splitTitle) {

            const separator =
              title.lastIndexOf(" — ");

            if (separator < 0) {

              throw new Error(
                "Nom de sous-réseau indisponible."
              );

            }

            result.name = title.slice(
              0,
              separator
            );

            result.cidr = title.slice(
              separator + 3
            );

          } else {

            result.cidr = title.trim();

          }

          for (const [key, label, convert] of fields) {

            if (!data.has(label)) {

              throw new Error(
                "Champ du plan indisponible : " + label
              );

            }

            const value = data.get(label);

            result[key] = convert

              ? convert(value)

              : value;

          }

          return result;

        }

      );

    }

    /* ========================================
       CONSTRUCTION DES SECTIONS
    ======================================== */

    function buildSections() {

      const sections = [];

      const add = (type, title, build) => {

        if (get("ni-" + type + "-results").hidden) {

          return;

        }

        sections.push({

          id: type,

          title,

          records: build()

        });

      };

      /* ========================================
         1. URL INSPECTOR

         Les chemins, paramètres et contenus
         des fragments ne sont pas exportés.
      ======================================== */

      add("url", "Analyse URL", () => {

        const port = read("url", "port");

        return [{

          protocol: read("url", "protocol"),

          hostname: read("url", "host"),

          host_type: read("url", "host-type"),

          port: integer(
            port.replace(/ \(standard\)$/, "")
          ),

          standard_port:
            port.endsWith(" (standard)"),

          path_length: String(

            get("ni-url-path").textContent.length

          ),

          parameter_count: integer(
            read("url", "query-count")
          ),

          has_fragment:

            read("url", "fragment") === "Présent"

        }];

      });

      /* ========================================
         2. IP INSPECTOR
      ======================================== */

      add("ip", "Analyse IP", () => [

        simple("ip", [

          ["family", "version"],

          ["address", "normalized"],

          ["category", "scope"]

        ])

      ]);

      /* ========================================
         3. IPV4 SUBNET CALCULATOR
      ======================================== */

      add("subnet", "Sous-réseau IPv4", () => [

        simple("subnet", [

          ["input", "input-value"],

          ["prefix", "prefix", prefix],

          ["network", "network"],

          ["mask", "mask"],

          ["wildcard", "wildcard"],

          ["broadcast", "broadcast"],

          ["first_host", "first"],

          ["last_host", "last"],

          ["total", "total", integer],

          ["hosts", "hosts", integer],

          ["binary_ip", "binary-ip"],

          ["binary_mask", "binary-mask"],

          ["note", "note"]

        ])

      ]);

      /* ========================================
         4. IPV6 SUBNET CALCULATOR
      ======================================== */

      add("ipv6-subnet", "Sous-réseau IPv6", () => [

        simple("ipv6-subnet", [

          ["input", "input-value"],

          ["prefix", "prefix", prefix],

          ["host_bits", "host-bits", integer],

          ["expanded", "expanded"],

          ["compressed", "compressed"],

          ["network", "network"],

          ["first", "first"],

          ["last", "last"],

          ["total", "total", integer],

          ["mask", "mask"],

          ["binary_ip", "binary-ip"],

          ["binary_mask", "binary-mask"],

          ["note", "note"]

        ])

      ]);

      /* ========================================
         5. IP ADDRESS CONVERTER
      ======================================== */

      add("converter", "Conversion IP", () => [

        simple("converter", [

          ["family", "version"],

          ["input_format", "input-format"],

          ["address", "normalized"],

          ["bits", "bits", integer],

          ["decimal", "decimal", integer],

          ["hexadecimal", "hexadecimal"],

          ["binary", "binary"],

          ["expanded", "expanded"],

          ["compressed", "compressed"]

        ])

      ]);

      /* ========================================
         6. IP MEMBERSHIP CHECKER
      ======================================== */

      add("membership", "Appartenance CIDR", () => {

        const record = simple("membership", [

          ["family", "version"],

          ["address", "address"],

          ["network", "network"],

          ["first", "first"],

          ["last", "last"],

          ["member", "member", yesNo],

          ["position", "position"],

          ["total", "total", integer]

        ]);

        record.offset = record.member

          ? integer(
              read("membership", "offset")
            )

          : null;

        return [record];

      });

      /* ========================================
         7. CIDR COMPARATOR
      ======================================== */

      add("comparison", "Comparaison CIDR", () => [

        simple("comparison", [

          ["family", "version"],

          ["network_a", "network-a"],

          ["network_b", "network-b"],

          ["total_a", "total-a", integer],

          ["total_b", "total-b", integer],

          ["overlap", "overlap", yesNo],

          ["relation", "relation"],

          ["intersection", "intersection"],

          ["first", "first"],

          ["last", "last"],

          ["common_count", "common-count", integer]

        ])

      ]);

      /* ========================================
         8. SUBNET DIVIDER

         Exportation de la page actuelle.
      ======================================== */

      add(

        "divider",

        "Subdivision CIDR — page actuelle",

        () => {

          const summary = simple("divider", [

            ["family", "version"],

            ["parent", "parent"],

            ["prefix", "prefix", prefix],

            ["count", "count", integer],

            [
              "addresses_per_subnet",
              "addresses-per-subnet",
              integer
            ],

            ["start_index", "start-index", integer],

            ["end_index", "end-index", integer],

            ["displayed", "displayed", integer]

          ]);

          const next = read(
            "divider",
            "next-index"
          );

          summary.next_index =

            next === "Fin de la liste"

              ? null

              : integer(next);

          const records = listRecords("divider", [

            ["index", "Indice", integer],

            ["first", "Première adresse"],

            ["last", "Dernière adresse"],

            ["total", "Nombre d'adresses", integer]

          ]);

          if (

            BigInt(records.length) !==

            BigInt(summary.displayed)

          ) {

            throw new Error(
              "Page de subdivision incomplète."
            );

          }

          return [

            {
              record_type: "summary",
              ...summary
            },

            ...records

          ];

        }

      );

      /* ========================================
         9. VLSM PLANNER
      ======================================== */

      add("vlsm", "Planification VLSM", () => {

        const summary = simple("vlsm", [

          ["family", "version"],

          ["parent", "parent"],

          ["parent_total", "parent-total", integer],

          ["subnet_count", "subnet-count", integer],

          ["allocated", "allocated", integer],

          ["unallocated", "unallocated", integer]

        ]);

        const records = listRecords(

          "vlsm",

          [

            [
              "requested_hosts",
              "Hôtes demandés",
              integer
            ],

            ["network", "Adresse réseau"],

            ["mask", "Masque"],

            ["broadcast", "Broadcast"],

            ["first_host", "Premier hôte"],

            ["last_host", "Dernier hôte"],

            [
              "total",
              "Nombre total d'adresses",
              integer
            ],

            [
              "usable_hosts",
              "Hôtes théoriques",
              integer
            ],

            [
              "unused_hosts",
              "Capacité hôtes inutilisée",
              integer
            ]

          ],

          true

        );

        if (

          BigInt(records.length) !==

          BigInt(summary.subnet_count)

        ) {

          throw new Error(
            "Plan VLSM incomplet."
          );

        }

        return [

          {
            record_type: "summary",
            ...summary
          },

          ...records

        ];

      });

      /* ========================================
         10. CIDR AGGREGATOR
      ======================================== */

      add("aggregator", "Agrégation CIDR", () => {

        const summary = simple("aggregator", [

          ["family", "version"],

          ["input_count", "input-count", integer],

          ["output_count", "output-count", integer],

          ["total", "total", integer]

        ]);

        const records = listRecords("aggregator", [

          ["first", "Première adresse"],

          ["last", "Dernière adresse"],

          ["total", "Nombre d'adresses", integer]

        ]);

        if (

          BigInt(records.length) !==

          BigInt(summary.output_count)

        ) {

          throw new Error(
            "Agrégation incomplète."
          );

        }

        return [

          {
            record_type: "summary",
            ...summary
          },

          ...records

        ];

      });

      return sections;

    }

    /* ========================================
       CRÉATION DES BOUTONS
    ======================================== */

    function createButton(format) {

      const button = document.createElement("button");

      button.type = "button";

      button.id = "ni-export-" + format;

      button.className = "primary-link";

      button.textContent =

        "Télécharger le rapport " +

        format.toUpperCase();

      button.disabled = true;

      txt.parentElement.insertBefore(

        button,

        get("ni-reset")

      );

      return button;

    }

    const json = createButton("json");

    const csv = createButton("csv");

    /* ========================================
       MESSAGE D'ÉTAT
    ======================================== */

    const status = document.createElement("p");

    status.id = "ni-export-structured-status";

    status.className = "inspector-status";

    status.setAttribute("role", "status");

    txt.parentElement.after(status);

    /* ========================================
       VÉRIFICATION DU MOTEUR
    ======================================== */

    const engine =

      window.TAKOUBAKOY_NETWORK_EXPORTER;

    const available =

      !!engine &&

      typeof engine.toJSON === "function" &&

      typeof engine.toCSV === "function";

    /* ========================================
       SYNCHRONISATION DES COMMANDES
    ======================================== */

    function sync() {

      json.disabled = csv.disabled =

        !available || txt.disabled;

      if (txt.disabled) {

        status.textContent = "";

      }

      if (!available) {

        status.textContent =

          "Network Exporter indisponible. Le rapport TXT reste accessible.";

      }

    }

    /* ========================================
       TÉLÉCHARGEMENT LOCAL
    ======================================== */

    function download(format) {

      if (!available || txt.disabled) {

        return;

      }

      try {

        const sections = buildSections();

        if (!sections.length) {

          throw new Error(
            "Aucun résultat exportable."
          );

        }

        const input = {

          inspectorVersion:

            get("ni-version").textContent.trim(),

          sections

        };

        const content = format === "json"

          ? engine.toJSON(input)

          : engine.toCSV(input);

        const blob = new Blob(

          [content],

          {

            type: format === "json"

              ? "application/json;charset=utf-8"

              : "text/csv;charset=utf-8"

          }

        );

        const objectURL =

          URL.createObjectURL(blob);

        const link =

          document.createElement("a");

        try {

          link.href = objectURL;

          link.download =

            "takoubakoy-network-inspector." +

            format;

          document.body.appendChild(link);

          link.click();

          status.textContent =

            "Rapport " +

            format.toUpperCase() +

            " généré localement.";

        } finally {

          link.remove();

          setTimeout(() => {

            URL.revokeObjectURL(objectURL);

          }, 1000);

        }

      } catch (error) {

        status.textContent = error instanceof Error

          ? error.message

          : "Exportation impossible.";

      }

    }

    /* ========================================
       ÉVÉNEMENTS
    ======================================== */

    json.addEventListener(

      "click",

      () => download("json")

    );

    csv.addEventListener(

      "click",

      () => download("csv")

    );

    get("ni-reset").addEventListener(

      "click",

      () => {

        status.textContent = "";

        sync();

      }

    );

    /* ========================================
       OBSERVATION DU CONTRÔLEUR PRINCIPAL
    ======================================== */

    new MutationObserver(sync).observe(

      txt,

      {

        attributes: true,

        attributeFilter: ["disabled"]

      }

    );

    sync();

  }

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