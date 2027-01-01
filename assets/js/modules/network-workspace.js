/* ========================================
   TAKOUBAKOY LAB — Network Workspace

   Version : 1.0.0

   Network Inspector 0.9.0

   Project Workspace Foundation

   Active Project
   Workspace State
   Project Lifecycle
   Revision Management
   Modification Tracking
   Transactional Updates
   Export Preparation
   Workspace Snapshot

   Dependency:

   network-project-manager.js

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const PROJECT_SCHEMA_VERSION = "1.0.0";

  /* ========================================
     DÉPENDANCE NETWORK PROJECT MANAGER
  ======================================== */

  const getProjectManager = () => {

    const manager =

      globalThis.TAKOUBAKOY_NETWORK_PROJECT_MANAGER;

    const requiredMethods = [

      "createProject",

      "validateProject",

      "updateProject",

      "addAllocation",

      "updateAllocation",

      "removeAllocation",

      "exportProject",

      "importProject"

    ];

    if (

      !manager ||

      requiredMethods.some(

        method => typeof manager[method] !== "function"

      )

    ) {

      throw new Error(
        "Network Project Manager n'est pas disponible."
      );

    }

    if (

      manager.schemaVersion !== PROJECT_SCHEMA_VERSION

    ) {

      throw new Error(
        "Le schéma de projet utilisé par Network Project Manager n'est pas compatible avec Network Workspace."
      );

    }

    return manager;

  };

  /* ========================================
     COPIES INDÉPENDANTES

     Les objets retournés par le workspace
     ne doivent jamais permettre de modifier
     directement son état interne.

     structuredClone conserve notamment
     les valeurs BigInt.
  ======================================== */

  const clone = value => {

    if (typeof globalThis.structuredClone !== "function") {

      throw new Error(
        "Ce navigateur ne prend pas en charge les copies structurées nécessaires à Network Workspace."
      );

    }

    return globalThis.structuredClone(value);

  };

  /* ========================================
     VALIDATION DES OPTIONS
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

  const readDiscardOption = options => {

    if (!isPlainObject(options)) {

      throw new Error(
        "Les options du workspace doivent être fournies sous forme d'objet."
      );

    }

    for (const key of Object.keys(options)) {

      if (key !== "discardChanges") {

        throw new Error(
          `Option du workspace non autorisée : ${key}.`
        );

      }

    }

    const hasDiscardOption =

      Object.prototype.hasOwnProperty.call(

        options,

        "discardChanges"

      );

    if (!hasDiscardOption) {

      return false;

    }

    if (typeof options.discardChanges !== "boolean") {

      throw new Error(
        "L'option discardChanges doit être une valeur booléenne."
      );

    }

    return options.discardChanges;

  };

  /* ========================================
     COMPARAISON DU CONTENU ÉDITABLE

     Les dates techniques sont exclues.

     Une modification qui ne change pas
     réellement les données du projet
     ne crée pas une nouvelle révision.
  ======================================== */

  const editableContent = project =>

    JSON.stringify({

      name: project.name,

      description: project.description,

      parentCidr: project.parentCidr,

      allocations: project.allocations.map(

        allocation => ({

          label: allocation.label,

          cidr: allocation.cidr

        })

      )

    });

  const sameEditableContent = (first, second) =>

    editableContent(first) === editableContent(second);

  /* ========================================
     CRÉATION D'UN WORKSPACE

     Chaque instance possède un état
     indépendant.

     Aucun stockage persistant,
     accès DOM ou accès réseau.
  ======================================== */

  const createWorkspace = () => {

    /* ======================================
       ÉTAT PRIVÉ
    ====================================== */

    let state = {

      revision: 0,

      project: null,

      analysis: null,

      dirty: false

    };

    let preparedRevision = null;

    /* ======================================
       RÉVISION SUIVANTE

       Les révisions sont propres
       à l'instance du workspace.

       Elles ne font pas partie
       du schéma JSON des projets.
    ====================================== */

    const nextRevision = () => {

      if (

        !Number.isSafeInteger(state.revision) ||

        state.revision >= Number.MAX_SAFE_INTEGER

      ) {

        throw new Error(
          "La limite de révision du workspace est atteinte."
        );

      }

      return state.revision + 1;

    };

    /* ======================================
       PROJET ACTIF
    ====================================== */

    const requireProject = () => {

      if (!state.project) {

        throw new Error(
          "Aucun projet réseau actif dans le workspace."
        );

      }

      return state.project;

    };

    /* ======================================
       PROTECTION DES MODIFICATIONS

       Les opérations de remplacement
       ou de fermeture d'un projet modifié
       nécessitent discardChanges: true.
    ====================================== */

    const ensureCanReplace = options => {

      const discardChanges = readDiscardOption(options);

      if (

        state.project &&

        state.dirty &&

        !discardChanges

      ) {

        throw new Error(
          "Le projet actif contient des modifications non sauvegardées. Sauvegardez-le ou confirmez leur abandon."
        );

      }

    };

    /* ======================================
       SYNTHÈSE DU PROJET

       Les calculs réseau restent sous
       la responsabilité des moteurs
       Network Project Manager et
       Network Address Space.
    ====================================== */

    const buildSummary = current => {

      if (!current.project) {

        return null;

      }

      return {

        name: current.project.name,

        description: current.project.description,

        schemaVersion: current.project.schemaVersion,

        parentCidr: current.project.parentCidr,

        allocationCount: current.project.allocations.length,

        createdAt: current.project.createdAt,

        updatedAt: current.project.updatedAt

      };

    };

    /* ======================================
       SNAPSHOT

       Retourne une représentation
       indépendante de l'état courant.
    ====================================== */

    const buildSnapshot = current =>

      clone({

        version: VERSION,

        revision: current.revision,

        hasProject: current.project !== null,

        dirty: current.dirty,

        summary: buildSummary(current),

        project: current.project,

        analysis: current.analysis

      });

    const getSnapshot = () =>

      buildSnapshot(state);

    /* ======================================
       APPLICATION TRANSACTIONNELLE

       La validation et la préparation
       du nouvel état doivent réussir
       avant de remplacer l'état actif.

       Une erreur conserve intégralement
       le projet précédemment chargé.
    ====================================== */

    const commitProject = (

      validated,

      dirty

    ) => {

      const nextState = {

        revision: nextRevision(),

        project: clone(validated.project),

        analysis: clone(validated.analysis),

        dirty

      };

      const snapshot = buildSnapshot(nextState);

      state = nextState;

      preparedRevision = null;

      return snapshot;

    };

    /* ======================================
       CRÉATION D'UN PROJET
    ====================================== */

    const createProject = (

      input,

      options = {}

    ) => {

      ensureCanReplace(options);

      const manager = getProjectManager();

      const project = manager.createProject(input);

      const validated = manager.validateProject(project);

      /*
        Un projet nouvellement créé
        n'a pas encore été sauvegardé.
      */

      return commitProject(

        validated,

        true

      );

    };

    /* ======================================
       IMPORTATION D'UN PROJET JSON
    ====================================== */

    const importProject = (

      content,

      options = {}

    ) => {

      ensureCanReplace(options);

      const manager = getProjectManager();

      const imported = manager.importProject(content);

      /*
        Un projet importé correspond
        à un document déjà sauvegardé.

        Les résultats associés sont
        recalculés par Project Manager.
      */

      return commitProject(

        imported,

        false

      );

    };

    /* ======================================
       CHARGEMENT D'UN OBJET PROJET

       Permet aux futures intégrations
       de transmettre un projet validable
       sans passer par un fichier JSON.

       Le document est considéré comme
       un projet de travail non sauvegardé.
    ====================================== */

    const loadProject = (

      project,

      options = {}

    ) => {

      ensureCanReplace(options);

      const manager = getProjectManager();

      const validated = manager.validateProject(project);

      return commitProject(

        validated,

        true

      );

    };

    /* ======================================
       MODIFICATIONS DU PROJET

       Les opérations réutilisent
       les fonctions existantes de
       Network Project Manager.
    ====================================== */

    const applyProjectUpdate = task => {

      const current = requireProject();

      const manager = getProjectManager();

      /*
        Le moteur reçoit une copie
        du projet actif.
      */

      const candidate = task(

        manager,

        clone(current)

      );

      const validated = manager.validateProject(candidate);

      /*
        Une modification sans changement
        effectif conserve la révision,
        les dates et l'état de sauvegarde.
      */

      if (

        sameEditableContent(

          current,

          validated.project

        )

      ) {

        return getSnapshot();

      }

      return commitProject(

        validated,

        true

      );

    };

    /* ======================================
       MODIFICATION DES INFORMATIONS
    ====================================== */

    const updateProject = changes =>

      applyProjectUpdate(

        (manager, project) =>

          manager.updateProject(

            project,

            changes

          )

      );

    /* ======================================
       AJOUT D'UNE ALLOCATION
    ====================================== */

    const addAllocation = allocation =>

      applyProjectUpdate(

        (manager, project) =>

          manager.addAllocation(

            project,

            allocation

          )

      );

    /* ======================================
       MODIFICATION D'UNE ALLOCATION

       Les indices commencent à zéro.
    ====================================== */

    const updateAllocation = (

      index,

      allocation

    ) =>

      applyProjectUpdate(

        (manager, project) =>

          manager.updateAllocation(

            project,

            index,

            allocation

          )

      );

    /* ======================================
       SUPPRESSION D'UNE ALLOCATION
    ====================================== */

    const removeAllocation = index =>

      applyProjectUpdate(

        (manager, project) =>

          manager.removeAllocation(

            project,

            index

          )

      );

    /* ======================================
       PRÉPARATION D'UNE EXPORTATION

       La préparation seule ne confirme
       pas que le fichier a été sauvegardé.

       Le contenu reste compatible avec
       le schéma Network Project 1.0.0.
    ====================================== */

    const prepareExport = () => {

      const project = requireProject();

      const manager = getProjectManager();

      const content = manager.exportProject(

        clone(project)

      );

      const prepared = {

        revision: state.revision,

        fileName: "takoubakoy-network-project.json",

        mimeType: "application/json",

        schemaVersion: PROJECT_SCHEMA_VERSION,

        content

      };

      preparedRevision = state.revision;

      return prepared;

    };

    /* ======================================
       CONFIRMATION DE SAUVEGARDE

       La couche appelante doit confirmer
       explicitement la révision exportée.

       Une exportation obsolète ne peut
       pas marquer un projet plus récent
       comme sauvegardé.

       Le moteur ne vérifie pas lui-même
       l'écriture physique d'un fichier.
    ====================================== */

    const markSaved = revision => {

      requireProject();

      if (

        !Number.isSafeInteger(revision) ||

        revision < 0

      ) {

        throw new Error(
          "Révision de sauvegarde invalide."
        );

      }

      if (

        revision !== state.revision

      ) {

        throw new Error(
          "Cette exportation est obsolète. Le projet a été modifié depuis sa préparation."
        );

      }

      if (

        preparedRevision !== revision

      ) {

        throw new Error(
          "Aucune exportation préparée ne correspond à cette révision."
        );

      }

      const nextState = {

        ...state,

        dirty: false

      };

      const snapshot = buildSnapshot(nextState);

      state = nextState;

      preparedRevision = null;

      return snapshot;

    };

    /* ======================================
       VÉRIFICATION D'UNE RÉVISION

       Permet aux futures interfaces
       d'identifier les résultats associés
       à une ancienne version du projet.
    ====================================== */

    const isCurrentRevision = revision =>

      state.project !== null &&

      Number.isSafeInteger(revision) &&

      revision === state.revision;

    /* ======================================
       FERMETURE DU PROJET
    ====================================== */

    const clear = (options = {}) => {

      ensureCanReplace(options);

      if (!state.project) {

        return getSnapshot();

      }

      const nextState = {

        revision: nextRevision(),

        project: null,

        analysis: null,

        dirty: false

      };

      const snapshot = buildSnapshot(nextState);

      state = nextState;

      preparedRevision = null;

      return snapshot;

    };

    /* ======================================
       INTERFACE PUBLIQUE DE L'INSTANCE
    ====================================== */

    return Object.freeze({

      getSnapshot,

      createProject,

      importProject,

      loadProject,

      updateProject,

      addAllocation,

      updateAllocation,

      removeAllocation,

      prepareExport,

      markSaved,

      isCurrentRevision,

      clear

    });

  };

  /* ========================================
     INTERFACE PUBLIQUE

     Network Workspace Engine 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_WORKSPACE =

    Object.freeze({

      version: VERSION,

      projectSchemaVersion: PROJECT_SCHEMA_VERSION,

      createWorkspace

    });

})();
