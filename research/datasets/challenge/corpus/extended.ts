import type { EntityCategory, Language, Script, QueryCategory } from "../../types";

import type { ChallengeGroup } from "./builder";
import { SYNTHETIC_SOURCE } from "./sources";

type Entry = readonly [string, string, string, string];

type Group = readonly [string, EntityCategory, Language, Script, string, readonly Entry[]];

const groups: readonly Group[] = [
  [
    "city-hy-1",
    "city",
    "hy",
    "Armenian",
    "Ashtarakavan",
    [
      ["Աշտարակ", "Ashtarak", "Ashtarag", "Ashtark"],
      ["Արտաշատ", "Artashat", "Artashad", "Artshat"],
      ["Արարատ", "Ararat", "Ararad", "Arart"],
    ],
  ],
  [
    "city-hy-2",
    "city",
    "hy",
    "Armenian",
    "Vardenavan",
    [
      ["Վարդենիս", "Vardenis", "Vartenis", "Vardens"],
      ["Վարդենիկ", "Vardenik", "Vartenik", "Vardnik"],
      ["Վայք", "Vayk", "Vaiq", "Vyk"],
    ],
  ],
  [
    "city-ru-1",
    "city",
    "ru",
    "Cyrillic",
    "Novgorodsk",
    [
      ["Новгород", "Novgorod", "Nowgorod", "Novgord"],
      ["Новороссийск", "Novorossiysk", "Novorossiisk", "Novorosysk"],
      ["Новосибирск", "Novosibirsk", "Nowosibirsk", "Novosibrsk"],
    ],
  ],
  [
    "city-ru-2",
    "city",
    "ru",
    "Cyrillic",
    "Krasnogradsk",
    [
      ["Краснодар", "Krasnodar", "Krasnodar", "Krasnodr"],
      ["Красноярск", "Krasnoyarsk", "Krasnoiarsk", "Krasnoyrsk"],
      ["Красногорск", "Krasnogorsk", "Krasnogorsk", "Krasnogrsk"],
    ],
  ],
  [
    "city-latin",
    "city",
    "en",
    "Latin",
    "Cordovilla Norte",
    [
      ["Córdoba", "Cordoba", "CÓRDOBA", "Cordba"],
      ["Córdova", "Cordova", "CÓRDOVA", "Cordva"],
      ["Cortona", "Cortona", "CORTONA", "Cortna"],
    ],
  ],

  [
    "street-hy-1",
    "street",
    "hy",
    "Armenian",
    "Abovyan Lane 99",
    [
      ["Աբովյան փողոց", "Abovyan poghots", "Abovian poghoc", "Abovyan poghts"],
      ["Աբովյան նրբանցք", "Abovyan nrbantsk", "Abovian nrbancq", "Abovyan nrbants"],
      ["Աբովյան պողոտա", "Abovyan poghota", "Abovian poghota", "Abovyan poghta"],
    ],
  ],
  [
    "street-hy-2",
    "street",
    "hy",
    "Armenian",
    "Tumanyan tunel",
    [
      ["Թումանյան փողոց", "Tumanyan poghots", "Toumanian poghoc", "Tumanyan poghts"],
      ["Թումանյան նրբանցք", "Tumanyan nrbantsk", "Toumanian nrbancq", "Tumanyan nrbants"],
      ["Տերյան փողոց", "Teryan poghots", "Terian poghoc", "Teryan poghts"],
    ],
  ],
  [
    "street-ru-1",
    "street",
    "ru",
    "Cyrillic",
    "Pushkinskiy tunel",
    [
      ["Пушкинская улица", "Pushkinskaya ulitsa", "Pushkinskaia ulitca", "Pushkinskaya ultsa"],
      ["Пушкинский переулок", "Pushkinskiy pereulok", "Pushkinsky pereulok", "Pushkinskiy pereulk"],
      ["Пушкинский проспект", "Pushkinskiy prospekt", "Pushkinsky prospekt", "Pushkinskiy prospkt"],
    ],
  ],
  [
    "street-ru-2",
    "street",
    "ru",
    "Cyrillic",
    "Sadovaya naberezhnaya",
    [
      ["Садовая улица", "Sadovaya ulitsa", "Sadovaia ulitca", "Sadovaya ultsa"],
      ["Садовый переулок", "Sadovyy pereulok", "Sadovy pereulok", "Sadovyy pereulk"],
      ["Садовое кольцо", "Sadovoe koltso", "Sadovoye kolco", "Sadovoe kolts"],
    ],
  ],
  [
    "street-latin",
    "street",
    "en",
    "Latin",
    "Avenida San Martin Norte 99",
    [
      ["Avenida San Martín", "Avenida San Martin", "AVENIDA SAN MARTIN", "Avenida San Martn"],
      ["Calle San Martín", "Calle San Martin", "CALLE SAN MARTIN", "Calle San Martn"],
      ["Avenida San Marcos", "Avenida San Marcos", "AVENIDA SAN MARCOS", "Avenida San Marcs"],
    ],
  ],

  [
    "business-hy-1",
    "business",
    "hy",
    "Armenian",
    "Ararat Avia",
    [
      ["Արարատ Տուր", "Ararat Tur", "Ararat Tour", "Ararat Tr"],
      ["Արարատ Տրանս", "Ararat Trans", "Ararad Trans", "Ararat Trns"],
      ["Արարատ Մարկետ", "Ararat Market", "Ararad Market", "Ararat Markt"],
    ],
  ],
  [
    "business-hy-2",
    "business",
    "hy",
    "Armenian",
    "Nairi Hotel",
    [
      ["Նաիրի Տեք", "Nairi Tek", "Nairi Tech", "Nairi Tch"],
      ["Նաիրի Մեդ", "Nairi Med", "Nayiri Med", "Nairi Md"],
      ["Նաիրի Տրեյդ", "Nairi Treyd", "Nairi Trade", "Nairi Trad"],
    ],
  ],
  [
    "business-ru-1",
    "business",
    "ru",
    "Cyrillic",
    "Vektor Bank",
    [
      ["Вектор Строй", "Vektor Stroy", "Vector Stroi", "Vektor Stry"],
      ["Вектор Транс", "Vektor Trans", "Vector Trans", "Vektor Trns"],
      ["Вектор Мед", "Vektor Med", "Vector Med", "Vektor Md"],
    ],
  ],
  [
    "business-ru-2",
    "business",
    "ru",
    "Cyrillic",
    "Sever Avia",
    [
      ["Север Трейд", "Sever Treyd", "Sever Trade", "Sever Trad"],
      ["Север Тех", "Sever Tekh", "Sever Tech", "Sever Tek"],
      ["Север Логистик", "Sever Logistik", "Sever Logistic", "Sever Logstik"],
    ],
  ],
  [
    "business-latin",
    "business",
    "en",
    "Latin",
    "Cafe Aurora Express",
    [
      ["Café Aurora", "Cafe Aurora", "CAFE AURORA", "Cafe Aurra"],
      ["Café Aurelia", "Cafe Aurelia", "CAFE AURELIA", "Cafe Aurlia"],
      ["Café Austral", "Cafe Austral", "CAFE AUSTRAL", "Cafe Austrl"],
    ],
  ],

  [
    "product-hy-1",
    "product",
    "hy",
    "Armenian",
    "Arev Max 30",
    [
      ["Արև Մինի 10", "Arev Mini 10", "Arev Mini10", "Arev Mni 10"],
      ["Արև Մինի 20", "Arev Mini 20", "Arev Mini20", "Arev Mni 20"],
      ["Արև Մաքս 20", "Arev Maks 20", "Arev Max 20", "Arev Mx 20"],
    ],
  ],
  [
    "product-ru-1",
    "product",
    "ru",
    "Cyrillic",
    "Sokol Ultra 99",
    [
      ["Сокол Мини 10", "Sokol Mini 10", "Sokol Mini10", "Sokol Mni 10"],
      ["Сокол Мини 20", "Sokol Mini 20", "Sokol Mini20", "Sokol Mni 20"],
      ["Сокол Макс 20", "Sokol Maks 20", "Sokol Max 20", "Sokol Mx 20"],
    ],
  ],
  [
    "product-latin",
    "product",
    "en",
    "Latin",
    "Lumen Pro X99",
    [
      ["Lumen Pro X10", "LUMEN PRO X10", "Lumen Pro-X10", "Lumen Pr X10"],
      ["Lumen Pro X20", "LUMEN PRO X20", "Lumen Pro-X20", "Lumen Pr X20"],
      ["Lumen Plus X20", "LUMEN PLUS X20", "Lumen Plus-X20", "Lumen Pls X20"],
    ],
  ],

  [
    "landmark-hy",
    "landmark",
    "hy",
    "Armenian",
    "Sevan Nor Amrots",
    [
      ["Սևանավանք", "Sevanavank", "Sevanavang", "Sevanavnk"],
      ["Հայրավանք", "Hayravank", "Hairavank", "Hayravnk"],
      ["Նորավանք", "Noravank", "Noravang", "Noravnk"],
    ],
  ],
  [
    "landmark-ru",
    "landmark",
    "ru",
    "Cyrillic",
    "Petrovskiy muzey 99",
    [
      ["Петровский дворец", "Petrovskiy dvorets", "Petrovsky dvorec", "Petrovskiy dvorts"],
      ["Петровский парк", "Petrovskiy park", "Petrovsky park", "Petrovskiy prk"],
      ["Петровская башня", "Petrovskaya bashnya", "Petrovskaia bashnia", "Petrovskaya bashna"],
    ],
  ],
  [
    "landmark-latin",
    "landmark",
    "en",
    "Latin",
    "Palacio del Sol Norte",
    [
      ["Palacio del Sol", "PALACIO DEL SOL", "Palacio-del-Sol", "Palacio del Sl"],
      ["Palacio de la Luna", "PALACIO DE LA LUNA", "Palacio-de-la-Luna", "Palacio de la Lna"],
      ["Palacio del Sur", "PALACIO DEL SUR", "Palacio-del-Sur", "Palacio del Sr"],
    ],
  ],
];

