# Oak & Thread · защита за 5 минут

Откройте [слайды](presentation.pdf). До выступления запустите PostgreSQL и сервер. В одном профиле браузера войдите покупателем, в другом — администратором. Две вкладки одного профиля делят сессию. Подготовьте новый email для подписки и заполните форму товара без отправки. Проверьте Wi-Fi для фото.

## 0:00–0:30 · alishokkzz · слайд 1

“Our project is Oak & Thread, a clothing shop for customers in Almaty and Astana. We kept the four pages from Midterm 2 and connected them to Express and PostgreSQL. The four of us will show the catalog, the newsletter, the admin panel and the shopping bag.”

## 0:30–3:00 · слайд 2 и показ в браузере

| Время | Кто | Действие и фраза |
| --- | --- | --- |
| 0:30–1:00 | sholpansarsenbekova | Открыть Shop, Women, поиск tee. “The browser requests products from our server. I can search within a category and sort the results by price.” |
| 1:00–1:35 | alishokkzz | На главной отправить abc, затем новый email. “The browser stops an invalid email. With a valid address we send JSON. The server checks it again and saves it.” |
| 1:35–2:20 | Rubickstealer | В админке нажать Refresh, найти email, добавить товар. “Here is the new subscription. Only admins can add products. I will add a new cotton shirt.” |
| 2:20–3:00 | lunarakudaibergenkyzy | Вернуться к покупателю, обновить главную, открыть первую новинку, добавить в корзину и оформить. “The new shirt is here. The server calculates the total from the database. This is a demo order, so there is no payment.” |

Для формы товара подойдут имя Cotton Pocket Tee, категория Women, цена 34, описание Soft cotton with a chest pocket. Фото можно взять по адресу `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80`.

## 3:00–4:30 · слайды 3 и 4

**sholpansarsenbekova** показывает public/js/shop.js. “Products have a name, category, price, image and description. GET returns an array. We show a loading message while we wait. If the request fails, the customer can try again.”

**Rubickstealer** показывает server.js. “POST adds a product and returns 201. DELETE returns 204 with no body. A missing product returns 404. The subscriptions table stores a unique email and a date. Admins can read it with GET.”

**alishokkzz** показывает public/js/index.js и шапку. “I use preventDefault to keep the page open. I check response.ok before I show success. A repeated email gets 400. We also moved the theme control to the right and tested the menu at 375 pixels.”

## 4:30–5:00 · lunarakudaibergenkyzy · слайд 5

“The hardest part was keeping old orders correct. We save the name, price and quantity when a customer places an order. If an admin removes the product later, the order still shows the original price. After a server restart we sign in again, and our orders are still there.”

## Вопросы по коду

- **Что в req.body, req.params и req.query?** В body отправленный JSON, например email. В params.id число из пути /api/products/7 в виде строки. В query параметры после вопросительного знака. В нашем каталоге фильтры обрабатываются браузером через URLSearchParams.
- **Зачем $1?** SQL и значения отправляются отдельно. Текст от посетителя остаётся значением поля.
- **Почему await и response.ok нужны вместе?** await ждёт ответа. Сервер может ответить 400 или 500, и fetch всё равно вернёт Response. У него нужно проверить ok.
- **Можно ли стать админом через форму регистрации?** Роль при создании аккаунта задаёт PostgreSQL. Сервер определяет пользователя по сессии и проверяет роль до изменения каталога.
- **Что произойдёт при повторном заказе?** Запрос переносит позиции из корзины в заказ за одну SQL-операцию. Если корзина уже пуста, сервер возвращает 400.
- **Что показать при проблеме с сервером?** Остановите Node после загрузки страницы, отправьте подписку и покажите ошибку сети. Если остановлена сама база, Express возвращает 500. Снова запустите всё до начала основной демонстрации.
