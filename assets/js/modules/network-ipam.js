/* ========================================
   TAKOUBAKOY LAB — Network IPAM Engine

   Version : 1.0.0

   IP Range Analyzer
   Range to CIDR
   CIDR Exclusion

   IPv4 / IPv6
   Exact BigInt Arithmetic

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const MAX_ADDRESS_LENGTH = 132;
  const MAX_EXCLUSIONS = 256;

  const ZERO = 0n;
  const ONE = 1n;

  /* ========================================
     VALIDATION DES SAISIES
  ======================================== */

  const normalizeInput = input => {

    if (typeof input !== "string") {

      throw new Error(
        "Une adresse IP doit être fournie sous forme de texte."
      );
    }

    if (input.length > MAX_ADDRESS_LENGTH) {

      throw new Error(
        "La longueur maximale de l'adresse IP est dépassée."
      );
    }

    const value = input.trim();

    if (!value) {

      throw new Error(
        "Saisissez une adresse IPv4 ou IPv6."
      );
    }

    return value;
  };

  /* ========================================
     ANALYSE IPV4
  ======================================== */

  const parseIPv4 = address => {

    const parts = address.split(".");

    if (

      parts.length !== 4 ||

      !parts.every(part =>

        /^(0|[1-9]\d{0,2})$/.test(part) &&

        Number(part) <= 255

      )
    ) {

      throw new Error(
        "Adresse IPv4 invalide."
      );
    }

    return parts.reduce(

      (value, part) =>

        (value << 8n) + BigInt(part),

      ZERO
    );
  };

  /* ========================================
     CONVERSION IPV4
  ======================================== */

  const formatIPv4 = value =>

    [24n, 16n, 8n, 0n]

      .map(shift =>

        ((value >> shift) & 255n).toString()

      )

      .join(".");

  /* ========================================
     ANALYSE IPV6
  ======================================== */

  const parseIPv6 = input => {

    let address = input.toLowerCase();

    if (!/^[0-9a-f:.]+$/.test(address)) {

      throw new Error(
        "Adresse IPv6 invalide. Les crochets, espaces et identifiants de zone ne sont pas acceptés."
      );
    }

    /* Forme IPv6 avec terminaison IPv4 */

    if (address.includes(".")) {

      const separator = address.lastIndexOf(":");

      if (separator < 0) {

        throw new Error(
          "Adresse IPv6 invalide."
        );
      }

      const ipv4 = parseIPv4(

        address.slice(separator + 1)

      );

      const high =

        (ipv4 >> 16n).toString(16);

      const low =

        (ipv4 & 65535n).toString(16);

      address =

        address.slice(0, separator + 1) +

        high + ":" + low;
    }

    /* Développement de la compression IPv6 */

    const sections = address.split("::");

    if (sections.length > 2) {

      throw new Error(
        "Compression IPv6 invalide."
      );
    }

    let groups;

    if (sections.length === 2) {

      const left = sections[0]

        ? sections[0].split(":")

        : [];

      const right = sections[1]

        ? sections[1].split(":")

        : [];

      const missing =

        8 - left.length - right.length;

      if (missing < 1) {

        throw new Error(
          "Compression IPv6 invalide."
        );
      }

      groups = [

        ...left,

        ...Array(missing).fill("0"),

        ...right
      ];

    } else {

      groups = address.split(":");
    }

    if (

      groups.length !== 8 ||

      !groups.every(group =>

        /^[0-9a-f]{1,4}$/.test(group)

      )
    ) {

      throw new Error(
        "Adresse IPv6 invalide."
      );
    }

    return groups.reduce(

      (value, group) =>

        (value << 16n) + BigInt("0x" + group),

      ZERO
    );
  };

  /* ========================================
     CONVERSION IPV6
  ======================================== */

  const formatIPv6 = value => {

    const groups = [];

    for (let index = 7; index >= 0; index--) {

      const group =

        (value >> BigInt(index * 16)) & 65535n;

      groups.push(group.toString(16));
    }

    let bestStart = -1;
    let bestLength = 0;

    /* Recherche du plus long groupe de zéros */

    for (let index = 0; index < 8;) {

      if (groups[index] !== "0") {

        index++;

        continue;
      }

      let end = index;

      while (

        end < 8 &&

        groups[end] === "0"

      ) {

        end++;
      }

      const length = end - index;

      if (length > bestLength) {

        bestStart = index;

        bestLength = length;
      }

      index = end;
    }

    if (bestLength < 2) {

      return groups.join(":");
    }

    return (

      groups

        .slice(0, bestStart)

        .join(":") +

      "::" +

      groups

        .slice(bestStart + bestLength)

        .join(":")
    );
  };

  /* ========================================
     ANALYSE GÉNÉRIQUE IP
  ======================================== */

  const parseAddress = input => {

    const address = normalizeInput(input);

    if (address.includes(":")) {

      const value = parseIPv6(address);

      return {

        family: "IPv6",

        bits: 128,

        value,

        normalized: formatIPv6(value)
      };
    }

    const value = parseIPv4(address);

    return {

      family: "IPv4",

      bits: 32,

      value,

      normalized: formatIPv4(value)
    };
  };

  const formatAddress = (value, family) =>

    family === "IPv4"

      ? formatIPv4(value)

      : formatIPv6(value);

  /* ========================================
     ANALYSE D'UN BLOC CIDR
  ======================================== */

  const parseCIDR = input => {

    const value = normalizeInput(input);

    const match =

      /^([^/\s]+)\/(0|[1-9]\d{0,2})$/.exec(value);

    if (!match) {

      throw new Error(
        "Saisissez un bloc CIDR IPv4 ou IPv6 valide."
      );
    }

    const address = parseAddress(match[1]);

    const prefix = Number(match[2]);

    if (prefix > address.bits) {

      throw new Error(
        `Le préfixe CIDR doit être compris entre /0 et /${address.bits}.`
      );
    }

    const total =

      ONE << BigInt(address.bits - prefix);

    const first =

      address.value / total * total;

    const last = first + total - ONE;

    return {

      family: address.family,

      bits: address.bits,

      prefix,

      cidr:

        `${formatAddress(first, address.family)}/${prefix}`,

      first,

      last,

      total
    };
  };

  /* ========================================
     VALIDATION D'UNE PLAGE
  ======================================== */

  const parseRange = (firstInput, lastInput) => {

    const first = parseAddress(firstInput);

    const last = parseAddress(lastInput);

    if (first.family !== last.family) {

      throw new Error(
        "Les deux adresses doivent appartenir à la même famille IP."
      );
    }

    if (first.value > last.value) {

      throw new Error(
        "La première adresse doit être inférieure ou égale à la dernière adresse."
      );
    }

    return {

      family: first.family,

      bits: first.bits,

      first: first.value,

      last: last.value,

      total: last.value - first.value + ONE
    };
  };

  /* ========================================
     INFORMATIONS D'UN BLOC CIDR
  ======================================== */

  const buildBlock = (

    start,

    prefix,

    family,

    bits

  ) => {

    const total =

      ONE << BigInt(bits - prefix);

    const network =

      start / total * total;

    const last =

      network + total - ONE;

    const normalized =

      formatAddress(network, family);

    return {

      family,

      prefix,

      cidr: `${normalized}/${prefix}`,

      first: normalized,

      last: formatAddress(last, family),

      total: total.toString()
    };
  };

  /* ========================================
     PLUS PETIT BLOC CIDR CONTENANT LA PLAGE
  ======================================== */

  const getCoveringBlock = range => {

    const difference =

      range.first ^ range.last;

    const variableBits = difference === ZERO

      ? 0

      : difference.toString(2).length;

    const prefix =

      range.bits - variableBits;

    return buildBlock(

      range.first,

      prefix,

      range.family,

      range.bits
    );
  };

  /* ========================================
     IP RANGE ANALYZER

     analyzeRange(firstInput, lastInput)
  ======================================== */

  const analyzeRange = (

    firstInput,

    lastInput

  ) => {

    const range = parseRange(

      firstInput,

      lastInput
    );

    const coveringBlock = getCoveringBlock(

      range
    );

    const coveringTotal = BigInt(

      coveringBlock.total
    );

    const extra =

      coveringTotal - range.total;

    return {

      family: range.family,

      bits: range.bits,

      first: formatAddress(

        range.first,

        range.family
      ),

      last: formatAddress(

        range.last,

        range.family
      ),

      total: range.total.toString(),

      singleAddress:

        range.first === range.last,

      coveringBlock,

      exactCIDR: extra === ZERO,

      extraAddresses: extra.toString()
    };
  };

  /* ========================================
     TAILLE MAXIMALE ALIGNÉE
  ======================================== */

  const getAlignedSize = (value, bits) => {

    if (value === ZERO) {

      return ONE << BigInt(bits);
    }

    /*
      Identifie le bit à 1 le moins
      significatif pour déterminer
      la plus grande puissance de deux
      compatible avec l'alignement.
    */

    return value & -value;
  };

  /* ========================================
     DÉCOMPOSITION INTERNE D'UNE PLAGE

     Fonction partagée entre :

     Range to CIDR
     CIDR Exclusion
  ======================================== */

  const decomposeRange = (

    first,

    last,

    family,

    bits

  ) => {

    if (first > last) {

      return [];
    }

    const blocks = [];

    let current = first;

    let covered = ZERO;

    const expected = last - first + ONE;

    while (current <= last) {

      const remaining =

        last - current + ONE;

      let size = getAlignedSize(

        current,

        bits
      );

      while (size > remaining) {

        size >>= ONE;
      }

      const hostBits =

        size.toString(2).length - 1;

      const prefix = bits - hostBits;

      const block = buildBlock(

        current,

        prefix,

        family,

        bits
      );

      blocks.push(block);

      covered += size;

      current += size;
    }

    if (covered !== expected) {

      throw new Error(
        "Erreur interne : la décomposition CIDR ne conserve pas la capacité de la plage."
      );
    }

    return blocks;
  };

  /* ========================================
     RANGE TO CIDR

     rangeToCIDR(firstInput, lastInput)
  ======================================== */

  const rangeToCIDR = (

    firstInput,

    lastInput

  ) => {

    const range = parseRange(

      firstInput,

      lastInput
    );

    const blocks = decomposeRange(

      range.first,

      range.last,

      range.family,

      range.bits
    );

    return {

      family: range.family,

      bits: range.bits,

      first: formatAddress(

        range.first,

        range.family
      ),

      last: formatAddress(

        range.last,

        range.family
      ),

      total: range.total.toString(),

      count: blocks.length,

      exact: true,

      blocks
    };
  };

  /* ========================================
     TRI ET FUSION DES INTERVALLES

     Élimine les doublons,
     les inclusions et les chevauchements.

     Fusionne les intervalles adjacents.
  ======================================== */

  const mergeIntervals = intervals => {

    if (!intervals.length) {

      return [];
    }

    const sorted = intervals

      .map(interval => ({

        first: interval.first,

        last: interval.last

      }))

      .sort((a, b) => {

        if (a.first < b.first) {

          return -1;
        }

        if (a.first > b.first) {

          return 1;
        }

        if (a.last < b.last) {

          return -1;
        }

        if (a.last > b.last) {

          return 1;
        }

        return 0;
      });

    const merged = [];

    for (const interval of sorted) {

      const previous =

        merged[merged.length - 1];

      if (

        !previous ||

        interval.first > previous.last + ONE

      ) {

        merged.push({

          first: interval.first,

          last: interval.last

        });

        continue;
      }

      if (interval.last > previous.last) {

        previous.last = interval.last;
      }

    }

    return merged;
  };

  /* ========================================
     CAPACITÉ EXACTE D'INTERVALLES
  ======================================== */

  const countIntervals = intervals =>

    intervals.reduce(

      (total, interval) =>

        total +

        interval.last -

        interval.first +

        ONE,

      ZERO
    );

  /* ========================================
     CIDR EXCLUSION

     excludeCIDR(parentCidr, exclusions)

     Soustraction exacte de blocs
     IPv4 ou IPv6 à un réseau parent.

     Les exclusions sont normalisées,
     triées et fusionnées avant calcul.
  ======================================== */

  const excludeCIDR = (

    parentCidr,

    exclusions

  ) => {

    const parent = parseCIDR(parentCidr);

    if (!Array.isArray(exclusions)) {

      throw new Error(
        "Les blocs à exclure doivent être fournis sous forme de tableau."
      );
    }

    if (exclusions.length > MAX_EXCLUSIONS) {

      throw new Error(
        `La limite est de ${MAX_EXCLUSIONS} blocs à exclure.`
      );
    }

    const validated = [];

    /* Validation des blocs à exclure */

    for (const input of exclusions) {

      const block = parseCIDR(input);

      if (block.family !== parent.family) {

        throw new Error(
          "Les blocs à exclure doivent appartenir à la même famille IP que le réseau parent."
        );
      }

      if (

        block.first < parent.first ||

        block.last > parent.last

      ) {

        throw new Error(
          `Le bloc ${block.cidr} n'est pas entièrement inclus dans le réseau parent.`
        );
      }

      validated.push({

        first: block.first,

        last: block.last
      });

    }

    /*
      Fusion de l'ensemble des exclusions
      afin d'éviter le double comptage.
    */

    const merged = mergeIntervals(

      validated
    );

    const excludedTotal = countIntervals(

      merged
    );

    /* Calcul des intervalles restants */

    const remaining = [];

    let cursor = parent.first;

    for (const interval of merged) {

      if (cursor < interval.first) {

        remaining.push({

          first: cursor,

          last: interval.first - ONE
        });

      }

      cursor = interval.last + ONE;
    }

    if (cursor <= parent.last) {

      remaining.push({

        first: cursor,

        last: parent.last
      });

    }

    const remainingTotal = countIntervals(

      remaining
    );

    /*
      Contrôle de conservation :

      Total parent =
      Total exclu + Total restant
    */

    if (

      excludedTotal + remainingTotal !== parent.total

    ) {

      throw new Error(
        "Erreur interne : la soustraction CIDR ne conserve pas la capacité du réseau parent."
      );
    }

    /* Décomposition des intervalles restants */

    const blocks = [];

    for (const interval of remaining) {

      const result = decomposeRange(

        interval.first,

        interval.last,

        parent.family,

        parent.bits
      );

      for (const block of result) {

        blocks.push(block);
      }

    }

    /* Décomposition normalisée des exclusions */

    const excludedBlocks = [];

    for (const interval of merged) {

      const result = decomposeRange(

        interval.first,

        interval.last,

        parent.family,

        parent.bits
      );

      for (const block of result) {

        excludedBlocks.push(block);
      }

    }

    /* Contrôle des capacités résultantes */

    const covered = blocks.reduce(

      (total, block) =>

        total + BigInt(block.total),

      ZERO
    );

    const excludedCovered = excludedBlocks.reduce(

      (total, block) =>

        total + BigInt(block.total),

      ZERO
    );

    if (

      covered !== remainingTotal ||

      excludedCovered !== excludedTotal

    ) {

      throw new Error(
        "Erreur interne : les blocs résultants ne conservent pas les capacités calculées."
      );
    }

    return {

      family: parent.family,

      bits: parent.bits,

      parent: buildBlock(

        parent.first,

        parent.prefix,

        parent.family,

        parent.bits

      ),

      inputCount: exclusions.length,

      excludedCount: excludedBlocks.length,

      excludedTotal: excludedTotal.toString(),

      remainingTotal: remainingTotal.toString(),

      count: blocks.length,

      empty: remainingTotal === ZERO,

      exact: true,

      excludedBlocks,

      blocks
    };
  };

  /* ========================================
     INTERFACE PUBLIQUE

     Network IPAM Engine 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_IPAM =

    Object.freeze({

      version: VERSION,

      analyzeRange,

      rangeToCIDR,

      excludeCIDR

    });

})();