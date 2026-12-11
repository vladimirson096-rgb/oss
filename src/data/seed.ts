import type { Product, SiteContent } from "@/lib/types";

export const seedContent: SiteContent = {
  heroTitle: "Импланты и оборудование со склада в Ташкенте",
  heroLead:
    "Поставляем имплантационные системы, хирургические наборы и оборудование для стоматологических клиник Узбекистана. Цены в сумах, отгрузка в день оплаты.",
  heroNote: "Ø 4.0 мм, длина 10 мм, торк установки 35 Н·см",
  phone: "998712005050",
  telegram: "dentaplant_uz",
  email: "order@dentaplant.uz",
  address: "Ташкент, Мирзо-Улугбекский район, ул. Буюк Ипак Йули, 154",
  hours: "Пн–Сб, 9:00–19:00",
  steps: [
    {
      title: "Выберите позиции",
      text: "Отметьте импланты и оборудование в каталоге или пришлите список из вашей программы учёта.",
    },
    {
      title: "Получите счёт",
      text: "Менеджер проверит наличие на складе и пришлёт счёт в течение часа в рабочее время.",
    },
    {
      title: "Оплатите",
      text: "Перечисление для юрлиц и ИП, наличные или карта Uzcard и Humo для частных врачей.",
    },
    {
      title: "Заберите или получите курьером",
      text: "По Ташкенту доставка в день оплаты. В регионы отправляем через BTS и Fargo за 1–3 дня.",
    },
  ],
};

type SeedProduct = Omit<Product, "id">;

const implant = (
  slug: string,
  name: string,
  diameter: number,
  price: number,
  lengths: string,
  sort: number,
  description: string,
): SeedProduct => ({
  slug,
  category: "implant",
  name,
  brand: "Dentaplant",
  description,
  specs: {
    Диаметр: `${diameter.toFixed(1)} мм`,
    Длины: lengths,
    Соединение: "Конус 11° с внутренним шестигранником",
    Поверхность: "SLA, пескоструйная обработка и кислотное травление",
    Материал: "Титан Grade 4",
  },
  priceUzs: price,
  diameterMm: diameter,
  inStock: true,
  sort,
});

