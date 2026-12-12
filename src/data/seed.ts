import type { Lang } from "@/i18n/config";
import type { Product, ProductI18n, SiteContent } from "@/lib/types";

const shared = { phone: "998712005050", telegram: "Osstem_Tashkent_bot", email: "order@dentaplant.uz" };

export const seedContent: Record<Lang, SiteContent> = {
  ru: {
    ...shared,
    heroTitle: "Osstem Implant в Узбекистане",
    heroLead:
      "Представительство Osstem в Ташкенте. Имплантационные системы, хирургические наборы и оборудование со склада, цены в сумах, отгрузка в день оплаты.",
    heroNote: "Ø 4.0 мм, длина 10 мм, торк установки 35 Н·см",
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
  },
  uz: {
    ...shared,
    heroTitle: "Osstem Implant Oʻzbekistonda",
    heroLead:
      "Osstemning Toshkentdagi vakolatxonasi. Implant tizimlari, jarrohlik toʻplamlari va uskunalar ombordan, narxlar soʻmda, toʻlov kuniyoq joʻnatamiz.",
    heroNote: "Ø 4.0 mm, uzunligi 10 mm, oʻrnatish torki 35 N·sm",
    address: "Toshkent, Mirzo Ulugʻbek tumani, Buyuk Ipak Yoʻli koʻchasi, 154",
    hours: "Du–Sha, 9:00–19:00",
    steps: [
      {
        title: "Mahsulotlarni tanlang",
        text: "Katalogda implant va uskunalarni belgilang yoki hisob dasturingizdagi roʻyxatni yuboring.",
      },
      {
        title: "Hisobni oling",
        text: "Menejer ombordagi mavjudlikni tekshiradi va ish vaqtida bir soat ichida hisob yuboradi.",
      },
      {
        title: "Toʻlang",
        text: "Yuridik shaxslar va YaTT uchun pul oʻtkazish, xususiy shifokorlar uchun naqd pul yoki Uzcard va Humo kartasi.",
      },
      {
        title: "Olib keting yoki kuryer orqali oling",
        text: "Toshkent boʻylab toʻlov kuniyoq yetkazamiz. Viloyatlarga BTS va Fargo orqali 1–3 kunda joʻnatamiz.",
      },
    ],
  },
};

type SeedProduct = Omit<Product, "id"> & { i18n: ProductI18n };

const CONNECTION = {
  ru: "Конус 11° с внутренним шестигранником",
  uz: "Ichki olti qirrali 11° konus",
};

const implantSpecs = (diameter: number, lengths: string, surfaceFull: boolean) => {
  const d = diameter.toFixed(1);
  return {
    ru: {
      Диаметр: `${d} мм`,
      Длины: `${lengths} мм`,
      Соединение: CONNECTION.ru,
      Поверхность: surfaceFull ? "SLA, пескоструйная обработка и кислотное травление" : "SLA",
      Материал: "Титан Grade 4",
    },
    uz: {
      Diametr: `${d} mm`,
      Uzunliklar: `${lengths} mm`,
      Ulanish: CONNECTION.uz,
      Sirt: surfaceFull ? "SLA, qum oqimi bilan ishlov berish va kislotali yemirish" : "SLA",
      Material: "Titan Grade 4",
    },
  };
};

const implant = (
  slug: string,
  name: string,
  diameter: number,
  price: number,
  lengths: string,
  sort: number,
  description: { ru: string; uz: string },
): SeedProduct => {
  const specs = implantSpecs(diameter, lengths, true);
  return {
    slug,
    category: "implant",
    name,
    brand: "Dentaplant",
    description: description.ru,
    specs: specs.ru,
    priceUzs: price,
    diameterMm: diameter,
    inStock: true,
    sort,
    i18n: {
      uz: { description: description.uz, specs: specs.uz },
    },
  };
};

const shortSpecs = implantSpecs(5.0, "6", false);

