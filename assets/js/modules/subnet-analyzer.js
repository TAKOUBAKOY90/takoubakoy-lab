/* ========================================
   TAKOUBAKOY LAB — Network Inspector

   Module : Subnet Analyzer
   Version : 1.0.0
   Intégration : Network Inspector 0.5.0

   IPv4 & IPv6
   Membership / Comparison / Intersection

   Calculs locaux avec BigInt
======================================== */

(() => {
  "use strict";

  const VERSION = "1.0.0";

  const MAX_INPUT_LENGTH = 4096;

  /* ========================================
     VALIDATION GÉNÉRALE
  ======================================== */

  const requireBigInt = () => {

    if (typeof BigInt !== "function") {

      throw new Error(
        "Ce navigateur ne prend pas en charge les calculs BigInt."
      );
    }
  };

  const readInput = input => {

    if (
      typeof input !== "string" ||
      input.length > MAX_INPUT_LENGTH
    ) {

      throw new Error(
        "Saisie invalide ou trop longue."
      );
    }

    const value = input.trim();

    if (!value) {

      throw new Error(
        "Saisissez une adresse ou un bloc CIDR."
      );
    }

    return value;
  };

  /* ========================================
     CONVERSION DES ADRESSES IP
     VERS DES ENTIERS EXACTS
  ======================================== */

  const parseAddress = input => {

    const address = readInput(input);

    /* ANALYSE IPV4 */

    const octets = address.split(".");

    if (
      octets.length === 4 &&

      octets.every(part =>

        /^(0|[1-9]\d{0,2})$/.test(part) &&

        Number(part) <= 255

      )
    ) {

      return {

        family: "IPv4",

        bits: 32,

        value: octets.reduce(

          (total, part) =>

            total * BigInt(256) +

            BigInt(part),

          BigInt(0)
        )
      };
    }

    /* ANALYSE IPV6 */

    if (
      !address.includes(":") ||

      !/^[0-9a-f:.]+$/i.test(address)
    ) {

      throw new Error(
        "Adresse IPv4 ou IPv6 invalide."
      );
    }

    let normalized;

    try {

      const hostname = new URL(
        "http://[" + address + "]/"
      ).hostname;

      if (
        !hostname.startsWith("[") ||

        !hostname.endsWith("]")
      ) {

        throw new Error();
      }

      normalized = hostname
        .slice(1, -1)
        .toLowerCase();

    } catch (error) {

      throw new Error(
        "Adresse IPv6 invalide."
      );
    }

    /* EXPANSION DES GROUPES HEXADÉCIMAUX */

    const halves = normalized.split("::");

    const left = halves[0]

      ? halves[0].split(":")

      : [];

    const right =

      halves.length === 2 && halves[1]

        ? halves[1].split(":")

        : [];

    const missing =

      8 - left.length - right.length;

    if (
      halves.length > 2 ||

      (
        halves.length === 2 &&
        missing < 1
      )
    ) {

      throw new Error(
        "Adresse IPv6 invalide."
      );
    }

    const groups = halves.length === 2

      ? [

          ...left,

          ...Array(missing).fill("0"),

          ...right

        ]

      : left;

    if (
      groups.length !== 8 ||

      groups.some(group =>

        !/^[0-9a-f]{1,4}$/i.test(group)

      )
    ) {

      throw new Error(
        "Adresse IPv6 invalide."
      );
    }

    const hex = groups

      .map(group =>

        group.padStart(4, "0")

      )

      .join("");

    return {

      family: "IPv6",

      bits: 128,

      value: BigInt(
        "0x" + hex
      )
    };
  };

  /* ========================================
     RECONSTRUCTION DES ADRESSES IP
  ======================================== */

  const formatAddress = (
    family,
    value
  ) => {

    /* FORMAT IPV4 */

    if (family === "IPv4") {

      return [24, 16, 8, 0]

        .map(shift =>

          String(

            (value >> BigInt(shift)) &

            BigInt(255)

          )

        )

        .join(".");
    }

    /* FORMAT IPV6 */

    const groups = value

      .toString(16)

      .padStart(32, "0")

      .match(/.{4}/g)

      .map(group =>

        parseInt(group, 16).toString(16)

      );

    let best = -1;

    let length = 0;

    /* RECHERCHE DE LA PLUS LONGUE
       SÉQUENCE DE GROUPES NULS */

    for (let i = 0; i < 8;) {

      if (groups[i] !== "0") {

        i += 1;

        continue;
      }

      let end = i;

      while (
        end < 8 &&

        groups[end] === "0"
      ) {

        end += 1;
      }

      if (end - i > length) {

        best = i;

        length = end - i;
      }

      i = end;
    }

    /* COMPRESSION IPV6 */

    if (length < 2) {

      return groups.join(":");
    }

    return (

      groups.slice(0, best).join(":") +

      "::" +

      groups.slice(best + length).join(":")

    );
  };

  /* ========================================
     ANALYSE D'UN BLOC CIDR
  ======================================== */

  const parseBlock = input => {

    const text = readInput(input);

    const match =
      /^([^/]+)\/(0|[1-9]\d{0,2})$/
        .exec(text);

    if (
      !match ||

      /\s/.test(text)
    ) {

      throw new Error(
        "Saisissez un bloc CIDR valide, sans espaces."
      );
    }

    const address = parseAddress(
      match[1]
    );

    const prefix = Number(
      match[2]
    );

    if (prefix > address.bits) {

      throw new Error(
        "Préfixe CIDR hors limites."
      );
    }

    /* CAPACITÉ EXACTE DU BLOC */

    const count =

      BigInt(1) <<

      BigInt(address.bits - prefix);

    /* PREMIÈRE ADRESSE */

    const first =

      (address.value / count) *

      count;

    /* DERNIÈRE ADRESSE */

    const last =

      first +

      count -

      BigInt(1);

    /* PRÉFIXE NORMALISÉ */

    const network =

      formatAddress(
        address.family,
        first
      ) +

      "/" +

      prefix;

    return {

      family: address.family,

      prefix,

      count,

      first,

      last,

      network
    };
  };

  /* ========================================
     IP MEMBERSHIP CHECKER

     Vérification d'appartenance d'une
     adresse IP à un bloc CIDR.
  ======================================== */

  const analyzeMembership = (
    addressInput,
    cidrInput
  ) => {

    requireBigInt();

    const address = parseAddress(
      addressInput
    );

    const block = parseBlock(
      cidrInput
    );

    /* COMPATIBILITÉ DES FAMILLES IP */

    if (address.family !== block.family) {

      throw new Error(
        "L'adresse et le bloc doivent appartenir à la même famille IP."
      );
    }

    /* TEST D'APPARTENANCE */

    const member =

      address.value >= block.first &&

      address.value <= block.last;

    /* POSITION DANS LE BLOC */

    let position;

    if (!member) {

      position = "Hors du bloc";

    } else if (block.first === block.last) {

      position = "Adresse unique";

    } else if (address.value === block.first) {

      position = "Première adresse du bloc";

    } else if (address.value === block.last) {

      position = "Dernière adresse du bloc";

    } else {

      position = "À l'intérieur du bloc";
    }

    /* DISTANCE DEPUIS LE DÉBUT DU BLOC */

    const offset = member

      ? (

          address.value -

          block.first

        ).toString()

      : "Non applicable";

    /* RÉSULTAT */

    return {

      family: address.family,

      address: formatAddress(

        address.family,

        address.value

      ),

      network: block.network,

      first: formatAddress(

        block.family,

        block.first

      ),

      last: formatAddress(

        block.family,

        block.last

      ),

      member,

      position,

      offset,

      total: block.count.toString()
    };
  };

  /* ========================================
     CIDR COMPARATOR

     Comparaison de deux blocs CIDR
     de même famille IP.
  ======================================== */

  const compareSubnets = (
    firstInput,
    secondInput
  ) => {

    requireBigInt();

    const a = parseBlock(
      firstInput
    );

    const b = parseBlock(
      secondInput
    );

    /* COMPATIBILITÉ DES FAMILLES IP */

    if (a.family !== b.family) {

      throw new Error(
        "Les deux blocs doivent appartenir à la même famille IP."
      );
    }

    /* DÉTECTION DE L'INTERSECTION */

    const overlap =

      a.first <= b.last &&

      b.first <= a.last;

    /* CLASSIFICATION DE LA RELATION */

    let relation = "disjoint";

    if (overlap) {

      if (
        a.first === b.first &&

        a.last === b.last
      ) {

        relation = "equal";

      } else if (
        a.first <= b.first &&

        a.last >= b.last
      ) {

        relation = "a-contains-b";

      } else {

        relation = "b-contains-a";
      }
    }

    /* INTERSECTION DES BLOCS

       Si deux blocs CIDR alignés
       se chevauchent, leur intersection
       correspond au bloc le plus spécifique.
    */

    const intersection = overlap

      ? (

          a.prefix >= b.prefix

            ? a

            : b

        )

      : null;

    /* CAPACITÉ COMMUNE */

    const commonCount = intersection

      ? intersection.count.toString()

      : "0";

    /* RÉSULTAT */

    return {

      family: a.family,

      networkA: a.network,

      networkB: b.network,

      totalA: a.count.toString(),

      totalB: b.count.toString(),

      overlap,

      relation,

      intersection: intersection

        ? intersection.network

        : "Aucune",

      first: intersection

        ? formatAddress(

            a.family,

            intersection.first

          )

        : "Non applicable",

      last: intersection

        ? formatAddress(

            a.family,

            intersection.last

          )

        : "Non applicable",

      commonCount
    };
  };

  /* ========================================
     INTERFACE PUBLIQUE DU MODULE
  ======================================== */

  window.TAKOUBAKOY_SUBNET_ANALYZER =

    Object.freeze({

      version: VERSION,

      analyzeMembership,

      compareSubnets

    });

})();