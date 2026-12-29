/* ========================================
   TAKOUBAKOY LAB — Network IPAM Engine

   Version : 1.0.0
   Phase 1 — IP Range Operations

   IP Range Analyzer
   Range to CIDR

   IPv4 / IPv6
   Exact BigInt Arithmetic

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const MAX_ADDRESS_LENGTH = 132;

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

  const formatIPv4 = value => {

    return [24n, 16n, 8n, 0n]

      .map(shift =>

        ((value >> shift) & 255n).toString()

      )

      .join(".");
  };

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

      const high = (ipv4 >> 16n).toString(16);

      const low = (ipv4 & 65535n).toString(16);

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

  const formatAddress = (value, family) => {

    return family === "IPv4"

      ? formatIPv4(value)

      : formatIPv6(value);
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
     RANGE TO CIDR

     rangeToCIDR(firstInput, lastInput)

     Conversion exacte d'une plage
     en un ensemble minimal de blocs CIDR.
  ======================================== */

  const rangeToCIDR = (

    firstInput,

    lastInput

  ) => {

    const range = parseRange(

      firstInput,

      lastInput
    );

    const blocks = [];

    let current = range.first;

    let covered = ZERO;

    while (current <= range.last) {

      const remaining =

        range.last - current + ONE;

      let size = getAlignedSize(

        current,

        range.bits
      );

      /*
        Réduction du bloc jusqu'à ce
        qu'il respecte la limite finale
        de la plage demandée.
      */

      while (size > remaining) {

        size >>= ONE;
      }

      const hostBits =

        size.toString(2).length - 1;

      const prefix =

        range.bits - hostBits;

      const block = buildBlock(

        current,

        prefix,

        range.family,

        range.bits
      );

      blocks.push(block);

      covered += size;

      current += size;
    }

    /*
      Contrôle interne de conservation
      de la capacité totale.
    */

    if (covered !== range.total) {

      throw new Error(
        "Erreur interne : la décomposition CIDR ne conserve pas la capacité de la plage."
      );
    }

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
     INTERFACE PUBLIQUE

     Network IPAM Engine 1.0.0
  ======================================== */

  globalThis.TAKOUBAKOY_NETWORK_IPAM =

    Object.freeze({

      version: VERSION,

      analyzeRange,

      rangeToCIDR

    });

})();