/* ========================================
   TAKOUBAKOY LAB
   Digital Independence

   NETWORK EXPORTER
   Version 1.0.0

   Structured JSON Export
   CSV Export
   Exact Integer Preservation
======================================== */

(function (global) {

  "use strict";

  const VERSION = "1.0.0";

  const SCHEMA_VERSION = "1.0.0";

  const KEY = /^[a-z][a-z0-9_-]{0,63}$/;

  const VERSION_FORMAT = /^\d+\.\d+\.\d+$/;

  /* ========================================
     VALIDATION GÉNÉRALE
  ======================================== */

  function fail(message) {

    throw new Error(message);

  }

  function isObject(value) {

    if (
      value === null ||
      typeof value !== "object"
    ) {

      return false;

    }

    const prototype = Object.getPrototypeOf(value);

    return prototype === Object.prototype ||
      prototype === null;

  }

  /* ========================================
     NORMALISATION DES VALEURS
  ======================================== */

  function normalizeValue(value) {

    if (
      value === null ||
      typeof value === "boolean"
    ) {

      return value;

    }

    if (typeof value === "bigint") {

      return value.toString(10);

    }

    if (typeof value === "number") {

      if (!Number.isSafeInteger(value)) {

        fail(
          "Valeur numérique non entière ou imprécise."
        );

      }

      return value;

    }

    if (
      typeof value === "string" &&
      value.length <= 4096
    ) {

      return value;

    }

    fail(
      "Valeur d'exportation non prise en charge."
    );

  }

  /* ========================================
     CONSTRUCTION DU RAPPORT STRUCTURÉ
  ======================================== */

  function createReport(input) {

    if (!isObject(input)) {

      fail("Rapport invalide.");

    }

    const {
      inspectorVersion,
      sections
    } = input;

    if (
      typeof inspectorVersion !== "string" ||
      !VERSION_FORMAT.test(inspectorVersion)
    ) {

      fail(
        "Version de Network Inspector invalide."
      );

    }

    /* DATE DE GÉNÉRATION */

    const generatedAt = input.generatedAt === undefined

      ? new Date().toISOString()

      : input.generatedAt;

    if (

      typeof generatedAt !== "string" ||

      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
        .test(generatedAt)

    ) {

      fail("Date d'exportation invalide.");

    }

    const date = new Date(generatedAt);

    if (
      !Number.isFinite(date.getTime()) ||
      date.toISOString() !== generatedAt
    ) {

      fail("Date d'exportation invalide.");

    }

    /* VALIDATION DES SECTIONS */

    if (

      !Array.isArray(sections) ||

      sections.length < 1 ||

      sections.length > 16

    ) {

      fail(
        "Le rapport doit contenir 1 à 16 sections."
      );

    }

    const ids = new Set();

    const normalizedSections = Array.from(

      sections,

      section => {

        if (

          !isObject(section) ||

          typeof section.id !== "string" ||

          !KEY.test(section.id) ||

          section.id === "metadata" ||

          ids.has(section.id)

        ) {

          fail(
            "Identifiant de section invalide ou dupliqué."
          );

        }

        ids.add(section.id);

        /* VALIDATION DU TITRE */

        if (

          typeof section.title !== "string" ||

          !section.title.trim() ||

          section.title.length > 128

        ) {

          fail("Titre de section invalide.");

        }

        /* VALIDATION DES ENREGISTREMENTS */

        if (

          !Array.isArray(section.records) ||

          section.records.length < 1 ||

          section.records.length > 512

        ) {

          fail(
            "Nombre d'enregistrements invalide."
          );

        }

        const records = Array.from(

          section.records,

          record => {

            if (!isObject(record)) {

              fail("Enregistrement invalide.");

            }

            const keys = Object.keys(record);

            if (
              keys.length < 1 ||
              keys.length > 32
            ) {

              fail("Nombre de champs invalide.");

            }

            const normalized = Object.create(null);

            for (const key of keys) {

              if (!KEY.test(key)) {

                fail(
                  "Identifiant de champ invalide."
                );

              }

              normalized[key] =
                normalizeValue(record[key]);

            }

            return Object.freeze(normalized);

          }

        );

        return Object.freeze({

          id: section.id,

          title: section.title,

          records: Object.freeze(records)

        });

      }

    );

    /* STRUCTURE FINALE */

    return Object.freeze({

      application: "Network Inspector",

      inspectorVersion,

      exporterVersion: VERSION,

      schemaVersion: SCHEMA_VERSION,

      generatedAt,

      sections: Object.freeze(normalizedSections)

    });

  }

  /* ========================================
     EXPORTATION JSON
  ======================================== */

  function toJSON(input) {

    return JSON.stringify(

      createReport(input),

      null,

      2

    ) + "\n";

  }

  /* ========================================
     PROTECTION DES CELLULES CSV
  ======================================== */

  function csvCell(value) {

    let output = value === null

      ? ""

      : String(value);

    /*
      Neutralisation des formules interprétables
      par certains logiciels de tableur.

      Les chaînes commençant par :

      =
      +
      -
      @

      ainsi que certaines séquences de contrôle
      sont traitées comme du texte.
    */

    if (

      typeof value === "string" &&

      (

        /^[\s\u0000-\u001f\u007f]*[=+\-@]/
          .test(output) ||

        /^[\t\r\n]/.test(output)

      )

    ) {

      output = "'" + output;

    }

    /*
      Protection des guillemets,
      séparateurs et retours à la ligne.
    */

    return '"' +

      output.replace(/"/g, '""') +

      '"';

  }

  /* ========================================
     IDENTIFICATION DU TYPE
  ======================================== */

  function valueType(value) {

    return value === null

      ? "null"

      : typeof value;

  }

  /* ========================================
     EXPORTATION CSV
  ======================================== */

  function toCSV(input) {

    const report = createReport(input);

    const rows = [];

    function addRow(values) {

      rows.push(

        values.map(csvCell).join(",")

      );

    }

    /* EN-TÊTE CSV */

    addRow([

      "section",

      "title",

      "record",

      "field",

      "value",

      "type"

    ]);

    /* MÉTADONNÉES */

    for (const key of [

      "application",

      "inspectorVersion",

      "exporterVersion",

      "schemaVersion",

      "generatedAt"

    ]) {

      addRow([

        "metadata",

        "Informations",

        0,

        key,

        report[key],

        "string"

      ]);

    }

    /* RÉSULTATS STRUCTURÉS */

    for (const section of report.sections) {

      section.records.forEach(

        (record, index) => {

          for (

            const [key, value]

            of Object.entries(record)

          ) {

            addRow([

              section.id,

              section.title,

              index + 1,

              key,

              value,

              valueType(value)

            ]);

          }

        }

      );

    }

    /*
      BOM UTF-8 pour faciliter
      l'ouverture dans les tableurs.

      Séparation des lignes avec CRLF.
    */

    return "\uFEFF" +

      rows.join("\r\n") +

      "\r\n";

  }

  /* ========================================
     INTERFACE PUBLIQUE DU MOTEUR
  ======================================== */

  global.TAKOUBAKOY_NETWORK_EXPORTER =
    Object.freeze({

      version: VERSION,

      schemaVersion: SCHEMA_VERSION,

      createReport,

      toJSON,

      toCSV

    });

})(window);