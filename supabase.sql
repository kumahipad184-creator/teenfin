-- TeenFin — database for Supabase.
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It creates the tables and fills in all modules, lessons, quizzes and achievements.

BEGIN;

CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  display_name text,
  email text,
  lang text NOT NULL DEFAULT 'ru',
  theme text NOT NULL DEFAULT 'system',
  onboarded boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS modules (
  id bigserial PRIMARY KEY,
  position integer NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  title_ru text NOT NULL,
  title_en text NOT NULL,
  description_ru text NOT NULL,
  description_en text NOT NULL,
  icon text NOT NULL DEFAULT 'book',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lessons (
  id bigserial PRIMARY KEY,
  module_id bigint NOT NULL REFERENCES modules(id),
  position integer NOT NULL,
  title_ru text NOT NULL,
  title_en text NOT NULL,
  summary_ru text,
  summary_en text,
  minutes integer NOT NULL DEFAULT 12,
  body_ru text,
  body_en text,
  exercise jsonb,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (module_id, position)
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id bigserial PRIMARY KEY,
  lesson_id bigint NOT NULL REFERENCES lessons(id),
  position integer NOT NULL,
  question_ru text NOT NULL,
  question_en text NOT NULL,
  options_ru jsonb NOT NULL,
  options_en jsonb NOT NULL,
  correct_index integer NOT NULL,
  explanation_ru text NOT NULL,
  explanation_en text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (lesson_id, position)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id),
  lesson_id bigint NOT NULL REFERENCES lessons(id),
  correct_count integer NOT NULL,
  total integer NOT NULL,
  answers jsonb NOT NULL,
  xp_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lesson_completions (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id),
  lesson_id bigint NOT NULL REFERENCES lessons(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS exercise_responses (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id),
  lesson_id bigint NOT NULL REFERENCES lessons(id),
  answers jsonb NOT NULL,
  submitted boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS xp_events (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id),
  source text NOT NULL,
  ref text NOT NULL,
  amount integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, source, ref)
);

