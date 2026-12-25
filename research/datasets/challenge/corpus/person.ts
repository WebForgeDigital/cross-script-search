import type { Language, Script, QueryCategory } from "../../types";

import type { ChallengeGroup } from "./builder";
import { SYNTHETIC_SOURCE } from "./sources";

type PersonEntry = readonly [
  original: string,
  romanization: string,
  alternative: string,
  typo: string,
];

interface PersonGroup {
  readonly id: string;
  readonly language: Language;
  readonly script: Script;
  readonly entries: readonly PersonEntry[];
  readonly negative: string;
}

const groups: readonly PersonGroup[] = [
  {
    id: "hy-khachaturyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Արամ Խաչատրյան", "Aram Khachatryan", "Aram Khachatrian", "Aram Khachtryan"],
      ["Արման Խաչատրյան", "Arman Khachatryan", "Arman Khachatrian", "Arman Khachtryan"],
      ["Արամ Խաչատուրեան", "Aram Khachaturean", "Aram Khachaturian", "Aram Khachaturea"],
    ],
    negative: "Arsen Khachatryan",
  },
  {
    id: "hy-sargsyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Անի Սարգսյան", "Ani Sargsyan", "Ani Sargsian", "Ani Sargsyn"],
      ["Աննա Սարգսյան", "Anna Sargsyan", "Anna Sargsian", "Anna Sargsyn"],
      ["Անի Սահակյան", "Ani Sahakyan", "Ani Sahakian", "Ani Sahkyn"],
    ],
    negative: "Anahit Sargsyan",
  },
  {
    id: "hy-hovhannisyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Դավիթ Հովհաննիսյան", "Davit Hovhannisyan", "David Hovhannisian", "Davit Hovhanisyan"],
      ["Դավիթ Հովսեփյան", "Davit Hovsepyan", "David Hovsepian", "Davit Hovsepyanx"],
      ["Դավիթ Հովհաննեսյան", "Davit Hovhannesyan", "David Hovhannesian", "Davit Hovhanesyan"],
    ],
    negative: "Davit Hovakimyan",
  },
  {
    id: "hy-petrosyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Կարեն Պետրոսյան", "Karen Petrosyan", "Karen Petrosian", "Karen Petrosyn"],
      ["Կարինե Պետրոսյան", "Karine Petrosyan", "Karine Petrosian", "Karine Petrosyn"],
      ["Կարեն Պողոսյան", "Karen Poghosyan", "Karen Pogosian", "Karen Poghosyn"],
    ],
    negative: "Karapet Petrosyan",
  },
  {
    id: "hy-grigoryan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Հայկ Գրիգորյան", "Hayk Grigoryan", "Haik Grigorian", "Hayk Grigoryn"],
      ["Հայկ Գեւորգյան", "Hayk Gevorgyan", "Haik Gevorgian", "Hayk Gevorgyn"],
      ["Հայկ Գալստյան", "Hayk Galstyan", "Haik Galstian", "Hayk Galstyn"],
    ],
    negative: "Hayk Gabrielyan",
  },
  {
    id: "hy-mkrtchyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Մարի Մկրտչյան", "Mari Mkrtchyan", "Mari Mkrtchian", "Mari Mkrtcyan"],
      ["Մարիամ Մկրտչյան", "Mariam Mkrtchyan", "Mariam Mkrtchian", "Mariam Mkrtcyan"],
      ["Մարի Մարտիրոսյան", "Mari Martirosyan", "Mari Martirosian", "Mari Martirosyn"],
    ],
    negative: "Margarita Mkrtchyan",
  },
  {
    id: "hy-hakobyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Արթուր Հակոբյան", "Artur Hakobyan", "Arthur Hakobian", "Artur Hakobyn"],
      ["Արտակ Հակոբյան", "Artak Hakobyan", "Artak Hakobian", "Artak Hakobyn"],
      ["Արթուր Հարությունյան", "Artur Harutyunyan", "Arthur Harutiunian", "Artur Harutunyan"],
    ],
    negative: "Artem Hakobyan",
  },
  {
    id: "hy-melqonyan",
    language: "hy",
    script: "Armenian",
    entries: [
      ["Նարեկ Մելքոնյան", "Narek Melqonyan", "Narek Melkonian", "Narek Melqonyn"],
      ["Նարինե Մելքոնյան", "Narine Melqonyan", "Narine Melkonian", "Narine Melqonyn"],
      ["Նարեկ Մանուկյան", "Narek Manukyan", "Narek Manukian", "Narek Manukyn"],
    ],
    negative: "Norayr Melqonyan",
  },
  {
    id: "ru-petrov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Иван Петров", "Ivan Petrov", "Ivan Petroff", "Ivan Petrv"],
      ["Иван Петровский", "Ivan Petrovskiy", "Ivan Petrovsky", "Ivan Petrovsk"],
      ["Иван Петрович", "Ivan Petrovich", "Ivan Petrovitch", "Ivan Petrovch"],
    ],
    negative: "Ivan Petrenko",
  },
  {
    id: "ru-ivanov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Алексей Иванов", "Aleksey Ivanov", "Alexey Ivanov", "Aleksey Ivanv"],
      ["Александр Иванов", "Aleksandr Ivanov", "Alexander Ivanov", "Aleksandr Ivanv"],
      ["Алексей Иваненко", "Aleksey Ivanenko", "Alexey Ivanenko", "Aleksey Ivaneko"],
    ],
    negative: "Alexey Ivanovsky",
  },
  {
    id: "ru-elena",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Елена Смирнова", "Elena Smirnova", "Yelena Smirnova", "Elena Smirnva"],
      [
        "Елена Смирнова-Орлова",
        "Elena Smirnova-Orlova",
        "Yelena Smirnova Orlova",
        "Elena Smirnova-Orlva",
      ],
      ["Елена Миронова", "Elena Mironova", "Yelena Mironova", "Elena Mironva"],
    ],
    negative: "Elena Sidorova",
  },
  {
    id: "ru-yuri",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Юрий Волков", "Yuriy Volkov", "Yuri Volkov", "Yuriy Volkv"],
      ["Юрий Волковский", "Yuriy Volkovskiy", "Yuri Volkovsky", "Yuriy Volkovsk"],
      ["Юрий Воронов", "Yuriy Voronov", "Yuri Voronov", "Yuriy Voronv"],
    ],
    negative: "Yuri Voloshin",
  },
  {
    id: "ru-zhukov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Дмитрий Жуков", "Dmitriy Zhukov", "Dmitry Zhukov", "Dmitriy Zhukv"],
      ["Дмитрий Жуковский", "Dmitriy Zhukovskiy", "Dmitry Zhukovsky", "Dmitriy Zhukovsk"],
      ["Дмитрий Журов", "Dmitriy Zhurov", "Dmitry Zhurov", "Dmitriy Zhuro"],
    ],
    negative: "Dmitry Zhuravlev",
  },
  {
    id: "ru-semenov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Семён Семёнов", "Semyon Semyonov", "Semen Semenov", "Semyon Semyonv"],
      ["Семён Симонов", "Semyon Simonov", "Semen Simonov", "Semyon Simonv"],
      ["Семён Селиванов", "Semyon Selivanov", "Semen Selivanov", "Semyon Selivanv"],
    ],
    negative: "Semen Savelyev",
  },
  {
    id: "ru-kuznetsov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Николай Кузнецов", "Nikolay Kuznetsov", "Nikolai Kuznetsov", "Nikolay Kuznetsv"],
      ["Николай Кузнецкий", "Nikolay Kuznetskiy", "Nikolai Kuznetsky", "Nikolay Kuznetsk"],
      ["Николай Кузьмин", "Nikolay Kuzmin", "Nikolai Kuz'min", "Nikolay Kuzmn"],
    ],
    negative: "Nikolay Kuzmenko",
  },
  {
    id: "ru-fedorov",
    language: "ru",
    script: "Cyrillic",
    entries: [
      ["Фёдор Фёдоров", "Fyodor Fyodorov", "Fedor Fedorov", "Fyodor Fyodorv"],
      ["Фёдор Федотов", "Fyodor Fedotov", "Fedor Fedotov", "Fyodor Fedotv"],
      ["Фёдор Федосеев", "Fyodor Fedoseev", "Fedor Fedoseyev", "Fyodor Fedosev"],
    ],
    negative: "Fedor Fedorenko",
  },
  {
    id: "latin-garcia",
    language: "en",
    script: "Latin",
    entries: [
      ["José García", "Jose Garcia", "José Garcia", "Jose Garca"],
      ["José Garcés", "Jose Garces", "José Garces", "Jose Garcs"],
      ["José Garrido", "Jose Garrido", "JOSÉ GARRIDO", "Jose Garrdo"],
    ],
    negative: "Jose Garzon",
  },
  {
    id: "latin-muller",
    language: "en",
    script: "Latin",
    entries: [
      ["Hans Müller", "Hans Muller", "Hans Mueller", "Hans Mullr"],
      ["Hannes Müller", "Hannes Muller", "Hannes Mueller", "Hannes Mullr"],
      ["Hans Möller", "Hans Moller", "Hans Moeller", "Hans Mollr"],
    ],
    negative: "Hans Mauer",
  },
  {
    id: "latin-connor",
    language: "en",
    script: "Latin",
    entries: [
      ["Sean O’Connor", "Sean OConnor", "Sean O'Connor", "Sean OConor"],
      ["Shawn O’Connor", "Shawn OConnor", "Shawn O'Connor", "Shawn OConor"],
      ["Sean O’Connell", "Sean OConnell", "Sean O'Connell", "Sean OConell"],
    ],
    negative: "Sean OBrien",
  },
  {
    id: "latin-silva",
    language: "en",
    script: "Latin",
    entries: [
      ["João da Silva", "Joao da Silva", "João Da Silva", "Joao da Slva"],
      ["João da Silveira", "Joao da Silveira", "João Da Silveira", "Joao da Silvera"],
      ["João de Sá", "Joao de Sa", "João De Sá", "Joao de S"],
    ],
    negative: "Joao de Sousa",
  },
];

