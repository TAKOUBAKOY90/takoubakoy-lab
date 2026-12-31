/* ========================================
   TAKOUBAKOY LAB — Network Project Manager

   Version : 1.0.0
   Project Schema : 1.0.0

   Advanced IPAM
   IPv4 / IPv6 Network Projects

   Project Creation
   Allocation Management
   Project Validation
   JSON Export
   JSON Import
   Conflict Diagnostics

   Dependencies:

   network-ipam.js
   network-address-space.js

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const SCHEMA_VERSION = "1.0.0";

  const APPLICATION = "TAKOUBAKOY Network Project";

  const MAX_NAME_LENGTH = 128;

  const MAX_DESCRIPTION_LENGTH = 4096;

  const MAX_ADDRESS_LENGTH = 132;

  const MAX_LABEL_LENGTH = 128;

  const MAX_ALLOCATIONS = 128;

  const MAX_JSON_LENGTH = 262144;

  /* ========================================
     STRUCTURE DU PROJET
  ======================================== */

  const PROJECT_FIELDS = Object.freeze([

    "application",

    "schemaVersion",

    "name",

    "description",

    "parentCidr",

    "allocations",

    "createdAt",

    "updatedAt"

  ]);

  const EDITABLE_FIELDS = Object.freeze([

    "name",

    "description",

    "parentCidr",

    "allocations"

  ]);

  /* ========================================
     DÉPENDANCE ADDRESS SPACE MANAGER
  ======================================== */

  const getAddressSpaceManager = () => {

    const manager =

      globalThis.TAKOUBAKOY_NETWORK_ADDRESS_SPACE;

    if (

      !manager ||

      typeof manager.analyzeSpace !== "function"

    ) {

      throw new Error(
        "Address Space Manager n'est pas disponible."
      );
    }

    return manager;
  };

  /* ========================================
     VALIDATION DES OBJETS
  ======================================== */

  const isPlainObject = value => {

    if (

      value === null ||

      typeof value !== "object" ||

      Array.isArray(value)

    ) {

      return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return (

      prototype === Object.prototype ||

      prototype === null

    );
  };

  const hasOwn = (object, key) =>

    Object.prototype.hasOwnProperty.call(

      object,

      key

    );

  const validateFields = (

    object,

    allowedFields,

    context

  ) => {

    if (!isPlainObject(object)) {

      throw new Error(
        `${context} doit être fourni sous forme d'objet.`
      );
    }

    for (const key of Object.keys(object)) {

      if (!allowedFields.includes(key)) {

        throw new Error(
          `Champ non autorisé dans ${context} : ${key}.`
        );
      }

    }
  };

  /* ========================================
     VALIDATION DES TEXTES
  ======================================== */

  const normalizeText = (

    value,

    maximum,

    field,

    required = false,

    multiline = false

  ) => {

    if (typeof value !== "string") {

      throw new Error(
        `Le champ ${field} doit être fourni sous forme de texte.`
      );
    }

    if (value.length > maximum) {

      throw new Error(
        `Le champ ${field} dépasse ${maximum} caractères.`
      );
    }

    const invalidControls = multiline

      ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

      : /[\u0000-\u001f\u007f]/;

    if (invalidControls.test(value)) {

      throw new Error(
        `Le champ ${field} contient des caractères de contrôle non autorisés.`
      );
    }

    const normalized = value.trim();

    if (required && !normalized) {

      throw new Error(
        `Le champ ${field} est obligatoire.`
      );
    }

    return normalized;
  };

  /* ========================================
     VALIDATION DES DATES
  ======================================== */

  const validateDate = (value, field) => {

    if (

      typeof value !== "string" ||

      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)

    ) {

      throw new Error(
        `Le champ ${field} doit contenir une date ISO UTC valide.`
      );
    }

    const timestamp = Date.parse(value);

    if (

      !Number.isFinite(timestamp) ||

      new Date(timestamp).toISOString() !== value

    ) {

      throw new Error(
        `Le champ ${field} contient une date invalide.`
      );
    }

    return value;
  };

  const nowISO = () =>

    new Date().toISOString();

  /* ========================================
     VALIDATION DES ALLOCATIONS
  ======================================== */

  const normalizeAllocation = (input, index) => {

    let cidr;

    let label;

    if (typeof input === "string") {

      cidr = input;

      label = "";

    } else {

      validateFields(

        input,

        ["cidr", "label"],

        `l'allocation ${index + 1}`

      );

      cidr = input.cidr;

      label = hasOwn(input, "label")

        ? input.label

        : "";

    }

    return {

      cidr: normalizeText(

        cidr,

        MAX_ADDRESS_LENGTH,

        `CIDR de l'allocation ${index + 1}`,

        true

      ),

      label: normalizeText(

        label,

        MAX_LABEL_LENGTH,

        `nom de l'allocation ${index + 1}`

      ) || `Bloc ${index + 1}`

    };
  };

  const normalizeAllocations = entries => {

    if (!Array.isArray(entries)) {

      throw new Error(
        "Les allocations doivent être fournies sous forme de tableau."
      );
    }

    if (entries.length > MAX_ALLOCATIONS) {

      throw new Error(
        `La limite est de ${MAX_ALLOCATIONS} allocations par projet.`
      );
    }

    const allocations = [];

    for (

      let index = 0;

      index < entries.length;

      index++

    ) {

      allocations.push(

        normalizeAllocation(

          entries[index],

          index

        )

      );

    }

    return allocations;
  };

  /* ========================================
     VALIDATION COMPLÈTE DU PROJET

     validateProject(project)

     Retourne :

     {
       project,
       analysis
     }

     Les anomalies d'allocation sont
     conservées dans les diagnostics.

     Les erreurs de syntaxe et les
     structures invalides sont refusées.
  ======================================== */

  const validateProject = input => {

    validateFields(

      input,

      PROJECT_FIELDS,

      "le projet"

    );

    for (const field of PROJECT_FIELDS) {

      if (!hasOwn(input, field)) {

        throw new Error(
          `Champ obligatoire manquant : ${field}.`
        );
      }

    }

    if (input.application !== APPLICATION) {

      throw new Error(
        "Le fichier ne correspond pas à un projet réseau TAKOUBAKOY."
      );
    }

    if (input.schemaVersion !== SCHEMA_VERSION) {

      throw new Error(
        "Version du schéma de projet non prise en charge."
      );
    }

    const name = normalizeText(

      input.name,

      MAX_NAME_LENGTH,

      "nom du projet",

      true

    );

    const description = normalizeText(

      input.description,

      MAX_DESCRIPTION_LENGTH,

      "description",

      false,

      true

    );

    const parentCidr = normalizeText(

      input.parentCidr,

      MAX_ADDRESS_LENGTH,

      "réseau parent",

      true

    );

    const allocations = normalizeAllocations(

      input.allocations

    );

    const createdAt = validateDate(

      input.createdAt,

      "createdAt"

    );

    const updatedAt = validateDate(

      input.updatedAt,

      "updatedAt"

    );

    if (

      Date.parse(updatedAt) < Date.parse(createdAt)

    ) {

      throw new Error(
        "La date de modification ne peut pas précéder la date de création."
      );
    }

    /* Analyse avec Address Space Manager */

    const manager = getAddressSpaceManager();

    const analysis = manager.analyzeSpace(

      parentCidr,

      allocations

    );

    /* Reconstruction du projet normalisé */

    const project = {

      application: APPLICATION,

      schemaVersion: SCHEMA_VERSION,

      name,

      description,

      parentCidr: analysis.parent.cidr,

      allocations: analysis.allocations.map(

        allocation => ({

          label: allocation.label,

          cidr: allocation.cidr

        })

      ),

      createdAt,

      updatedAt

    };

    return {

      project,

      analysis

    };
  };

  /* ========================================
     CRÉATION D'UN PROJET

     createProject({
       name,
       description,
       parentCidr,
       allocations
     })
  ======================================== */

  const createProject = input => {

    validateFields(

      input,

      EDITABLE_FIELDS,

      "la création du projet"

    );

    const timestamp = nowISO();

    const project = {

      application: APPLICATION,

      schemaVersion: SCHEMA_VERSION,

      name: input.name,

      description: hasOwn(input, "description")

        ? input.description

        : "",

      parentCidr: input.parentCidr,

      allocations: hasOwn(input, "allocations")

        ? input.allocations

        : [],

      createdAt: timestamp,

      updatedAt: timestamp

    };

    return validateProject(project).project;
  };

  /* ========================================
     ANALYSE D'UN PROJET EXISTANT

     analyzeProject(project)
  ======================================== */

  const analyzeProject = project =>

    validateProject(project).analysis;

  /* ========================================
     DATE DE MODIFICATION

     Préserve la chronologie du projet,
     notamment lorsqu'un fichier provient
     d'un appareil dont l'horloge diffère.
  ======================================== */

  const getUpdatedDate = previous => {

    const now = nowISO();

    return Date.parse(now) >= Date.parse(previous)

      ? now

      : previous;
  };

  /* ========================================
     MODIFICATION D'UN PROJET

     updateProject(project, changes)

     Le projet initial n'est pas modifié.
  ======================================== */

  const updateProject = (

    project,

    changes

  ) => {

    validateFields(

      changes,

      EDITABLE_FIELDS,

      "les modifications du projet"

    );

    const current = validateProject(project).project;

    const updated = {

      ...current,

      ...changes,

      updatedAt: getUpdatedDate(

        current.updatedAt

      )

    };

    return validateProject(updated).project;
  };

  /* ========================================
     AJOUT D'UNE ALLOCATION

     addAllocation(project, allocation)
  ======================================== */

  const addAllocation = (

    project,

    allocation

  ) => {

    const current = validateProject(project).project;

    if (current.allocations.length >= MAX_ALLOCATIONS) {

      throw new Error(
        `Le projet contient déjà ${MAX_ALLOCATIONS} allocations.`
      );
    }

    const normalized = normalizeAllocation(

      allocation,

      current.allocations.length

    );

    return updateProject(

      current,

      {

        allocations: [

          ...current.allocations,

          normalized

        ]

      }

    );
  };

  /* ========================================
     VALIDATION D'UN INDICE
  ======================================== */

  const validateIndex = (

    index,

    length

  ) => {

    if (

      !Number.isInteger(index) ||

      index < 0 ||

      index >= length

    ) {

      throw new Error(
        "Indice d'allocation invalide."
      );
    }

    return index;
  };

  /* ========================================
     MODIFICATION D'UNE ALLOCATION

     updateAllocation(project, index, allocation)

     Les indices commencent à zéro.
  ======================================== */

  const updateAllocation = (

    project,

    index,

    allocation

  ) => {

    const current = validateProject(project).project;

    validateIndex(

      index,

      current.allocations.length

    );

    const normalized = normalizeAllocation(

      allocation,

      index

    );

    const allocations = current.allocations.map(

      (entry, position) =>

        position === index

          ? normalized

          : { ...entry }

    );

    return updateProject(

      current,

      { allocations }

    );
  };

  /* ========================================
     SUPPRESSION D'UNE ALLOCATION

     removeAllocation(project, index)
  ======================================== */

  const removeAllocation = (

    project,

    index

  ) => {

    const current = validateProject(project).project;

    validateIndex(

      index,

      current.allocations.length

    );

    const allocations = current.allocations.filter(

      (_, position) => position !== index

    );

    return updateProject(

      current,

      { allocations }

    );
  };

  /* ========================================
     EXPORTATION JSON

     exportProject(project)

     Seules les données nécessaires
     à la reconstruction sont exportées.

     Les résultats calculés sont régénérés
     lors de la restauration du projet.
  ======================================== */

  const exportProject = input => {

    const project = validateProject(input).project;

    const content = JSON.stringify(

      project,

      null,

      2

    );

    if (content.length > MAX_JSON_LENGTH) {

      throw new Error(
        "Le fichier JSON dépasse la taille maximale autorisée."
      );
    }

    return content;
  };

  /* ========================================
     IMPORTATION JSON

     importProject(content)

     Retourne le projet normalisé
     et son analyse recalculée.
  ======================================== */

  const importProject = content => {

    if (typeof content !== "string") {

      throw new Error(
        "Le contenu du fichier JSON doit être fourni sous forme de texte."
      );
    }

    if (content.length > MAX_JSON_LENGTH) {

      throw new Error(
        "Le fichier JSON dépasse la taille maximale autorisée."
      );
    }

    const normalized = content

      .replace(/^\uFEFF/, "")

      .trim();

    if (!normalized) {

      throw new Error(
        "Le fichier JSON est vide."
      );
    }

    let parsed;

    try {

      parsed = JSON.parse(normalized);

    } catch {

      throw new Error(
        "Impossible de lire le fichier : format JSON invalide."
      );

    }

    validateFields(

      parsed,

      PROJECT_FIELDS,

      "le fichier de projet"

    );

    if (!Array.isArray(parsed.allocations)) {

      throw new Error(
        "Le fichier doit contenir un tableau d'allocations."
      );
    }

    /*
      Les fichiers du schéma 1.0.0 utilisent
      des allocations structurées contenant
      obligatoirement cidr et label.
    */

    for (const allocation of parsed.allocations) {

      validateFields(

        allocation,

        ["cidr", "label"],

        "une allocation importée"

      );

      if (

        !hasOwn(allocation, "cidr") ||

        !hasOwn(allocation, "label")

      ) {

        throw new Error(
          "Une allocation importée doit contenir les champs cidr et label."
        );
      }

    }

    return validateProject(parsed);
  };

  /* ========================================
     INTERFACE PUBLIQUE

     Network Project Manager 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_PROJECT_MANAGER =

    Object.freeze({

      version: VERSION,

      schemaVersion: SCHEMA_VERSION,

      createProject,

      validateProject,

      analyzeProject,

      updateProject,

      addAllocation,

      updateAllocation,

      removeAllocation,

      exportProject,

      importProject

    });

})();