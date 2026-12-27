/* ========================================
   TAKOUBAKOY LAB — Network Planner
   Version : 1.0.0

   Subnet Divider
   VLSM Planner
   CIDR Aggregator

   Digital Independence
======================================== */

(() => {

  "use strict";

  const VERSION = "1.0.0";

  const MAX_PAGE_SIZE = 128;
  const MAX_REQUESTS = 128;
  const MAX_BLOCKS = 256;

  /* ========================================
     VALIDATION DES ENTIERS
  ======================================== */

  const integer = (
    input,
    message,
    maxDigits = 39
  ) => {

    const s =
      typeof input === "number" &&
      Number.isSafeInteger(input)

        ? String(input)

        : typeof input === "string"

          ? input.trim()

          : "";

    if (
      !/^(0|[1-9][0-9]*)$/.test(s) ||
      s.length > maxDigits
    ) {

      throw new Error(message);
    }

    return BigInt(s);
  };

  /* ========================================
     VALIDATION DES ADRESSES IP
  ======================================== */

  const parseAddress = input => {

    if (
      typeof input !== "string" ||
      input.length > 128
    ) {

      throw new Error(
        "Adresse IP invalide."
      );
    }

    const s = input.trim();

    /* IPv6 */

    if (s.includes(":")) {

      if (!/^[0-9a-f:.]+$/i.test(s)) {

        throw new Error(
          "Adresse IPv6 invalide."
        );
      }

      let canonical;

      try {

        canonical = new URL(
          "http://[" + s + "]/"
        ).hostname.slice(1, -1);

      } catch {

        throw new Error(
          "Adresse IPv6 invalide."
        );
      }

      const halves = canonical.split("::");

      const left = halves[0]

        ? halves[0].split(":")

        : [];

      const right =
        halves.length === 2 && halves[1]

          ? halves[1].split(":")

          : [];

      const groups = halves.length === 2

        ? [
            ...left,

            ...Array(
              8 - left.length - right.length
            ).fill("0"),

            ...right
          ]

        : left;

      return {

        family: "IPv6",

        bits: 128,

        value: BigInt(
          "0x" +
          groups.map(
            g => g.padStart(4, "0")
          ).join("")
        )
      };
    }

    /* IPv4 */

    const parts = s.split(".");

    if (
      parts.length !== 4 ||

      !parts.every(
        p =>
          /^(0|[1-9][0-9]{0,2})$/.test(p) &&
          Number(p) <= 255
      )
    ) {

      throw new Error(
        "Adresse IPv4 invalide."
      );
    }

    return {

      family: "IPv4",

      bits: 32,

      value: parts.reduce(

        (v, p) =>
          (v << 8n) + BigInt(p),

        0n
      )
    };
  };

  /* ========================================
     REPRÉSENTATION DES ADRESSES
  ======================================== */

  const formatAddress = (value, bits) => {

    if (bits === 32) {

      return [24n, 16n, 8n, 0n]

        .map(
          s => String((value >> s) & 255n)
        )

        .join(".");
    }

    const groups = value

      .toString(16)

      .padStart(32, "0")

      .match(/.{4}/g)

      .map(
        g => parseInt(g, 16).toString(16)
      );

    let best = -1;
    let length = 0;

    for (let i = 0; i < 8;) {

      if (groups[i] !== "0") {

        i++;

        continue;
      }

      let j = i;

      while (
        j < 8 &&
        groups[j] === "0"
      ) {

        j++;
      }

      if (j - i > length) {

        best = i;
        length = j - i;
      }

      i = j;
    }

    return length < 2

      ? groups.join(":")

      : groups.slice(0, best).join(":") +
        "::" +
        groups.slice(best + length).join(":");
  };

  /* ========================================
     VALIDATION DES PRÉFIXES
  ======================================== */

  const prefixValue = (input, bits) => {

    const n = integer(
      input,
      "Préfixe CIDR invalide.",
      3
    );

    if (n > BigInt(bits)) {

      throw new Error(
        "Préfixe CIDR hors limites."
      );
    }

    return Number(n);
  };

  /* ========================================
     CONSTRUCTION D'UN BLOC CIDR
  ======================================== */

  const blockAt = (
    network,
    prefix,
    bits
  ) => {

    const total =
      1n << BigInt(bits - prefix);

    return {

      bits,

      prefix,

      network,

      total,

      last: network + total - 1n
    };
  };

  /* ========================================
     ANALYSE ET NORMALISATION CIDR
  ======================================== */

  const parseBlock = input => {

    if (
      typeof input !== "string" ||
      input.length > 132
    ) {

      throw new Error(
        "Bloc CIDR invalide."
      );
    }

    const parts = input.trim().split("/");

    if (
      parts.length !== 2 ||

      parts.some(
        p => !p || /\s/.test(p)
      )
    ) {

      throw new Error(
        "Saisissez un bloc CIDR valide, sans espaces."
      );
    }

    const address = parseAddress(
      parts[0]
    );

    const prefix = prefixValue(
      parts[1],
      address.bits
    );

    const total =
      1n << BigInt(address.bits - prefix);

    return blockAt(

      address.value / total * total,

      prefix,

      address.bits
    );
  };

  /* ========================================
     DESCRIPTION DES BLOCS
  ======================================== */

  const describe = b => ({

    cidr:
      formatAddress(b.network, b.bits) +
      "/" +
      b.prefix,

    first: formatAddress(
      b.network,
      b.bits
    ),

    last: formatAddress(
      b.last,
      b.bits
    ),

    total: String(b.total)

  });

  /* ========================================
     MODULE 01 — SUBNET DIVIDER

     Division d'un bloc CIDR en blocs
     de taille identique.

     IPv4 : 32 bits
     IPv6 : 128 bits

     Les indices commencent à zéro.
  ======================================== */

  const divideSubnet = (

    cidr,

    newPrefix,

    startIndex = "0",

    limit = 64

  ) => {

    const parent = parseBlock(cidr);

    const prefix = prefixValue(
      newPrefix,
      parent.bits
    );

    if (prefix < parent.prefix) {

      throw new Error(
        "Le nouveau préfixe doit être supérieur ou égal au préfixe initial."
      );
    }

    const count =
      1n << BigInt(prefix - parent.prefix);

    const index = integer(
      startIndex,
      "Indice de départ invalide."
    );

    const size = integer(
      limit,
      "Taille de page invalide.",
      3
    );

    if (
      size < 1n ||
      size > BigInt(MAX_PAGE_SIZE)
    ) {

      throw new Error(
        "La taille de page doit être comprise entre 1 et 128."
      );
    }

    if (index >= count) {

      throw new Error(
        "Indice de départ hors limites."
      );
    }

    const perBlock =
      1n << BigInt(parent.bits - prefix);

    const remaining = count - index;

    const displayed = Number(

      remaining < size

        ? remaining

        : size
    );

    const subnets = Array.from(

      { length: displayed },

      (_, i) => {

        const current = index + BigInt(i);

        return {

          index: String(current),

          ...describe(

            blockAt(

              parent.network +
              current * perBlock,

              prefix,

              parent.bits
            )
          )
        };
      }
    );

    const next = index + BigInt(displayed);

    return {

      family:
        parent.bits === 32
          ? "IPv4"
          : "IPv6",

      parent: describe(parent),

      prefix,

      count: String(count),

      addressesPerSubnet: String(perBlock),

      startIndex: String(index),

      displayed,

      nextIndex:
        next < count
          ? String(next)
          : null,

      subnets
    };
  };

  /* ========================================
     MODULE 02 — VLSM PLANNER

     Variable Length Subnet Mask

     Planification IPv4 selon les
     besoins en adresses hôtes.

     Modèle conventionnel :
     adresse réseau et broadcast exclus.
  ======================================== */

  const planVLSM = (cidr, requests) => {

    const parent = parseBlock(cidr);

    if (parent.bits !== 32) {

      throw new Error(
        "Le planificateur VLSM prend uniquement en charge IPv4."
      );
    }

    if (
      !Array.isArray(requests) ||
      requests.length < 1 ||
      requests.length > MAX_REQUESTS
    ) {

      throw new Error(
        "Fournissez entre 1 et 128 besoins en sous-réseaux."
      );
    }

    /* Validation des besoins */

    const sorted = requests.map((r, i) => {

      if (!r || typeof r !== "object") {

        throw new Error(
          "Besoin de sous-réseau invalide."
        );
      }

      const name = r.name === undefined

        ? "Sous-réseau " + (i + 1)

        : r.name;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 80 ||
        /[\x00-\x1f\x7f]/.test(name)
      ) {

        throw new Error(
          "Nom de sous-réseau invalide."
        );
      }

      const hosts = integer(

        r.hosts,

        "Nombre d'hôtes invalide.",

        10
      );

      if (
        hosts < 1n ||
        hosts > 4294967294n
      ) {

        throw new Error(
          "Le nombre d'hôtes doit être compris entre 1 et 4294967294."
        );
      }

      let total = 4n;

      let prefix = 30;

      /* Recherche de la taille minimale */

      while (total < hosts + 2n) {

        total <<= 1n;

        prefix--;
      }

      return {

        name: name.trim(),

        hosts,

        total,

        prefix,

        index: i
      };

    }).sort(

      (a, b) =>

        a.total > b.total

          ? -1

          : a.total < b.total

            ? 1

            : a.index - b.index
    );

    /* Contrôle de capacité globale */

    const allocated = sorted.reduce(

      (sum, item) => sum + item.total,

      0n
    );

    if (allocated > parent.total) {

      throw new Error(
        "Capacité insuffisante pour les besoins demandés."
      );
    }

    /* Allocation des blocs */

    let cursor = parent.network;

    const subnets = sorted.map(r => {

      const b = blockAt(
        cursor,
        r.prefix,
        32
      );

      cursor += b.total;

      return {

        name: r.name,

        requestedHosts: String(r.hosts),

        ...describe(b),

        mask: formatAddress(

          (1n << 32n) - b.total,

          32
        ),

        broadcast: formatAddress(

          b.last,

          32
        ),

        firstHost: formatAddress(

          b.network + 1n,

          32
        ),

        lastHost: formatAddress(

          b.last - 1n,

          32
        ),

        usableHosts: String(

          b.total - 2n
        ),

        unusedHosts: String(

          b.total - 2n - r.hosts
        )
      };
    });

    return {

      family: "IPv4",

      parent: describe(parent),

      allocatedAddresses: String(
        allocated
      ),

      unallocatedAddresses: String(
        parent.total - allocated
      ),

      subnets
    };
  };

  /* ========================================
     MODULE 03 — CIDR AGGREGATOR

     Agrégation exacte de blocs IPv4
     ou IPv6.

     Suppression des doublons.
     Suppression des blocs déjà inclus.
     Fusion des blocs adjacents compatibles.

     Aucune adresse supplémentaire.
  ======================================== */

  const aggregateCIDR = inputs => {

    if (
      !Array.isArray(inputs) ||
      inputs.length < 1 ||
      inputs.length > MAX_BLOCKS
    ) {

      throw new Error(
        "Fournissez entre 1 et 256 blocs CIDR."
      );
    }

    const blocks = inputs.map(
      parseBlock
    );

    const bits = blocks[0].bits;

    if (
      blocks.some(
        b => b.bits !== bits
      )
    ) {

      throw new Error(
        "Les blocs doivent appartenir à la même famille IP."
      );
    }

    /* Tri des blocs normalisés */

    blocks.sort(

      (a, b) =>

        a.network < b.network

          ? -1

          : a.network > b.network

            ? 1

            : a.prefix - b.prefix
    );

    const stack = [];

    for (const block of blocks) {

      let b = block;

      const previous =
        stack[stack.length - 1];

      /* Suppression des blocs inclus */

      if (
        previous &&
        b.last <= previous.last
      ) {

        continue;
      }

      /* Fusion récursive des blocs */

      while (stack.length) {

        const a =
          stack[stack.length - 1];

        if (

          a.prefix !== b.prefix ||

          a.prefix === 0 ||

          a.last + 1n !== b.network ||

          a.network % (a.total * 2n) !== 0n

        ) {

          break;
        }

        stack.pop();

        b = blockAt(

          a.network,

          a.prefix - 1,

          bits
        );
      }

      stack.push(b);
    }

    const total = stack.reduce(

      (sum, b) => sum + b.total,

      0n
    );

    return {

      family:
        bits === 32
          ? "IPv4"
          : "IPv6",

      inputCount: inputs.length,

      outputCount: stack.length,

      total: String(total),

      blocks: stack.map(describe)
    };
  };

  /* ========================================
     INTERFACE PUBLIQUE DU MOTEUR
  ======================================== */

  window.TAKOUBAKOY_NETWORK_PLANNER =
    Object.freeze({

      version: VERSION,

      divideSubnet,

      planVLSM,

      aggregateCIDR
    });

})();