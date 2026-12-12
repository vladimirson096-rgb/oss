import QRCode from "qrcode";
import { telegramBotLink } from "@/lib/format";
import { TelegramIcon } from "./TelegramIcon";

const POINTS = [
  "Каталог с ценами в сумах",
  "Ассистент отвечает на вопросы",
  "Заявка в два касания, без звонка",
];

export async function TelegramApp({ username }: { username: string }) {
  const link = telegramBotLink(username, "site");
  const qr = await QRCode.toString(link, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#121418", light: "#ffffff" },
  });

  return (
    <section id="telegram" aria-labelledby="telegram-title" className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-20 md:grid-cols-[1.2fr_0.8fr] md:px-8 md:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-white/75 uppercase">Telegram Mini App</p>
          <h2 id="telegram-title" className="t-h2 mt-3 max-w-[16ch]">
            Каталог Osstem в Telegram
          </h2>
          <ul className="mt-7 grid gap-3 text-lg">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <a
            href={link}
            target="_blank"
            rel="noopener"
            data-testid="telegram-app-link"
            className="text-brand mt-9 inline-flex h-13 items-center gap-2.5 rounded-full bg-white px-7 font-semibold transition-transform hover:-translate-y-0.5"
          >
            <TelegramIcon className="h-5 w-5" />
            Открыть в Telegram
          </a>
          <p className="mt-4 max-w-[52ch] text-sm text-white/80">
            Каталог откроется в приложении Telegram, бот @{username}. Нет Telegram на этом компьютере?
            Наведите камеру телефона на QR-код или{" "}
            <a
              href="/tg"
              data-testid="telegram-web-fallback"
              className="font-semibold text-white underline underline-offset-4"
            >
              откройте каталог в браузере
            </a>
            .
          </p>
        </div>
        <figure className="hidden justify-self-end md:block">
          <div
            className="h-[216px] w-[216px] rounded-[var(--radius-l)] bg-white p-5 [&>svg]:h-full [&>svg]:w-full"
            role="img"
            aria-label={`QR-код для открытия бота @${username} в Telegram`}
            dangerouslySetInnerHTML={{ __html: qr }}
          />
          <figcaption className="mt-3 text-center text-sm text-white/80">Наведите камеру телефона</figcaption>
        </figure>
      </div>
    </section>
  );
}