export const extendedGroups: ChallengeGroup[] = groups.map(
  ([id, category, language, script, negative, entries]) => {
    const entities = entries.map((entry, index) => ({
      id: `extended-${id}-${index + 1}`,
      text: entry[0],
      language,
      script,
      category,
      sourceId: SYNTHETIC_SOURCE,
    }));

    const queries: ChallengeGroup["queries"][number][] = [];

    const seen = new Set<string>();

    entries.forEach((entry, index) => {
      const entity = entities[index]!;

      const categories: readonly QueryCategory[] = [
        "original-script",
        script === "Latin" ? "diacritic" : "cross-script",
        "alternative-romanization",
        "typographical-error",
      ];

      entry.forEach((text, variant) => {
        const key = text.normalize("NFKC").trim().replace(/\s+/gu, " ");

        if (seen.has(key)) {
          const existing = queries.find(
            (query) => query.text.normalize("NFKC").trim().replace(/\s+/gu, " ") === key,
          );

          if (!existing?.relevantEntityIds.includes(entity.id)) {
            throw new Error(`Conflicting query: ${text}`);
          }

          return;
        }

        seen.add(key);

        queries.push({
          id: `${entity.id}-q${variant + 1}`,
          text,
          language: variant === 0 ? language : "en",
          category: categories[variant]!,
          relevantEntityIds: [entity.id],
          sourceId: SYNTHETIC_SOURCE,
        });
      });
    });

    queries.push({
      id: `extended-${id}-negative`,
      text: negative,
      language: "en",
      category: "hard-negative",
      relevantEntityIds: [],
      sourceId: SYNTHETIC_SOURCE,
    });

    return {
      id: `extended-${id}`,
      entities,
      queries,
    };
  },
);
