/* ========================================
   TAKOUBAKOY LAB — Network Workspace Bridge

   Version : 1.0.0

   Network Inspector 0.9.0

   Network Workspace Integration

   VLSM Project Transfer
   Address Space Transfer
   Conflict Analyzer Transfer
   Network Visualizer Transfer
   Revision Validation
   Transfer Isolation

   Dependencies:

   network-project-manager.js
   network-workspace.js

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const WORKSPACE_VERSION = "1.0.0";

  const PROJECT_SCHEMA_VERSION = "1.0.0";

  const MAX_ALLOCATIONS = 128;

  /* ========================================
     DESTINATIONS COMPATIBLES
  ======================================== */

  const TARGETS = Object.freeze([

    "address-space-manager",

    "network-conflict-analyzer",

    "network-visualizer"

  ]);

  /* ========================================
     REGISTRE PRIVÉ DES TRANSFERTS

     Permet de vérifier qu'un transfert
     provient de la bonne instance
     de Network Workspace.

     Les numéros de révision seuls
     ne suffisent pas à identifier
     une instance de workspace.

     WeakMap ne maintient pas inutilement
     les anciens transferts en mémoire.
  ======================================== */

  const transferRegistry = new WeakMap();

  /* ========================================
     UTILITAIRES
  ======================================== */

  const hasOwn = (object, key) =>

    Object.prototype.hasOwnProperty.call(

      object,

      key

    );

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

  /* ========================================
     DÉPENDANCE NETWORK WORKSPACE
  ======================================== */

  const getWorkspaceEngine = () => {

    const engine =

      globalThis.TAKOUBAKOY_NETWORK_WORKSPACE;

    if (

      !engine ||

      typeof engine.createWorkspace !== "function"

    ) {

      throw new Error(
        "Network Workspace n'est pas disponible."
      );

    }

    if (engine.version !== WORKSPACE_VERSION) {

      throw new Error(
        "La version de Network Workspace n'est pas compatible avec Network Workspace Bridge."
      );

    }

    if (

      engine.projectSchemaVersion !== PROJECT_SCHEMA_VERSION

    ) {

      throw new Error(
        "Le schéma de projet de Network Workspace n'est pas compatible."
      );

    }

    return engine;

  };

  /* ========================================
     DÉPENDANCE PROJECT MANAGER
  ======================================== */

  const getProjectManager = () => {

    const manager =

      globalThis.TAKOUBAKOY_NETWORK_PROJECT_MANAGER;

    const requiredMethods = [

      "createProject",

      "validateProject"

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
        "Le schéma de Network Project Manager n'est pas compatible."
      );

    }

    return manager;

  };

  /* ========================================
     VALIDATION D'UNE INSTANCE WORKSPACE
  ======================================== */

  const validateWorkspace = workspace => {

    getWorkspaceEngine();

    const requiredMethods = [

      "getSnapshot",

      "loadProject",

      "isCurrentRevision"

    ];

    if (

      !workspace ||

      typeof workspace !== "object" ||

      requiredMethods.some(

        method => typeof workspace[method] !== "function"

      )

    ) {

      throw new Error(
        "Une instance Network Workspace valide est nécessaire."
      );

    }

    return workspace;

  };

  /* ========================================
     RÉCUPÉRATION DU PROJET ACTIF
  ======================================== */

  const readActiveProject = workspace => {

    validateWorkspace(workspace);

    const snapshot = workspace.getSnapshot();

    if (

      !snapshot ||

      !snapshot.hasProject ||

      !snapshot.project ||

      !snapshot.analysis

    ) {

      throw new Error(
        "Aucun projet réseau actif dans le workspace."
      );

    }

    if (

      snapshot.project.schemaVersion !== PROJECT_SCHEMA_VERSION

    ) {

      throw new Error(
        "Le projet actif utilise un schéma incompatible."
      );

    }

    if (

      !Number.isSafeInteger(snapshot.revision) ||

      snapshot.revision < 1

    ) {

      throw new Error(
        "La révision du projet actif est invalide."
      );

    }

    return snapshot;

  };

  /* ========================================
     VALIDATION DE LA DESTINATION
  ======================================== */

  const validateTarget = target => {

    if (

      typeof target !== "string" ||

      !TARGETS.includes(target)

    ) {

      throw new Error(
        "La destination du transfert réseau n'est pas prise en charge."
      );

    }

    return target;

  };

  /* ========================================
     COPIE DES ALLOCATIONS

     Les allocations transférées
     sont indépendantes du projet actif.

     Les résultats sont figés pour
     éviter une modification accidentelle
     entre la préparation et l'utilisation
     du transfert.
  ======================================== */

  const copyAllocations = allocations =>

    Object.freeze(

      allocations.map(

        allocation => Object.freeze({

          label: allocation.label,

          cidr: allocation.cidr

        })

      )

    );

  /* ========================================
     CRÉATION D'UN TRANSFERT

     Destinations prises en charge :

     address-space-manager
     network-conflict-analyzer
     network-visualizer

     Le transfert contient uniquement
     les données nécessaires aux modules.

     Les données calculées par les moteurs
     destinataires sont régénérées.
  ======================================== */

  const createTransfer = (

    workspace,

    target

  ) => {

    const destination = validateTarget(target);

    const snapshot = readActiveProject(workspace);

    const {

      project,

      analysis,

      revision

    } = snapshot;

    /*
      Address Space Manager et
      Network Conflict Analyzer
      doivent pouvoir recevoir des
      projets comportant des anomalies.

      Pour cette première intégration,
      le transfert vers Network Visualizer
      est limité aux plans sans conflit
      ni incompatibilité.
    */

    if (

      destination === "network-visualizer" &&

      analysis.isValid !== true

    ) {

      throw new Error(
        "Le projet contient des conflits ou des allocations incompatibles. Corrigez le plan avant de le transférer vers Network Visualizer."
      );

    }

    const transfer = Object.freeze({

      source: "network-workspace",

      target: destination,

      revision,

      projectName: project.name,

      parentCidr: project.parentCidr,

      allocations: copyAllocations(

        project.allocations

      ),

      isValid: analysis.isValid === true

    });

    transferRegistry.set(

      transfer,

      {

        workspace,

        revision

      }

    );

    return transfer;

  };

  /* ========================================
     VALIDATION DE L'ORIGINE DU TRANSFERT

     Un transfert peut devenir obsolète
     si le projet est modifié, remplacé
     ou fermé.

     Un transfert provenant d'une autre
     instance est également refusé.
  ======================================== */

  const isTransferCurrent = (

    workspace,

    transfer

  ) => {

    if (

      !workspace ||

      typeof workspace.isCurrentRevision !== "function" ||

      !transfer ||

      typeof transfer !== "object"

    ) {

      return false;

    }

    const record = transferRegistry.get(transfer);

    if (!record) {

      return false;

    }

    if (record.workspace !== workspace) {

      return false;

    }

    return workspace.isCurrentRevision(

      record.revision

    );

  };

  /* ========================================
     CONTRÔLE AVANT UTILISATION
  ======================================== */

  const requireCurrentTransfer = (

    workspace,

    transfer,

    expectedTarget

  ) => {

    validateWorkspace(workspace);

    if (

      !isTransferCurrent(

        workspace,

        transfer

      )

    ) {

      throw new Error(
        "Le transfert réseau est obsolète, inconnu ou associé à un autre workspace."
      );

    }

    if (expectedTarget !== undefined) {

      validateTarget(expectedTarget);

      if (transfer.target !== expectedTarget) {

        throw new Error(
          "La destination du transfert ne correspond pas au module demandé."
        );

      }

    }

    return transfer;

  };

  /* ========================================
     VALIDATION DES MÉTADONNÉES VLSM
  ======================================== */

  const normalizeMetadata = metadata => {

    if (!isPlainObject(metadata)) {

      throw new Error(
        "Les informations du projet VLSM doivent être fournies sous forme d'objet."
      );

    }

    const allowedFields = [

      "name",

      "description"

    ];

    for (const key of Object.keys(metadata)) {

      if (!allowedFields.includes(key)) {

        throw new Error(
          `Information de projet VLSM non autorisée : ${key}.`
        );

      }

    }

    return {

      name: hasOwn(metadata, "name")

        ? metadata.name

        : "Plan VLSM",

      description: hasOwn(metadata, "description")

        ? metadata.description

        : "Projet créé à partir d'un plan VLSM de Network Inspector."

    };

  };

  /* ========================================
     VALIDATION D'UN RÉSULTAT VLSM

     Format attendu :

     {
       family: "IPv4",

       parent: {
         cidr: "192.168.1.0/24"
       },

       subnets: [
         {
           name: "Administration",
           cidr: "192.168.1.0/25"
         }
       ]
     }

     Les autres résultats de calcul
     ne sont pas utilisés pour créer
     le projet.

     Les allocations sont revalidées
     par Network Project Manager.
  ======================================== */

  const readVLSMResult = result => {

    if (!isPlainObject(result)) {

      throw new Error(
        "Aucun résultat VLSM exploitable n'a été fourni."
      );

    }

    if (result.family !== "IPv4") {

      throw new Error(
        "Le transfert VLSM est limité aux plans IPv4."
      );

    }

    if (

      !isPlainObject(result.parent) ||

      typeof result.parent.cidr !== "string" ||

      !result.parent.cidr.trim()

    ) {

      throw new Error(
        "Le réseau parent du plan VLSM est invalide."
      );

    }

    if (

      !Array.isArray(result.subnets) ||

      result.subnets.length === 0

    ) {

      throw new Error(
        "Le plan VLSM ne contient aucune allocation."
      );

    }

    if (result.subnets.length > MAX_ALLOCATIONS) {

      throw new Error(
        `Le plan VLSM dépasse la limite de ${MAX_ALLOCATIONS} allocations.`
      );

    }

    const allocations = result.subnets.map(

      (subnet, index) => {

        if (!isPlainObject(subnet)) {

          throw new Error(
            `Sous-réseau VLSM ${index + 1} invalide.`
          );

        }

        if (

          typeof subnet.name !== "string" ||

          !subnet.name.trim()

        ) {

          throw new Error(
            `Le nom du sous-réseau VLSM ${index + 1} est invalide.`
          );

        }

        if (

          typeof subnet.cidr !== "string" ||

          !subnet.cidr.trim()

        ) {

          throw new Error(
            `Le préfixe du sous-réseau VLSM ${index + 1} est invalide.`
          );

        }

        return {

          label: subnet.name,

          cidr: subnet.cidr

        };

      }

    );

    return {

      parentCidr: result.parent.cidr,

      allocations

    };

  };

  /* ========================================
     PRÉPARATION D'UN PROJET VLSM

     Un nouveau projet est construit
     et validé indépendamment
     du workspace actif.

     Aucun état existant n'est modifié
     durant cette préparation.

     Les capacités et diagnostics
     sont recalculés.
  ======================================== */

  const prepareVLSMProject = (

    result,

    metadata = {}

  ) => {

    const manager = getProjectManager();

    const details = normalizeMetadata(metadata);

    const plan = readVLSMResult(result);

    const candidate = manager.createProject({

      name: details.name,

      description: details.description,

      parentCidr: plan.parentCidr,

      allocations: plan.allocations

    });

    const validated = manager.validateProject(candidate);

    if (validated.analysis.family !== "IPv4") {

      throw new Error(
        "Le réseau parent du plan VLSM doit appartenir à IPv4."
      );

    }

    if (validated.analysis.isValid !== true) {

      throw new Error(
        "Le plan VLSM contient des conflits ou des allocations incompatibles."
      );

    }

    return validated.project;

  };

  /* ========================================
     IMPORTATION D'UN PLAN VLSM

     Le plan doit être entièrement
     validé avant son chargement.

     Network Workspace conserve
     la responsabilité de la protection
     du projet actif.

     Le remplacement d'un projet modifié
     nécessite une autorisation explicite :

     {
       discardChanges: true
     }
  ======================================== */

  const importVLSM = (

    workspace,

    result,

    metadata = {},

    options = {}

  ) => {

    validateWorkspace(workspace);

    const project = prepareVLSMProject(

      result,

      metadata

    );

    return workspace.loadProject(

      project,

      options

    );

  };

  /* ========================================
     INTERFACE PUBLIQUE

     Network Workspace Bridge 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_WORKSPACE_BRIDGE =

    Object.freeze({

      version: VERSION,

      workspaceVersion: WORKSPACE_VERSION,

      projectSchemaVersion: PROJECT_SCHEMA_VERSION,

      targets: TARGETS,

      createTransfer,

      isTransferCurrent,

      requireCurrentTransfer,

      prepareVLSMProject,

      importVLSM

    });

})();