export const seedProducts: SeedProduct[] = [
  implant(
    "dp-conical-35",
    "DP Conical 3.5",
    3.5,
    1_150_000,
    "8, 10, 11.5, 13 мм",
    10,
    "Для узких альвеолярных гребней и фронтального отдела нижней челюсти.",
  ),
  implant(
    "dp-conical-40",
    "DP Conical 4.0",
    4.0,
    1_150_000,
    "7, 8, 10, 11.5, 13 мм",
    20,
    "Основной диаметр для премоляров и большинства одиночных дефектов.",
  ),
  implant(
    "dp-conical-45",
    "DP Conical 4.5",
    4.5,
    1_190_000,
    "7, 8, 10, 11.5 мм",
    30,
    "Для моляров и немедленной имплантации в лунку.",
  ),
  implant(
    "dp-conical-50",
    "DP Conical 5.0",
    5.0,
    1_240_000,
    "6, 7, 8, 10 мм",
    40,
    "Для моляров при широком гребне и сниженной высоте кости.",
  ),
  {
    slug: "dp-short-50",
    category: "implant",
    name: "DP Short 5.0 × 6",
    brand: "Dentaplant",
    description: "Короткий имплант для дистальных отделов, когда синус-лифтинг нежелателен.",
    specs: {
      Диаметр: "5.0 мм",
      Длины: "6 мм",
      Соединение: "Конус 11° с внутренним шестигранником",
      Поверхность: "SLA",
      Материал: "Титан Grade 4",
    },
    priceUzs: 1_320_000,
    diameterMm: 5.0,
    inStock: false,
    sort: 50,
  },
  {
    slug: "surgical-kit-dp",
    category: "instrument",
    name: "Хирургический набор DP Conical",
    brand: "Dentaplant",
    description:
      "Полный протокол сверления для всех диаметров DP Conical, ограничители глубины, кассета для автоклава.",
    specs: {
      Фрезы: "14 шт. с лазерной разметкой глубины",
      Ограничители: "6 шт.",
      Кассета: "Нержавеющая сталь, стерилизация до 134 °C",
    },
    priceUzs: 9_800_000,
    diameterMm: null,
    inStock: true,
    sort: 10,
  },
  {
    slug: "torque-wrench",
    category: "instrument",
    name: "Динамометрический ключ 10–45 Н·см",
    brand: "Dentaplant",
    description: "Ключ для установки имплантов и затяжки винтов абатментов с контролем усилия.",
    specs: { Диапазон: "10–45 Н·см", "Шаг шкалы": "5 Н·см", Стерилизация: "Автоклав, в разобранном виде" },
    priceUzs: 2_450_000,
    diameterMm: null,
    inStock: true,
    sort: 20,
  },
  {
    slug: "sinus-lift-kit",
    category: "instrument",
    name: "Набор для синус-лифтинга",
    brand: "Dentaplant",
    description: "Остеотомы и кюреты для закрытого и открытого синус-лифтинга.",
    specs: { Остеотомы: "5 шт., Ø 2.2–4.2 мм", Кюреты: "4 шт.", Кассета: "Есть" },
    priceUzs: 6_700_000,
    diameterMm: null,
    inStock: true,
    sort: 30,
  },
  {
    slug: "dental-unit-u5",
    category: "equipment",
    name: "Стоматологическая установка DP-U5",
    brand: "Dentaplant",
    description:
      "Нижняя подача инструментов, LED-светильник, встроенный скалер и камера. Монтаж и обучение персонала входят в цену.",
    specs: {
      Подача: "Нижняя, 5 инструментов",
      Светильник: "LED, 8 000–35 000 люкс",
      Гарантия: "24 месяца",
      Монтаж: "Включён",
    },
    priceUzs: 98_000_000,
    diameterMm: null,
    inStock: true,
    sort: 10,
  },
  {
    slug: "autoclave-b23",
    category: "equipment",
    name: "Автоклав класса B, 23 л",
    brand: "Dentaplant",
    description:
      "Фракционный вакуум, печать протокола стерилизации, программы для пористых и полых инструментов.",
    specs: { "Объём камеры": "23 л", Класс: "B (EN 13060)", Цикл: "от 25 минут", Гарантия: "24 месяца" },
    priceUzs: 42_500_000,
    diameterMm: null,
    inStock: true,
    sort: 20,
  },
  {
    slug: "physiodispenser-p40",
    category: "equipment",
    name: "Физиодиспенсер DP-P40",
    brand: "Dentaplant",
    description: "Хирургический мотор для имплантации с контролем торка и подсветкой наконечника.",
    specs: {
      Торк: "5–80 Н·см",
      Скорость: "до 40 000 об/мин",
      Наконечник: "20:1 с LED",
      Гарантия: "18 месяцев",
    },
    priceUzs: 31_000_000,
    diameterMm: null,
    inStock: true,
    sort: 30,
  },
  {
    slug: "cbct-c90",
    category: "equipment",
    name: "Компьютерный томограф КЛКТ DP-C90",
    brand: "Dentaplant",
    description: "Конусно-лучевой томограф для планирования имплантации. Поле обзора 9 × 9 см, режим ОПТГ.",
    specs: {
      "Поле обзора": "9 × 9 см",
      Воксель: "от 0.1 мм",
      Режимы: "КЛКТ, ОПТГ, ТРГ",
      Гарантия: "24 месяца",
    },
    priceUzs: 1_150_000_000,
    diameterMm: null,
    inStock: false,
    sort: 40,
  },
];

export const seedKb: { question: string; answer: string; showInFaq: boolean }[] = [
  {
    question: "Сколько стоит имплант?",
    answer:
      "Имплант DP Conical стоит от 1 150 000 сум, диаметр 5.0 мм стоит 1 240 000 сум. При заказе от 20 штук действует скидка 7%.",
    showInFaq: true,
  },
  {
    question: "Есть ли доставка по регионам Узбекистана?",
    answer:
      "Да. По Ташкенту курьер привозит заказ в день оплаты. В регионы отправляем через BTS и Fargo, срок 1–3 дня, стоимость по тарифу перевозчика.",
    showInFaq: true,
  },
  {
    question: "Какая гарантия на импланты?",
    answer:
      "На импланты DP пожизненная гарантия производителя. Если имплант не прижился, мы бесплатно заменяем его на такой же по предъявлению карты пациента.",
    showInFaq: true,
  },
  {
    question: "Можно ли оплатить картой Uzcard или Humo?",
    answer:
      "Да, принимаем Uzcard и Humo в офисе и по ссылке на оплату. Для юрлиц и ИП выставляем счёт на перечисление.",
    showInFaq: true,
  },
  {
    question: "Совместимы ли импланты DP с другими системами?",
    answer:
      "Соединение DP Conical совместимо по ортопедии с конусом 11° и внутренним шестигранником 2.5 мм. Перед заказом пришлите название системы, менеджер подтвердит совместимость.",
    showInFaq: false,
  },
  {
    question: "Проводите ли вы обучение по имплантации?",
    answer:
      "Да, раз в месяц проводим практический курс по протоколу DP Conical на фантомах. При покупке хирургического набора первое занятие бесплатно.",
    showInFaq: true,
  },
];