CREATE TABLE IF NOT EXISTS achievements (
  id bigserial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  title_ru text NOT NULL,
  title_en text NOT NULL,
  description_ru text NOT NULL,
  description_en text NOT NULL,
  icon text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_achievements (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id),
  achievement_id bigint NOT NULL REFERENCES achievements(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS xp_events_user_idx ON xp_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS quiz_attempts_user_lesson_idx ON quiz_attempts (user_id, lesson_id);

-- Security: the site's server talks to the database directly, so nobody needs
-- the public Supabase API for these tables. Row Level Security with no policies
-- blocks that API completely (the server's own connection is not affected).
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;


-- Modules
INSERT INTO modules (id, position, slug, title_ru, title_en, description_ru, description_en, icon) VALUES
(1, 1, 'money-basics', 'Основы денег', 'Money Basics', 'Маленькие шаги — прочный фундамент. Пойми, как на самом деле работают деньги.', 'Small steps. A strong foundation. Understand how money really works.', 'wallet'),
(2, 2, 'budgeting', 'Бюджет', 'Budgeting', 'У каждого тенге — своя задача. Составь бюджет, который подходит именно тебе.', 'Give every tenge a purpose. Build a budget that fits your life.', 'pie-chart'),
(3, 3, 'saving', 'Накопления', 'Saving', 'Преврати «когда-нибудь» в план. Достигай целей шаг за шагом.', 'Turn “one day” into a plan. Make your goals happen, one step at a time.', 'piggy-bank'),
(4, 4, 'banking', 'Банки', 'Banking', 'Карты, кредиты и переводы без загадок. Пользуйся банком уверенно и безопасно.', 'Cards, loans and transfers without the mystery. Use your bank with confidence.', 'landmark'),
(5, 5, 'investing', 'Инвестиции', 'Investing', 'Риск, доходность и диверсификация простыми словами — без советов, что покупать.', 'Risk, return and diversification in plain words — no tips on what to buy.', 'trending-up'),
(6, 6, 'safety', 'Финансовая безопасность', 'Financial Safety', 'Узнавай мошенников с первого сообщения. Защити свои деньги и данные.', 'Spot scams from the first message. Protect your money and your data.', 'shield')
ON CONFLICT (id) DO NOTHING;

-- Achievements
INSERT INTO achievements (id, code, title_ru, title_en, description_ru, description_en, icon, position) VALUES
(1, 'first_lesson', 'Первый шаг', 'First Step', 'Завершить первый урок.', 'Complete your first lesson.', 'footprints', 1),
(2, 'first_quiz', 'Проверка знаний', 'Knowledge Check', 'Пройти первый тест.', 'Finish your first quiz.', 'list-checks', 2),
(3, 'perfect_quiz', 'Без ошибок', 'Flawless', 'Ответить правильно на все 7 вопросов теста.', 'Answer all 7 quiz questions correctly.', 'target', 3),
(4, 'first_exercise', 'Практик', 'Hands-On', 'Отправить первое практическое задание.', 'Submit your first practical exercise.', 'pencil-ruler', 4),
(5, 'module_1', 'Основы освоены', 'Basics Mastered', 'Завершить все уроки и тесты Модуля 1.', 'Finish every lesson and quiz in Module 1.', 'coins', 5),
(6, 'streak_3', 'Три дня подряд', '3-Day Streak', 'Учиться 3 дня подряд.', 'Learn 3 days in a row.', 'flame', 7),
(7, 'streak_7', 'Неделя без пропусков', '7-Day Streak', 'Учиться 7 дней подряд.', 'Learn 7 days in a row.', 'flame', 8),
(8, 'level_5', 'Уровень 5', 'Level 5', 'Достичь 5-го уровня.', 'Reach level 5.', 'star', 9),
(9, 'xp_500', '500 XP', '500 XP', 'Набрать 500 XP.', 'Earn 500 XP.', 'zap', 10),
(10, 'module_2', 'Мастер бюджета', 'Budget Master', 'Завершить все уроки и тесты Модуля 2.', 'Finish every lesson and quiz in Module 2.', 'wallet', 6)
ON CONFLICT (id) DO NOTHING;

-- Published lessons (full text, quizzes below)

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (1, 1, 4, 'Финансовые цели', 'Setting Financial Goals', 'Как превратить «хочу ноутбук» в понятный план: цели по SMART, расчёт срока накоплений и приём «сначала заплати себе».', 'How to turn "I want a laptop" into a clear plan: SMART goals, working out how long saving will take, and "pay yourself first."', 13, true, '{"calc": "goal", "kind": "form", "fields": [{"key": "goal", "type": "textarea", "label_en": "My SMART goal", "label_ru": "Моя SMART-цель", "placeholder_en": "Save ... ₸ for ... by ..., putting aside ... ₸ a week", "placeholder_ru": "Накопить ... ₸ на ... до ..., откладывая ... ₸ в неделю"}, {"key": "target", "type": "number", "label_en": "Goal amount, ₸", "label_ru": "Стоимость цели, ₸"}, {"key": "current", "type": "number", "label_en": "Already saved, ₸", "label_ru": "Уже накоплено, ₸"}, {"key": "weekly", "type": "number", "label_en": "How much I save per week, ₸", "label_ru": "Сколько откладываю в неделю, ₸"}, {"key": "speedup", "type": "textarea", "label_en": "How could I get there faster?", "label_ru": "Как я могу ускориться?"}], "prompt_en": "Write your real goal in SMART form and work out how many weeks saving will take.", "prompt_ru": "Сформулируй свою реальную цель по SMART и посчитай, сколько недель займёт накопление.", "sample_en": "Goal: save 45,000 ₸ for noise-cancelling headphones by 1 March, putting aside 3,000 ₸ a week. Already have 9,000 ₸. 36,000 ₸ to go → 12 weeks. To speed up: save half my New Year gift money and bring snacks from home.", "sample_ru": "Цель: накопить 45 000 ₸ на наушники с шумоподавлением до 1 марта, откладывая 3 000 ₸ в неделю. Уже есть 9 000 ₸. Осталось 36 000 ₸ → 12 недель. Ускориться: отложу половину подарков на Новый год и буду брать перекус из дома.", "criteria_en": ["The goal has all five SMART parts, including an amount and a date", "The weekly amount is realistic for your income", "You named at least one specific way to get there faster"], "criteria_ru": ["В цели есть все пять элементов SMART, включая сумму и дату", "Еженедельная сумма реалистична при твоих доходах", "Указан хотя бы один конкретный способ ускориться"]}'::jsonb,
'## Мечта и цель — не одно и то же

«Хочу ноутбук», «хочу поехать с друзьями в Бурабай», «хочу копить» — это мечты. Они важны, но сами по себе не сбываются. Мечта становится **финансовой целью**, когда у неё появляются сумма, срок и план. Исследования привычек показывают простую вещь: люди, которые записывают конкретную цель и следят за прогрессом, достигают её заметно чаще, чем те, кто просто «старается».

В этом уроке ты научишься превращать мечты в цели, считать, сколько времени займёт накопление, и не бросать на полпути.

## Какими бывают финансовые цели

Цели удобно делить по сроку:

| Тип цели | Срок | Примеры для подростка |
|---|---|---|
| Краткосрочная | до 3 месяцев | Подарок другу за 8 000 ₸, билет на концерт за 15 000 ₸ |
| Среднесрочная | 3–12 месяцев | Наушники за 45 000 ₸, велосипед за 90 000 ₸ |
| Долгосрочная | больше года | Ноутбук для университета, курсы, первый взнос за обучение |

Краткосрочные цели дают быстрый результат и уверенность. Долгосрочные требуют терпения, но именно они сильнее всего меняют жизнь. Хорошо, когда у тебя есть цели разных типов.

## Цель по методу SMART

Чтобы цель реально работала, её формулируют по методу **SMART**. Это пять английских слов:

- **S — Specific (конкретная).** Не «хочу технику», а «хочу беспроводные наушники с шумоподавлением».
- **M — Measurable (измеримая).** Есть сумма: 45 000 ₸. Так можно видеть, сколько уже собрано.
- **A — Achievable (достижимая).** Цель реальна при твоих доходах. Накопить 500 000 ₸ за месяц с карманных денег — недостижимо.
- **R — Relevant (значимая).** Цель важна именно для тебя, а не потому, что «у всех есть».
- **T — Time-bound (ограниченная по времени).** Есть срок: «к 1 марта».

**Плохая цель:** «Хочу начать копить деньги».

**SMART-цель:** «Накопить 45 000 ₸ на наушники с шумоподавлением до 1 марта, откладывая 3 000 ₸ в неделю».

## Считаем срок накопления

Главная формула этого урока:

**Срок = (Цель − Уже накоплено) ÷ Сумма, которую откладываешь за период**

**Пример 1.** Алихан хочет наушники за 45 000 ₸. У него уже есть 9 000 ₸, и он может откладывать 3 000 ₸ в неделю.

- Осталось накопить: 45 000 − 9 000 = 36 000 ₸
- Срок: 36 000 ÷ 3 000 = 12 недель, то есть примерно 3 месяца

**Пример 2.** Асель копит на ноутбук для учёбы за 240 000 ₸. У неё 40 000 ₸, и она откладывает 10 000 ₸ в месяц.

- Осталось: 240 000 − 40 000 = 200 000 ₸
- Срок: 200 000 ÷ 10 000 = 20 месяцев

20 месяцев — долго. Асель может ускориться тремя способами:

| Способ | Что меняется | Новый срок |
|---|---|---|
| Откладывать больше | 15 000 ₸ в месяц вместо 10 000 ₸ | 200 000 ÷ 15 000 ≈ 13,3 → 14 месяцев |
| Добавить нерегулярный доход | Отложить 50 000 ₸ подарков на день рождения | 150 000 ÷ 10 000 = 15 месяцев |
| Выбрать модель дешевле | Ноутбук за 190 000 ₸ с теми же нужными функциями | 150 000 ÷ 10 000 = 15 месяцев |

Обрати внимание: если деление не целое, срок округляют в большую сторону. За 13 месяцев Асель накопит 195 000 ₸ — ещё не хватит, нужен 14-й месяц.

Расчёт можно делать и наоборот: если срок известен, найти, сколько нужно откладывать. Нужно 36 000 ₸ за 8 недель? 36 000 ÷ 8 = 4 500 ₸ в неделю.

## «Сначала заплати себе»

Большинство людей копят так: потратили, а что осталось — отложили. Обычно не остаётся ничего. Приём **«сначала заплати себе»** переворачивает порядок: как только получил карманные деньги или зарплату, **сразу** переведи часть на отдельный накопительный счёт или положи в конверт, а трать только остаток.

**Пример.** Диас получает 20 000 ₸ в месяц. Раньше он старался «отложить, сколько получится», и в конце месяца оставалось 0–1 000 ₸. Теперь в день получения он сразу переводит 4 000 ₸ (20%) на накопительный счёт, а живёт на 16 000 ₸. За полгода у него 24 000 ₸ вместо примерно 3 000 ₸. Траты сами подстроились под новую сумму.

## Как не бросить цель

- **Разбей на этапы.** 200 000 ₸ пугает, а «первые 50 000 ₸ к лету» — уже нет. Отмечай каждый этап.
- **Сделай прогресс видимым.** Шкала на стене, цель в банковском приложении или в TeenFin.
- **Держи накопления отдельно.** Деньги на цель, лежащие на той же карте, что и на траты, исчезают быстрее.
- **Расскажи о цели близкому человеку.** Так проще не сорваться, а родители иногда готовы доложить часть, когда видят серьёзный план.
- **Пересматривай план, а не бросай его.** Если один месяц не получилось отложить, просто пересчитай срок.

## Частые ошибки подростков

- **Цель без суммы и срока.** «Когда-нибудь куплю» почти всегда означает «никогда».
- **Нереалистичный план.** Решить откладывать 80% карманных денег и сорваться на второй неделе.
- **Слишком много целей сразу.** Лучше одна–две главные, чем пять, на которые не хватает денег.
- **Тратить накопления на случайные желания** и начинать сначала.

## Практическое задание

Во вкладке «Упражнение» сформулируй свою реальную цель по SMART, укажи её стоимость, сколько у тебя уже есть и сколько ты готов откладывать в неделю. Приложение посчитает срок.

## Итог

Мечта становится целью, когда у неё есть сумма, срок и план. Цели бывают кратко-, средне- и долгосрочными. Хорошая цель соответствует SMART: конкретная, измеримая, достижимая, значимая и со сроком. Срок накопления = (цель − уже есть) ÷ взнос за период; ускорить его можно, откладывая больше, добавляя нерегулярные доходы или выбирая вариант дешевле. А приём «сначала заплати себе» помогает копить регулярно, а не «если останется».

## Словарь

- **Финансовая цель** — конкретная сумма, которую нужно накопить к определённому сроку для определённой цели.
- **SMART** — метод постановки целей: конкретная, измеримая, достижимая, значимая, ограниченная по времени.
- **Краткосрочная цель** — цель на срок до 3 месяцев.
- **Долгосрочная цель** — цель на срок больше года.
- **Накопительный счёт** — отдельный банковский счёт для денег, которые ты копишь.
- **«Сначала заплати себе»** — правило откладывать часть дохода сразу после получения, до любых трат.',
'## A dream and a goal aren''t the same

"I want a laptop," "I want to go to Burabay with friends," "I want to save money" — these are dreams. They matter, but they don''t come true on their own. A dream becomes a **financial goal** when it gets an amount, a deadline and a plan. Habit research shows something simple: people who write down a specific goal and track their progress reach it noticeably more often than people who just "try."

In this lesson you''ll learn to turn dreams into goals, calculate how long saving will take, and keep going instead of giving up halfway.

## Types of financial goals

It helps to group goals by timeframe:

| Goal type | Timeframe | Teen examples |
|---|---|---|
| Short-term | up to 3 months | A gift for a friend for 8,000 ₸, a concert ticket for 15,000 ₸ |
| Medium-term | 3–12 months | Headphones for 45,000 ₸, a bike for 90,000 ₸ |
| Long-term | over a year | A laptop for university, courses, a first tuition payment |

Short-term goals give quick wins and confidence. Long-term goals need patience, but they''re the ones that change your life most. It''s good to have goals of each type.

## SMART goals

To make a goal actually work, people phrase it using the **SMART** method:

- **S — Specific.** Not "I want tech," but "I want wireless noise-cancelling headphones."
- **M — Measurable.** There''s an amount: 45,000 ₸. That way you can see how much you''ve collected.
- **A — Achievable.** The goal is realistic for your income. Saving 500,000 ₸ in a month from pocket money isn''t.
- **R — Relevant.** The goal matters to you, not because "everyone has one."
- **T — Time-bound.** There''s a deadline: "by 1 March."

**Weak goal:** "I want to start saving money."

**SMART goal:** "Save 45,000 ₸ for noise-cancelling headphones by 1 March by putting aside 3,000 ₸ a week."

## Working out how long it takes

The key formula of this lesson:

**Time = (Goal − Already saved) ÷ Amount you save per period**

**Example 1.** Alikhan wants headphones for 45,000 ₸. He already has 9,000 ₸ and can save 3,000 ₸ a week.

- Still to save: 45,000 − 9,000 = 36,000 ₸
- Time: 36,000 ÷ 3,000 = 12 weeks, or about 3 months

**Example 2.** Asel is saving for a 240,000 ₸ laptop for school. She has 40,000 ₸ and saves 10,000 ₸ a month.

- Still to save: 240,000 − 40,000 = 200,000 ₸
- Time: 200,000 ÷ 10,000 = 20 months

20 months is a long time. Asel can speed things up in three ways:

| Option | What changes | New timeframe |
|---|---|---|
| Save more | 15,000 ₸ a month instead of 10,000 ₸ | 200,000 ÷ 15,000 ≈ 13.3 → 14 months |
| Add irregular income | Put aside 50,000 ₸ of birthday money | 150,000 ÷ 10,000 = 15 months |
| Choose a cheaper model | A 190,000 ₸ laptop with the features she needs | 150,000 ÷ 10,000 = 15 months |

Note: if the division isn''t a whole number, round the time **up**. After 13 months Asel will have 195,000 ₸ — not enough yet, so she needs a 14th month.

You can also run the calculation backwards: if you know the deadline, find how much to save. Need 36,000 ₸ in 8 weeks? 36,000 ÷ 8 = 4,500 ₸ a week.

## "Pay yourself first"

Most people save like this: spend, then put aside whatever''s left. Usually nothing is left. The **"pay yourself first"** approach flips the order: as soon as you get your pocket money or pay, **immediately** move part of it to a separate savings account or an envelope, and spend only what remains.

**Example.** Dias gets 20,000 ₸ a month. He used to try to "save whatever I can," and by the end of the month he had 0–1,000 ₸ left. Now on payday he immediately transfers 4,000 ₸ (20%) to a savings account and lives on 16,000 ₸. After six months he has 24,000 ₸ instead of about 3,000 ₸. His spending simply adjusted to the new amount.

## How not to give up

- **Break it into milestones.** 200,000 ₸ is scary; "the first 50,000 ₸ by summer" isn''t. Celebrate each milestone.
- **Make progress visible.** A chart on the wall, a goal in your bank app or in TeenFin.
- **Keep savings separate.** Goal money sitting on the same card you spend from disappears faster.
- **Tell someone close to you.** It''s easier not to slip, and parents are sometimes willing to chip in when they see a serious plan.
- **Adjust the plan instead of dropping it.** If you couldn''t save one month, just recalculate the deadline.

## Common mistakes teens make

- **A goal with no amount or deadline.** "I''ll buy it someday" almost always means "never."
- **An unrealistic plan.** Deciding to save 80% of your pocket money and quitting in week two.
- **Too many goals at once.** One or two main goals beat five you can''t afford.
- **Spending your savings on random wants** and starting over.

## Practical exercise

In the "Exercise" tab, write your real goal in SMART form, enter its cost, how much you already have and how much you can save each week. The app will work out the timeframe.

## Summary

A dream becomes a goal when it has an amount, a deadline and a plan. Goals can be short-, medium- or long-term. A good goal is SMART: specific, measurable, achievable, relevant and time-bound. Time to save = (goal − already saved) ÷ amount per period; you can shorten it by saving more, adding irregular income or choosing a cheaper option. And "pay yourself first" helps you save regularly instead of "if anything''s left."

## Glossary

- **Financial goal** — a specific amount to save by a specific date for a specific purpose.
- **SMART** — a goal-setting method: specific, measurable, achievable, relevant, time-bound.
- **Short-term goal** — a goal with a timeframe of up to 3 months.
- **Long-term goal** — a goal with a timeframe of more than a year.
- **Savings account** — a separate bank account for money you''re saving.
- **"Pay yourself first"** — putting part of your income aside as soon as you receive it, before any spending.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (2, 1, 3, 'Потребности и желания', 'Needs vs Wants', 'Как отличить то, без чего не обойтись, от того, чего просто хочется, почему одна и та же вещь бывает и тем и другим, и как принимать решения о покупках спокойно.', 'How to tell what you truly need from what you simply want, why the same thing can be both, and how to make calmer buying decisions.', 12, true, E'{"kind": "classify", "items": [{"key": "bus", "answer": "need", "why_en": "Without transport you can''t get to school.", "why_ru": "Без транспорта не добраться до школы.", "label_en": "Bus fare to school, 200 ₸", "label_ru": "Проезд на автобусе до школы, 200 ₸"}, {"key": "skin", "answer": "want", "why_en": "Nice, but nothing happens if you don''t buy it.", "why_ru": "Приятно, но ничего не случится, если его не купить.", "label_en": "An in-game skin, 4,500 ₸", "label_ru": "Скин в игре, 4 500 ₸"}, {"key": "boots", "answer": "need", "why_en": "Seasonal shoes are needed for health, and the old ones are torn.", "why_ru": "Сезонная обувь нужна для здоровья, а старая порвалась.", "label_en": "Warm winter boots to replace torn ones, 18,000 ₸", "label_ru": "Тёплые зимние ботинки вместо порвавшихся, 18 000 ₸"}, {"key": "bubble", "answer": "want", "why_en": "It''s a treat, not a necessity.", "why_ru": "Это удовольствие, а не необходимость.", "label_en": "Bubble tea on the way home, 1,800 ₸", "label_ru": "Бабл-ти по дороге домой, 1 800 ₸"}, {"key": "notebooks", "answer": "need", "why_en": "You can''t study without them.", "why_ru": "Без них не получится учиться.", "label_en": "Notebooks for class, 1,200 ₸", "label_ru": "Тетради для уроков, 1 200 ₸"}, {"key": "phone", "answer": "want", "why_en": "Your current phone already does the job.", "why_ru": "Текущий телефон уже выполняет задачу.", "label_en": "A new phone while the old one works, 320,000 ₸", "label_ru": "Новый телефон, когда старый работает, 320 000 ₸"}, {"key": "lunch", "answer": "need", "why_en": "Proper food is a basic need.", "why_ru": "Нормальное питание — базовая потребность.", "label_en": "Lunch in the school canteen, 900 ₸", "label_ru": "Обед в школьной столовой, 900 ₸"}, {"key": "taxi", "answer": "want", "why_en": "A cheaper option does the same job.", "why_ru": "Есть дешёвый вариант, который решает ту же задачу.", "label_en": "A taxi instead of the bus when you''re not late, 1,500 ₸", "label_ru": "Такси вместо автобуса, когда не опаздываешь, 1 500 ₸"}, {"key": "plan", "answer": "need", "why_en": "You need to stay in touch with your family.", "why_ru": "Нужно быть на связи с семьёй.", "label_en": "A basic phone plan, 2,500 ₸", "label_ru": "Базовый мобильный тариф, 2 500 ₸"}, {"key": "sneakers", "answer": "want", "why_en": "You already have shoes; this is paying for style.", "why_ru": "Обувь уже есть; это плата за стиль.", "label_en": "A third pair of designer sneakers, 55,000 ₸", "label_ru": "Третья пара брендовых кроссовок, 55 000 ₸"}], "prompt_en": "Sort these teen purchases into groups. When you''re done, press \\"Check\\" to see where your answers match the lesson.", "prompt_ru": "Распредели покупки подростка по группам. Когда закончишь, нажми «Проверить» — ты увидишь, где ответ совпал с объяснением урока.", "sample_en": "Needs: bus fare, boots, notebooks, lunch, phone plan. Wants: skin, bubble tea, new phone, taxi, third pair of sneakers.", "sample_ru": "Потребности: проезд, ботинки, тетради, обед, тариф. Желания: скин, бабл-ти, новый телефон, такси, третья пара кроссовок.", "categories": [{"key": "need", "label_en": "Need", "label_ru": "Потребность"}, {"key": "want", "label_en": "Want", "label_ru": "Желание"}], "criteria_en": ["You can justify each choice with \\"what happens if I don''t buy it?\\"", "You noticed that an expensive version of a need is partly a want", "You thought about which of these wants appear in your own spending"], "criteria_ru": ["Ты можешь объяснить каждый выбор вопросом «что будет, если не куплю?»", "Ты заметил, что дорогой вариант потребности — это частично желание", "Ты подумал, какие из желаний есть в твоих собственных тратах"]}'::jsonb,
'## Почему это важно

Каждый день нам предлагают что-то купить: реклама в соцсетях, витрины в торговом центре, блогеры с «лучшими находками недели». Если покупать всё, что понравилось, денег не хватит даже на самое необходимое. Умение отличать **потребности** от **желаний** — это не про то, чтобы отказывать себе во всём. Это про то, чтобы сначала обеспечить важное, а потом с удовольствием и без чувства вины тратить на приятное.

## Что такое потребности

**Потребности** — это то, без чего трудно нормально жить, учиться и оставаться здоровым. Если потребность не удовлетворить, возникнут реальные проблемы.

Для подростка к потребностям обычно относятся:

- **Еда и вода** — нормальный обед в школе или еда, взятая из дома.
- **Транспорт до школы**, секции или кружка.
- **Учебные принадлежности** — тетради, ручки, учебники, нужные для уроков.
- **Одежда и обувь по сезону** — тёплая куртка зимой в Астане — это потребность, а не каприз.
- **Связь** — базовый тариф, чтобы быть на связи с семьёй.
- **Здоровье и гигиена** — лекарства, средства гигиены.

## Что такое желания

**Желания** — это то, что делает жизнь приятнее, интереснее или удобнее, но без чего можно обойтись. Если желание не исполнить сегодня, ничего страшного не случится.

Примеры желаний:

- Новые кроссовки известного бренда, когда старые ещё в хорошем состоянии.
- Внутриигровая валюта, скины, боевой пропуск.
- Кофе или бабл-ти по дороге в школу.
- Последняя модель телефона, когда текущий работает.
- Такси вместо автобуса, когда никуда не опаздываешь.

Желания — это нормально. Хотеть приятных вещей естественно, и тратить на них часть денег — тоже нормально. Проблема начинается, когда желания съедают деньги, нужные для потребностей или для твоих целей.

## Одна вещь — и потребность, и желание

Самое интересное: граница между потребностью и желанием проходит не по самой вещи, а по её **варианту** и **цене**.

| Вещь | Потребность | Желание |
|---|---|---|
| Обувь | Удобные зимние ботинки за 18 000 ₸ | Брендовые кроссовки за 65 000 ₸ |
| Телефон | Рабочий смартфон для связи и учёбы | Новая модель за 500 000 ₸ |
| Еда | Обед в школьной столовой за 900 ₸ | Доставка бургера за 3 500 ₸ |
| Транспорт | Автобус за 200 ₸ | Такси за 1 500 ₸ |

**Пример.** Мадине нужны зимние ботинки — старые порвались. Это потребность. В магазине есть хорошие тёплые ботинки за 18 000 ₸ и модные за 45 000 ₸. Потребность закрывают первые. Разница в 27 000 ₸ — это цена **желания**. Мадина может решить, что модные ботинки ей важны, — но тогда она должна понимать, что 27 000 ₸ она платит за стиль, а не за тепло.

## Вопросы, которые помогают отличить

Когда хочется что-то купить, задай себе несколько вопросов:

1. **Что случится, если я это не куплю?** Если ответ «ничего страшного» — это, скорее всего, желание.
2. **У меня уже есть что-то, что выполняет эту задачу?** Если старые наушники работают, новые — желание.
3. **Есть ли более дешёвый вариант, который решает ту же задачу?** Если да, разница в цене — плата за желание.
4. **Захочу ли я это через неделю?** Многие желания проходят за пару дней.
5. **Сколько часов работы или недель карманных денег это стоит?** Мы разбирали этот приём в первом уроке.

## Правило 48 часов

Простой способ не тратить деньги на мимолётные желания — **правило 48 часов**. Увидел вещь, которую хочется купить, и это не потребность? Добавь её в список или в «избранное» и подожди два дня. Если через 48 часов ты всё ещё хочешь её и она укладывается в твой бюджет — покупай спокойно. Чаще всего желание просто пропадает.

**Пример.** Ерлан увидел рекламу геймерской мыши со скидкой: «Только сегодня! 14 990 ₸ вместо 21 000 ₸». Он почти купил, но вспомнил правило 48 часов. Через два дня понял, что его мышь работает отлично, а скидки в этом магазине бывают каждые выходные. Он сохранил 14 990 ₸ — почти месяц своих карманных денег.

## Как маркетинг превращает желания в «потребности»

Реклама специально делает так, чтобы желание ощущалось как необходимость:

- **«Осталось всего 2 штуки!»** — создаёт ощущение, что надо решать прямо сейчас.
- **«Все уже купили»** — давление окружения: кажется, что без вещи ты будешь хуже других.
- **«Ты это заслужил»** — превращает покупку в награду.
- **Рассрочка «всего 2 990 ₸ в месяц»** — маленькая сумма скрывает большую общую цену. 2 990 ₸ × 12 месяцев = 35 880 ₸.

Когда ты замечаешь эти приёмы, решение снова становится твоим, а не рекламщика.

## Частые ошибки подростков

- **Называть любое сильное желание потребностью.** «Мне нужны эти кроссовки» обычно означает «мне очень хочется».
- **Не замечать разницу в цене.** Купить потребность в дорогом варианте и думать, что вся сумма была необходимой.
- **Тратить сначала на желания**, а потом не хватает на проезд или обед.
- **Покупать из-за давления друзей.** Друзья, которые дружат с тобой из-за брендов, — повод задуматься о дружбе, а не о покупках.
- **Считать, что желания — это плохо.** Полный запрет приводит к срывам. Лучше заранее выделить на желания часть денег.

## Практическое задание

Во вкладке «Упражнение» распредели 10 реальных покупок подростка по двум группам: «Потребность» и «Желание». После проверки посмотри, где ты ошибся, и подумай, почему.

## Итог

Потребности — это то, без чего трудно жить, учиться и оставаться здоровым. Желания делают жизнь приятнее, но без них можно обойтись. Часто одна и та же вещь бывает и тем и другим — всё решает вариант и цена; разница между базовым и дорогим вариантом — это цена желания. Сначала обеспечь потребности, потом трать на желания в рамках бюджета. Помогают вопрос «что будет, если не куплю?», правило 48 часов и умение замечать рекламные приёмы.

## Словарь

- **Потребность** — то, что необходимо для нормальной жизни, учёбы и здоровья.
- **Желание** — то, что приятно иметь, но без чего можно обойтись.
- **Правило 48 часов** — подождать два дня перед необязательной покупкой.
- **Импульсивная покупка** — покупка, сделанная под влиянием эмоции, без обдумывания.
- **Рассрочка** — оплата покупки частями в течение нескольких месяцев.
- **Маркетинг** — способы, которыми компании убеждают людей покупать их товары.',
'## Why this matters

Every day something is being sold to us: ads on social media, shop windows at the mall, influencers with their "best finds of the week." If you buy everything you like, you won''t have enough even for the essentials. Telling **needs** from **wants** isn''t about denying yourself everything. It''s about covering what matters first, and then spending on the fun stuff with pleasure and without guilt.

## What needs are

**Needs** are things you can''t live, study and stay healthy without. If a need isn''t met, real problems follow.

For a teenager, needs usually include:

- **Food and water** — a proper lunch at school or food brought from home.
- **Transport** to school, a sports club or classes.
- **School supplies** — notebooks, pens, textbooks you need for lessons.
- **Seasonal clothes and shoes** — a warm coat in an Astana winter is a need, not a whim.
- **A phone connection** — a basic plan so you can reach your family.
- **Health and hygiene** — medicine and personal care products.

## What wants are

**Wants** are things that make life nicer, more interesting or more convenient, but that you can do without. If a want isn''t met today, nothing bad happens.

Examples of wants:

- New brand-name sneakers when your old ones are still in good shape.
- In-game currency, skins, a battle pass.
- Coffee or bubble tea on the way to school.
- The latest phone model when your current one works.
- A taxi instead of the bus when you''re not running late.

Wants are normal. It''s natural to want nice things, and spending part of your money on them is fine. The problem starts when wants eat the money you need for your needs or your goals.

## One thing can be both

Here''s the interesting part: the line between a need and a want isn''t about the item itself but about its **version** and **price**.

| Item | Need | Want |
|---|---|---|
| Shoes | Comfortable winter boots for 18,000 ₸ | Designer sneakers for 65,000 ₸ |
| Phone | A working smartphone for calls and school | The newest model for 500,000 ₸ |
| Food | School canteen lunch for 900 ₸ | Burger delivery for 3,500 ₸ |
| Transport | Bus for 200 ₸ | Taxi for 1,500 ₸ |

**Example.** Madina needs winter boots — her old ones fell apart. That''s a need. The shop has good warm boots for 18,000 ₸ and trendy ones for 45,000 ₸. The first pair meets the need. The 27,000 ₸ difference is the price of the **want**. Madina may decide the trendy boots matter to her — but then she should understand she''s paying 27,000 ₸ for style, not warmth.

## Questions that help you tell them apart

When you feel like buying something, ask yourself:

1. **What happens if I don''t buy it?** If the answer is "nothing much," it''s probably a want.
2. **Do I already have something that does this job?** If your old headphones work, new ones are a want.
3. **Is there a cheaper option that does the same job?** If so, the price difference is what you pay for the want.
4. **Will I still want it in a week?** Many wants fade in a couple of days.
5. **How many hours of work or weeks of pocket money is it?** We covered this trick in the first lesson.

## The 48-hour rule

A simple way to avoid spending on passing wants is the **48-hour rule**. Saw something you want that isn''t a need? Add it to a list or your wishlist and wait two days. If after 48 hours you still want it and it fits your budget, buy it calmly. Most of the time the urge simply goes away.

**Example.** Yerlan saw an ad for a discounted gaming mouse: "Today only! 14,990 ₸ instead of 21,000 ₸." He almost bought it, but remembered the 48-hour rule. Two days later he realised his mouse works perfectly well and that this shop runs sales every weekend. He kept 14,990 ₸ — almost a month of his pocket money.

## How marketing turns wants into "needs"

Advertising is designed to make a want feel like a necessity:

- **"Only 2 left!"** — makes you feel you must decide right now.
- **"Everyone''s already got one"** — peer pressure: it feels like you''ll be worse off without it.
- **"You deserve it"** — turns a purchase into a reward.
- **Instalments of "just 2,990 ₸ a month"** — a small number hides a big total. 2,990 ₸ × 12 months = 35,880 ₸.

Once you notice these tricks, the decision becomes yours again, not the advertiser''s.

## Common mistakes teens make

- **Calling any strong want a need.** "I need these sneakers" usually means "I really want them."
- **Ignoring the price gap.** Buying the expensive version of a need and assuming the whole amount was necessary.
- **Spending on wants first**, then running short for the bus or lunch.
- **Buying because of friends.** Friends who like you for your brands are a reason to think about the friendship, not your shopping.
- **Thinking wants are bad.** Banning them completely leads to splurges. It''s better to set aside part of your money for wants in advance.

## Practical exercise

In the "Exercise" tab, sort 10 real teen purchases into two groups: "Need" and "Want." After checking, look at where you went wrong and think about why.

## Summary

Needs are what you can''t live, study and stay healthy without. Wants make life nicer, but you can do without them. Often the same item can be either — it depends on the version and the price; the difference between the basic and the expensive option is the price of the want. Cover your needs first, then spend on wants within your budget. Helpful tools: asking "what happens if I don''t buy it?", the 48-hour rule, and spotting advertising tricks.

## Glossary

- **Need** — something necessary for normal life, study and health.
- **Want** — something nice to have that you can do without.
- **48-hour rule** — waiting two days before a non-essential purchase.
- **Impulse purchase** — a purchase made on emotion, without thinking it through.
- **Instalments** — paying for a purchase in parts over several months.
- **Marketing** — the ways companies persuade people to buy their products.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (3, 1, 2, 'Доходы и расходы', 'Income and Expenses', 'Откуда у подростка берутся деньги, на что они уходят, как посчитать свой баланс за месяц и почему мелкие траты важнее, чем кажется.', 'Where a teen''s money comes from, where it goes, how to work out your monthly balance, and why small spending matters more than it seems.', 13, true, '{"calc": "balance", "kind": "form", "fields": [{"key": "inc_pocket", "type": "number", "group": "income", "label_en": "Pocket money, ₸", "label_ru": "Карманные деньги, ₸"}, {"key": "inc_work", "type": "number", "group": "income", "label_en": "Part-time work, ₸", "label_ru": "Подработка, ₸"}, {"key": "inc_gifts", "type": "number", "group": "income", "label_en": "Gifts and other, ₸", "label_ru": "Подарки и прочее, ₸"}, {"key": "exp_transport", "type": "number", "group": "expense", "label_en": "Transport, ₸", "label_ru": "Проезд, ₸"}, {"key": "exp_food", "type": "number", "group": "expense", "label_en": "Food and snacks, ₸", "label_ru": "Еда и перекусы, ₸"}, {"key": "exp_subs", "type": "number", "group": "expense", "label_en": "Phone and subscriptions, ₸", "label_ru": "Связь и подписки, ₸"}, {"key": "exp_fun", "type": "number", "group": "expense", "label_en": "Entertainment, ₸", "label_ru": "Развлечения, ₸"}, {"key": "exp_other", "type": "number", "group": "expense", "label_en": "Shopping and other, ₸", "label_ru": "Покупки и прочее, ₸"}, {"key": "cut", "type": "textarea", "label_en": "Which variable expense could I reduce, and how?", "label_ru": "Какой переменный расход я могу уменьшить и как?"}], "prompt_en": "Enter your real income and expenses for a month. Your balance is calculated automatically.", "prompt_ru": "Впиши свои реальные доходы и расходы за месяц. Баланс посчитается автоматически.", "sample_en": "Income: pocket money 16,000 ₸, part-time work 6,000 ₸, gifts 5,000 ₸ (total 27,000 ₸). Expenses: transport 8,000, food 7,200, phone and subscriptions 4,000, entertainment 3,000, shopping 3,500 (total 25,700 ₸). Balance +1,300 ₸. I''ll cut snacks: bring food from home 3 days a week and save about 4,000 ₸ a month.", "sample_ru": "Доходы: карманные 16 000 ₸, подработка 6 000 ₸, подарки 5 000 ₸ (итого 27 000 ₸). Расходы: проезд 8 000, еда 7 200, связь и подписки 4 000, развлечения 3 000, покупки 3 500 (итого 25 700 ₸). Баланс +1 300 ₸. Уменьшу перекусы: буду брать еду из дома 3 дня в неделю и сэкономлю около 4 000 ₸ в месяц.", "criteria_en": ["The amounts are real, not made up", "Card payments and transfers are included, not just cash", "You chose a specific variable expense and a way to cut it, with a rough amount"], "criteria_ru": ["Указаны реальные, а не придуманные суммы", "Учтены траты картой и переводы, а не только наличные", "Выбран конкретный переменный расход и способ его уменьшить с примерной суммой"]}'::jsonb,
'## Почему деньги «куда-то исчезают»

Знакомая ситуация: в начале месяца у тебя 20 000 ₸, а через две недели — 3 000 ₸, и ты не можешь вспомнить, на что всё ушло. Ничего крупного не покупал, просто «то перекус, то такси». Это происходит почти со всеми, и причина одна: человек не видит, сколько денег приходит и сколько уходит.

В этом уроке ты научишься делить все деньги на две группы — **доходы** и **расходы** — и считать разницу между ними. Это самый важный навык в личных финансах: на нём строятся бюджет, накопления и любые финансовые цели.

## Что такое доход

**Доход** — это все деньги, которые к тебе поступают. У подростка в Казахстане источники дохода обычно такие:

- **Карманные деньги** от родителей — регулярно, например каждую неделю или месяц.
- **Подарки** — на день рождения, Наурыз, Новый год. Это нерегулярный доход.
- **Подработка** — летняя работа, помощь в семейном деле, репетиторство младших, продажа своих поделок.
- **Стипендия или призы** — за олимпиады, конкурсы, спортивные соревнования.

Доходы бывают **регулярными** (приходят каждый месяц, их можно планировать) и **нерегулярными** (неизвестно, когда и сколько). Планировать траты лучше только на регулярный доход, а нерегулярный — например, деньги на день рождения — разумно сразу отправлять в накопления или на цель.

**Пример.** У Айгерим такие доходы за октябрь:

| Источник | Сумма | Тип |
|---|---|---|
| Карманные деньги (4 недели × 4 000 ₸) | 16 000 ₸ | Регулярный |
| Помогала тёте в цветочном магазине | 6 000 ₸ | Нерегулярный |
| Подарок от бабушки | 5 000 ₸ | Нерегулярный |
| **Итого доход** | **27 000 ₸** | |

## Что такое расход

**Расход** — это все деньги, которые от тебя уходят. Расходы удобно делить на два вида:

- **Постоянные (фиксированные)** — одинаковые каждый месяц: проезд до школы, подписка на музыку, мобильная связь.
- **Переменные** — меняются от месяца к месяцу: еда вне дома, кино, одежда, подарки друзьям.

Постоянные расходы трудно уменьшить быстро, а вот переменные — как раз то место, где «теряются» деньги и где проще всего сэкономить.

**Пример.** Расходы Айгерим за октябрь:

| Расход | Сумма | Вид |
|---|---|---|
| Проезд (40 поездок × 200 ₸) | 8 000 ₸ | Постоянный |
| Мобильная связь | 2 500 ₸ | Постоянный |
| Подписка на музыку | 1 500 ₸ | Постоянный |
| Перекусы после школы | 7 200 ₸ | Переменный |
| Кино с друзьями | 3 000 ₸ | Переменный |
| Чехол для телефона | 3 500 ₸ | Переменный |
| **Итого расходы** | **25 700 ₸** | |

## Баланс: главная формула

Теперь самое главное. **Баланс** — это разница между доходами и расходами:

**Баланс = Доходы − Расходы**

Для Айгерим: 27 000 ₸ − 25 700 ₸ = **1 300 ₸**.

Возможны три ситуации:

- **Профицит** (баланс больше нуля) — ты тратишь меньше, чем получаешь. Остаток можно отложить. Это здоровая ситуация.
- **Ноль** — всё, что пришло, ушло. Опасно: любая неожиданная трата станет проблемой.
- **Дефицит** (баланс меньше нуля) — ты тратишь больше, чем получаешь. Взрослые в такой ситуации берут в долг; подростки обычно просят у родителей или занимают у друзей.

У Айгерим профицит, но небольшой. И заметь: без 11 000 ₸ нерегулярного дохода у неё был бы дефицит: 16 000 − 25 700 = −9 700 ₸. То есть на регулярные деньги она не живёт — её спасают подарки и подработка.

> Если ты регулярно тратишь больше регулярного дохода, это сигнал. Даже если сейчас всё «сходится», в месяц без подарков деньги закончатся.

## Сила мелких трат

Самые опасные расходы — не крупные покупки, а мелкие ежедневные. Их не замечаешь, потому что каждая кажется пустяком.

**Пример.** Тимур каждый день после школы покупает энергетик за 600 ₸ и чипсы за 400 ₸. Это 1 000 ₸ в день.

- В неделю (5 учебных дней): 1 000 × 5 = 5 000 ₸
- В месяц (≈ 4 недели): 5 000 × 4 = 20 000 ₸
- В учебный год (≈ 9 месяцев): 20 000 × 9 = 180 000 ₸

180 000 ₸ — это хороший смартфон. Тимур не собирался «покупать телефон из энергетиков», но фактически именно столько он тратит. Если он заменит энергетик на воду из дома, а чипсы будет покупать раз в неделю, то сэкономит больше 100 000 ₸ за год.

Это не значит, что нельзя радовать себя. Это значит, что каждую регулярную трату стоит хотя бы раз умножить на 12 месяцев — и решить, стоит ли она того.

## Как начать считать свои деньги

Не нужно сложных программ. Достаточно трёх шагов:

1. **Запиши доходы за месяц** — все поступления, с пометкой «регулярный» или «нерегулярный».
2. **Записывай каждую трату** в течение 2–4 недель — в заметках телефона, в таблице или в разделе «Инструменты» TeenFin, когда он появится. Если платишь картой, история операций в банковском приложении уже почти всё записала за тебя.
3. **Посчитай баланс** и посмотри, какие переменные расходы самые большие.

Обычно уже после первого месяца люди удивляются, сколько уходит на еду вне дома, такси и мелкие онлайн-покупки.

## Частые ошибки подростков

- **Считать только наличные.** Переводы и оплата картой — тоже расходы, и их часто больше.
- **Планировать траты на подарочные деньги**, как будто они будут каждый месяц.
- **Забывать о подписках.** 1 500 ₸ здесь, 2 000 ₸ там — и вот уже 5 000 ₸ в месяц уходит на сервисы, которыми ты почти не пользуешься.
- **Занимать у друзей «до карманных»**, не посчитав, хватит ли следующих карманных и на долг, и на обычные траты.

## Практическое задание

Во вкладке «Упражнение» впиши свои реальные доходы и расходы за прошлый или текущий месяц. Приложение само посчитает баланс. Подумай, какой один переменный расход ты мог бы уменьшить.

## Итог

Все деньги делятся на доходы и расходы. Доходы бывают регулярными и нерегулярными; планировать траты стоит на регулярные. Расходы бывают постоянными и переменными; экономить проще на переменных. Главная формула — Баланс = Доходы − Расходы. Профицит позволяет копить, дефицит ведёт к долгам. А мелкие ежедневные траты за год превращаются в очень крупные суммы, поэтому их полезно умножать на 12.

## Словарь

- **Доход** — деньги, которые к тебе поступают.
- **Расход** — деньги, которые ты тратишь.
- **Регулярный доход** — доход, который приходит предсказуемо, например каждый месяц.
- **Постоянные расходы** — траты, которые почти не меняются от месяца к месяцу.
- **Переменные расходы** — траты, размер которых меняется.
- **Баланс** — разница между доходами и расходами.
- **Профицит** — ситуация, когда доходы больше расходов.
- **Дефицит** — ситуация, когда расходы больше доходов.',
'## Why money "just disappears"

Sound familiar? At the start of the month you have 20,000 ₸, two weeks later you have 3,000 ₸, and you can''t remember where it went. You didn''t buy anything big — just "a snack here, a taxi there." This happens to almost everyone, for one reason: people don''t see how much money comes in and how much goes out.

In this lesson you''ll learn to split all your money into two groups — **income** and **expenses** — and calculate the difference. This is the single most important skill in personal finance: budgets, savings and every financial goal are built on it.

## What income is

**Income** is all the money that comes to you. For a teenager in Kazakhstan, typical sources are:

- **Pocket money** from parents — regular, for example weekly or monthly.
- **Gifts** — for birthdays, Nauryz, New Year. This is irregular income.
- **Part-time work** — a summer job, helping in a family business, tutoring younger kids, selling things you make.
- **Scholarships or prizes** — for olympiads, contests, sports competitions.

Income can be **regular** (it comes every month, so you can plan with it) or **irregular** (you don''t know when or how much). It''s wise to plan spending only on regular income and send irregular income — like birthday money — straight into savings or toward a goal.

**Example.** Aigerim''s income for October:

| Source | Amount | Type |
|---|---|---|
| Pocket money (4 weeks × 4,000 ₸) | 16,000 ₸ | Regular |
| Helped her aunt at a flower shop | 6,000 ₸ | Irregular |
| Gift from grandma | 5,000 ₸ | Irregular |
| **Total income** | **27,000 ₸** | |

## What expenses are

An **expense** is any money that leaves you. It helps to split expenses into two kinds:

- **Fixed** — the same every month: bus fare to school, a music subscription, your phone plan.
- **Variable** — change from month to month: eating out, cinema, clothes, gifts for friends.

Fixed expenses are hard to cut quickly, but variable ones are exactly where money "gets lost" — and where it''s easiest to save.

**Example.** Aigerim''s expenses for October:

| Expense | Amount | Kind |
|---|---|---|
| Bus (40 rides × 200 ₸) | 8,000 ₸ | Fixed |
| Phone plan | 2,500 ₸ | Fixed |
| Music subscription | 1,500 ₸ | Fixed |
| Snacks after school | 7,200 ₸ | Variable |
| Cinema with friends | 3,000 ₸ | Variable |
| Phone case | 3,500 ₸ | Variable |
| **Total expenses** | **25,700 ₸** | |

## Balance: the key formula

Now the most important part. Your **balance** is the difference between income and expenses:

**Balance = Income − Expenses**

For Aigerim: 27,000 ₸ − 25,700 ₸ = **1,300 ₸**.

There are three possible situations:

- **Surplus** (balance above zero) — you spend less than you get. You can save what''s left. This is healthy.
- **Zero** — everything that came in went out. Risky: any unexpected cost becomes a problem.
- **Deficit** (balance below zero) — you spend more than you get. Adults in this situation borrow; teens usually ask parents or borrow from friends.

Aigerim has a surplus, but a small one. And notice: without the 11,000 ₸ of irregular income she''d have a deficit: 16,000 − 25,700 = −9,700 ₸. She isn''t living on her regular money — gifts and part-time work are covering the gap.

> If you regularly spend more than your regular income, that''s a warning sign. Even if it "works out" now, in a month with no gifts the money will run out.

## The power of small spending

The most dangerous expenses aren''t big purchases but small daily ones. You don''t notice them because each one feels trivial.

**Example.** Every day after school Timur buys an energy drink for 600 ₸ and chips for 400 ₸. That''s 1,000 ₸ a day.

- Per week (5 school days): 1,000 × 5 = 5,000 ₸
- Per month (≈ 4 weeks): 5,000 × 4 = 20,000 ₸
- Per school year (≈ 9 months): 20,000 × 9 = 180,000 ₸

180,000 ₸ is a good smartphone. Timur never meant to "buy a phone''s worth of energy drinks," but that''s what he''s spending. If he swaps the energy drink for water from home and buys chips once a week, he''ll save more than 100,000 ₸ a year.

This doesn''t mean you can never treat yourself. It means every regular expense is worth multiplying by 12 months at least once — and then deciding whether it''s worth it.

## How to start tracking your money

You don''t need complicated software. Three steps are enough:

1. **Write down your income for the month** — every payment, marked "regular" or "irregular."
2. **Record every expense** for 2–4 weeks — in your phone''s notes, a spreadsheet, or TeenFin''s Tools section once it''s available. If you pay by card, your bank app''s transaction history has already recorded most of it for you.
3. **Calculate your balance** and see which variable expenses are the biggest.

After just one month, most people are surprised how much goes on eating out, taxis and small online purchases.

## Common mistakes teens make

- **Counting only cash.** Transfers and card payments are expenses too, and often bigger ones.
- **Planning spending around gift money** as if it came every month.
- **Forgetting subscriptions.** 1,500 ₸ here, 2,000 ₸ there — and suddenly 5,000 ₸ a month goes on services you barely use.
- **Borrowing from friends "until pocket money day"** without checking whether next month''s money will cover both the debt and normal spending.

## Practical exercise

In the "Exercise" tab, enter your real income and expenses for last month or this month. The app will calculate your balance. Think about one variable expense you could reduce.

## Summary

All money splits into income and expenses. Income can be regular or irregular; plan spending on regular income. Expenses can be fixed or variable; variable ones are easier to cut. The key formula is Balance = Income − Expenses. A surplus lets you save; a deficit leads to debt. And small daily spending adds up to very large amounts over a year, so it''s worth multiplying it by 12.

## Glossary

- **Income** — money that comes to you.
- **Expense** — money you spend.
- **Regular income** — income that arrives predictably, for example every month.
- **Fixed expenses** — costs that barely change from month to month.
- **Variable expenses** — costs whose size changes.
- **Balance** — the difference between income and expenses.
- **Surplus** — when income is greater than expenses.
- **Deficit** — when expenses are greater than income.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (4, 1, 1, 'Что такое деньги?', 'What Is Money?', 'Откуда взялись деньги, какие у них три функции, чем наличные отличаются от безналичных и почему цены со временем растут.', 'Where money came from, its three jobs, cash versus digital money, and why prices rise over time.', 12, true, '{"calc": "hours", "kind": "form", "fields": [{"key": "exchange", "type": "text", "label_en": "Medium of exchange — my example", "label_ru": "Средство обмена — мой пример"}, {"key": "measure", "type": "text", "label_en": "Unit of account — my example", "label_ru": "Мера стоимости — мой пример"}, {"key": "store", "type": "text", "label_en": "Store of value — my example", "label_ru": "Средство сбережения — мой пример"}, {"key": "item", "type": "text", "label_en": "What I want to buy", "label_ru": "Что я хочу купить"}, {"key": "price", "type": "number", "label_en": "Price, ₸", "label_ru": "Цена, ₸"}, {"key": "rate", "type": "number", "label_en": "What you could earn in an hour, ₸", "label_ru": "Сколько можно заработать за час, ₸"}], "prompt_en": "Give an example of each function of money from your own life. Then work out how many hours of work something you want is worth.", "prompt_ru": "Приведи пример каждой функции денег из своей жизни. Затем посчитай, сколько часов работы стоит вещь, которую ты хочешь.", "sample_en": "Exchange: I paid 200 ₸ for the bus. Unit of account: I compared sneakers at 25,000 ₸ and 40,000 ₸. Store of value: I save 3,000 ₸ a month. I want headphones for 24,000 ₸; at 1,000 ₸ an hour that''s 24 hours of work.", "sample_ru": "Обмен: заплатил 200 ₸ за автобус. Мера стоимости: сравнил кроссовки за 25 000 ₸ и 40 000 ₸. Сбережение: откладываю 3 000 ₸ в месяц. Хочу наушники за 24 000 ₸; при 1 000 ₸ в час это 24 часа работы.", "criteria_en": ["Each example matches the right function", "The examples come from your real life", "Price and hourly rate are in tenge and the hours make sense"], "criteria_ru": ["Каждый пример относится к нужной функции", "Примеры взяты из твоей реальной жизни", "Цена и ставка указаны в тенге, расчёт часов понятен"]}'::jsonb,
'## Зачем вообще разбираться в деньгах

Каждый день ты пользуешься деньгами: платишь за автобус, покупаешь воду после тренировки, переводишь другу 1 500 ₸ за пиццу. Но если спросить «а что такое деньги?», многие ответят: «Ну… бумажки и цифры в приложении». Это правда лишь наполовину.

Деньги — это договорённость между людьми. Купюра в 5 000 ₸ сама по себе — просто кусок бумаги. Ценной её делает то, что продавец в магазине, водитель такси и твой друг уверены: завтра эту купюру тоже примут. Когда ты понимаешь, как работает эта договорённость, ты начинаешь видеть, почему цены растут, почему одни люди богатеют, а другие нет, и как не терять деньги по глупости.

## Мир без денег: бартер

Представь, что денег нет. У тебя есть 10 яблок, а тебе нужны новые кроссовки. Чтобы обменяться, нужно найти человека, у которого (1) есть кроссовки твоего размера и (2) которому прямо сейчас нужны именно яблоки. Это называется **бартер** — прямой обмен товара на товар.

У бартера три большие проблемы:

- **Трудно найти пару.** Продавцу кроссовок может быть совсем не нужно яблоко.
- **Трудно сравнить ценность.** Сколько яблок стоят кроссовки — 50? 200?
- **Товары портятся.** Яблоки нельзя хранить год, чтобы потом что-то купить.

Поэтому люди постепенно стали использовать «посредника» — вещь, которую принимают все. В разные времена это были ракушки, соль, скот, а позже — золотые и серебряные монеты. На Великом шёлковом пути, который проходил и через территорию современного Казахстана, купцы рассчитывались монетами разных стран, и это делало торговлю намного проще.

## Три функции денег

Экономисты говорят, что у денег три главные работы.

| Функция | Что это значит | Пример из жизни |
|---|---|---|
| Средство обмена | Деньги можно отдать в обмен на товар или услугу | Ты платишь 200 ₸ за проезд в автобусе |
| Мера стоимости | Деньгами удобно измерять и сравнивать цены | Наушники за 12 000 ₸ дороже чехла за 3 000 ₸ в 4 раза |
| Средство сбережения | Деньги можно отложить и потратить позже | Ты откладываешь по 5 000 ₸ в месяц на новый телефон |

**Средство обмена.** Тебе не нужно искать человека, которому нужны твои яблоки. Ты продаёшь яблоки за деньги, а на деньги покупаешь что угодно.

**Мера стоимости.** Все цены выражены в одной единице — тенге. Поэтому легко понять, что одна шаурма за 1 800 ₸ стоит почти как девять поездок на автобусе по 200 ₸.

**Средство сбережения.** Деньги не портятся, как яблоки. Их можно копить. Но здесь есть подвох — об этом ниже, в разделе про инфляцию.

## Какими бывают деньги сегодня

В Казахстане национальная валюта — **тенге (₸)**. Её ввели 15 ноября 1993 года, поэтому этот день отмечают как День национальной валюты. Выпуском тенге занимается Национальный банк Казахстана.

Сегодня деньги существуют в нескольких формах:

- **Наличные** — купюры и монеты. Их можно потрогать, но легко потерять.
- **Безналичные** — деньги на банковском счёте. Ты видишь их в мобильном приложении банка, платишь картой или QR-кодом, переводишь по номеру телефона.
- **Электронные кошельки и бонусы** — например, бонусы магазина. Это не совсем деньги: ими часто можно платить только в одном месте.

Важно понимать: безналичные деньги — такие же настоящие, как наличные. Когда ты переводишь другу 2 000 ₸ через приложение, у тебя на счёте становится на 2 000 ₸ меньше, а у него — на 2 000 ₸ больше. Цифры на экране — это запись в банке о том, сколько денег тебе принадлежит.

> Наличные и безналичные деньги отличаются только формой. Потратить 5 000 ₸ картой так же «больно» для кошелька, как отдать купюру, — просто это меньше ощущается. Поэтому с картой люди часто тратят больше.

## Почему цены растут: инфляция

Твои родители наверняка вспоминали, что раньше хлеб, проезд или мороженое стоили дешевле. Это не ошибка памяти. Постепенный рост цен называется **инфляцией**.

При инфляции на одну и ту же сумму со временем можно купить меньше товаров. Говорят, что деньги теряют **покупательную способность**.

**Пример расчёта.** Допустим, у тебя 10 000 ₸, а инфляция за год составила 8%. Набор товаров, который сегодня стоит 10 000 ₸, через год будет стоить:

10 000 ₸ × 1,08 = 10 800 ₸

Значит, если твои 10 000 ₸ целый год пролежали дома, то через год на них можно купить примерно столько, сколько сегодня стоит:

10 000 ₸ ÷ 1,08 ≈ 9 259 ₸

Ты «потерял» около 741 ₸, хотя купюры остались теми же. Именно поэтому взрослые стараются не просто хранить деньги, а сберегать их так, чтобы они защищались от инфляции, — например, на депозите. Об этом будет отдельный модуль.

## Деньги — это обмен твоего времени

Ещё один полезный взгляд: деньги — это способ обменять своё время и усилия на чужие. Когда кто-то работает, он получает деньги за свои часы. Когда ты что-то покупаешь, ты по сути тратишь чьи-то (или свои) часы работы.

**Пример.** Арман летом подрабатывает в кафе и получает 1 000 ₸ в час. Он хочет беспроводные наушники за 24 000 ₸. Цена наушников для него — это:

24 000 ₸ ÷ 1 000 ₸/час = 24 часа работы

То есть три полных рабочих дня по 8 часов. Когда думаешь о цене в часах, легче понять, стоит ли покупка своих денег.

**Ещё пример.** Дана получает 15 000 ₸ карманных денег в месяц. Подписка на игровой сервис за 3 000 ₸ в месяц — это 20% всех её денег. За год подписка обойдётся в 3 000 × 12 = 36 000 ₸ — больше двух месяцев карманных денег.

## Частые ошибки подростков

- **«Деньги на карте — не совсем настоящие».** Настоящие. Каждый платёж уменьшает твой баланс.
- **«Если положить деньги в копилку, они сохранятся».** Количество купюр сохранится, а покупательная способность — нет: инфляция её съедает.
- **«Бонусы и скидки — это бесплатные деньги».** Бонусы часто подталкивают тратить больше, чем ты планировал.
- **Не думать о цене в часах или месяцах.** Мелкие покупки по 500–1 000 ₸ каждый день незаметно складываются в десятки тысяч за месяц.

## Практическое задание

Открой вкладку «Упражнение». Приведи по одному примеру каждой функции денег из своей жизни и посчитай, сколько часов работы стоит вещь, которую ты хочешь купить.

## Итог

Деньги появились, чтобы заменить неудобный бартер. Они выполняют три функции: помогают обмениваться, измерять стоимость и сберегать. Сегодня деньги бывают наличными и безналичными, и обе формы одинаково реальны. Из-за инфляции деньги со временем теряют покупательную способность, поэтому просто хранить их «под подушкой» невыгодно. А если переводить цены в часы работы, становится понятно, сколько на самом деле стоит каждая покупка.

## Словарь

- **Бартер** — прямой обмен одного товара на другой без денег.
- **Валюта** — денежная единица страны. В Казахстане — тенге (₸).
- **Безналичные деньги** — деньги на банковском счёте, которыми платят картой, QR-кодом или переводом.
- **Инфляция** — постепенный рост цен на товары и услуги.
- **Покупательная способность** — сколько товаров можно купить на определённую сумму денег.
- **Национальный банк** — главный банк страны, который выпускает национальную валюту.',
'## Why it''s worth understanding money

You use money every day: you pay for the bus, buy water after practice, or send a friend 1,500 ₸ for pizza. But if someone asks, "What actually is money?", most people say, "Well… paper and numbers in an app." That''s only half true.

Money is an agreement between people. A 5,000 ₸ note on its own is just a piece of paper. What makes it valuable is that the shop assistant, the taxi driver and your friend are all sure it will be accepted tomorrow too. Once you understand how this agreement works, you start to see why prices go up, why some people build wealth and others don''t, and how to avoid losing money for silly reasons.

## A world without money: barter

Imagine there''s no money. You have 10 apples and you need new sneakers. To trade, you have to find someone who (1) has sneakers in your size and (2) wants apples right now. This is called **barter** — swapping goods directly for other goods.

Barter has three big problems:

- **It''s hard to find a match.** The sneaker seller may not want apples at all.
- **It''s hard to compare value.** How many apples is a pair of sneakers worth — 50? 200?
- **Goods spoil.** You can''t keep apples for a year to buy something later.

So people gradually started using a "middleman" — something everyone accepts. At different times this was shells, salt, cattle, and later gold and silver coins. On the Great Silk Road, which ran through what is now Kazakhstan, merchants paid with coins from different countries, which made trade much easier.

## The three jobs of money

Economists say money does three main jobs.

| Function | What it means | Everyday example |
|---|---|---|
| Medium of exchange | You can hand money over for goods or services | You pay 200 ₸ for a bus ride |
| Unit of account | Money makes it easy to measure and compare prices | Headphones at 12,000 ₸ cost 4 times more than a 3,000 ₸ phone case |
| Store of value | You can put money aside and spend it later | You save 5,000 ₸ a month for a new phone |

**Medium of exchange.** You don''t need to find someone who wants your apples. You sell the apples for money and use the money to buy anything.

**Unit of account.** All prices are in one unit — tenge. That makes it easy to see that one shawarma at 1,800 ₸ costs almost as much as nine bus rides at 200 ₸.

**Store of value.** Money doesn''t rot like apples. You can save it. But there''s a catch — more on that below, in the section on inflation.

## What money looks like today

Kazakhstan''s national currency is the **tenge (₸)**. It was introduced on 15 November 1993, which is why that date is celebrated as National Currency Day. The tenge is issued by the National Bank of Kazakhstan.

Today money comes in several forms:

- **Cash** — notes and coins. You can hold them, but they''re easy to lose.
- **Non-cash (digital) money** — money in a bank account. You see it in your bank''s app, pay by card or QR code, and transfer it by phone number.
- **E-wallets and bonus points** — for example, a store''s loyalty points. These aren''t quite money: often you can only spend them in one place.

The key point: digital money is just as real as cash. When you send a friend 2,000 ₸ through an app, your account goes down by 2,000 ₸ and theirs goes up by 2,000 ₸. The numbers on the screen are the bank''s record of how much money belongs to you.

> Cash and digital money differ only in form. Spending 5,000 ₸ by card hurts your wallet exactly as much as handing over a note — it just feels less painful. That''s why people often spend more with cards.

## Why prices rise: inflation

Your parents have probably told you that bread, bus fares or ice cream used to be cheaper. That''s not a trick of memory. The gradual rise in prices is called **inflation**.

With inflation, the same amount of money buys fewer goods over time. We say money loses its **purchasing power**.

**Worked example.** Say you have 10,000 ₸ and inflation for the year is 8%. A basket of goods that costs 10,000 ₸ today will cost, a year from now:

10,000 ₸ × 1.08 = 10,800 ₸

So if your 10,000 ₸ sat at home for a whole year, a year later it would only buy what about this much buys today:

10,000 ₸ ÷ 1.08 ≈ 9,259 ₸

You "lost" around 741 ₸, even though the notes are the same. That''s why adults try not just to keep money, but to save it in ways that protect it from inflation — for example, in a bank deposit. There''s a whole module on that later.

## Money is a trade of your time

Another useful way to look at it: money is a way to trade your time and effort for other people''s. When someone works, they get paid for their hours. When you buy something, you are really spending hours of someone''s work — yours or someone else''s.

**Example.** Arman works in a café over the summer and earns 1,000 ₸ an hour. He wants wireless headphones that cost 24,000 ₸. For him, the price of the headphones is:

24,000 ₸ ÷ 1,000 ₸ per hour = 24 hours of work

That''s three full 8-hour working days. Thinking about price in hours makes it easier to decide whether something is worth the money.

**Another example.** Dana gets 15,000 ₸ of pocket money a month. A 3,000 ₸ monthly gaming subscription is 20% of all her money. Over a year it costs 3,000 × 12 = 36,000 ₸ — more than two months of pocket money.

## Common mistakes teens make

- **"Money on a card isn''t really real."** It is. Every payment lowers your balance.
- **"If I put money in a piggy bank, it''s safe."** The number of notes stays the same, but the purchasing power doesn''t — inflation eats it.
- **"Bonuses and discounts are free money."** Bonus schemes often push you to spend more than you planned.
- **Not thinking about price in hours or months.** Small purchases of 500–1,000 ₸ every day quietly add up to tens of thousands a month.

## Practical exercise

Open the "Exercise" tab. Give one example of each function of money from your own life, and work out how many hours of work the thing you want to buy is worth.

## Summary

Money appeared to replace awkward barter. It does three jobs: it helps us exchange, measure value and save. Today money comes as cash and as digital money, and both are equally real. Because of inflation, money loses purchasing power over time, so just keeping it "under the mattress" is a losing strategy. And when you convert prices into hours of work, you see what each purchase really costs.

## Glossary

- **Barter** — swapping one good directly for another without money.
- **Currency** — a country''s unit of money. In Kazakhstan, the tenge (₸).
- **Non-cash money** — money in a bank account, spent by card, QR code or transfer.
- **Inflation** — the gradual rise in the prices of goods and services.
- **Purchasing power** — how much you can buy with a given amount of money.
- **National Bank** — a country''s central bank, which issues its currency.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (5, 2, 4, 'Импульсивные покупки', 'Understanding Impulse Purchases', 'Почему мы покупаем то, что не планировали, как магазины и приложения подталкивают к импульсивным покупкам и как себя защитить.', 'Why we buy things we didn''t plan to, how shops and apps nudge us toward impulse buys, and how to protect yourself.', 12, true, E'{"kind": "classify", "items": [{"key": "s1", "answer": "impulse", "why_en": "The decision came from urgency, not need.", "why_ru": "Решение принято из-за спешки, а не из-за потребности.", "label_en": "Saw a \\"2 hours left\\" timer and bought a hoodie you hadn''t thought about", "label_ru": "Увидел таймер «скидка ещё 2 часа» и купил толстовку, о которой не думал"}, {"key": "s2", "answer": "planned", "why_en": "There was a goal, a plan and a comparison of options.", "why_ru": "Есть цель, план и сравнение вариантов.", "label_en": "Saved for headphones for three months, compared prices and bought them", "label_ru": "Три месяца копил на наушники, сравнил цены и купил"}, {"key": "s3", "answer": "impulse", "why_en": "Bought to hit the delivery threshold, not because it was needed.", "why_ru": "Товар куплен ради порога доставки, а не потому что нужен.", "label_en": "Added a keyring you didn''t need to get free delivery", "label_ru": "Добавил в заказ ненужный брелок, чтобы доставка стала бесплатной"}, {"key": "s4", "answer": "planned", "why_en": "A need, bought from a list.", "why_ru": "Покупка по списку и по потребности.", "label_en": "Bought notebooks from a list before term started", "label_ru": "Купил тетради по списку перед началом четверти"}, {"key": "s5", "answer": "impulse", "why_en": "Shopping to fix a mood is a classic impulse.", "why_ru": "Покупка, чтобы улучшить настроение, — типичный импульс.", "label_en": "Got upset about a grade and ordered 3,000 ₸ of sweets for delivery", "label_ru": "Расстроился из-за оценки и заказал себе сладкое с доставкой за 3 000 ₸"}, {"key": "s6", "answer": "planned", "why_en": "Spontaneous but within budget — a fine decision.", "why_ru": "Спонтанно, но в рамках бюджета — это нормальное решение.", "label_en": "Friends invited you to the cinema and there''s still entertainment money in your budget", "label_ru": "Друзья позвали в кино, и деньги на развлечения в бюджете ещё есть"}, {"key": "s7", "answer": "impulse", "why_en": "The decision was driven by an ad and urgency.", "why_ru": "Решение продиктовано рекламой и спешкой.", "label_en": "Bought cosmetics because an influencer said \\"link in bio, hurry\\"", "label_ru": "Купил косметику, потому что блогер сказал «ссылка в описании, успейте»"}, {"key": "s8", "answer": "planned", "why_en": "It passed the 48-hour rule and a budget check.", "why_ru": "Покупка прошла правило 48 часов и проверку бюджетом.", "label_en": "Wanted sneakers, waited two days, checked your budget and bought them", "label_ru": "Хотел кроссовки, подождал два дня, проверил бюджет и купил"}], "prompt_en": "Read the situations and decide which purchase is impulsive and which is considered.", "prompt_ru": "Прочитай ситуации и реши, какая покупка импульсивная, а какая обдуманная.", "sample_en": "Impulse: hoodie from a timer, keyring for delivery, sweets for a mood, cosmetics from an ad. Considered: headphones, notebooks, cinema within budget, sneakers after 48 hours.", "sample_ru": "Импульсивные: толстовка по таймеру, брелок ради доставки, сладкое из-за настроения, косметика по рекламе. Обдуманные: наушники, тетради, кино в рамках бюджета, кроссовки после 48 часов.", "categories": [{"key": "impulse", "label_en": "Impulse", "label_ru": "Импульсивная"}, {"key": "planned", "label_en": "Considered", "label_ru": "Обдуманная"}], "criteria_en": ["You look at why something was bought, not its price", "You can tell spontaneous spending within budget from an impulse", "You recognise marketing tricks: timers, delivery thresholds, influencer ads"], "criteria_ru": ["Ты смотришь на причину покупки, а не на её цену", "Ты отличаешь спонтанную трату в рамках бюджета от импульса", "Ты узнаёшь маркетинговые приёмы: таймер, порог доставки, рекламу блогера"]}'::jsonb,
'## «Я зашёл только за водой…»

Знакомо? Ты заходишь в магазин за бутылкой воды за 250 ₸, а выходишь с чипсами, шоколадкой и напитком со скидкой — и оставляешь 1 600 ₸. Или смотришь видео блогера и через пять минут уже оформляешь заказ на маркетплейсе. Такие покупки называются **импульсивными**.

Импульсивная покупка — это покупка, сделанная под влиянием момента, без плана и без размышлений. Одна такая покупка — не беда. Но именно они чаще всего ломают бюджет, который ты старательно составил. В этом уроке разберёмся, почему они случаются и что с этим делать.

## Почему мозг хочет купить прямо сейчас

Импульсивные покупки — не признак слабого характера. Так устроен мозг у всех людей:

- **Награда сейчас кажется важнее награды потом.** Шоколадка сегодня ощущается сильнее, чем наушники через три месяца.
- **Эмоции принимают решения быстрее логики.** Скука, усталость, плохое настроение или, наоборот, радость часто заканчиваются покупкой.
- **Мы не хотим упустить выгоду.** Фраза «скидка только сегодня» вызывает страх потерять деньги, хотя на самом деле ты их тратишь.
- **Мы смотрим на других.** Если друзья купили что-то, хочется то же самое.

## Как тебя подталкивают купить

Магазины и приложения хорошо знают об этих особенностях и используют их:

| Приём | Как выглядит | На что рассчитан |
|---|---|---|
| Товары у кассы | Жвачки, шоколад, напитки рядом с очередью | У тебя есть время скучать и захотеть |
| Таймер акции | «До конца скидки 02:14:59» | Спешка мешает подумать |
| «Осталось 2 штуки» | Надпись в карточке товара | Страх не успеть |
| Бесплатная доставка от суммы | «Добавьте товаров ещё на 1 200 ₸» | Ты купишь лишнее, чтобы «сэкономить» |
| «Купи сейчас, плати потом» | Рассрочка в один клик | Трата не ощущается сразу |
| Реклама у блогеров | «Моя любимая вещь, ссылка в описании» | Доверие к человеку переносится на товар |

**Пример с доставкой.** Айда заказывает чехол за 3 800 ₸. Доставка стоит 600 ₸, но станет бесплатной, если заказ будет от 5 000 ₸. Айда добавляет попсокет за 1 400 ₸, чтобы «не платить за доставку». Итог: она заплатила 5 200 ₸ вместо 4 400 ₸ — на 800 ₸ больше, и теперь у неё есть попсокет, который ей не был нужен.

## Сколько стоят импульсивные покупки

Поодиночке они небольшие, поэтому их и не замечают. Посчитаем типичную неделю Ерасыла:

| Импульсивная покупка | Цена |
|---|---|
| Напиток и батончик у кассы (3 раза) | 3 × 700 = 2 100 ₸ |
| Скин по «акции» | 1 900 ₸ |
| Брелок, который показал блогер | 1 500 ₸ |
| **Итого за неделю** | **5 500 ₸** |

За месяц: 5 500 × 4 = 22 000 ₸. За год: 22 000 × 12 = 264 000 ₸. Это стоимость хорошего ноутбука — потраченная на вещи, о которых Ерасыл через неделю уже не помнит.

## Как защитить свой бюджет

Бороться с импульсами силой воли трудно. Гораздо лучше работают **правила, придуманные заранее**:

1. **Правило 48 часов** (из Модуля 1). Хочешь незапланированную вещь — подожди два дня.
2. **Список покупок.** Идёшь в магазин — знаешь, что купить. Всё, чего нет в списке, проходит через правило 48 часов.
3. **Деньги на мелочи — лимитом.** Например, 1 500 ₸ в неделю на спонтанные покупки. В пределах лимита можно всё, сверх — нет.
4. **Убери сохранённую карту из приложений.** Лишний шаг при оплате даёт секунду подумать.
5. **Отпишись от рассылок и уведомлений магазинов.** Меньше соблазнов — меньше покупок.
6. **Задай себе один вопрос:** «Если бы скидки не было, купил бы я это за полную цену?» Если нет — скидка тебя не экономит, а заставляет тратить.

> Покупка со скидкой 50% — это не «экономия половины», если вещь тебе не нужна. Это трата половины.

## Импульс или спонтанность?

Не каждая незапланированная трата плоха. Если друзья внезапно позвали в кино, а у тебя в бюджете есть деньги на развлечения, — это нормальное решение. Проблема не в спонтанности, а в тратах, которые **выходят за рамки бюджета** или о которых ты потом жалеешь. Хороший тест: через неделю ты рад этой покупке или жалеешь о ней?

## Частые ошибки подростков

- **Считать скидку экономией**, даже если вещь не нужна.
- **Добавлять товары ради бесплатной доставки** и платить в итоге больше.
- **Покупать, чтобы улучшить настроение.** Радость от такой покупки быстро проходит, а деньги не возвращаются.
- **Оформлять «купи сейчас, плати потом»** на спонтанные покупки — и потом платить за вещи, которые уже не радуют.

## Практическое задание

Во вкладке «Упражнение» прочитай восемь ситуаций и реши, какая покупка импульсивная, а какая обдуманная.

## Итог

Импульсивная покупка — это трата под влиянием момента, без плана. Они случаются у всех, потому что мозг ценит награду сейчас, поддаётся эмоциям и боится упустить выгоду. Магазины используют это: товары у кассы, таймеры, «осталось 2 штуки», порог бесплатной доставки. Мелкие импульсивные траты за год складываются в сотни тысяч тенге. Защита — правила, придуманные заранее: 48 часов, список, лимит на мелочи и вопрос «купил бы я это без скидки?».

## Словарь

- **Импульсивная покупка** — покупка, сделанная под влиянием момента, без плана.
- **Обдуманная покупка** — покупка, которая есть в плане или прошла проверку временем.
- **Порог бесплатной доставки** — минимальная сумма заказа, при которой доставка не оплачивается.
- **«Купи сейчас, плати потом»** — рассрочка, при которой товар получают сразу, а платят частями.
- **Лимит** — заранее установленная максимальная сумма на какие-то траты.',
'## "I only went in for water…"

Sound familiar? You go into a shop for a 250 ₸ bottle of water and come out with chips, a chocolate bar and a discounted drink — having spent 1,600 ₸. Or you watch an influencer''s video and five minutes later you''re checking out on a marketplace. Purchases like these are called **impulse purchases**.

An impulse purchase is one made in the moment, without a plan and without thinking it over. One impulse buy is no disaster. But they''re the thing that most often breaks a budget you carefully built. In this lesson we''ll look at why they happen and what to do about them.

## Why your brain wants to buy right now

Impulse buying isn''t a sign of weak character. Every human brain works this way:

- **A reward now feels bigger than a reward later.** A chocolate bar today feels stronger than headphones in three months.
- **Emotions decide faster than logic.** Boredom, tiredness, a bad mood — or happiness — often end in a purchase.
- **We hate missing a deal.** "Sale ends today" triggers a fear of losing money, even though you''re actually spending it.
- **We copy others.** If friends bought something, we want it too.

## How you''re nudged to buy

Shops and apps know all this and use it:

| Trick | What it looks like | What it relies on |
|---|---|---|
| Items by the till | Gum, chocolate and drinks next to the queue | You have time to get bored and want something |
| Sale timer | "Sale ends in 02:14:59" | Rushing stops you thinking |
| "Only 2 left" | A label on the product page | Fear of missing out |
| Free delivery over a threshold | "Add 1,200 ₸ more for free delivery" | You buy extra to "save" |
| "Buy now, pay later" | One-click instalments | The cost isn''t felt straight away |
| Influencer ads | "My favourite thing, link in bio" | Trust in the person transfers to the product |

**The delivery example.** Aida orders a phone case for 3,800 ₸. Delivery costs 600 ₸ but becomes free on orders over 5,000 ₸. Aida adds a 1,400 ₸ pop socket so she "doesn''t pay for delivery." Result: she paid 5,200 ₸ instead of 4,400 ₸ — 800 ₸ more — and now owns a pop socket she didn''t need.

## What impulse buys really cost

Individually they''re small, which is why nobody notices them. Let''s add up a typical week for Yerasyl:

| Impulse purchase | Price |
|---|---|
| Drink and snack bar at the till (3 times) | 3 × 700 = 2,100 ₸ |
| A skin "on sale" | 1,900 ₸ |
| A keyring an influencer showed | 1,500 ₸ |
| **Total for the week** | **5,500 ₸** |

Per month: 5,500 × 4 = 22,000 ₸. Per year: 22,000 × 12 = 264,000 ₸. That''s the price of a good laptop — spent on things Yerasyl won''t even remember a week later.

## How to protect your budget

Fighting impulses with willpower is hard. **Rules set in advance** work much better:

1. **The 48-hour rule** (from Module 1). Want something unplanned? Wait two days.
2. **A shopping list.** When you go to the shop, you know what you''re buying. Anything not on the list goes through the 48-hour rule.
3. **A limit for small treats.** For example, 1,500 ₸ a week for spontaneous buys. Anything within the limit is fine; beyond it, no.
4. **Remove saved cards from apps.** An extra step at checkout gives you a second to think.
5. **Unsubscribe from shop emails and notifications.** Fewer temptations, fewer purchases.
6. **Ask yourself one question:** "If there were no discount, would I buy this at full price?" If not, the discount isn''t saving you money — it''s making you spend it.

> Buying something at 50% off isn''t "saving half" if you don''t need it. It''s spending half.

## Impulse or spontaneity?

Not every unplanned expense is bad. If friends suddenly invite you to the cinema and you have entertainment money in your budget, that''s a perfectly fine decision. The problem isn''t spontaneity; it''s spending that **goes beyond your budget** or that you regret later. A good test: a week from now, will you be glad you bought it, or sorry?

## Common mistakes teens make

- **Treating a discount as savings**, even when you don''t need the item.
- **Adding items for free delivery** and paying more overall.
- **Shopping to cheer yourself up.** The happy feeling fades fast; the money doesn''t come back.
- **Using "buy now, pay later" for spontaneous purchases** — and then paying for things that no longer make you happy.

## Practical exercise

In the "Exercise" tab, read eight situations and decide which purchases are impulsive and which are well thought out.

## Summary

An impulse purchase is spending in the moment, without a plan. Everyone does it, because the brain values rewards now, gives in to emotions and fears missing a deal. Shops use this: items by the till, timers, "only 2 left," free-delivery thresholds. Small impulse buys add up to hundreds of thousands of tenge a year. The defence is rules set in advance: 48 hours, a list, a limit for small treats, and the question "would I buy this without the discount?"

## Glossary

- **Impulse purchase** — a purchase made in the moment, without a plan.
- **Considered purchase** — a purchase that''s in your plan or has passed the test of time.
- **Free-delivery threshold** — the minimum order value at which delivery is free.
- **"Buy now, pay later"** — instalments where you get the item now and pay in parts.
- **Limit** — a maximum amount set in advance for certain spending.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (6, 2, 3, 'Учёт расходов', 'Tracking Your Expenses', 'Зачем записывать расходы, какие способы учёта бывают, как делить траты на категории и что делать с цифрами в конце месяца.', 'Why record your spending, which tracking methods exist, how to sort spending into categories, and what to do with the numbers at month-end.', 12, true, E'{"kind": "classify", "items": [{"key": "t1", "answer": "transport", "why_en": "A public transport ride.", "why_ru": "Поездка на общественном транспорте.", "label_en": "Bus, 200 ₸", "label_ru": "Автобус, 200 ₸"}, {"key": "t2", "answer": "food", "why_en": "Eating out.", "why_ru": "Еда вне дома.", "label_en": "Shawarma after practice, 1,800 ₸", "label_ru": "Шаурма после тренировки, 1 800 ₸"}, {"key": "t3", "answer": "subs", "why_en": "A regular monthly subscription.", "why_ru": "Регулярная ежемесячная подписка.", "label_en": "Music service, 1,490 ₸ a month", "label_ru": "Музыкальный сервис, 1 490 ₸ в месяц"}, {"key": "t4", "answer": "fun", "why_en": "Entertainment.", "why_ru": "Развлечение.", "label_en": "Cinema ticket, 2,500 ₸", "label_ru": "Билет в кино, 2 500 ₸"}, {"key": "t5", "answer": "transport", "why_en": "A taxi is transport too, even if it''s partly a want.", "why_ru": "Такси — тоже транспорт, даже если это частично желание.", "label_en": "Taxi home, 1,400 ₸", "label_ru": "Такси до дома, 1 400 ₸"}, {"key": "t6", "answer": "subs", "why_en": "Paying for your phone plan.", "why_ru": "Оплата связи.", "label_en": "Mobile top-up, 2,500 ₸", "label_ru": "Пополнение мобильного баланса, 2 500 ₸"}, {"key": "t7", "answer": "food", "why_en": "A snack counts as food.", "why_ru": "Перекус — это еда.", "label_en": "Water and a snack bar near school, 650 ₸", "label_ru": "Вода и батончик в магазине у школы, 650 ₸"}, {"key": "t8", "answer": "fun", "why_en": "Spending on a game is fun, not a subscription: it''s one-off.", "why_ru": "Трата на игру — развлечение, а не подписка: она разовая.", "label_en": "In-game currency, 3,000 ₸", "label_ru": "Игровая валюта, 3 000 ₸"}, {"key": "t9", "answer": "food", "why_en": "Even though it''s time with friends, the money went on food.", "why_ru": "Хоть это и встреча с друзьями, трата — на еду.", "label_en": "Pizza delivery with friends, 2,200 ₸", "label_ru": "Доставка пиццы с друзьями, 2 200 ₸"}, {"key": "t10", "answer": "subs", "why_en": "A monthly subscription.", "why_ru": "Ежемесячная подписка.", "label_en": "Video streaming, 1,990 ₸ a month", "label_ru": "Видеосервис, 1 990 ₸ в месяц"}], "prompt_en": "These are transactions from a teen''s bank app. Sort each into a category, then press \\"Check\\".", "prompt_ru": "Это операции из банковского приложения подростка. Распредели каждую по категориям, затем нажми «Проверить».", "sample_en": "Food: shawarma, water and snack bar, pizza (4,650 ₸). Transport: bus, taxi (1,600 ₸). Fun: cinema, in-game currency (5,500 ₸). Phone & subs: music, mobile top-up, video (5,980 ₸).", "sample_ru": "Еда: шаурма, вода и батончик, пицца (4 650 ₸). Транспорт: автобус, такси (1 600 ₸). Развлечения: кино, игровая валюта (5 500 ₸). Связь и подписки: музыка, мобильный баланс, видео (5 980 ₸).", "categories": [{"key": "food", "label_en": "Food", "label_ru": "Еда"}, {"key": "transport", "label_en": "Transport", "label_ru": "Транспорт"}, {"key": "fun", "label_en": "Fun", "label_ru": "Развлечения"}, {"key": "subs", "label_en": "Phone & subs", "label_ru": "Связь и подписки"}], "criteria_en": ["You categorise by what the money was spent on, not the occasion", "You can tell regular subscriptions from one-off purchases", "You can name the most expensive category in this list"], "criteria_ru": ["Ты относишь трату к категории по тому, на что потрачены деньги, а не по поводу", "Ты отличаешь регулярные подписки от разовых покупок", "Ты можешь назвать самую дорогую категорию в этом списке"]}'::jsonb,
'## То, что не измерено, нельзя улучшить

Представь спортсмена, который хочет бегать быстрее, но никогда не засекает время. Он не знает, стал ли быстрее, и не понимает, что именно менять. С деньгами то же самое. Бюджет — это план, а **учёт расходов** — это секундомер. Без него ты не узнаешь, следуешь ли плану, и не увидишь, куда на самом деле уходят деньги.

Хорошая новость: учёт не требует много времени. Достаточно пары минут в день, а результат обычно удивляет уже через месяц.

## Зачем записывать расходы

Учёт даёт три вещи:

- **Честную картину.** Люди почти всегда недооценивают свои мелкие траты. Кажется, что на перекусы уходит «тысячи три», а на деле — восемь.
- **Возможность вовремя остановиться.** Если к 15 числу ты уже потратил 80% бюджета на развлечения, можно замедлиться.
- **Данные для следующего бюджета.** Реальные цифры помогают составить план, который можно выполнить.

## Способы учёта

| Способ | Плюсы | Минусы |
|---|---|---|
| Блокнот или заметки в телефоне | Просто, бесплатно | Нужно самому считать итоги |
| Таблица | Суммы считаются автоматически | Надо не забывать заполнять |
| История операций в банковском приложении | Платежи картой записываются сами | Наличные не видны, категории бывают неточными |
| Приложение для учёта | Категории, графики, напоминания | Нужно вносить траты вручную |

Лучший способ — тот, которым ты будешь пользоваться. Часто удобно сочетать: брать платежи картой из истории банка и дописывать наличные вручную. В TeenFin скоро появится трекер расходов в разделе «Инструменты».

## Категории: как сделать цифры полезными

Длинный список из сорока трат ничего не говорит. Полезным его делают **категории** — группы похожих расходов. Для подростка обычно хватает пяти–шести:

- **Еда** — перекусы, напитки, обеды, доставка.
- **Транспорт** — автобус, метро, такси, самокат.
- **Развлечения** — кино, игры, боулинг, концерты.
- **Связь и подписки** — мобильный тариф, музыка, видео, облако.
- **Покупки** — одежда, аксессуары, косметика.
- **Учёба** — тетради, книги, курсы.

**Пример.** Алия записывала траты две недели. Вот что получилось после группировки:

| Категория | За 2 недели | Прогноз на месяц (× 2) |
|---|---|---|
| Еда | 6 400 ₸ | 12 800 ₸ |
| Транспорт | 4 400 ₸ | 8 800 ₸ |
| Развлечения | 2 500 ₸ | 5 000 ₸ |
| Связь и подписки | 4 000 ₸ | 4 000 ₸ |
| **Итого** | **17 300 ₸** | **30 600 ₸** |

Обрати внимание: подписки не умножаются на два — они списываются один раз в месяц. А ещё Алия увидела главное: еда — её самая большая статья, и при доходе 25 000 ₸ она идёт к дефициту: 25 000 − 30 600 = −5 600 ₸.

## План против факта

В конце месяца самое интересное — сравнить план с фактом. Для каждой категории считается **отклонение**:

**Отклонение = Факт − План**

Положительное отклонение значит перерасход, отрицательное — экономию. Если Алия запланировала на еду 9 000 ₸, а потратила 12 800 ₸, отклонение +3 800 ₸. Если делить на план, выйдет 3 800 ÷ 9 000 ≈ 42% — серьёзное превышение.

После такого сравнения есть два честных варианта: или менять привычки (брать еду из дома), или менять план (увеличить статью «еда» за счёт развлечений). Правильный выбор зависит от того, что для тебя важнее.

## Как не бросить учёт

- **Записывай сразу** — прямо у кассы или вечером в одно и то же время. Через три дня ты уже не вспомнишь, на что потратил 700 ₸.
- **Начни с двух недель.** Это понятная цель, а данных уже хватит для выводов.
- **Не стыди себя за цифры.** Учёт нужен, чтобы увидеть правду, а не чтобы чувствовать вину.

## Частые ошибки подростков

- **Не записывать «мелочь».** Именно мелкие траты чаще всего и съедают бюджет.
- **Слишком много категорий.** Двадцать категорий запутывают; пяти–шести достаточно.
- **Забывать про наличные** при учёте по истории банка.
- **Считать, но не делать выводов.** Смысл учёта — в решении, которое ты принимаешь после.

## Практическое задание

Во вкладке «Упражнение» перед тобой список трат подростка из банковского приложения. Распредели каждую трату по категориям и проверь себя.

## Итог

Учёт расходов — это секундомер для бюджета: он показывает, куда на самом деле уходят деньги. Вести его можно в заметках, таблице, по истории банка или в приложении. Траты стоит делить на 5–6 категорий, а в конце месяца сравнивать факт с планом: Отклонение = Факт − План. По итогам либо меняют привычки, либо меняют план. И самое важное — записывать сразу и не пропускать мелочи.

## Словарь

- **Учёт расходов** — запись всех трат за определённый период.
- **Категория** — группа похожих расходов.
- **История операций** — список платежей и переводов в банковском приложении.
- **Отклонение** — разница между фактом и планом.
- **Перерасход** — ситуация, когда потрачено больше, чем запланировано.
- **Прогноз** — оценка будущих трат по уже известным данным.',
'## You can''t improve what you don''t measure

Imagine an athlete who wants to run faster but never times himself. He doesn''t know whether he''s improving, or what to change. Money works the same way. A budget is the plan, and **expense tracking** is the stopwatch. Without it you won''t know whether you''re sticking to the plan, or see where your money really goes.

The good news: tracking doesn''t take much time. A couple of minutes a day is enough, and the results usually surprise people within a month.

## Why record your spending

Tracking gives you three things:

- **An honest picture.** People almost always underestimate their small spending. It feels like snacks cost "about three thousand," when in fact it''s eight.
- **A chance to stop in time.** If by the 15th you''ve already spent 80% of your fun budget, you can slow down.
- **Data for next month''s budget.** Real numbers help you write a plan you can actually stick to.

## Ways to track

| Method | Pros | Cons |
|---|---|---|
| Notebook or phone notes | Simple, free | You total things up yourself |
| Spreadsheet | Totals calculate automatically | You have to remember to fill it in |
| Bank app transaction history | Card payments are recorded automatically | Cash isn''t shown; categories can be wrong |
| Expense-tracking app | Categories, charts, reminders | You enter spending by hand |

The best method is the one you''ll actually use. A combination often works well: take card payments from your bank history and add cash by hand. TeenFin will soon have an expense tracker in its Tools section.

## Categories: making the numbers useful

A long list of forty purchases tells you nothing. What makes it useful is **categories** — groups of similar spending. Five or six are usually enough for a teenager:

- **Food** — snacks, drinks, lunches, delivery.
- **Transport** — bus, metro, taxi, scooter.
- **Entertainment** — cinema, games, bowling, concerts.
- **Phone and subscriptions** — mobile plan, music, video, cloud storage.
- **Shopping** — clothes, accessories, cosmetics.
- **Study** — notebooks, books, courses.

**Example.** Aliya tracked her spending for two weeks. Here''s what she found after grouping it:

| Category | 2 weeks | Monthly forecast (× 2) |
|---|---|---|
| Food | 6,400 ₸ | 12,800 ₸ |
| Transport | 4,400 ₸ | 8,800 ₸ |
| Entertainment | 2,500 ₸ | 5,000 ₸ |
| Phone and subscriptions | 4,000 ₸ | 4,000 ₸ |
| **Total** | **17,300 ₸** | **30,600 ₸** |

Note: subscriptions aren''t doubled — they''re charged once a month. And Aliya spotted the key point: food is her biggest category, and with 25,000 ₸ of income she''s heading for a deficit: 25,000 − 30,600 = −5,600 ₸.

## Plan versus actual

The most interesting part comes at the end of the month: comparing the plan with what actually happened. For each category you calculate the **variance**:

**Variance = Actual − Plan**

A positive variance means overspending; a negative one means you saved. If Aliya planned 9,000 ₸ for food and spent 12,800 ₸, her variance is +3,800 ₸. Divided by the plan, that''s 3,800 ÷ 9,000 ≈ 42% — a serious overspend.

After a comparison like this there are two honest options: change your habits (bring food from home) or change the plan (grow the "food" category at the expense of entertainment). The right choice depends on what matters more to you.

## How not to give up on tracking

- **Record it straight away** — right at the till or at the same time every evening. In three days you won''t remember what you spent 700 ₸ on.
- **Start with two weeks.** It''s a clear goal, and it''s already enough data to draw conclusions.
- **Don''t beat yourself up about the numbers.** Tracking is about seeing the truth, not feeling guilty.

## Common mistakes teens make

- **Not recording "small change."** Small purchases are exactly what usually eats a budget.
- **Too many categories.** Twenty categories get confusing; five or six are enough.
- **Forgetting cash** when tracking from bank history.
- **Counting but not concluding.** The point of tracking is the decision you make afterwards.

## Practical exercise

In the "Exercise" tab you''ll see a teen''s purchases from a bank app. Sort each one into a category and check yourself.

## Summary

Expense tracking is your budget''s stopwatch: it shows where your money really goes. You can track in notes, a spreadsheet, your bank history or an app. Group spending into 5–6 categories, and at the end of the month compare actual with plan: Variance = Actual − Plan. Then either change your habits or change the plan. Most importantly, record things straight away and don''t skip small amounts.

## Glossary

- **Expense tracking** — recording all your spending over a period.
- **Category** — a group of similar expenses.
- **Transaction history** — the list of payments and transfers in a bank app.
- **Variance** — the difference between actual and plan.
- **Overspending** — spending more than planned.
- **Forecast** — an estimate of future spending based on data you already have.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (7, 2, 2, 'Правило 50/30/20', 'The 50/30/20 Rule', 'Простое правило распределения денег: 50% на нужное, 30% на желания, 20% в накопления. Как его посчитать и как приспособить под себя.', 'A simple way to split money: 50% for needs, 30% for wants, 20% for savings. How to calculate it and adapt it to your life.', 12, true, E'{"calc": "rule503020", "kind": "form", "fields": [{"key": "income", "type": "number", "label_en": "Monthly income, ₸", "label_ru": "Доход за месяц, ₸"}, {"key": "needs", "type": "number", "label_en": "Needs, ₸", "label_ru": "Потребности, ₸"}, {"key": "wants", "type": "number", "label_en": "Wants, ₸", "label_ru": "Желания, ₸"}, {"key": "savings", "type": "number", "label_en": "Savings, ₸", "label_ru": "Накопления, ₸"}, {"key": "plan", "type": "textarea", "label_en": "Which ratio suits me, and why?", "label_ru": "Какое соотношение подходит именно мне и почему?"}], "prompt_en": "Enter your monthly income and how much you really spend in each bucket. The app will compare it with the 50/30/20 rule.", "prompt_ru": "Введи свой месячный доход и сколько ты реально тратишь в каждой корзине. Приложение сравнит это с правилом 50/30/20.", "sample_en": "Income 15,000 ₸. By the rule: 7,500 / 4,500 / 3,000. Actual: needs 4,000, wants 9,000, savings 2,000. My parents pay for transport, so 30/40/30 suits me: I''ll cut wants to 6,000 ₸ and save 4,500 ₸.", "sample_ru": "Доход 15 000 ₸. По правилу: 7 500 / 4 500 / 3 000. Факт: потребности 4 000, желания 9 000, накопления 2 000. Проезд оплачивают родители, поэтому мне подходит 30/40/30: уменьшу желания до 6 000 ₸ и буду откладывать 4 500 ₸.", "criteria_en": ["Amounts are sorted honestly: expensive versions of needs are partly in \\"wants\\"", "You found the bucket with the biggest variance", "Your chosen ratio is explained and includes savings"], "criteria_ru": ["Суммы распределены по корзинам честно: дорогие версии потребностей частично в «желаниях»", "Ты нашёл корзину с самым большим отклонением", "Выбранное соотношение объяснено и в нём есть накопления"]}'::jsonb,
'## Правило, которое делает бюджет простым

В прошлом уроке ты составлял бюджет по статьям. Но часто возникает вопрос: а сколько вообще нормально тратить на развлечения? А сколько откладывать? Для таких вопросов есть простое и популярное правило — **50/30/20**. Его придумали для взрослых, но оно отлично работает и с карманными деньгами. Главное его достоинство: не нужно десятка статей, достаточно трёх корзин.

## Три корзины

Правило делит доход на три части:

| Корзина | Доля | Что туда входит |
|---|---|---|
| Потребности | 50% | Проезд, школьные обеды, связь, нужные учебные вещи |
| Желания | 30% | Кино, кафе с друзьями, игры, подписки, модные вещи |
| Накопления | 20% | Деньги на цели и подушку безопасности |

Разницу между потребностями и желаниями ты уже знаешь из Модуля 1. Важно помнить: если ты покупаешь потребность в дорогом варианте, разница в цене относится к желаниям. Такси вместо автобуса — это 200 ₸ потребности и 1 300 ₸ желания.

## Считаем по правилу

Расчёт очень простой: доход умножается на 0,5, 0,3 и 0,2.

**Пример 1.** У Аружан 30 000 ₸ в месяц.

- Потребности: 30 000 × 0,5 = 15 000 ₸
- Желания: 30 000 × 0,3 = 9 000 ₸
- Накопления: 30 000 × 0,2 = 6 000 ₸

Проверка: 15 000 + 9 000 + 6 000 = 30 000 ₸.

**Пример 2.** У Данияра 15 000 ₸. По правилу: 7 500 ₸ на нужное, 4 500 ₸ на желания, 3 000 ₸ в накопления. Если он будет откладывать 3 000 ₸ каждый месяц, за год накопится 3 000 × 12 = 36 000 ₸ — хватит на хорошие наушники.

## Сравниваем с реальностью

Правило полезно и как диагностика. Посмотрим на реальные траты Аружан за октябрь:

| Корзина | По правилу | Факт | Разница |
|---|---|---|---|
| Потребности | 15 000 ₸ | 13 500 ₸ | −1 500 ₸ |
| Желания | 9 000 ₸ | 15 000 ₸ | +6 000 ₸ |
| Накопления | 6 000 ₸ | 1 500 ₸ | −4 500 ₸ |

Сразу видно: проблема не в потребностях, а в желаниях. Они «съели» почти все накопления. Аружан не нужно отказываться от всего приятного — достаточно сдвинуться к 9 000 ₸ на желания, и накопления вырастут в четыре раза.

## Правило можно приспособить

50/30/20 — это ориентир, а не закон. У подростка ситуация часто отличается от взрослой:

- **Родители оплачивают почти все потребности.** Тогда можно использовать, например, 20/40/40: 20% на нужное, 40% на желания и 40% в накопления. В подростковом возрасте копить большую долю проще, чем когда-либо потом.
- **На нужное уходит больше половины.** Например, если дорога до школы длинная. Тогда разумно 60/20/20: желания уменьшаются, а накопления остаются.
- **Есть большая цель с сроком.** На пару месяцев можно перейти на 50/20/30, чтобы ускориться.

Важно не точное соотношение, а принцип: **накопления есть всегда, а желания имеют границу**.

**Пример 3.** Мади получает 10 000 ₸, а проезд и обеды оплачивают родители. Он выбирает 20/40/40: 2 000 ₸ на мобильную связь, 4 000 ₸ на развлечения, 4 000 ₸ в копилку. За полгода у него 24 000 ₸.

## Как применять правило на практике

1. В день получения денег **сразу** переведи 20% на отдельный накопительный счёт или в конверт — приём «сначала заплати себе».
2. Посчитай, сколько стоят твои потребности за месяц.
3. Остаток — это твои деньги на желания. Раздели его на недели, чтобы не потратить всё в первые дни: 9 000 ₸ ÷ 4 = 2 250 ₸ в неделю.
4. В конце месяца сравни факт с правилом.

## Частые ошибки подростков

- **Считать желания потребностями**, чтобы корзина «желания» выглядела меньше. Так правило перестаёт работать.
- **Откладывать в конце месяца.** 20% из остатка обычно превращаются в 0%.
- **Воспринимать правило как закон** и бросать бюджет, если не получается ровно 50/30/20.
- **Тратить весь «бюджет желаний» в первую неделю** и оставаться без денег до конца месяца.

## Практическое задание

Во вкладке «Упражнение» введи свой месячный доход и свои реальные траты по трём корзинам. Приложение покажет, сколько должно быть по правилу 50/30/20 и где ты отклоняешься.

## Итог

Правило 50/30/20 делит доход на три корзины: 50% на потребности, 30% на желания и 20% в накопления. Расчёт простой: доход умножается на 0,5, 0,3 и 0,2. Правило помогает и планировать, и находить проблемы в тратах. Это ориентир: его можно приспособить, например до 20/40/40, если потребности оплачивают родители. Главное — накопления есть всегда, а желания имеют границу.

## Словарь

- **Правило 50/30/20** — способ распределить доход: 50% на потребности, 30% на желания, 20% в накопления.
- **Доля (процент)** — часть от целого; 20% от 15 000 ₸ — это 3 000 ₸.
- **Корзина** — группа расходов с одной целью.
- **Отклонение** — разница между планом и фактом.
- **Накопительный счёт** — отдельный счёт для денег, которые ты не тратишь.',
'## A rule that makes budgeting simple

In the last lesson you built a budget category by category. But a question often comes up: how much is it actually okay to spend on fun? And how much should you save? There''s a simple, popular rule for this — **50/30/20**. It was designed for adults, but it works just as well with pocket money. Its big advantage: you don''t need a dozen categories, just three buckets.

## Three buckets

The rule splits income into three parts:

| Bucket | Share | What goes in |
|---|---|---|
| Needs | 50% | Bus fares, school lunches, phone plan, school supplies you need |
| Wants | 30% | Cinema, cafés with friends, games, subscriptions, fashion |
| Savings | 20% | Money for goals and an emergency fund |

You already know the difference between needs and wants from Module 1. Remember: when you buy the expensive version of a need, the price difference counts as a want. A taxi instead of the bus is 200 ₸ of need and 1,300 ₸ of want.

## Calculating with the rule

The maths is simple: multiply your income by 0.5, 0.3 and 0.2.

**Example 1.** Aruzhan gets 30,000 ₸ a month.

- Needs: 30,000 × 0.5 = 15,000 ₸
- Wants: 30,000 × 0.3 = 9,000 ₸
- Savings: 30,000 × 0.2 = 6,000 ₸

Check: 15,000 + 9,000 + 6,000 = 30,000 ₸.

**Example 2.** Daniyar gets 15,000 ₸. By the rule: 7,500 ₸ for needs, 4,500 ₸ for wants, 3,000 ₸ for savings. If he saves 3,000 ₸ every month, in a year he''ll have 3,000 × 12 = 36,000 ₸ — enough for good headphones.

## Comparing with reality

The rule is also useful as a check-up. Let''s look at Aruzhan''s real spending in October:

| Bucket | By the rule | Actual | Difference |
|---|---|---|---|
| Needs | 15,000 ₸ | 13,500 ₸ | −1,500 ₸ |
| Wants | 9,000 ₸ | 15,000 ₸ | +6,000 ₸ |
| Savings | 6,000 ₸ | 1,500 ₸ | −4,500 ₸ |

The problem is obvious: it isn''t needs, it''s wants. They "ate" almost all of her savings. Aruzhan doesn''t have to give up everything fun — if she moves toward 9,000 ₸ on wants, her savings will grow fourfold.

## You can adapt the rule

50/30/20 is a guide, not a law. A teenager''s situation is often different from an adult''s:

- **Parents pay for almost all your needs.** Then you might use 20/40/40: 20% on needs, 40% on wants and 40% on savings. As a teen it''s easier to save a large share than it ever will be later.
- **Needs take more than half.** For example, if your journey to school is long. Then 60/20/20 makes sense: wants shrink, savings stay.
- **You have a big goal with a deadline.** For a couple of months you can switch to 50/20/30 to get there faster.

The exact ratio matters less than the principle: **there are always savings, and wants have a limit**.

**Example 3.** Madi gets 10,000 ₸, and his parents pay for bus fares and lunches. He chooses 20/40/40: 2,000 ₸ for his phone plan, 4,000 ₸ for fun, 4,000 ₸ into his piggy bank. After six months he has 24,000 ₸.

## Using the rule in practice

1. On the day you get money, **immediately** move 20% to a separate savings account or envelope — "pay yourself first."
2. Work out what your needs cost for the month.
3. What''s left is your money for wants. Split it by week so you don''t spend it all in the first few days: 9,000 ₸ ÷ 4 = 2,250 ₸ a week.
4. At the end of the month, compare what actually happened with the rule.

## Common mistakes teens make

- **Counting wants as needs** to make the "wants" bucket look smaller. Then the rule stops working.
- **Saving at the end of the month.** 20% of what''s left usually becomes 0%.
- **Treating the rule as a law** and giving up on budgeting if you can''t hit exactly 50/30/20.
- **Spending the whole "wants" budget in the first week** and being broke for the rest of the month.

## Practical exercise

In the "Exercise" tab, enter your monthly income and your real spending in each of the three buckets. The app will show what the 50/30/20 rule suggests and where you differ.

## Summary

The 50/30/20 rule splits income into three buckets: 50% for needs, 30% for wants and 20% for savings. The maths is simple: multiply income by 0.5, 0.3 and 0.2. The rule helps you plan and spot problems in your spending. It''s a guide you can adapt — for example to 20/40/40 if your parents cover your needs. The key idea: there are always savings, and wants have a limit.

## Glossary

- **50/30/20 rule** — a way to split income: 50% for needs, 30% for wants, 20% for savings.
- **Share (percentage)** — a part of a whole; 20% of 15,000 ₸ is 3,000 ₸.
- **Bucket** — a group of expenses with one purpose.
- **Variance** — the difference between the plan and what actually happened.
- **Savings account** — a separate account for money you don''t spend.') ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published, exercise, body_ru, body_en) VALUES (8, 2, 1, 'Что такое личный бюджет?', 'What Is a Personal Budget?', 'Что такое личный бюджет, чем план отличается от учёта, как составить бюджет на месяц за пять шагов и что делать, если он не сходится.', 'What a personal budget is, how a plan differs from tracking, how to build a monthly budget in five steps, and what to do when it doesn''t add up.', 12, true, E'{"calc": "balance", "kind": "form", "fields": [{"key": "inc_regular", "type": "number", "group": "income", "label_en": "Regular monthly income, ₸", "label_ru": "Регулярный доход за месяц, ₸"}, {"key": "exp_transport", "type": "number", "group": "expense", "label_en": "Transport, ₸", "label_ru": "Проезд, ₸"}, {"key": "exp_phone", "type": "number", "group": "expense", "label_en": "Phone and subscriptions, ₸", "label_ru": "Связь и подписки, ₸"}, {"key": "exp_food", "type": "number", "group": "expense", "label_en": "Eating out, ₸", "label_ru": "Еда вне дома, ₸"}, {"key": "exp_fun", "type": "number", "group": "expense", "label_en": "Entertainment, ₸", "label_ru": "Развлечения, ₸"}, {"key": "exp_buffer", "type": "number", "group": "expense", "label_en": "Buffer for the unexpected, ₸", "label_ru": "Буфер на непредвиденное, ₸"}, {"key": "exp_savings", "type": "number", "group": "expense", "label_en": "Savings, ₸", "label_ru": "Накопления, ₸"}, {"key": "note", "type": "textarea", "label_en": "If the budget doesn''t add up, what will I change?", "label_ru": "Если бюджет не сходится — что я изменю?"}], "prompt_en": "Build your budget for next month. Start with income, then plan spending and savings. The goal is a balance of zero or more.", "prompt_ru": "Составь бюджет на следующий месяц. Начни с дохода, затем запланируй расходы и накопления. Цель — чтобы баланс был не меньше нуля.", "sample_en": "Income 20,000 ₸. Transport 8,800, phone 2,500, eating out 3,000, entertainment 1,700, buffer 1,000, savings 3,000. Total 20,000 ₸, balance 0 — the budget adds up. If food costs more, I''ll cut entertainment.", "sample_ru": "Доход 20 000 ₸. Проезд 8 800, связь 2 500, еда вне дома 3 000, развлечения 1 700, буфер 1 000, накопления 3 000. Итого 20 000 ₸, баланс 0 — бюджет сходится. Если еда выйдет дороже, уменьшу развлечения.", "criteria_en": ["Only regular income is counted", "Savings are planned up front, not \\"from what''s left\\"", "There''s a small buffer and the balance is zero or more"], "criteria_ru": ["В доходе учтён только регулярный доход", "Накопления запланированы заранее, а не «из остатка»", "Есть небольшой буфер, а баланс не меньше нуля"]}'::jsonb,
'## Бюджет — это не про запреты

Слово «бюджет» многим кажется скучным: таблицы, ограничения, «нельзя это, нельзя то». На самом деле всё наоборот. Бюджет — это **план, который заранее отвечает на вопрос, куда пойдут твои деньги**. Когда такой план есть, ты тратишь спокойно: знаешь, что на проезд хватит, что на подарок другу отложено, и что 3 000 ₸ на кино можно потратить без чувства вины.

Без бюджета деньги решают сами: тратятся на то, что попалось на глаза. С бюджетом решаешь ты. В прошлом модуле ты научился считать доходы и расходы. Теперь сделаем следующий шаг — научимся планировать их **до** того, как деньги потрачены.

## Что такое личный бюджет

**Личный бюджет** — это план доходов и расходов на определённый период, чаще всего на месяц. В нём три части:

- **Ожидаемые доходы** — сколько денег ты получишь за месяц.
- **Запланированные расходы** — сколько и на что ты собираешься потратить.
- **Накопления** — сколько ты отложишь на цели и на непредвиденные случаи.

Хороший бюджет **сбалансирован**: запланированные расходы и накопления вместе не больше доходов.

**Доходы ≥ Расходы + Накопления**

## План и учёт — две половины бюджета

Люди часто путают две вещи:

| | План | Учёт |
|---|---|---|
| Когда | В начале месяца | В течение месяца |
| Вопрос | Сколько я собираюсь потратить? | Сколько я на самом деле потратил? |
| Пример | «На еду вне дома — 6 000 ₸» | «Уже потратил 4 800 ₸ за две недели» |

План без учёта — это просто мечта: ты не узнаешь, выполнил ли его. Учёт без плана — это просто история: ты видишь, куда ушли деньги, но уже поздно. Вместе они работают: в конце месяца ты сравниваешь план и факт и видишь, где ошибся.

## Составляем бюджет за пять шагов

Разберём на примере. **Нурлан, 15 лет**, получает 20 000 ₸ карманных денег в месяц и иногда 5 000 ₸ за помощь соседу с ремонтом компьютера. Он хочет накопить на наушники.

1. **Определи доход.** Считай только то, в чём уверен. Нурлан берёт 20 000 ₸. Деньги от соседа нерегулярные — если придут, пойдут в накопления.
2. **Запиши обязательные расходы.** Проезд: 22 учебных дня × 2 поездки × 200 ₸ = 8 800 ₸. Мобильная связь: 2 500 ₸.
3. **Реши, сколько откладывать.** Нурлан решает откладывать 3 000 ₸ — 15% дохода.
4. **Распредели остаток.** 20 000 − 8 800 − 2 500 − 3 000 = 5 700 ₸. Это деньги на еду вне дома, развлечения и мелкие покупки.
5. **Проверь баланс.** Расходы + накопления = 20 000 ₸. Бюджет сходится.

Итоговый план Нурлана:

| Статья | Сумма | Доля |
|---|---|---|
| Проезд | 8 800 ₸ | 44% |
| Связь | 2 500 ₸ | 12,5% |
| Еда вне дома | 3 500 ₸ | 17,5% |
| Развлечения | 2 200 ₸ | 11% |
| Накопления | 3 000 ₸ | 15% |
| **Итого** | **20 000 ₸** | **100%** |

## Что делать, если бюджет не сходится

Иногда на шаге 5 получается минус. Например, Камила получает 15 000 ₸, а только на проезд и обеды у неё уходит 14 000 ₸, и ещё хочется ходить с друзьями в кафе. Есть три способа:

- **Уменьшить переменные расходы.** Брать обед из дома два дня в неделю: 2 × 4 недели × 900 ₸ = 7 200 ₸ экономии в месяц.
- **Найти более дешёвый вариант.** Не кафе, а прогулка в парке и чай из термоса.
- **Увеличить доход.** Подработка на каникулах, продажа ненужных вещей.

Чего делать не стоит — закрывать дыру долгами у друзей каждый месяц. Это не решает проблему, а только откладывает её.

> Если бюджет не сходится, это не провал. Это самая полезная информация: ты узнал о проблеме до того, как деньги закончились.

## Буфер на непредвиденное

Даже лучший план не учитывает всё: сломались наушники, нужен подарок однокласснику, потерял проездной. Поэтому в бюджет полезно заложить небольшой **буфер** — 5–10% дохода на «всякое». Если месяц прошёл спокойно, буфер переходит в накопления.

**Пример.** При доходе 20 000 ₸ буфер 5% — это 1 000 ₸. Немного, но этого хватит, чтобы неожиданная трата не разрушила весь план.

## Частые ошибки подростков

- **Слишком строгий бюджет.** «Ноль на развлечения» не продержится и недели. Бюджет должен быть реалистичным.
- **Планировать нерегулярные деньги.** Строить бюджет на подарках, которых может не быть.
- **Составить план и забыть.** Без учёта в течение месяца план бесполезен.
- **Не пересматривать бюджет.** Если каждый месяц ты превышаешь статью «еда», возможно, её нужно увеличить, а другую уменьшить.
- **Ставить накопления последними.** То, что «останется», обычно равно нулю. Накопления лучше планировать сразу.

## Практическое задание

Во вкладке «Упражнение» составь свой бюджет на следующий месяц: впиши ожидаемый доход и запланированные суммы по статьям, включая накопления. Приложение покажет, сходится ли бюджет.

## Итог

Личный бюджет — это план доходов, расходов и накоплений на месяц. Он состоит из двух половин: плана в начале месяца и учёта в течение месяца. Составить бюджет можно за пять шагов: доход, обязательные расходы, накопления, распределение остатка, проверка баланса. Если бюджет не сходится, уменьшай переменные расходы, ищи дешёвые варианты или увеличивай доход, но не закрывай дыру долгами. И заложи небольшой буфер на непредвиденное.

## Словарь

- **Личный бюджет** — план доходов, расходов и накоплений на определённый период.
- **Сбалансированный бюджет** — бюджет, в котором расходы и накопления не превышают доходы.
- **Статья бюджета** — категория расходов, например «проезд» или «развлечения».
- **План** — запланированные суммы на месяц.
- **Факт (учёт)** — реально потраченные суммы.
- **Буфер** — небольшая сумма в бюджете на непредвиденные траты.',
'## A budget isn''t about saying no

To many people the word "budget" sounds boring: spreadsheets, limits, "can''t have this, can''t have that." In reality it''s the opposite. A budget is **a plan that decides in advance where your money will go**. With a plan you can spend calmly: you know your bus fare is covered, money for a friend''s gift is set aside, and you can spend 3,000 ₸ on the cinema without guilt.

Without a budget, money decides for itself and goes on whatever catches your eye. With a budget, you decide. In the last module you learned to count income and expenses. Now let''s take the next step and plan them **before** the money is spent.

## What a personal budget is

A **personal budget** is a plan of income and spending for a set period, usually a month. It has three parts:

- **Expected income** — how much money you''ll receive this month.
- **Planned expenses** — how much you intend to spend, and on what.
- **Savings** — how much you''ll put aside for goals and emergencies.

A good budget is **balanced**: planned expenses plus savings are no more than income.

**Income ≥ Expenses + Savings**

## Planning and tracking: two halves of a budget

People often mix up two things:

| | Plan | Tracking |
|---|---|---|
| When | At the start of the month | During the month |
| Question | How much do I intend to spend? | How much did I actually spend? |
| Example | "Eating out — 6,000 ₸" | "Already spent 4,800 ₸ in two weeks" |

A plan without tracking is just a wish: you''ll never know whether you stuck to it. Tracking without a plan is just history: you see where the money went, but too late. Together they work: at the end of the month you compare the plan with what really happened and see where you went off.

## Building a budget in five steps

Let''s use an example. **Nurlan, 15**, gets 20,000 ₸ of pocket money a month and sometimes 5,000 ₸ for helping a neighbour fix his computer. He wants to save for headphones.

1. **Work out your income.** Count only what you''re sure of. Nurlan uses 20,000 ₸. The neighbour''s money is irregular — if it comes, it goes to savings.
2. **List your essential costs.** Bus: 22 school days × 2 rides × 200 ₸ = 8,800 ₸. Phone plan: 2,500 ₸.
3. **Decide how much to save.** Nurlan decides to save 3,000 ₸ — 15% of his income.
4. **Share out the rest.** 20,000 − 8,800 − 2,500 − 3,000 = 5,700 ₸. That''s money for eating out, fun and small purchases.
5. **Check the balance.** Expenses + savings = 20,000 ₸. The budget adds up.

Nurlan''s final plan:

| Category | Amount | Share |
|---|---|---|
| Transport | 8,800 ₸ | 44% |
| Phone | 2,500 ₸ | 12.5% |
| Eating out | 3,500 ₸ | 17.5% |
| Entertainment | 2,200 ₸ | 11% |
| Savings | 3,000 ₸ | 15% |
| **Total** | **20,000 ₸** | **100%** |

## What to do when the budget doesn''t add up

Sometimes step 5 gives you a minus. For example, Kamila gets 15,000 ₸, but bus fares and lunches alone take 14,000 ₸, and she also wants to go to cafés with friends. There are three options:

- **Cut variable spending.** Bring lunch from home two days a week: 2 × 4 weeks × 900 ₸ = 7,200 ₸ saved a month.
- **Find a cheaper option.** Not a café, but a walk in the park with tea from a flask.
- **Increase income.** A holiday job, selling things you no longer use.

What you shouldn''t do is plug the gap by borrowing from friends every month. That doesn''t fix the problem; it just postpones it.

> If your budget doesn''t add up, that''s not failure. It''s the most useful information there is: you found the problem before the money ran out.

## A buffer for the unexpected

Even the best plan can''t foresee everything: your headphones break, you need a gift for a classmate, you lose your travel card. So it helps to build a small **buffer** into your budget — 5–10% of income for "stuff." If the month goes smoothly, the buffer moves into savings.

**Example.** With 20,000 ₸ of income, a 5% buffer is 1,000 ₸. Not much, but enough to stop one surprise expense from wrecking the whole plan.

## Common mistakes teens make

- **A budget that''s too strict.** "Zero for fun" won''t last a week. A budget has to be realistic.
- **Planning with irregular money.** Building a budget on gifts that may never come.
- **Making a plan and forgetting it.** Without tracking during the month, the plan is useless.
- **Never revising the budget.** If you go over on "food" every month, maybe that category needs to grow and another to shrink.
- **Putting savings last.** Whatever is "left over" is usually zero. Plan savings from the start.

## Practical exercise

In the "Exercise" tab, build your budget for next month: enter your expected income and planned amounts for each category, including savings. The app will show whether your budget adds up.

## Summary

A personal budget is a monthly plan of income, spending and savings. It has two halves: planning at the start of the month and tracking during it. You can build one in five steps: income, essential costs, savings, sharing out the rest, checking the balance. If it doesn''t add up, cut variable spending, look for cheaper options or increase income — but don''t fill the gap with debt. And include a small buffer for the unexpected.

## Glossary

- **Personal budget** — a plan of income, spending and savings for a set period.
- **Balanced budget** — a budget where spending plus savings doesn''t exceed income.
- **Budget category** — a type of spending, such as "transport" or "entertainment."
- **Plan** — the amounts you intend to spend in a month.
- **Actual (tracking)** — the amounts you really spent.
- **Buffer** — a small amount in the budget for unexpected costs.') ON CONFLICT (id) DO NOTHING;

-- Lessons that are not written yet (shown as "Coming soon")
INSERT INTO lessons (id, module_id, position, title_ru, title_en, summary_ru, summary_en, minutes, published) VALUES
(9, 3, 4, 'Сложный процент', 'Understanding Compound Interest', NULL, NULL, 12, false),
(10, 3, 3, 'Как работают депозиты', 'How Bank Deposits Work', NULL, NULL, 12, false),
(11, 3, 2, 'Подушка безопасности', 'Emergency Funds', NULL, NULL, 12, false),
(12, 3, 1, 'Зачем копить?', 'Why Is Saving Important?', NULL, NULL, 12, false),
(13, 4, 4, 'Безопасные цифровые платежи', 'Safe Digital Payments', NULL, NULL, 12, false),
(14, 4, 3, 'Кредиты и проценты', 'Loans and Interest', NULL, NULL, 12, false),
(15, 4, 2, 'Дебетовые и кредитные карты', 'Debit and Credit Cards', NULL, NULL, 12, false),
(16, 4, 1, 'Как работают банки?', 'How Do Banks Work?', NULL, NULL, 12, false),
(17, 5, 4, 'Диверсификация', 'Diversification', NULL, NULL, 12, false),
(18, 5, 3, 'Риск и доходность', 'Risk and Return', NULL, NULL, 12, false),
(19, 5, 2, 'Акции и облигации', 'Stocks and Bonds', NULL, NULL, 12, false),
(20, 5, 1, 'Что такое инвестиции?', 'What Is Investing?', NULL, NULL, 12, false),
(21, 6, 4, 'Защита личных данных', 'Protecting Personal Data', NULL, NULL, 12, false),
(22, 6, 3, 'Фишинг', 'Phishing', NULL, NULL, 12, false),
(23, 6, 2, 'Финансовые пирамиды', 'Ponzi Schemes', NULL, NULL, 12, false),
(24, 6, 1, 'Онлайн-мошенничество', 'Online Scams', NULL, NULL, 12, false)
ON CONFLICT (id) DO NOTHING;

-- Quiz questions
INSERT INTO quiz_questions (id, lesson_id, position, question_ru, question_en, options_ru, options_en, correct_index, explanation_ru, explanation_en) VALUES
(1, 4, 1, 'Почему бартер неудобен для покупки кроссовок за яблоки?', 'Why is barter awkward if you want to swap apples for sneakers?', '["При бартере нельзя торговаться", "Бартер запрещён законом", "Яблоки стоят дороже кроссовок", "Нужно найти человека, у которого есть кроссовки и которому нужны именно яблоки"]'::jsonb, '["You can''t negotiate in barter", "Barter is illegal", "Apples cost more than sneakers", "You must find someone who has sneakers and wants apples right now"]'::jsonb, 3, 'Главная проблема бартера — нужно совпадение желаний: у другого человека должно быть то, что нужно тебе, и ему должно быть нужно то, что есть у тебя.', 'Barter''s main problem is the double match: the other person must have what you need and want what you have.'),
(2, 4, 2, 'Дана сравнивает: наушники за 12 000 ₸ и чехол за 3 000 ₸. Какую функцию денег она использует?', 'Dana compares headphones at 12,000 ₸ with a case at 3,000 ₸. Which function of money is she using?', '["Средство обмена", "Средство сбережения", "Мера стоимости", "Средство кредита"]'::jsonb, '["Medium of exchange", "Store of value", "Unit of account", "Means of credit"]'::jsonb, 2, 'Она ничего не покупает, а сравнивает цены в одной единице — тенге. Это функция меры стоимости.', 'She isn''t buying anything — she''s comparing prices in one unit, tenge. That''s the unit of account.'),
(3, 4, 3, 'Ты перевёл другу 2 000 ₸ через банковское приложение. Что произошло?', 'You sent a friend 2,000 ₸ through your bank app. What happened?', '["Банк создал новые деньги для друга", "Деньги станут настоящими, только когда друг их снимет", "Ничего, это просто цифры на экране", "Твой баланс уменьшился на 2 000 ₸, а его — вырос на 2 000 ₸"]'::jsonb, '["The bank created new money for your friend", "The money only becomes real when your friend withdraws it", "Nothing, it''s just numbers on a screen", "Your balance fell by 2,000 ₸ and theirs rose by 2,000 ₸"]'::jsonb, 3, 'Безналичные деньги такие же настоящие, как наличные: перевод просто переносит их с твоего счёта на счёт друга.', 'Digital money is as real as cash: a transfer simply moves it from your account to your friend''s.'),
(4, 4, 4, 'Инфляция за год 8%. У тебя дома лежат 10 000 ₸. Что верно через год?', 'Inflation for the year is 8%. You keep 10,000 ₸ at home. What is true a year later?', '["У тебя станет 10 800 ₸", "Купюр столько же, но купить на них можно примерно как на 9 260 ₸ сегодня", "Ничего не изменится", "Купюры потеряют 8% своего веса"]'::jsonb, '["You''ll have 10,800 ₸", "Same notes, but they buy about what 9,260 ₸ buys today", "Nothing changes", "The notes lose 8% of their weight"]'::jsonb, 1, 'Количество денег не меняется, а цены растут: 10 000 ÷ 1,08 ≈ 9 259 ₸. Это потеря покупательной способности.', 'The amount stays the same while prices rise: 10,000 ÷ 1.08 ≈ 9,259 ₸. That''s lost purchasing power.'),
(5, 4, 5, 'Арман зарабатывает 1 000 ₸ в час. Сколько часов работы стоят кроссовки за 30 000 ₸?', 'Arman earns 1,000 ₸ an hour. How many hours of work are 30,000 ₸ sneakers?', '["300 часов", "10 часов", "3 часа", "30 часов"]'::jsonb, '["300 hours", "10 hours", "3 hours", "30 hours"]'::jsonb, 3, '30 000 ÷ 1 000 = 30 часов — почти четыре рабочих дня по 8 часов.', '30,000 ÷ 1,000 = 30 hours — almost four 8-hour working days.'),
(6, 4, 6, 'Почему бонусы магазина — это «не совсем деньги»?', 'Why are store bonus points "not quite money"?', '["Их обычно можно потратить только в одном месте", "Они бесплатны и ничего не стоят", "Их выпускает Национальный банк", "Ими нельзя оплачивать покупки"]'::jsonb, '["You can usually spend them in only one place", "They''re free and worthless", "They''re issued by the National Bank", "You can''t pay with them at all"]'::jsonb, 0, 'Деньги принимают все, а бонусы — только конкретный магазин. Поэтому они плохо выполняют функцию средства обмена.', 'Everyone accepts money, but bonus points work only at a particular store, so they''re a poor medium of exchange.'),
(7, 4, 7, 'Подписка стоит 3 000 ₸ в месяц, карманные деньги — 15 000 ₸. Какой вывод правильный?', 'A subscription costs 3,000 ₸ a month; pocket money is 15,000 ₸. Which conclusion is right?', '["Это 3% месячных денег", "За год подписка стоит 15 000 ₸", "Это мелочь, считать не нужно", "Это 20% месячных денег и 36 000 ₸ в год"]'::jsonb, '["It''s 3% of monthly money", "Over a year it costs 15,000 ₸", "It''s tiny, no need to count it", "It''s 20% of monthly money and 36,000 ₸ a year"]'::jsonb, 3, '3 000 ÷ 15 000 = 20%, а 3 000 × 12 = 36 000 ₸ — больше двух месяцев карманных денег.', '3,000 ÷ 15,000 = 20%, and 3,000 × 12 = 36,000 ₸ — more than two months of pocket money.'),
(8, 3, 1, 'Что из этого — нерегулярный доход?', 'Which of these is irregular income?', '["Подписка на музыку", "Карманные деньги каждую пятницу", "Деньги, подаренные на день рождения", "Оплата проезда"]'::jsonb, '["A music subscription", "Pocket money every Friday", "Birthday money", "Bus fares"]'::jsonb, 2, 'Подарки приходят непредсказуемо. Проезд и подписка — вообще расходы, а карманные деньги — регулярный доход.', 'Gifts arrive unpredictably. Bus fares and subscriptions are expenses, and weekly pocket money is regular income.'),
(9, 3, 2, 'Доходы за месяц — 22 000 ₸, расходы — 25 000 ₸. Как называется ситуация?', 'Monthly income is 22,000 ₸ and expenses are 25,000 ₸. What is this called?', '["Дефицит 3 000 ₸", "Нулевой баланс", "Профицит 47 000 ₸", "Профицит 3 000 ₸"]'::jsonb, '["A 3,000 ₸ deficit", "A zero balance", "A 47,000 ₸ surplus", "A 3,000 ₸ surplus"]'::jsonb, 0, '22 000 − 25 000 = −3 000 ₸. Расходы больше доходов — это дефицит.', '22,000 − 25,000 = −3,000 ₸. Spending exceeds income, so it''s a deficit.'),
(10, 3, 3, 'Какой расход обычно относится к переменным?', 'Which expense is usually variable?', '["Проезд по одному и тому же маршруту в школу", "Ежемесячный тариф мобильной связи", "Подписка на музыку", "Еда вне дома и походы в кино"]'::jsonb, '["The same bus route to school every day", "A monthly phone plan", "A music subscription", "Eating out and cinema trips"]'::jsonb, 3, 'Еда вне дома и развлечения меняются от месяца к месяцу. Остальные варианты почти одинаковы каждый месяц — это постоянные расходы.', 'Eating out and entertainment change month to month. The other options are roughly the same every month — fixed expenses.'),
(11, 3, 4, 'Тимур тратит 1 000 ₸ в каждый учебный день (5 дней в неделю). Сколько это примерно за 9 учебных месяцев?', 'Timur spends 1,000 ₸ every school day (5 days a week). Roughly how much is that over 9 school months?', '["45 000 ₸", "180 000 ₸", "20 000 ₸", "9 000 ₸"]'::jsonb, '["45,000 ₸", "180,000 ₸", "20,000 ₸", "9,000 ₸"]'::jsonb, 1, '1 000 × 5 = 5 000 ₸ в неделю, × 4 = 20 000 ₸ в месяц, × 9 = 180 000 ₸ за учебный год.', '1,000 × 5 = 5,000 ₸ a week, × 4 = 20,000 ₸ a month, × 9 = 180,000 ₸ a school year.'),
(12, 3, 5, 'Айгерим получает 16 000 ₸ регулярно и 11 000 ₸ нерегулярно, тратит 25 700 ₸. Что это значит?', 'Aigerim gets 16,000 ₸ regularly and 11,000 ₸ irregularly, and spends 25,700 ₸. What does that mean?', '["Нерегулярный доход нельзя учитывать вообще", "Всё отлично: у неё профицит, менять ничего не нужно", "На один регулярный доход её траты не покрываются — в месяц без подарков будет дефицит", "У неё дефицит 1 300 ₸"]'::jsonb, '["Irregular income should never be counted", "All good: she has a surplus, nothing needs to change", "Her regular income alone doesn''t cover her spending — a month without gifts means a deficit", "She has a 1,300 ₸ deficit"]'::jsonb, 2, 'Общий баланс +1 300 ₸, но 16 000 − 25 700 = −9 700 ₸. Без подарков и подработки денег не хватит.', 'The total balance is +1,300 ₸, but 16,000 − 25,700 = −9,700 ₸. Without gifts and side work, the money won''t last.'),
(13, 3, 6, 'Ты записываешь только траты наличными. В чём проблема?', 'You only record cash spending. What''s the problem?', '["Ты упускаешь оплату картой и переводы, которые часто составляют большую часть расходов", "Наличные тратить нельзя", "Нужно записывать только доходы", "Никакой проблемы нет"]'::jsonb, '["You miss card payments and transfers, which are often most of your spending", "You shouldn''t spend cash at all", "You should record only income", "There''s no problem"]'::jsonb, 0, 'Оплата картой и переводы — такие же расходы. Без них картина будет неполной, и баланс получится неверным.', 'Card payments and transfers are expenses too. Leave them out and your picture — and balance — will be wrong.'),
(14, 3, 7, 'Где проще всего сэкономить, если у тебя дефицит?', 'Where is it usually easiest to save if you''re in deficit?', '["На учебниках", "На переменных расходах вроде перекусов и такси", "На проезде до школы", "На базовом тарифе связи"]'::jsonb, '["On textbooks", "On variable expenses like snacks and taxis", "On bus fare to school", "On a basic phone plan"]'::jsonb, 1, 'Переменные расходы зависят от твоих ежедневных решений, поэтому их легче всего уменьшить. Постоянные и необходимые траты быстро сократить трудно.', 'Variable expenses depend on your daily choices, so they''re easiest to cut. Fixed and essential costs are hard to reduce quickly.'),
(15, 2, 1, 'Мадина выбирает зимние ботинки: 18 000 ₸ или 45 000 ₸. Оба пары тёплые. Сколько стоит её «желание»?', 'Madina is choosing winter boots: 18,000 ₸ or 45,000 ₸. Both are warm. What is the price of her "want"?', '["45 000 ₸", "18 000 ₸", "27 000 ₸", "63 000 ₸"]'::jsonb, '["45,000 ₸", "18,000 ₸", "27,000 ₸", "63,000 ₸"]'::jsonb, 2, 'Потребность — тёплые ботинки — закрывают за 18 000 ₸. Разница 45 000 − 18 000 = 27 000 ₸ — это плата за стиль, то есть за желание.', 'Warm boots — the need — cost 18,000 ₸. The difference, 45,000 − 18,000 = 27,000 ₸, pays for style: the want.'),
(16, 2, 2, 'Какой вопрос лучше всего помогает понять, потребность это или желание?', 'Which question best helps you tell a need from a want?', '["Есть ли на это скидка?", "Красиво ли это выглядит?", "Есть ли это у моих друзей?", "Что случится, если я это не куплю?"]'::jsonb, '["Is it on sale?", "Does it look nice?", "Do my friends have it?", "What happens if I don''t buy it?"]'::jsonb, 3, 'Если без покупки ничего плохого не случится, это, скорее всего, желание. Скидки и мнение друзей — как раз приёмы, которые путают.', 'If nothing bad happens without it, it''s probably a want. Sales and friends'' opinions are exactly what blurs the line.'),
(17, 2, 3, 'Что из этого — потребность для школьника в Астане зимой?', 'Which of these is a need for a student in Astana in winter?', '["Тёплая куртка, если старая стала мала", "Новый скин в игре", "Бабл-ти по дороге в школу", "Вторая пара брендовых кроссовок"]'::jsonb, '["A warm coat when the old one is too small", "A new in-game skin", "Bubble tea on the way to school", "A second pair of designer sneakers"]'::jsonb, 0, 'Тёплая одежда по сезону нужна для здоровья. Остальное делает жизнь приятнее, но без него можно обойтись.', 'Warm seasonal clothing is needed for health. The rest makes life nicer, but you can do without it.'),
(18, 2, 4, 'Ерлан видит рекламу: «Только сегодня! Мышь за 14 990 ₸ вместо 21 000 ₸». Его мышь работает. Что разумнее всего сделать?', 'Yerlan sees an ad: "Today only! Mouse for 14,990 ₸ instead of 21,000 ₸." His mouse works fine. What''s the smartest move?', '["Применить правило 48 часов и подумать, нужна ли она вообще", "Купить две, раз так дёшево", "Купить сразу — он сэкономит 6 010 ₸", "Взять в рассрочку"]'::jsonb, '["Use the 48-hour rule and think about whether he needs it at all", "Buy two since it''s so cheap", "Buy it now — he saves 6,010 ₸", "Buy it in instalments"]'::jsonb, 0, 'Покупка ненужной вещи со скидкой — это не экономия, а трата 14 990 ₸. «Только сегодня» — приём, чтобы ты не успел подумать.', 'Buying something you don''t need on sale isn''t saving — it''s spending 14,990 ₸. "Today only" is a trick to stop you thinking.'),
(19, 2, 5, 'Рассрочка «всего 2 990 ₸ в месяц» на 12 месяцев. Сколько ты заплатишь всего?', 'Instalments of "just 2,990 ₸ a month" for 12 months. How much do you pay in total?', '["2 990 ₸", "29 900 ₸", "35 880 ₸", "12 000 ₸"]'::jsonb, '["2,990 ₸", "29,900 ₸", "35,880 ₸", "12,000 ₸"]'::jsonb, 2, '2 990 × 12 = 35 880 ₸. Маленький ежемесячный платёж скрывает большую общую сумму.', '2,990 × 12 = 35,880 ₸. A small monthly payment hides a big total.'),
(20, 2, 6, 'Какой подход к желаниям самый здоровый?', 'Which approach to wants is healthiest?', '["Сначала закрыть потребности, а на желания заранее выделить часть денег", "Сначала купить желаемое, а на потребности занять у друзей", "Полностью запретить себе любые желания", "Тратить на желания всё, что осталось после еды"]'::jsonb, '["Cover needs first and set aside part of your money for wants in advance", "Buy wants first and borrow from friends for needs", "Ban all wants completely", "Spend everything left after food on wants"]'::jsonb, 0, 'Полный запрет приводит к срывам, а траты «на всё остальное» не оставляют денег на цели. Лучше заранее решить, какую часть тратить на приятное.', 'Total bans lead to splurges, and spending "everything else" leaves nothing for goals. Better to decide in advance how much goes on fun.'),
(21, 2, 7, 'Фраза «Все уже купили — только у тебя нет» — это пример…', 'The line "Everyone''s already got one — except you" is an example of…', '["честного совета", "давления окружения, которое превращает желание в «необходимость»", "правила 48 часов", "потребности"]'::jsonb, E'["honest advice", "peer pressure that turns a want into a \\"must-have\\"", "the 48-hour rule", "a need"]'::jsonb, 1, 'Это маркетинговый приём, который давит на желание быть как все. Решение о покупке от этого не становится нужнее.', 'It''s a marketing trick that plays on wanting to fit in. It doesn''t make the purchase any more necessary.'),
(22, 1, 1, 'Какая цель составлена по SMART?', 'Which goal is a SMART goal?', '["Когда-нибудь куплю ноутбук", "Накопить 45 000 ₸ на наушники к 1 марта, откладывая 3 000 ₸ в неделю", "Стать богатым к 18 годам", "Хочу больше копить"]'::jsonb, '["I''ll buy a laptop someday", "Save 45,000 ₸ for headphones by 1 March, putting aside 3,000 ₸ a week", "Be rich by 18", "I want to save more"]'::jsonb, 1, 'Только в этой цели есть конкретный предмет, сумма, реалистичный план и срок.', 'Only this goal has a specific item, an amount, a realistic plan and a deadline.'),
(23, 1, 2, 'Цель — 45 000 ₸, уже есть 9 000 ₸, откладываешь 3 000 ₸ в неделю. Сколько недель нужно?', 'Goal 45,000 ₸, already saved 9,000 ₸, saving 3,000 ₸ a week. How many weeks?', '["9 недель", "15 недель", "12 недель", "18 недель"]'::jsonb, '["9 weeks", "15 weeks", "12 weeks", "18 weeks"]'::jsonb, 2, '(45 000 − 9 000) ÷ 3 000 = 36 000 ÷ 3 000 = 12 недель. Уже накопленное нужно вычесть.', '(45,000 − 9,000) ÷ 3,000 = 36,000 ÷ 3,000 = 12 weeks. Subtract what you already have.'),
(24, 1, 3, 'Осталось накопить 200 000 ₸, ты откладываешь 15 000 ₸ в месяц. Сколько месяцев понадобится?', 'You still need 200,000 ₸ and save 15,000 ₸ a month. How many months will it take?', '["13,3 месяца — значит, 13", "14 месяцев", "15 месяцев", "13 месяцев"]'::jsonb, '["13.3 months — so 13", "14 months", "15 months", "13 months"]'::jsonb, 1, '200 000 ÷ 15 000 ≈ 13,3. За 13 месяцев будет только 195 000 ₸, поэтому срок округляем вверх — 14 месяцев.', '200,000 ÷ 15,000 ≈ 13.3. After 13 months you''d have only 195,000 ₸, so round up to 14 months.'),
(25, 1, 4, 'Что означает «сначала заплати себе»?', 'What does "pay yourself first" mean?', '["Брать деньги из накоплений, когда хочется", "Сначала купить себе что-нибудь приятное", "Сразу после получения денег отложить часть, а тратить остаток", "Откладывать то, что осталось в конце месяца"]'::jsonb, '["Take money from savings whenever you feel like it", "Buy yourself a treat first", "Put part aside as soon as you get money, then spend the rest", "Save whatever is left at the end of the month"]'::jsonb, 2, 'Откладывание в первую очередь гарантирует, что накопления появятся. Если копить «остатки», обычно не остаётся ничего.', 'Saving first guarantees that savings actually happen. Saving "what''s left" usually means saving nothing.'),
(26, 1, 5, 'Нужно накопить 36 000 ₸ за 8 недель. Сколько откладывать в неделю?', 'You need 36,000 ₸ in 8 weeks. How much should you save per week?', '["4 000 ₸", "4 500 ₸", "8 000 ₸", "3 600 ₸"]'::jsonb, '["4,000 ₸", "4,500 ₸", "8,000 ₸", "3,600 ₸"]'::jsonb, 1, 'Если срок известен, делим сумму на срок: 36 000 ÷ 8 = 4 500 ₸ в неделю.', 'When you know the deadline, divide the amount by the time: 36,000 ÷ 8 = 4,500 ₸ a week.'),
(27, 1, 6, 'Асель хочет быстрее накопить на ноутбук. Какой способ НЕ сократит срок?', 'Asel wants to reach her laptop goal faster. Which option will NOT shorten the time?', '["Держать накопления на той же карте, с которой она тратит", "Откладывать больше каждый месяц", "Добавить к накоплениям деньги, подаренные на день рождения", "Выбрать модель дешевле с нужными функциями"]'::jsonb, '["Keep savings on the same card she spends from", "Save more each month", "Add her birthday money to savings", "Pick a cheaper model with the features she needs"]'::jsonb, 0, 'Первые три способа уменьшают остаток или увеличивают взнос. Хранение на карте для трат, наоборот, мешает: накопления быстрее тратятся.', 'The first three reduce the amount left or increase the payment. Keeping savings on your spending card does the opposite — they get spent.'),
(28, 1, 7, 'В этом месяце не получилось ничего отложить. Что лучше сделать?', 'You couldn''t save anything this month. What''s the best thing to do?', '["Пересчитать срок и продолжить по плану", "Потратить уже накопленное, раз план сорвался", "Поставить сразу пять новых целей", "Бросить цель — всё равно не получится"]'::jsonb, '["Recalculate the timeframe and keep going", "Spend what you''ve saved since the plan failed", "Set five new goals at once", "Give up — it won''t work anyway"]'::jsonb, 0, 'Один пропущенный месяц — не провал. Достаточно пересчитать срок по формуле и продолжить.', 'One missed month isn''t failure. Just recalculate the timeframe with the formula and carry on.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO quiz_questions (id, lesson_id, position, question_ru, question_en, options_ru, options_en, correct_index, explanation_ru, explanation_en) VALUES
(29, 8, 1, 'Что такое личный бюджет?', 'What is a personal budget?', '["Деньги, которые лежат на карте", "История операций в банке", "Список всего, что нельзя покупать", "План доходов, расходов и накоплений на период"]'::jsonb, '["The money on your card", "Your bank transaction history", "A list of everything you can''t buy", "A plan of income, spending and savings for a period"]'::jsonb, 3, 'Бюджет — это план на будущее. История операций — это уже учёт того, что произошло.', 'A budget is a plan for the future. Transaction history records what has already happened.'),
(30, 8, 2, 'Доход 20 000 ₸. Запланированы расходы 18 000 ₸ и накопления 4 000 ₸. Что не так?', 'Income is 20,000 ₸. Planned spending is 18,000 ₸ and savings 4,000 ₸. What''s wrong?', '["Всё в порядке", "Бюджет не сходится: не хватает 2 000 ₸", "Накопления слишком маленькие", "Остаётся 2 000 ₸ лишних"]'::jsonb, '["Nothing", "It doesn''t add up: it''s 2,000 ₸ short", "Savings are too small", "There''s 2,000 ₸ left over"]'::jsonb, 1, '18 000 + 4 000 = 22 000 ₸, а доход только 20 000 ₸. Расходы и накопления не должны превышать доход.', '18,000 + 4,000 = 22,000 ₸, but income is only 20,000 ₸. Spending plus savings mustn''t exceed income.'),
(31, 8, 3, 'Чем план отличается от учёта?', 'How is a plan different from tracking?', '["План — сколько собираешься потратить, учёт — сколько потратил на самом деле", "Учёт нужен только для наличных", "Ничем, это одно и то же", "План делают взрослые, учёт — подростки"]'::jsonb, '["A plan is what you intend to spend; tracking is what you actually spent", "Tracking is only for cash", "No difference", "Adults plan, teens track"]'::jsonb, 0, 'План составляют в начале месяца, учёт ведут в течение месяца. Вместе они показывают, где ты отклонился от плана.', 'You plan at the start of the month and track during it. Together they show where you went off plan.'),
(32, 8, 4, 'Нурлан ездит в школу 22 дня в месяц, туда и обратно, по 200 ₸ за поездку. Сколько заложить на проезд?', 'Nurlan rides to school 22 days a month, there and back, at 200 ₸ a ride. How much should he budget for transport?', '["4 400 ₸", "8 800 ₸", "2 200 ₸", "6 600 ₸"]'::jsonb, '["4,400 ₸", "8,800 ₸", "2,200 ₸", "6,600 ₸"]'::jsonb, 1, '22 дня × 2 поездки × 200 ₸ = 8 800 ₸. Частая ошибка — забыть обратную дорогу.', '22 days × 2 rides × 200 ₸ = 8,800 ₸. A common mistake is forgetting the trip home.'),
(33, 8, 5, 'Бюджет девочки не сходится на 3 000 ₸. Какой способ решения ХУДШИЙ?', 'A girl''s budget is 3,000 ₸ short. Which fix is the WORST?', '["Заменить кафе на прогулку", "Продать вещи, которыми не пользуется", "Брать обед из дома пару раз в неделю", "Занимать 3 000 ₸ у друзей каждый месяц"]'::jsonb, '["Swap the café for a walk", "Sell things she doesn''t use", "Bring lunch from home a couple of times a week", "Borrow 3,000 ₸ from friends every month"]'::jsonb, 3, 'Долги не решают проблему, а откладывают её: в следующем месяце нужно будет ещё и вернуть долг.', 'Debt doesn''t solve the problem, it postpones it: next month she''ll also have to repay it.'),
(34, 8, 6, 'Зачем в бюджете буфер 5–10% дохода?', 'Why include a 5–10% buffer in a budget?', '["Чтобы чаще покупать подарки себе", "Чтобы неожиданная трата не разрушила весь план", "Банк требует держать остаток", "Это деньги на развлечения"]'::jsonb, '["To buy yourself more treats", "So one surprise expense doesn''t wreck the whole plan", "Banks require a minimum balance", "It''s money for fun"]'::jsonb, 1, 'Буфер покрывает непредвиденное: сломанные наушники, подарок однокласснику. Если не понадобился — идёт в накопления.', 'A buffer covers surprises: broken headphones, a classmate''s gift. If unused, it goes to savings.'),
(35, 8, 7, 'Каждый месяц ты тратишь на еду на 2 000 ₸ больше плана, а на развлечения — меньше. Что разумно сделать?', 'Every month you overspend on food by 2,000 ₸ and underspend on fun. What makes sense?', '["Убрать накопления", "Ничего не менять", "Бросить бюджет — он не работает", "Пересмотреть план: увеличить статью «еда» за счёт развлечений"]'::jsonb, E'["Drop savings", "Change nothing", "Give up — budgets don''t work", "Revise the plan: grow \\"food\\" at the expense of fun"]'::jsonb, 3, 'Бюджет должен быть реалистичным. Если статья стабильно превышается, а другая недоиспользуется, план стоит поправить, сохранив накопления.', 'A budget should be realistic. If one category always runs over and another under, adjust the plan and keep savings.'),
(36, 7, 1, 'Доход 30 000 ₸. Сколько идёт на желания по правилу 50/30/20?', 'Income is 30,000 ₸. How much goes to wants under 50/30/20?', '["3 000 ₸", "15 000 ₸", "6 000 ₸", "9 000 ₸"]'::jsonb, '["3,000 ₸", "15,000 ₸", "6,000 ₸", "9,000 ₸"]'::jsonb, 3, 'На желания — 30%: 30 000 × 0,3 = 9 000 ₸. 15 000 ₸ — это потребности, 6 000 ₸ — накопления.', 'Wants get 30%: 30,000 × 0.3 = 9,000 ₸. 15,000 ₸ is needs, 6,000 ₸ is savings.'),
(37, 7, 2, 'Ты едешь на такси за 1 500 ₸ вместо автобуса за 200 ₸. Как распределить эту трату по правилу 50/30/20?', 'You take a 1,500 ₸ taxi instead of a 200 ₸ bus. How does this split under 50/30/20?', '["Все 1 500 ₸ — желания", "200 ₸ — потребности, 1 300 ₸ — желания", "750 ₸ на каждую корзину", "Все 1 500 ₸ — потребности"]'::jsonb, '["All 1,500 ₸ is wants", "200 ₸ needs, 1,300 ₸ wants", "750 ₸ to each bucket", "All 1,500 ₸ is needs"]'::jsonb, 1, 'Добраться — потребность, а её базовая цена 200 ₸. Разница 1 300 ₸ — плата за комфорт, то есть желание.', 'Getting there is the need, costing 200 ₸ at its basic price. The 1,300 ₸ difference pays for comfort — a want.'),
(38, 7, 3, 'У Аружан по правилу должно быть 9 000 ₸ на желания и 6 000 ₸ накоплений, а по факту 15 000 ₸ и 1 500 ₸. Где проблема?', 'By the rule Aruzhan should have 9,000 ₸ for wants and 6,000 ₸ savings, but actually has 15,000 ₸ and 1,500 ₸. Where''s the problem?', '["Проблемы нет", "В потребностях", "В желаниях — они съели накопления", "В слишком маленьком доходе"]'::jsonb, '["There''s no problem", "In needs", "In wants — they ate the savings", "Income is too low"]'::jsonb, 2, 'Желания превышены на 6 000 ₸, а накопления меньше плана на 4 500 ₸. Деньги ушли из накоплений в желания.', 'Wants are 6,000 ₸ over and savings 4,500 ₸ under. Money moved from savings into wants.'),
(39, 7, 4, 'Родители оплачивают Мади проезд и обеды. Какое соотношение ему логичнее всего?', 'Madi''s parents pay for his bus and lunches. Which ratio makes most sense for him?', '["20/40/40", "50/50/0", "80/20/0", "60/30/10"]'::jsonb, '["20/40/40", "50/50/0", "80/20/0", "60/30/10"]'::jsonb, 0, 'Если большинство потребностей оплачено, на них нужна маленькая доля, а накопления можно увеличить. Варианты без накоплений нарушают главный принцип.', 'With most needs covered, needs get a small share and savings can grow. Options with no savings break the key principle.'),
(40, 7, 5, 'У Данияра 15 000 ₸ в месяц, и он следует правилу 50/30/20. Сколько он накопит за год?', 'Daniyar gets 15,000 ₸ a month and follows 50/30/20. How much will he save in a year?', '["54 000 ₸", "3 000 ₸", "18 000 ₸", "36 000 ₸"]'::jsonb, '["54,000 ₸", "3,000 ₸", "18,000 ₸", "36,000 ₸"]'::jsonb, 3, '20% от 15 000 ₸ = 3 000 ₸ в месяц; 3 000 × 12 = 36 000 ₸.', '20% of 15,000 ₸ = 3,000 ₸ a month; 3,000 × 12 = 36,000 ₸.'),
(41, 7, 6, 'Когда лучше откладывать 20% на накопления?', 'When is the best time to set aside the 20% for savings?', '["Сразу в день получения денег", "Когда появится настроение", "Раз в год", "В конце месяца из остатка"]'::jsonb, '["On the day you receive the money", "Whenever you feel like it", "Once a year", "At month-end from what''s left"]'::jsonb, 0, 'Это приём «сначала заплати себе». Из остатка в конце месяца обычно нечего откладывать.', 'That''s "pay yourself first." There''s usually nothing left to save at month-end.'),
(42, 7, 7, 'На желания у тебя 9 000 ₸ в месяц. Как не потратить их за первую неделю?', 'You have 9,000 ₸ a month for wants. How do you avoid blowing it in week one?', '["Не тратить на желания совсем", "Потратить всё сразу, чтобы не думать", "Разделить на недели: по 2 250 ₸", "Переложить часть в потребности"]'::jsonb, '["Spend nothing on wants", "Spend it all at once so you don''t have to think", "Split it by week: 2,250 ₸ each", "Move some into needs"]'::jsonb, 2, '9 000 ÷ 4 = 2 250 ₸ в неделю. Так деньги на приятное будут и в конце месяца.', '9,000 ÷ 4 = 2,250 ₸ a week, so you still have fun money at the end of the month.'),
(43, 6, 1, 'Зачем вести учёт расходов, если уже есть бюджет?', 'Why track spending if you already have a budget?', '["Не нужно, бюджета достаточно", "Чтобы узнать, следуешь ли плану и куда на самом деле уходят деньги", "Чтобы показать родителям", "Учёт нужен только банку"]'::jsonb, '["You don''t; a budget is enough", "To see whether you''re following the plan and where money really goes", "To show your parents", "Only the bank needs tracking"]'::jsonb, 1, 'Бюджет — это план, а учёт — секундомер. Без учёта нельзя сравнить план с реальностью.', 'A budget is the plan; tracking is the stopwatch. Without tracking you can''t compare plan with reality.'),
(44, 6, 2, 'За 2 недели Алия потратила 6 400 ₸ на еду и 4 000 ₸ на ежемесячные подписки. Какой прогноз на месяц верный?', 'In 2 weeks Aliya spent 6,400 ₸ on food and 4,000 ₸ on monthly subscriptions. Which monthly forecast is right?', '["Еда 6 400 ₸, подписки 4 000 ₸", "Еда 25 600 ₸, подписки 8 000 ₸", "Еда 12 800 ₸, подписки 8 000 ₸", "Еда 12 800 ₸, подписки 4 000 ₸"]'::jsonb, '["Food 6,400 ₸, subscriptions 4,000 ₸", "Food 25,600 ₸, subscriptions 8,000 ₸", "Food 12,800 ₸, subscriptions 8,000 ₸", "Food 12,800 ₸, subscriptions 4,000 ₸"]'::jsonb, 3, 'Еду за две недели умножаем на 2. А подписки списываются раз в месяц — их удваивать нельзя.', 'Double the two-week food spending. Subscriptions are charged once a month — don''t double them.'),
(45, 6, 3, 'План на еду — 9 000 ₸, факт — 12 800 ₸. Чему равно отклонение?', 'The food plan was 9,000 ₸; actual was 12,800 ₸. What''s the variance?', '["−3 800 ₸, экономия", "+3 800 ₸, перерасход", "+21 800 ₸", "0 ₸"]'::jsonb, '["−3,800 ₸, a saving", "+3,800 ₸, an overspend", "+21,800 ₸", "0 ₸"]'::jsonb, 1, 'Отклонение = Факт − План = 12 800 − 9 000 = +3 800 ₸. Плюс означает перерасход.', 'Variance = Actual − Plan = 12,800 − 9,000 = +3,800 ₸. Positive means overspending.'),
(46, 6, 4, 'В какую категорию попадает пицца, заказанная на встречу с друзьями?', 'Which category does pizza ordered for a get-together with friends go in?', '["Подписки", "Учёба", "Развлечения", "Еда"]'::jsonb, '["Subscriptions", "Study", "Entertainment", "Food"]'::jsonb, 3, 'Категорию определяет то, на что потрачены деньги, а не повод. Деньги ушли на еду.', 'The category depends on what the money bought, not the occasion. It bought food.'),
(47, 6, 5, 'Ты ведёшь учёт только по истории банковского приложения. Что может пропасть?', 'You track only from your bank app history. What can go missing?', '["Подписки", "Траты наличными", "Оплата по QR-коду", "Переводы друзьям"]'::jsonb, '["Subscriptions", "Cash spending", "QR payments", "Transfers to friends"]'::jsonb, 1, 'Банк видит только безналичные операции. Наличные нужно дописывать вручную.', 'The bank only sees card and digital payments. Cash has to be added by hand.'),
(48, 6, 6, 'Сколько категорий обычно достаточно подростку для учёта?', 'How many categories are usually enough for a teen to track spending?', '["15–20", "По одной на каждую покупку", "1–2", "5–6"]'::jsonb, '["15–20", "One per purchase", "1–2", "5–6"]'::jsonb, 3, 'Слишком мало категорий не покажет проблему, а слишком много запутает. 5–6 — оптимально.', 'Too few won''t reveal problems; too many get confusing. 5–6 is about right.'),
(49, 6, 7, 'Учёт показал, что еда превышает план на 42%. Что из этого честный следующий шаг?', 'Tracking shows food is 42% over plan. Which is an honest next step?', '["Перестать записывать траты на еду", "Или менять привычки, или пересмотреть план", "Списать еду в другую категорию", "Ничего не делать"]'::jsonb, '["Stop recording food spending", "Either change habits or revise the plan", "Move food into another category", "Do nothing"]'::jsonb, 1, 'Смысл учёта — в решении после него. Прятать цифры или переносить их в другую категорию — самообман.', 'The point of tracking is the decision afterwards. Hiding or relabelling the numbers is fooling yourself.'),
(50, 5, 1, 'Что такое импульсивная покупка?', 'What is an impulse purchase?', '["Покупка под влиянием момента, без плана", "Покупка со скидкой", "Покупка в интернете", "Любая дорогая покупка"]'::jsonb, '["A purchase made in the moment, without a plan", "A discounted purchase", "An online purchase", "Any expensive purchase"]'::jsonb, 0, 'Импульсивность зависит от причины покупки, а не от цены или места. И дешёвая, и со скидкой покупка может быть обдуманной.', 'Impulsiveness is about why you buy, not the price or place. A cheap or discounted item can still be a considered purchase.'),
(51, 5, 2, 'Айда покупает чехол за 3 800 ₸, доставка 600 ₸. Чтобы доставка стала бесплатной, она добавляет попсокет за 1 400 ₸. Сколько она переплатила?', 'Aida buys a 3,800 ₸ case; delivery is 600 ₸. To get free delivery she adds a 1,400 ₸ pop socket. How much extra did she pay?', '["600 ₸", "Нисколько — она сэкономила 600 ₸", "800 ₸", "1 400 ₸"]'::jsonb, '["600 ₸", "Nothing — she saved 600 ₸", "800 ₸", "1,400 ₸"]'::jsonb, 2, 'С доставкой: 3 800 + 600 = 4 400 ₸. С попсокетом: 3 800 + 1 400 = 5 200 ₸. Разница 800 ₸ — за вещь, которая ей не была нужна.', 'With delivery: 3,800 + 600 = 4,400 ₸. With the pop socket: 3,800 + 1,400 = 5,200 ₸. She paid 800 ₸ more for something she didn''t need.'),
(52, 5, 3, 'Таймер «до конца скидки 02:14:59» в первую очередь рассчитан на…', 'A "sale ends in 02:14:59" timer is mainly designed to…', '["то, чтобы спешка помешала тебе подумать", "информировать о графике работы магазина", "показать время доставки", "помочь тебе сэкономить"]'::jsonb, '["rush you so you don''t think it through", "show the shop''s opening hours", "show the delivery time", "help you save money"]'::jsonb, 0, 'Таймер создаёт ощущение срочности. Когда спешишь, трудно спросить себя, нужна ли вещь вообще.', 'A timer creates urgency. When you''re rushed it''s hard to ask whether you need the item at all.'),
(53, 5, 4, 'На импульсивные покупки уходит 5 500 ₸ в неделю. Сколько это примерно за год (считая 4 недели в месяце)?', 'Impulse buys cost 5,500 ₸ a week. Roughly how much is that a year (counting 4 weeks a month)?', '["55 000 ₸", "66 000 ₸", "22 000 ₸", "264 000 ₸"]'::jsonb, '["55,000 ₸", "66,000 ₸", "22,000 ₸", "264,000 ₸"]'::jsonb, 3, '5 500 × 4 = 22 000 ₸ в месяц; 22 000 × 12 = 264 000 ₸ в год — цена хорошего ноутбука.', '5,500 × 4 = 22,000 ₸ a month; 22,000 × 12 = 264,000 ₸ a year — the price of a good laptop.'),
(54, 5, 5, 'Какой вопрос лучше всего помогает понять, что скидка тебя не «обманывает»?', 'Which question best tells you a discount isn''t tricking you?', '["Купил бы я это за полную цену?", "Сколько штук осталось?", "Купили ли это друзья?", "Насколько большая скидка?"]'::jsonb, '["Would I buy it at full price?", "How many are left?", "Have my friends bought it?", "How big is the discount?"]'::jsonb, 0, 'Если без скидки ты бы не купил, значит, вещь тебе не нужна, и скидка просто заставляет тратить.', 'If you wouldn''t buy it without the discount, you don''t need it, and the discount is just making you spend.'),
(55, 5, 6, 'Друзья неожиданно позвали в кино, и в бюджете есть деньги на развлечения. Как оценить эту трату?', 'Friends unexpectedly invite you to the cinema, and you have entertainment money in your budget. How should you see this spending?', '["Нужно отказаться, чтобы копить", "Это плохая импульсивная покупка", "Это нормальная спонтанная трата в рамках бюджета", "Нужно сначала подождать 48 часов"]'::jsonb, '["You should decline to save money", "It''s a bad impulse buy", "It''s fine spontaneous spending within budget", "You must wait 48 hours first"]'::jsonb, 2, 'Проблема не в спонтанности, а в тратах сверх бюджета. Деньги на развлечения для того и заложены.', 'The problem isn''t spontaneity but spending beyond your budget. That''s what your fun money is for.'),
(56, 5, 7, 'Какое правило лучше всего защищает от импульсивных покупок?', 'Which rule best protects you from impulse buying?', '["Заранее заданный лимит на спонтанные траты и список покупок", "Сохранить карту во всех приложениях для удобства", "Подписаться на рассылки магазинов, чтобы не пропустить скидки", "Полагаться только на силу воли"]'::jsonb, '["A preset limit for spontaneous spending and a shopping list", "Save your card in every app for convenience", "Subscribe to shop emails so you don''t miss sales", "Rely on willpower alone"]'::jsonb, 0, 'Правила, придуманные заранее, работают лучше силы воли. Сохранённая карта и рассылки, наоборот, упрощают импульсивные покупки.', 'Rules set in advance beat willpower. Saved cards and shop emails make impulse buying easier, not harder.')
ON CONFLICT (id) DO NOTHING;


-- Keep the id counters ahead of the rows we inserted
SELECT setval(pg_get_serial_sequence('modules','id'), (SELECT max(id) FROM modules));
SELECT setval(pg_get_serial_sequence('lessons','id'), (SELECT max(id) FROM lessons));
SELECT setval(pg_get_serial_sequence('quiz_questions','id'), (SELECT max(id) FROM quiz_questions));
SELECT setval(pg_get_serial_sequence('achievements','id'), (SELECT max(id) FROM achievements));

COMMIT;