export const personGroups: ChallengeGroup[] = groups.map((group) => {
  const entities = group.entries.map((entry, index) => ({
    id: `person-${group.id}-${index + 1}`,
    text: entry[0],
    language: group.language,
    script: group.script,
    category: "person" as const,
    sourceId: SYNTHETIC_SOURCE,
  }));

  const queries: ChallengeGroup["queries"][number][] = [];

  group.entries.forEach((entry, index) => {
    const entity = entities[index]!;

    const categories: readonly QueryCategory[] = [
      "original-script",
      group.script === "Latin" ? "diacritic" : "cross-script",
      "alternative-romanization",
      "typographical-error",
    ];

    entry.forEach((text, variant) => {
      queries.push({
        id: `${entity.id}-q${variant + 1}`,
        text,
        language: variant === 0 ? group.language : "en",
        category: categories[variant]!,
        relevantEntityIds: [entity.id],
        sourceId: SYNTHETIC_SOURCE,
      });
    });
  });

  queries.push({
    id: `person-${group.id}-negative`,
    text: group.negative,
    language: "en",
    category: "hard-negative",
    relevantEntityIds: [],
    sourceId: SYNTHETIC_SOURCE,
  });

  return {
    id: `person-${group.id}`,
    entities,
    queries,
  };
});
