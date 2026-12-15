# Кто что делает в Oak & Thread

Рабочая база — main. Полная сборка для репетиции — [preview](https://github.com/alishokkzz/oak_thread/tree/preview). В ней можно посмотреть поведение функций. Не сливайте её целиком до работы команды. Каждый участник сам дорабатывает свой блок в собственной ветке, тестирует и открывает pull request. Указывайте только те изменения, которые действительно сделали и можете объяснить.

## Как сохранить свою историю

Если у вас есть только чтение, нажмите Fork в GitHub и клонируйте свой форк. Если владелец уже дал Write, клонируйте общий проект. Создавайте ветку от свежей main. Например, для первого участника каталога после клонирования выполните в корне проекта

```powershell
git switch main
git pull --ff-only
git switch -c feature/catalog
```

После первого рабочего изменения и проверки выполните

```powershell
git status
git add public/shop.html public/js/shop.js public/js/data.js
git diff --cached
git commit -m "Load shop products from the API"
git push -u origin feature/catalog
```

Для следующих изменений в той же ветке добавляйте только нужные файлы или строки через `git add -p`. После коммита достаточно `git push`. В GitHub выберите Compare & pull request, база — alishokkzz/oak_thread, ветка main. Опишите проверку и попросите команду проверить результат. При слиянии используйте Create a merge commit, чтобы сохранить отдельные коммиты. Если работали в форке, перед следующей веткой нажмите Sync fork.

## 1 · alishokkzz · общая основа и R4

| Коммит в main | Что показать |
| --- | --- |
| [Express и PostgreSQL](https://github.com/alishokkzz/oak_thread/commit/70ffb138df3bb72c84bdfcb5088ff255c0ac5f16) | server.js, database/schema.sql, seed.sql и setup.js. Откуда берётся массив товаров |
| [Подписка](https://github.com/alishokkzz/oak_thread/commit/0b90e4f2b5ff281b8b33c2a625750adad30f382b) | public/js/index.js и server.js. preventDefault, trim, JSON.stringify, response.ok и повторный email |
| [Две роли](https://github.com/alishokkzz/oak_thread/commit/8b668a92824b647c733af33449a70c3000342faf) | auth.js, server.js. Почему роль нельзя выбрать при регистрации и как проверяется запрос |
| [Шапка и вход](https://github.com/alishokkzz/oak_thread/commit/de595b2e628a17ce82f73453df16c666d39afb94) | public/style.css, public/js/common.js, languages.js и account.js. Проверка на 375 px |

## 2 · sholpansarsenbekova · feature/catalog

| Сообщение коммита | Какие изменения внести | Как проверить |
| --- | --- | --- |
| Load shop products from the API | public/shop.html и public/js/shop.js. Удалить подключение и сам public/js/data.js. Добавить fetch, await, состояние загрузки и сообщение при ошибке | Открыть каталог и сравнить число карточек с /api/products. Выключить сервер после открытия страницы и повторить загрузку данных |
| Keep search and sorting in filtered categories | public/index.html, public/js/shop.js. Передать category в ссылке, выбрать фильтр из URL, проверить поиск и сортировку по цене | Перейти из Women, найти tee, очистить строку и поменять сортировку |
| Show the three newest products on the homepage | public/index.html и public/js/arrivals.js. Создать шаблон и вывести три последних товара из ответа API. Подписку оставить в index.js | Открыть карточку из новинок и сравнить имя и цену |
| Fix product dialog keyboard navigation | public/shop.html, public/js/shop.js, public/style.css. Использовать кнопку для карточки и dialog. Перевести состояния каталога в public/js/languages.js | Открыть Enter, закрыть Escape, проверить фокус и экран 375 px |

## 3 · lunarakudaibergenkyzy · feature/cart

| Сообщение коммита | Какие изменения внести | Как проверить |
| --- | --- | --- |
| Store cart items per customer | database/schema.sql, orders.js, server.js. Таблица cart_items с составным ключом, чтение, изменение количества и удаление только для владельца | У двух покупателей разные корзины. При выходе данные остаются |
| Connect product details to the shopping bag | public/shop.html, public/js/shop.js, public/account.html, public/js/bag.js, public/style.css. Подключить добавление, изменение количества и итог | Добавить товар дважды, уменьшить количество и удалить |
| Create orders using database prices | database/schema.sql и orders.js. Сохранить заказ с ценами из БД и очистить корзину за одну операцию | Пустая корзина даёт 400. Повторное нажатие не создаёт второй заказ |
| Show purchase history after sign-in | public/js/account.js, public/js/bag.js, public/account.html и public/js/languages.js. Добавить список заказов и перевод статусов | Перезапустить сервер, войти снова, проверить сумму и статус |

## 4 · Rubickstealer · feature/admin

| Сообщение коммита | Какие изменения внести | Как проверить |
| --- | --- | --- |
| Show newsletter submissions to admins | public/admin.html, public/js/admin.js, public/js/account.js. Проверить роль, показать адреса и даты. Ссылку дать только администратору в профиле | Подписка появляется после обновления, у покупателя доступа нет |
| Add products from the admin form | public/admin.html, public/js/admin.js. Подписать поля, проверить цену и HTTPS, отправить JSON и обновить список | Нулевая цена не проходит, новый товар виден в каталоге |
| Confirm product removal and handle missing records | public/js/admin.js, public/admin.css. Добавить подтверждение, учесть 204 без тела, корректно показать 404 | Отмена сохраняет карточку, подтверждение удаляет её |
| Manage order status and check the mobile layout | orders.js, public/admin.html, public/js/admin.js, public/admin.css, public/js/languages.js. Разрешить админу менять статус и проверить длинные строки | Обновить статус и сверить историю покупателя. Проверить 375 px |

## Порядок объединения

Сначала каталог, потом корзина, затем админка. Форму админа можно готовить одновременно с каталогом. Перед работой над статусами подтяните новую main с таблицей orders. В общих файлах сохраняйте чужие изменения и добавляйте свои строки. Сверьте README, слайды и реальный вклад после объединения. Не добавляйте .env, реальные пароли, node_modules и данные пользователей.

## Перед сдачей

В требованиях указан репозиторий с Midterm 1 и 2. Здесь исходники Midterm 2 импортированы из архива. Уточните у преподавателя, подходит ли этот адрес. Ссылку нужно отправить за 48 часов до защиты, более поздние коммиты не оцениваются. На выступление даётся 5 минут, затем 10 минут на вопросы. Говорит каждый участник.