export const seedProducts: SeedProduct[] = [
  implant("dp-conical-35", "DP Conical 3.5", 3.5, 1_150_000, "8, 10, 11.5, 13", 10, {
    ru: "Для узких альвеолярных гребней и фронтального отдела нижней челюсти.",
    uz: "Tor alveolyar qirralar va pastki jagʻning old qismi uchun.",
  }),
  implant("dp-conical-40", "DP Conical 4.0", 4.0, 1_150_000, "7, 8, 10, 11.5, 13", 20, {
    ru: "Основной диаметр для премоляров и большинства одиночных дефектов.",
    uz: "Premolyarlar va koʻpchilik yakka nuqsonlar uchun asosiy diametr.",
  }),
  implant("dp-conical-45", "DP Conical 4.5", 4.5, 1_190_000, "7, 8, 10, 11.5", 30, {
    ru: "Для моляров и немедленной имплантации в лунку.",
    uz: "Molyarlar va lunkaga darhol implantatsiya qilish uchun.",
  }),
  implant("dp-conical-50", "DP Conical 5.0", 5.0, 1_240_000, "6, 7, 8, 10", 40, {
    ru: "Для моляров при широком гребне и сниженной высоте кости.",
    uz: "Qirrasi keng va suyak balandligi kamaygan molyarlar uchun.",
  }),
  {
    slug: "dp-short-50",
    category: "implant",
    name: "DP Short 5.0 × 6",
    brand: "Dentaplant",
    description: "Короткий имплант для дистальных отделов, когда синус-лифтинг нежелателен.",
    specs: shortSpecs.ru,
    priceUzs: 1_320_000,
    diameterMm: 5.0,
    inStock: false,
    sort: 50,
    i18n: {
      uz: {
        description: "Sinus-lifting maqsadga muvofiq boʻlmaganda distal qismlar uchun qisqa implant.",
        specs: shortSpecs.uz,
      },
    },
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
    i18n: {
      uz: {
        name: "DP Conical jarrohlik toʻplami",
        description:
          "Barcha DP Conical diametrlari uchun toʻliq parmalash protokoli, chuqurlik cheklagichlari, avtoklav uchun kasseta.",
        specs: {
          Frezalar: "Lazerli chuqurlik belgili 14 dona",
          Cheklagichlar: "6 dona",
          Kasseta: "Zanglamaydigan poʻlat, 134 °C gacha sterilizatsiya",
        },
      },
    },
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
    i18n: {
      uz: {
        name: "Dinamometrik kalit 10–45 N·sm",
        description:
          "Implantlarni oʻrnatish va abatment vintlarini kuchni nazorat qilib tortish uchun kalit.",
        specs: {
          Diapazon: "10–45 N·sm",
          "Shkala qadami": "5 N·sm",
          Sterilizatsiya: "Avtoklav, qismlarga ajratilgan holda",
        },
      },
    },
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
    i18n: {
      uz: {
        name: "Sinus-lifting toʻplami",
        description: "Yopiq va ochiq sinus-lifting uchun osteotomlar va kyuretkalar.",
        specs: { Osteotomlar: "5 dona, Ø 2.2–4.2 mm", Kyuretkalar: "4 dona", Kasseta: "Bor" },
      },
    },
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
    i18n: {
      uz: {
        name: "DP-U5 stomatologik qurilmasi",
        description:
          "Asboblarni pastdan uzatish, LED chiroq, oʻrnatilgan skaler va kamera. Oʻrnatish va xodimlarni oʻqitish narxga kiradi.",
        specs: {
          Uzatish: "Pastdan, 5 ta asbob",
          Chiroq: "LED, 8 000–35 000 lyuks",
          Kafolat: "24 oy",
          Oʻrnatish: "Narxga kiradi",
        },
      },
    },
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
    i18n: {
      uz: {
        name: "B klassli avtoklav, 23 l",
        description:
          "Fraksion vakuum, sterilizatsiya protokolini chop etish, gʻovak va ichi boʻsh asboblar uchun dasturlar.",
        specs: { "Kamera hajmi": "23 l", Klass: "B (EN 13060)", Sikl: "25 daqiqadan", Kafolat: "24 oy" },
      },
    },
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
    i18n: {
      uz: {
        name: "DP-P40 fiziodispenseri",
        description: "Tork nazorati va uchlik yoritgichi bilan implantatsiya uchun jarrohlik motori.",
        specs: {
          Tork: "5–80 N·sm",
          Tezlik: "40 000 ayl/min gacha",
          Uchlik: "20:1, LED bilan",
          Kafolat: "18 oy",
        },
      },
    },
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
    i18n: {
      uz: {
        name: "DP-C90 KNKT kompyuter tomografi",
        description:
          "Implantatsiyani rejalashtirish uchun konus-nurli tomograf. Koʻrish maydoni 9 × 9 sm, OPTG rejimi.",
        specs: {
          "Koʻrish maydoni": "9 × 9 sm",
          Voksel: "0.1 mm dan",
          Rejimlar: "KNKT, OPTG, TRG",
          Kafolat: "24 oy",
        },
      },
    },
  },
];

type SeedKb = { question: string; answer: string; showInFaq: boolean };

export const seedKb: Record<Lang, SeedKb[]> = {
  ru: [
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
  ],
  uz: [
    {
      question: "Implant qancha turadi?",
      answer:
        "DP Conical implanti 1 150 000 soʻmdan, 5.0 mm diametrlisi 1 240 000 soʻm turadi. 20 donadan ortiq buyurtmaga 7% chegirma bor.",
      showInFaq: true,
    },
    {
      question: "Oʻzbekiston viloyatlariga yetkazib berish bormi?",
      answer:
        "Ha. Toshkent boʻylab kuryer buyurtmani toʻlov kuniyoq olib keladi. Viloyatlarga BTS va Fargo orqali 1–3 kunda joʻnatamiz, narxi tashuvchi tarifiga koʻra.",
      showInFaq: true,
    },
    {
      question: "Implantlarga qanday kafolat beriladi?",
      answer:
        "DP implantlariga ishlab chiqaruvchining umrbod kafolati beriladi. Implant bitib ketmasa, bemor kartasini koʻrsatganingizda uni bepul xuddi shunday implantga almashtiramiz.",
      showInFaq: true,
    },
    {
      question: "Uzcard yoki Humo kartasi bilan toʻlasa boʻladimi?",
      answer:
        "Ha, Uzcard va Humo kartalarini ofisda va toʻlov havolasi orqali qabul qilamiz. Yuridik shaxslar va YaTT uchun pul oʻtkazish uchun hisob yozib beramiz.",
      showInFaq: true,
    },
    {
      question: "DP implantlari boshqa tizimlar bilan mos keladimi?",
      answer:
        "DP Conical ulanishi ortopediya boʻyicha 11° konus va 2.5 mm ichki olti qirrali tizimlar bilan mos keladi. Buyurtmadan oldin tizim nomini yuboring, menejer moslikni tasdiqlaydi.",
      showInFaq: false,
    },
    {
      question: "Implantatsiya boʻyicha oʻqitish oʻtkazasizmi?",
      answer:
        "Ha, oyiga bir marta fantomlarda DP Conical protokoli boʻyicha amaliy kurs oʻtkazamiz. Jarrohlik toʻplamini sotib olganlarga birinchi mashgʻulot bepul.",
      showInFaq: true,
    },
  ],
};
