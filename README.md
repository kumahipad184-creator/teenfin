# TeenFin: как выложить сайт, чтобы его мог открыть любой

Это TeenFin, перенесённый из Glide. Внутри всё то же самое: 6 модулей, 8 готовых уроков, тесты, упражнения, XP, уровни и достижения, русский и английский языки. Добавилось только одно: вход и регистрация по почте. Каждый может создать аккаунт, и его прогресс сохраняется.

Сайт работает на трёх бесплатных сервисах:

- **Supabase** хранит базу данных и аккаунты.
- **GitHub** хранит код.
- **Vercel** показывает сайт в интернете.

Всё займёт около 20 минут. Аккаунты везде можно создать через одну и ту же Google-почту.

---

## Шаг 1. База данных в Supabase

1. Зайди на **supabase.com** и нажми **Start your project**, войти можно через GitHub или Google.
2. Нажми **New project**:
   - Name: `teenfin`.
   - Database Password: придумай пароль **только из латинских букв и цифр** (без `@ # / ?`) и **запиши его**, он понадобится в шаге 3.
   - Region: **Central EU (Frankfurt)**, этот регион ближе всего к Казахстану.
   - Нажми **Create new project** и подожди 1–2 минуты.
3. Слева открой **SQL Editor**, затем нажми **New query**.
4. Открой файл **`supabase.sql`** из этой папки любым текстовым редактором (Блокнот подойдёт), выдели всё (Ctrl+A), скопируй и вставь в окно запроса.
5. Нажми **Run**. Внизу должно появиться **Success**. Теперь в базе есть все модули, уроки, тесты и достижения.
6. Слева открой **Authentication**, затем **Sign In / Providers**, затем **Email**. Выключи **Confirm email** и нажми **Save**.
   *Так ученикам не придётся подтверждать почту по ссылке из письма. Если хочешь оставить подтверждение, в шаге 4 обязательно заполни Site URL.*

## Шаг 2. Код на GitHub

1. Зайди на **github.com** и зарегистрируйся.
2. Справа вверху нажми **+**, затем **New repository**. Name: `teenfin`, тип **Public** или **Private** (подойдёт любой). Нажми **Create repository**.
3. На странице нового репозитория нажми ссылку **uploading an existing file**.
4. Распакуй архив `teenfin.zip` и перетащи в окно браузера **всё содержимое папки teenfin**: файлы и папки `src`, `server`, `api`, `public` и остальные. Перетаскивать нужно содержимое, а не саму папку.
5. Внизу нажми **Commit changes**.

## Шаг 3. Сайт на Vercel

1. Зайди на **vercel.com** и нажми **Sign Up**, затем **Continue with GitHub**.
2. Нажми **Add New…**, затем **Project**. Найди репозиторий `teenfin` и нажми **Import**.
3. Framework Preset определится сам (**Vite**). Ничего не меняй.
4. Открой раздел **Environment Variables** и добавь три переменные (Name и Value):

| Name | Где взять Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase, кнопка **Connect** вверху (или Project Settings → API), поле **Project URL**. Выглядит так: `https://abcd1234.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Там же, ключ **anon public** (в новых проектах он называется **Publishable key**) |
| `DATABASE_URL` | Supabase, кнопка **Connect**, вкладка **Connection String**, строка **Transaction pooler** (порт **6543**). Скопируй её и замени `[YOUR-PASSWORD]` на пароль из шага 1 |

5. Нажми **Deploy** и подожди около минуты. Vercel покажет ссылку на сайт, например `teenfin-xyz.vercel.app`.

**Красивая ссылка.** В Vercel открой проект, затем **Settings → Domains**. Там можно поменять адрес на свободный, например `teenfin-kz.vercel.app`.

## Шаг 4. Последняя настройка в Supabase

В Supabase открой **Authentication → URL Configuration**. В поле **Site URL** вставь адрес своего сайта на Vercel и нажми **Save**.

Готово! Открой сайт, нажми «Зарегистрироваться» и создай первый аккаунт.

---

## Если что-то не работает

- **«Не удалось связаться с сервером».** Скорее всего, неверно указан `DATABASE_URL`. Проверь три вещи: порт должен быть **6543**, вместо `[YOUR-PASSWORD]` должен стоять твой пароль, а квадратных скобок остаться не должно. Исправь переменную в Vercel (**Settings → Environment Variables**), затем открой **Deployments**, нажми **⋯** и выбери **Redeploy**.
- **Вверху формы входа написано «Supabase is not configured».** Проверь, что `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` названы точно так, и сделай Redeploy.
- **После регистрации просит подтвердить почту.** Выключи **Confirm email** (шаг 1, пункт 6) или заполни Site URL (шаг 4).
- **Вход через Google.** В Supabase открой **Authentication → Sign In / Providers → Google**, включи его и следуй подсказкам. Затем добавь в Vercel переменную `VITE_ENABLE_GOOGLE` со значением `true` и сделай Redeploy.

## Как добавить новые уроки

Уроки хранятся в таблице `lessons`, а вопросы тестов в таблице `quiz_questions`. Обе таблицы можно открыть в Supabase через **Table Editor**. У каждого урока есть текст на русском и английском (`body_ru`, `body_en`, в формате Markdown). Чтобы урок появился на сайте, поставь ему `published = true`.

## Для разработчиков

```bash
npm install
cp .env.example .env   # заполнить своими значениями
npm run dev            # сайт на http://localhost:5173, API на :8787
npm run build
```

Как устроен проект:

- `src/` — интерфейс (React, Vite, Tailwind).
- `server/app.ts` — API на Hono (те же маршруты `/app-api/*`, что и в Glide).
- `api/index.ts` — функция Vercel.
- `supabase.sql` — схема и контент базы.
