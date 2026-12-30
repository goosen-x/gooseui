import type { Dict } from "@/i18n/dict"
import type { AnnouncementBarLabels } from "@/registry/gooseui/ui/announcement-bar"

const en = {
  labels: undefined as Partial<AnnouncementBarLabels> | undefined,
  showAgain: "Show again",
  sale: "Winter sale on all courses",
  saleAction: "See courses",
  saleClick: "The button works, this is only a demo",
  news: "Spring workshops are open for booking",
  notice: "The studio is closed on New Year's Day.",
  noticeLink: "See the schedule",
  header: "New evening ceramics course starts in February",
  headerNav: ["Courses", "Workshops", "Teachers"],
  headerSignIn: "Sign in",
  menu: "Menu",
  demoItem: "This header is only a demo",
  page: "Page with a bar above the header",
  tones: {
    accent: "Accent follows the primary color",
    muted: "Muted is for quiet service notes",
    inverted: "Inverted stands out from the page",
    custom: "Your own accent color",
  },
  new: "New",
}

export const content: Dict<typeof en> = {
  en,
  ru: {
    labels: {
      region: "Объявление",
      close: "Закрыть объявление",
      timeLeft: "Осталось",
      days: "д",
      hours: "ч",
      minutes: "м",
      seconds: "с",
    },
    showAgain: "Показать снова",
    sale: "Зимняя скидка на все курсы",
    saleAction: "Смотреть",
    saleClick: "Кнопка работает, это просто пример",
    news: "Открыта запись на весенние мастер-классы",
    notice: "Студия не работает 1\u00a0и\u00a02\u00a0января.",
    noticeLink: "Посмотреть расписание",
    header: "В феврале стартует вечерний курс керамики",
    headerNav: ["Курсы", "Мастер-классы", "Преподаватели"],
    headerSignIn: "Войти",
    menu: "Меню",
    demoItem: "Этот хедер просто пример",
    page: "Страница с полосой над хедером",
    tones: {
      accent: "Accent берёт основной цвет темы",
      muted: "Muted для спокойных служебных сообщений",
      inverted: "Inverted контрастирует со страницей",
      custom: "Свой акцентный цвет",
    },
    new: "Новое",
  },
}
