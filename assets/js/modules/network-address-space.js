/* ========================================
   TAKOUBAKOY LAB — Address Space Manager

   Version : 1.0.0

   Advanced IPAM
   IPv4 / IPv6 Address Space Management

   Allocation Analysis
   Capacity Management
   Utilization Analysis
   Free Address Space
   Conflict Diagnostics

   Dependency:
   network-ipam.js

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const ZERO = 0n;

  const PERCENT_SCALE = 10000n;

  const PERCENT_MULTIPLIER = 100n;

  /* ========================================
     MOTEUR NETWORK IPAM
  ======================================== */

  const getIPAMEngine = () => {

    const engine =

      globalThis.TAKOUBAKOY_NETWORK_IPAM;

    if (

      !engine ||

      typeof engine.analyzeConflicts !== "function" ||

      typeof engine.excludeCIDR !== "function"

    ) {

      throw new Error(
        "Le moteur Network IPAM n'est pas disponible."
      );
    }

    return engine;
  };

  /* ========================================
     CALCUL DES POURCENTAGES

     Précision d'affichage : quatre décimales.

     Les calculs de capacité restent exacts.

     Aucun passage des grandes valeurs
     IPv6 vers le type Number.
  ======================================== */

  const calculatePercentage = (

    value,

    total

  ) => {

    if (

      total <= ZERO ||

      value < ZERO ||

      value > total

    ) {

      throw new Error(
        "Impossible de calculer le pourcentage d'utilisation."
      );
    }

    const scaled =

      value *

      PERCENT_MULTIPLIER *

      PERCENT_SCALE /

      total;

    const integer =

      scaled / PERCENT_SCALE;

    const decimal =

      (scaled % PERCENT_SCALE)

        .toString()

        .padStart(4, "0");

    return `${integer}.${decimal}`;
  };

  /* ========================================
     CALCUL DES CAPACITÉS D'ALLOCATION
  ======================================== */

  const sumAllocations = allocations =>

    allocations.reduce(

      (total, allocation) =>

        total + BigInt(allocation.total),

      ZERO
    );

  const sumBlocks = blocks =>

    blocks.reduce(

      (total, block) =>

        total + BigInt(block.total),

      ZERO
    );

  /* ========================================
     CONSERVATION DE L'ESPACE D'ADRESSAGE
  ======================================== */

  const validateCapacity = (

    total,

    allocated,

    free,

    declared,

    allocatedBlocks,

    freeBlocks

  ) => {

    if (

      total <= ZERO ||

      allocated < ZERO ||

      free < ZERO ||

      declared < ZERO

    ) {

      throw new Error(
        "Erreur interne : capacité d'adressage invalide."
      );
    }

    if (allocated + free !== total) {

      throw new Error(
        "Erreur interne : la capacité du réseau parent n'est pas conservée."
      );
    }

    if (declared < allocated) {

      throw new Error(
        "Erreur interne : incohérence des allocations déclarées."
      );
    }

    if (sumBlocks(allocatedBlocks) !== allocated) {

      throw new Error(
        "Erreur interne : incohérence des blocs alloués."
      );
    }

    if (sumBlocks(freeBlocks) !== free) {

      throw new Error(
        "Erreur interne : incohérence des blocs libres."
      );
    }
  };

  /* ========================================
     STATUT D'UNE ALLOCATION
  ======================================== */

  const buildAllocationDetails = analysis => {

    const conflictingIndexes = new Set(

      analysis.conflictingIndexes

    );

    const issues = new Map(

      analysis.issues.map(issue => [

        issue.index,

        issue

      ])

    );

    return analysis.allocations.map(allocation => {

      const issue =

        issues.get(allocation.index) || null;

      const hasConflict =

        conflictingIndexes.has(

          allocation.index

        );

      let status = "allocated";

      if (issue) {

        status = "invalid";

      } else if (hasConflict) {

        status = "conflict";
      }

      return {

        ...allocation,

        status,

        hasConflict,

        compatibleWithParent:

          allocation.valid,

        issueCode:

          issue ? issue.code : null,

        issueMessage:

          issue ? issue.message : null

      };

    });
  };

  /* ========================================
     STATUT GÉNÉRAL DE L'ESPACE
  ======================================== */

  const getSpaceStatus = (

    analysis,

    allocated,

    free

  ) => {

    if (

      analysis.hasIssues &&

      analysis.hasConflicts

    ) {

      return "invalid-and-conflicting";
    }

    if (analysis.hasIssues) {

      return "invalid";
    }

    if (analysis.hasConflicts) {

      return "conflicting";
    }

    if (allocated === ZERO) {

      return "empty";
    }

    if (free === ZERO) {

      return "full";
    }

    return "available";
  };

  /* ========================================
     ADDRESS SPACE MANAGER

     analyzeSpace(parentCidr, entries)

     Formats acceptés :

     [
       "192.168.1.0/26",

       {
         label: "Administration",
         cidr: "192.168.1.64/26"
       }
     ]
  ======================================== */

  const analyzeSpace = (

    parentCidr,

    entries

  ) => {

    const engine = getIPAMEngine();

    /* ========================================
       ANALYSE DES ALLOCATIONS
    ======================================== */

    const analysis =

      engine.analyzeConflicts(

        parentCidr,

        entries

      );

    /*
      Seules les allocations compatibles
      avec le réseau parent sont prises
      en compte dans le calcul de capacité.

      Les allocations incompatibles restent
      visibles dans les diagnostics.
    */

    const validAllocations =

      analysis.allocations.filter(

        allocation => allocation.valid

      );

    /* ========================================
       UNION DES ALLOCATIONS ET ESPACE LIBRE
    ======================================== */

    const exclusion = engine.excludeCIDR(

      analysis.parent.cidr,

      validAllocations.map(

        allocation => allocation.cidr

      )

    );

    const total = BigInt(

      analysis.parent.total

    );

    const allocated = BigInt(

      exclusion.excludedTotal

    );

    const free = BigInt(

      exclusion.remainingTotal

    );

    /*
      Somme brute des capacités compatibles.

      Cette valeur peut compter plusieurs
      fois une adresse en cas de doublon
      ou de chevauchement.
    */

    const declared = sumAllocations(

      validAllocations

    );

    /*
      Nombre d'occurrences d'allocation
      excédentaires dues aux chevauchements.

      Cette valeur ne représente pas
      nécessairement le nombre d'adresses
      distinctes impliquées dans les conflits.
    */

    const redundantClaims =

      declared - allocated;

    /* ========================================
       CONTRÔLE DE CONSERVATION
    ======================================== */

    validateCapacity(

      total,

      allocated,

      free,

      declared,

      exclusion.excludedBlocks,

      exclusion.blocks

    );

    /* ========================================
       TAUX D'OCCUPATION
    ======================================== */

    const utilizationPercent =

      calculatePercentage(

        allocated,

        total

      );

    const freePercent =

      calculatePercentage(

        free,

        total

      );

    /* ========================================
       DÉTAILS DES ALLOCATIONS
    ======================================== */

    const allocations =

      buildAllocationDetails(analysis);

    /* ========================================
       ÉTAT DE L'ESPACE
    ======================================== */

    const status = getSpaceStatus(

      analysis,

      allocated,

      free

    );

    /* ========================================
       RÉSULTAT STRUCTURÉ

       Les capacités sont retournées
       sous forme de chaînes décimales
       afin de préserver leur précision
       et la compatibilité JSON.
    ======================================== */

    return {

      managerVersion: VERSION,

      ipamVersion: engine.version,

      family: analysis.family,

      bits: analysis.bits,

      parent: analysis.parent,

      status,

      isValid: analysis.isValid,

      exact: true,

      capacity: {

        total: total.toString(),

        declared: declared.toString(),

        allocated: allocated.toString(),

        free: free.toString(),

        redundantClaims:

          redundantClaims.toString()

      },

      utilization: {

        allocatedPercent:

          utilizationPercent,

        freePercent,

        precision: 4,

        rounding: "truncate"

      },

      allocationCount: analysis.inputCount,

      validAllocationCount: analysis.validCount,

      invalidAllocationCount: analysis.invalidCount,

      conflictingAllocationCount:

        analysis.conflictingAllocationCount,

      conflictCount: analysis.conflictCount,

      duplicateCount: analysis.duplicateCount,

      inclusionCount: analysis.inclusionCount,

      issueCount: analysis.issueCount,

      hasConflicts: analysis.hasConflicts,

      hasIssues: analysis.hasIssues,

      freeBlockCount: exclusion.count,

      allocatedBlockCount:

        exclusion.excludedCount,

      allocations,

      conflicts: analysis.conflicts,

      issues: analysis.issues,

      conflictingIndexes:

        analysis.conflictingIndexes,

      allocatedBlocks:

        exclusion.excludedBlocks,

      freeBlocks:

        exclusion.blocks

    };
  };

  /* ========================================
     SUGGESTION D'ALLOCATION

     suggestAllocation(parentCidr, entries, prefix)

     Recherche le premier bloc CIDR libre
     compatible avec le préfixe demandé.

     Aucun changement n'est appliqué
     aux allocations existantes.
  ======================================== */

  const suggestAllocation = (

    parentCidr,

    entries,

    prefixInput

  ) => {

    /*
      Analyse complète de l'espace
      avant toute suggestion.
    */

    const space = analyzeSpace(

      parentCidr,

      entries

    );

    let prefix;

    if (

      typeof prefixInput === "number" &&

      Number.isInteger(prefixInput)

    ) {

      prefix = prefixInput;

    } else if (

      typeof prefixInput === "string" &&

      /^(0|[1-9]\d{0,2})$/.test(

        prefixInput.trim().replace(/^\//, "")

      )

    ) {

      prefix = Number(

        prefixInput.trim().replace(/^\//, "")

      );

    } else {

      throw new Error(
        "Le préfixe demandé doit être un entier valide."
      );
    }

    if (

      prefix < space.parent.prefix ||

      prefix > space.bits

    ) {

      throw new Error(
        `Le préfixe doit être compris entre /${space.parent.prefix} et /${space.bits}.`
      );
    }

    /*
      Refus d'une nouvelle suggestion
      lorsque le plan contient des conflits
      ou des allocations incompatibles.
    */

    if (!space.isValid) {

      throw new Error(
        "Corrigez les conflits et les allocations incompatibles avant de rechercher un nouveau bloc."
      );
    }

    const requiredSize =

      1n << BigInt(space.bits - prefix);

    const candidate = space.freeBlocks.find(

      block =>

        block.prefix <= prefix

    );

    /* Aucun bloc suffisamment grand */

    if (!candidate) {

      return {

        family: space.family,

        parent: space.parent.cidr,

        prefix,

        requiredAddresses:

          requiredSize.toString(),

        available: false,

        reason: "no-compatible-block",

        suggestion: null

      };
    }

    /*
      La première adresse du bloc libre
      est alignée sur le préfixe demandé.
    */

    return {

      family: space.family,

      parent: space.parent.cidr,

      prefix,

      requiredAddresses:

        requiredSize.toString(),

      available: true,

      reason: null,

      suggestion: {

        cidr: `${candidate.first}/${prefix}`,

        first: candidate.first,

        total: requiredSize.toString(),

        sourceBlock: candidate.cidr

      }
    };
  };

  /* ========================================
     INTERFACE PUBLIQUE

     Address Space Manager 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_ADDRESS_SPACE =

    Object.freeze({

      version: VERSION,

      analyzeSpace,

      suggestAllocation

    });

})();