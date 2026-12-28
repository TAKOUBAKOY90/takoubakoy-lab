/* ========================================
   TAKOUBAKOY LAB — Network Visualizer

   Version : 1.0.0

   IPv4 / IPv6
   Network Layout
   CIDR Tree
======================================== */

(() => {
  "use strict";

  const VERSION = "1.0.0";

  const MAX_BLOCKS = 128;

  const fail = message => {

    throw new Error(message);
  };

  /* ========================================
     ANALYSE DES ADRESSES IP
  ======================================== */

  const parseAddress = address => {

    if (!address.includes(":")) {

      const parts = address.split(".");

      if (
        parts.length !== 4 ||

        parts.some(part =>
          !/^(0|[1-9]\d{0,2})$/.test(part) ||

          Number(part) > 255
        )
      ) {

        fail("Adresse IPv4 invalide.");
      }

      return {

        family: "IPv4",

        bits: 32,

        value: parts.reduce(

          (value, part) =>
            value * 256n + BigInt(part),

          0n
        )
      };
    }

    if (!/^[0-9a-f:.]+$/i.test(address)) {

      fail("Adresse IPv6 invalide.");
    }

    let normalized;

    try {

      normalized = new URL(
        `http://[${address}]/`
      ).hostname.slice(1, -1);

    } catch {

      fail("Adresse IPv6 invalide.");
    }

    const parts = normalized.split("::");

    const left = parts[0]

      ? parts[0].split(":")

      : [];

    const right = parts.length === 2 && parts[1]

      ? parts[1].split(":")

      : [];

    const groups = parts.length === 2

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

        "0x" + groups.map(
          group => group.padStart(4, "0")
        ).join("")

      )
    };
  };

  /* ========================================
     REPRÉSENTATION DES ADRESSES
  ======================================== */

  const formatIP = (value, family) => {

    if (family === "IPv4") {

      return [24n, 16n, 8n, 0n].map(

        shift =>
          ((value >> shift) & 255n).toString()

      ).join(".");
    }

    const groups = value.toString(16)

      .padStart(32, "0")

      .match(/.{4}/g)

      .map(
        group => parseInt(group, 16).toString(16)
      );

    let bestStart = -1;

    let bestLength = 0;

    for (let i = 0; i < 8;) {

      if (groups[i] !== "0") {

        i++;

        continue;
      }

      let end = i;

      while (
        end < 8 &&
        groups[end] === "0"
      ) {

        end++;
      }

      if (end - i > bestLength) {

        bestStart = i;

        bestLength = end - i;
      }

      i = end;
    }

    if (bestLength < 2) {

      return groups.join(":");
    }

    return (

      groups.slice(0, bestStart).join(":") +

      "::" +

      groups.slice(
        bestStart + bestLength
      ).join(":")

    );
  };

  /* ========================================
     NORMALISATION CIDR
  ======================================== */

  const parseCIDR = input => {

    if (
      typeof input !== "string" ||
      input.length > 4096
    ) {

      fail("Bloc CIDR invalide.");
    }

    const match =
      /^([^/\s]+)\/(0|[1-9]\d{0,2})$/
        .exec(input.trim());

    if (!match) {

      fail("Saisissez un bloc CIDR valide.");
    }

    const address = parseAddress(match[1]);

    const prefix = Number(match[2]);

    if (prefix > address.bits) {

      fail("Préfixe CIDR hors limites.");
    }

    const total =
      1n << BigInt(address.bits - prefix);

    const start =
      (address.value / total) * total;

    return {

      family: address.family,

      prefix,

      start,

      end: start + total - 1n,

      total,

      cidr:
        `${formatIP(start, address.family)}/${prefix}`
    };
  };

  /* ========================================
     RELATIONS ENTRE BLOCS
  ======================================== */

  const contains = (parent, block) =>

    parent.family === block.family &&

    parent.start <= block.start &&

    parent.end >= block.end;

  const describe = block => ({

    cidr: block.cidr,

    family: block.family,

    prefix: block.prefix,

    first: formatIP(
      block.start,
      block.family
    ),

    last: formatIP(
      block.end,
      block.family
    ),

    total: block.total.toString()

  });

  /* ========================================
     PRÉPARATION DES BLOCS
  ======================================== */

  const prepare = (parentInput, entries) => {

    const parent = parseCIDR(
      parentInput
    );

    if (
      !Array.isArray(entries) ||
      entries.length > MAX_BLOCKS
    ) {

      fail(
        "Fournissez une liste de 128 blocs maximum."
      );
    }

    const blocks = entries.map((entry, index) => {

      const raw = typeof entry === "string"

        ? { cidr: entry }

        : entry;

      if (
        !raw ||
        typeof raw.cidr !== "string"
      ) {

        fail(
          `Bloc invalide à la position ${index + 1}.`
        );
      }

      const block = parseCIDR(
        raw.cidr
      );

      if (!contains(parent, block)) {

        fail(
          `Bloc hors du parent ou famille IP incompatible : ${block.cidr}`
        );
      }

      return {

        ...block,

        label: typeof raw.label === "string"

          ? raw.label.slice(0, 128)

          : ""
      };
    });

    blocks.sort((a, b) => {

      if (a.start < b.start) {
        return -1;
      }

      if (a.start > b.start) {
        return 1;
      }

      return a.prefix - b.prefix;
    });

    return {

      parent,

      blocks
    };
  };

  /* ========================================
     PROJECTION VISUELLE

     Pourcentages à quatre décimales.
     Les valeurs d'adresses restent exactes.
  ======================================== */

  const percent = (offset, total) =>

    Number(
      (offset * 1000000n) / total
    ) / 10000;

  /* ========================================
     NETWORK LAYOUT
  ======================================== */

  const buildLayout = (parentInput, entries) => {

    const { parent, blocks } = prepare(

      parentInput,

      entries

    );

    const segments = [];

    let cursor = parent.start;

    let allocated = 0n;

    const append = (
      start,
      end,
      block = null
    ) => {

      const count = end - start + 1n;

      const offset = start - parent.start;

      segments.push({

        kind: block
          ? "allocated"
          : "free",

        cidr: block
          ? block.cidr
          : null,

        label: block

          ? block.label || block.cidr

          : "Espace non alloué",

        first: formatIP(
          start,
          parent.family
        ),

        last: formatIP(
          end,
          parent.family
        ),

        offset: offset.toString(),

        count: count.toString(),

        startPercent: percent(
          offset,
          parent.total
        ),

        endPercent: percent(
          offset + count,
          parent.total
        )

      });
    };

    for (const block of blocks) {

      if (block.start < cursor) {

        fail(
          "Les blocs alloués se chevauchent."
        );
      }

      if (cursor < block.start) {

        append(
          cursor,
          block.start - 1n
        );
      }

      append(
        block.start,
        block.end,
        block
      );

      allocated += block.total;

      cursor = block.end + 1n;
    }

    if (cursor <= parent.end) {

      append(
        cursor,
        parent.end
      );
    }

    return {

      parent: describe(parent),

      allocated: allocated.toString(),

      unallocated:
        (parent.total - allocated).toString(),

      segments

    };
  };

  /* ========================================
     CIDR TREE
  ======================================== */

  const buildTree = (parentInput, entries) => {

    const { parent, blocks } = prepare(

      parentInput,

      entries

    );

    const root = {

      ...describe(parent),

      label: parent.cidr,

      children: []

    };

    const seen = new Set([
      parent.cidr
    ]);

    const stack = [

      {
        block: parent,
        node: root
      }

    ];

    for (const block of blocks) {

      if (seen.has(block.cidr)) {

        fail(
          `Bloc identique ou dupliqué : ${block.cidr}`
        );
      }

      seen.add(block.cidr);

      while (

        stack.length > 1 &&

        !contains(
          stack[stack.length - 1].block,
          block
        )

      ) {

        stack.pop();
      }

      const node = {

        ...describe(block),

        label: block.label || block.cidr,

        children: []

      };

      stack[
        stack.length - 1
      ].node.children.push(node);

      stack.push({

        block,

        node

      });
    }

    return root;
  };

  /* ========================================
     INTERFACE PUBLIQUE
  ======================================== */

  window.TAKOUBAKOY_NETWORK_VISUALIZER =
    Object.freeze({

      version: VERSION,

      buildLayout,

      buildTree

    });

})();