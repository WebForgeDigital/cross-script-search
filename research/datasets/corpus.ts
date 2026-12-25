import type { EntityCategory, Language, Script } from "./types";

export interface CorpusEntry {
  readonly id: string;
  readonly text: string;
  readonly language: Language;
  readonly script: Script;
  readonly category: EntityCategory;
  readonly romanization: string;
  readonly alternative: string;
}

type Row = readonly [string, string, string, string];

const armenian: readonly Row[] = [
  ["yerevan", "Երևան", "Yerevan", "Erevan"],
  ["gyumri", "Գյումրի", "Gyumri", "Gumri"],
  ["vanadzor", "Վանաձոր", "Vanadzor", "Vanacor"],
  ["dilijan", "Դիլիջան", "Dilijan", "Dilidjan"],
  ["sevan", "Սևան", "Sevan", "Sevan"],
  ["goris", "Գորիս", "Goris", "Goris"],
  ["kapan", "Կապան", "Kapan", "Qapan"],
  ["armavir", "Արմավիր", "Armavir", "Armavir"],
  ["abovyan", "Աբովյան", "Abovyan", "Abovian"],
  ["ashtarak", "Աշտարակ", "Ashtarak", "Ashtaraq"],
  ["artashat", "Արտաշատ", "Artashat", "Artachat"],
  ["ijevan", "Իջևան", "Ijevan", "Idjevan"],
  ["hrazdan", "Հրազդան", "Hrazdan", "Razdan"],
  ["masis", "Մասիս", "Masis", "Massis"],
  ["sisian", "Սիսիան", "Sisian", "Sisyan"],
  ["tashir", "Տաշիր", "Tashir", "Tachir"],
  ["spitak", "Սպիտակ", "Spitak", "Spitaq"],
  ["alaverdi", "Ալավերդի", "Alaverdi", "Alaverdy"],
  ["stepanavan", "Ստեփանավան", "Stepanavan", "Stepanawan"],
  ["martuni", "Մարտունի", "Martuni", "Martuny"],
  ["gavar", "Գավառ", "Gavar", "Gavarr"],
  ["vardenis", "Վարդենիս", "Vardenis", "Vardeniss"],
  ["chambarak", "Ճամբարակ", "Chambarak", "Jambarak"],
  ["berd", "Բերդ", "Berd", "Bert"],
  ["meghri", "Մեղրի", "Meghri", "Megri"],
  ["jermuk", "Ջերմուկ", "Jermuk", "Djermuk"],
  ["vayk", "Վայք", "Vayk", "Vaiq"],
  ["yeghegnadzor", "Եղեգնաձոր", "Yeghegnadzor", "Eghegnadzor"],
  ["apar an".replace(" ", ""), "Ապարան", "Aparan", "Abaran"],
  ["talin", "Թալին", "Talin", "Thalin"],
  ["charentsavan", "Չարենցավան", "Charentsavan", "Charencavan"],
  ["nor-hachn", "Նոր Հաճն", "Nor Hachn", "Nor Hajn"],
  ["byureghavan", "Բյուրեղավան", "Byureghavan", "Biureghavan"],
  ["ag arak".replace(" ", ""), "Ագարակ", "Agarak", "Agar aq".replace(" ", "")],
  ["maralik", "Մարալիկ", "Maralik", "Maraliq"],
];

const russian: readonly Row[] = [
  ["moscow", "Москва", "Moskva", "Moskwa"],
  ["kazan", "Казань", "Kazan", "Kazan'"],
  ["sochi", "Сочи", "Sochi", "Sotchi"],
  ["omsk", "Омск", "Omsk", "Omsk"],
  ["tomsk", "Томск", "Tomsk", "Tomsk"],
  ["tver", "Тверь", "Tver", "Tver'"],
  ["perm", "Пермь", "Perm", "Perm'"],
  ["ufa", "Уфа", "Ufa", "Oufa"],
  ["ryazan", "Рязань", "Ryazan", "Riazan"],
  ["yaroslavl", "Ярославль", "Yaroslavl", "Iaroslavl"],
  ["novosibirsk", "Новосибирск", "Novosibirsk", "Novossibirsk"],
  ["chelyabinsk", "Челябинск", "Chelyabinsk", "Cheliabinsk"],
  ["yekaterinburg", "Екатеринбург", "Yekaterinburg", "Ekaterinburg"],
  ["krasnoyarsk", "Красноярск", "Krasnoyarsk", "Krasnoiarsk"],
  ["vladivostok", "Владивосток", "Vladivostok", "Wladiwostok"],
  ["khabarovsk", "Хабаровск", "Khabarovsk", "Habarovsk"],
  ["irkutsk", "Иркутск", "Irkutsk", "Irkoutsk"],
  ["tyumen", "Тюмень", "Tyumen", "Tiumen"],
  ["ulyanovsk", "Ульяновск", "Ulyanovsk", "Ulianovsk"],
  ["orenburg", "Оренбург", "Orenburg", "Orenbourg"],
  ["volgograd", "Волгоград", "Volgograd", "Wolgograd"],
  ["voronezh", "Воронеж", "Voronezh", "Voronej"],
  ["saratov", "Саратов", "Saratov", "Saratow"],
  ["samara", "Самара", "Samara", "Samara"],
  ["bryansk", "Брянск", "Bryansk", "Briansk"],
  ["kursk", "Курск", "Kursk", "Koursk"],
  ["smolensk", "Смоленск", "Smolensk", "Smolensk"],
  ["pskov", "Псков", "Pskov", "Pskow"],
  ["murmansk", "Мурманск", "Murmansk", "Mourmansk"],
  ["arkhangelsk", "Архангельск", "Arkhangelsk", "Arhangelsk"],
  ["vologda", "Вологда", "Vologda", "Wologda"],
  ["kostroma", "Кострома", "Kostroma", "Kostroma"],
  ["tambov", "Тамбов", "Tambov", "Tambow"],
  ["lipetsk", "Липецк", "Lipetsk", "Lipeck"],
  ["stavropol", "Ставрополь", "Stavropol", "Stawropol"],
];

const latin: readonly Row[] = [
  ["cordoba", "Córdoba", "Cordoba", "CÓRDOBA"],
  ["munich", "München", "Munchen", "Muenchen"],
  ["zurich", "Zürich", "Zurich", "Zuerich"],
  ["malaga", "Málaga", "Malaga", "MÁLAGA"],
  ["sao-paulo", "São Paulo", "Sao Paulo", "SAO PAULO"],
  ["bogota", "Bogotá", "Bogota", "BOGOTÁ"],
  ["quebec", "Québec", "Quebec", "QUÉBEC"],
  ["dusseldorf", "Düsseldorf", "Dusseldorf", "Duesseldorf"],
  ["goteborg", "Göteborg", "Goteborg", "Goeteborg"],
  ["reykjavik", "Reykjavík", "Reykjavik", "REYKJAVÍK"],
];

function entries(rows: readonly Row[], language: Language, script: Script): CorpusEntry[] {
  return rows.map(([id, text, romanization, alternative]) => ({
    id,
    text,
    language,
    script,
    category: "city",
    romanization,
    alternative,
  }));
}

export const corpus: readonly CorpusEntry[] = [
  ...entries(armenian, "hy", "Armenian"),
  ...entries(russian, "ru", "Cyrillic"),
  ...entries(latin, "en", "Latin"),
];
