
const { useState, useEffect, useRef, useMemo, useLayoutEffect } = React;
const KEY = 'smart-training-diary-v1';

/* ---------- i18n: i18next (CDN) + запасной мини-движок с тем же API ---------- */
const LANG_KEY = 'smart-training-diary-lang';
/* Языки с готовым переводом. Чтобы добавить язык: положить locales/<res>.json и дописать строку сюда. code: код Apple, res: файл locales/<res>.json (региональные варианты делят один файл),
   native: название на самом языке, en: английское имя для поиска. Список правится в одном месте. */
const LANGS = [
  ['ru', 'ru', 'Русский', 'Russian'], ['en-US', 'en', 'English', 'English'], ['de', 'de', 'Deutsch', 'German']
].map(([code, res, native, en]) => ({ code, res, native, en, rtl: /^(ar|he)(-|$)/.test(code) }));
/* файлы, в которых перевод готов; остальные показывают английский (fallback) */
const READY_RES = new Set(["ru","en"]);
const RES = { ru: {"Light":"Лёгкая","Medium":"Средняя","Hard":"Тяжёлая","Sauna/Steam bath":"Сауна/Баня","20 min, 3 rounds":"20 мин, 3 захода","Pull-up bar/Dips":"Турник/Брусья","4×8 pull-ups":"4×8 подтягиваний","Sleep":"Сон","7 h 30 min":"7 ч 30 мин","Well-being":"Самочувствие","Rating 1–10":"Оценка 1–10","Cardio":"Кардио","30 min, 5 km":"30 мин, 5 км","Workout 1":"Тренировка 1","Bent-over row":"Тяга в наклоне","Seated calf raise":"Икры сидя","Reverse-grip extensions":"Разгибания обратным хватом","Workout 2":"Тренировка 2","Dip machine press":"Жим в тренажере «Брусья»","Reverse pec deck":"Обратная бабочка","Standing calf raise":"Икры стоя","Pec deck / chest fly":"Бабочка / сведение рук в тренажере","Workout 3":"Тренировка 3","Squat":"Присед","Lateral raise machine":"Махи на плечи в тренажёре","Romanian deadlift":"Румынская тяга","kg":"кг","ml":"мл","Cycle start":"Старт цикла","Hold the weight":"Закрепить вес","set":"подход","rest":"отдых","Cancel set":"Отменить подход","Skip":"Пропустить","e1RM trend":"Динамика e1RM","Swap for today":"Заменить сегодня","Close swap panel":"Закрыть панель замены","Custom exercise name":"Своё название упражнения","Custom name":"Своё название","OK":"Ок","Measurement system":"Система мер","Metric":"Метрическая","kg · ml":"кг · мл","Imperial":"Имперская","Wrecked":"Убит","Poor":"Плохо","Okay":"Нормально","Good":"Хорошо","Full of energy":"Полон сил","Unfinished exercises":"Невыполненные упражнения","Some exercises and sets are unfinished":"Остались невыполненные упражнения и подходы","When to make it up?":"Когда доработать?","Back to workout":"Вернуться к тренировке","Move them to another day?":"Хотите перенести их на другой день?","Pick a day to make up":"Выбрать день для доработки","Finish without moving":"Завершить без переноса","Only these exercises and the remaining sets will be moved, with the same target weights and reps.":"В перенос попадут только эти упражнения и оставшиеся подходы, с теми же целевыми весами и повторами.","Make-up day":"День доработки","Another date":"Другая дата","There is already a make-up on this day: the exercises will be added as a separate block.":"На этот день уже есть доработка: упражнения добавятся отдельным блоком.","Choose a day":"Выберите день","Back":"Назад","Workout summary":"Итоги тренировки","Workout complete":"Тренировка завершена","Close summary":"Закрыть итоги","Duration":"Длительность","Volume":"Тоннаж","This is the first record of this workout: nothing to compare with yet.":"Это первая запись такой тренировки: сравнивать пока не с чем.","New e1RM records":"Новые рекорды e1RM","No records in this workout. That's fine.":"В этой тренировке рекордов нет. Это нормально.","was":"было","How did it go?":"Как всё прошло?","Optional: you can skip it.":"Необязательно: можно пропустить.","Water":"Вода","not set":"не указано","Water, ":"Вода, ","Reset water":"Сбросить воду","Workout rating":"Оценка тренировки","Workout rating from 1 to 5":"Оценка тренировки от 1 до 5","Well-being from 1 to 5":"Самочувствие от 1 до 5","Save workout":"Сохранить тренировку","For AI coach":"Для AI-тренера","Rest":"Отдых","Discomfort":"Дискомфорт","What bothers you in this workout":"Что беспокоит в этой тренировке","e.g. left shoulder pulls":"например, тянет левое плечо","History: ":"История: ","Recent workouts":"Последние тренировки","Close history":"Закрыть историю","No past workouts with this exercise yet":"Пока нет прошлых тренировок с этим упражнением","C":"Ц","·W":"·Н","Finish set":"Завершить подход","Start set":"Старт подхода","Swapped for today only: ":"Замена только на сегодня: ","Restored: ":"Возвращено: ","Make-up: ":"Доработка: ","Make-up moved to ":"Доработка перенесена на ","Make-up deleted":"Доработка удалена","Workout saved without survey":"Тренировка сохранена без опроса","Workout saved":"Тренировка сохранена","Exit":"Выйти","Exercise":"Упражнение","of":"из","Exercise history: ":"История упражнения: ","Plan: ":"План: "," (+1 rep)":" (+1 повт.)","Weight, ":"Вес, ","Reps":"Повт.","Working sets":"Рабочие подходы","W":"Р","Weight, set ":"Вес, подход ","Reps, set ":"Повторения, подход ","RIR is not needed for warm-up":"RIR для разминки не нужен","RIR, set ":"RIR, подход ","Set done":"Подход выполнен","Weight":"Вес",", set ":", подход ","Decrease weight by one step":"Уменьшить вес на шаг","Increase weight by one step":"Увеличить вес на шаг","Repetitions":"Повторы","Minus one rep":"Минус один повтор","Plus one rep":"Плюс один повтор","All sets done":"Все подходы закрыты","Prev":"Пред.","Next":"Далее","Cycle":"Цикл","· Week":"· Неделя","Close menu":"Закрыть меню","Previous cycle":"Предыдущий цикл","Next cycle":"Следующий цикл","Week":"Неделя","reps":"повт.","Measurement units":"Единицы измерения","Week plan: ":"План недели: ","Week shifted by 7 days":"Неделя сдвинута на 7 дней","Shift week by +7 days":"Сдвинуть неделю на +7 дней","Tap again: start cycle ":"Нажмите ещё раз: начать цикл ","Start a new cycle":"Начать новый цикл","Make-up · C":"Доработка · Ц","Make-ups":"Доработки","today":"сегодня","tomorrow":"завтра","since ":"с ","Open":"Открыть","Delete make-up":"Удалить доработку","· goal":"· цель","Summary":"Итоги","Finish":"Завершить","Working sets completed":"Выполнено рабочих подходов","No exercises in this day yet. Add them in the \"Program\" tab.":"В этом дне пока нет упражнений. Добавьте их во вкладке «Программа».","Drag to reorder exercise":"Перетащить упражнение, чтобы изменить порядок","Done":"Готово","Single-exercise mode":"Режим одного упражнения","Expand exercise":"Развернуть упражнение","Collapse exercise":"Свернуть упражнение","Swapped for today":"Замена на сегодня","Restore original:":"Вернуть исходное:","Machine setup note":"Заметка к настройке тренажёра","Add a setup note…":"Добавить заметку о настройке…","Note / machine setup":"Заметка / настройки тренажёра","Last cycle's goal reached: recommend +":"Цель прошлого цикла выполнена: рекомендуем +","→ today":"→ сегодня","To add weight you need":"Для прибавки веса нужно","reps in all working sets.":"повт. во всех рабочих подходах.","Rest before exercise":"Отдых перед упражнением","Warm-up set ":"Разминочный подход ","Working set ":"Рабочий подход ","Rest until next":"Отдых до следующего","Set":"Подход","Remove last working set":"Убрать последний рабочий подход","End workout":"Закончить тренировку","Workout diary":"Дневник тренировок","New exercise":"Новое упражнение","Program":"Программа","Data is always stored in kg and ml; the switch only changes display and input.":"Данные всегда хранятся в кг и мл, переключатель меняет только показ и ввод.","Day name":"Название дня","Exercise name":"Название упражнения","Progression step":"Шаг прогрессии","Decrease step":"Уменьшить шаг","Increase step":"Увеличить шаг","Delete exercise":"Удалить упражнение","Rest between sets, s":"Отдых между подходами, с","Rest between sets, seconds":"Отдых между подходами, секунд","Add exercise":"Добавить упражнение","Data":"Данные","Everything is stored in this browser. Reset will delete workouts, notes and settings with no way back.":"Всё хранится в этом браузере. Сброс удалит тренировки, заметки и настройки без возможности вернуть.","Data reset":"Данные сброшены","Tap again: delete everything":"Нажмите ещё раз: удалить всё","Reset all data":"Сбросить все данные","Cancel":"Отмена","Recovery and daily life":"Восстановление и быт","Off-gym":"Вне зала","Date":"Дата","Duration or volume":"Длительность или объем","Comment":"Комментарий","Comment: how it went, how you feel":"Комментарий: как прошло, как себя чувствуете","Add note":"Добавить заметку","No notes yet. Log a sauna, sleep or home pull-up bar, and they will go into the AI coach report.":"Заметок пока нет. Запишите баню, сон или домашний турник, и они попадут в отчёт для AI-тренера.","Delete note":"Удалить заметку","Day":"День","Month":"Месяц","Weekly volume: current and previous cycle":"Тоннаж по неделям: текущий и прошлый цикл","No completed sets for this exercise yet.":"Для этого упражнения пока нет выполненных подходов.","Chest":"Грудь","Front delts":"Передняя дельта","Side delts":"Средняя дельта","Rear delts":"Задняя дельта","Biceps":"Бицепс","Triceps":"Трицепс","Lats":"Широчайшие","Upper back":"Верх спины","Lower back":"Поясница","Abs":"Пресс","Quads":"Квадрицепсы","Hamstrings":"Бицепс бедра","Glutes":"Ягодицы","Calves":"Икры","Barbell bench press":"Жим штанги лёжа","Dumbbell bench press":"Жим гантелей лёжа","Seated chest press machine":"Жим в тренажёре сидя","Dips":"Отжимания на брусьях","Cable crossover":"Сведение рук в кроссовере","Lat pulldown":"Тяга верхнего блока","Pull-ups":"Подтягивания","Seated cable row":"Тяга горизонтального блока","One-arm dumbbell row":"Тяга гантели в наклоне","Lever row machine":"Тяга в рычажном тренажёре","Barbell bent-over row":"Тяга штанги в наклоне","Cable face pull":"Тяга к лицу на блоке","Bent-over dumbbell flyes":"Разведения гантелей в наклоне","Cable rear delt flyes":"Разведения на заднюю дельту в кроссовере","Seated dumbbell press":"Жим гантелей сидя","Shoulder press machine":"Жим на плечи в тренажёре","Overhead press":"Армейский жим","Dumbbell front raise":"Подъёмы гантелей перед собой","Dumbbell lateral raise":"Махи гантелями в стороны","Cable lateral raise":"Махи в кроссовере","Barbell upright row":"Тяга штанги к подбородку","Barbell curl":"Сгибания рук со штангой","Dumbbell curl":"Сгибания рук с гантелями","Hammer curl":"Молотковые сгибания","Cable curl":"Сгибания на блоке","Skull crusher":"Французский жим","Cable triceps extension":"Разгибания рук на блоке","Close-grip bench press":"Жим узким хватом","Leg press":"Жим ногами","Hack squat":"Гакк-присед","Dumbbell lunges":"Выпады с гантелями","Front squat":"Фронтальный присед","Leg extension":"Разгибания ног","Dumbbell Romanian deadlift":"Румынская тяга с гантелями","Lying leg curl":"Сгибания ног лёжа","Seated leg curl":"Сгибания ног сидя","Back extension":"Гиперэкстензия","Glute bridge":"Ягодичный мост","Reverse lunges":"Выпады назад","High-foot leg press":"Жим ногами высоко","Calf press on leg press":"Икры в жиме ногами","Dumbbell calf raise":"Подъём на носки с гантелями","Crunches":"Скручивания","Hanging leg raise":"Подъём ног в висе","Plank":"Планка","Cable crunch":"Скручивания на блоке","Deadlift":"Становая тяга","Good morning":"Наклоны со штангой","Not trained":"Не тренируется","Low volume, maintenance load":"Низкий объём, поддерживающая нагрузка","Optimal volume for growth":"Оптимальный объём для роста","High load, overtraining risk":"Высокая нагрузка, риск перетренированности","Front view":"Вид спереди","Back view":"Вид сзади",", selected":", выбрано","Deleted exercise":"Удалённое упражнение","Day, ":"День, ","Week, ":"Неделя, ","Month, ":"Месяц, ","Cycle ":"Цикл ","Report selected below: copy it manually":"Отчёт выделен ниже: скопируйте его вручную","Report copied. Paste it into the AI chat":"Отчёт скопирован. Вставьте его в чат с ИИ","Backup saved":"Резервная копия сохранена","Backup shared":"Резервная копия отправлена","Save cancelled":"Сохранение отменено","Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file":"Скачивание здесь недоступно, копия скопирована в буфер. Вставьте её в заметки или сохраните как файл .json","Download isn't available here. Copy the text below and save it as a .json file":"Скачивание здесь недоступно. Скопируйте текст ниже и сохраните его как файл .json","No completed sets to export yet":"Пока нет выполненных подходов для экспорта","History saved as CSV":"История сохранена в CSV","Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file":"Скачивание здесь недоступно, CSV скопирован в буфер. Вставьте его в заметки и сохраните как файл .csv","Download isn't available here. Copy the text below and save it as a .csv file":"Скачивание здесь недоступно. Скопируйте текст ниже и сохраните его как файл .csv","Couldn't read the data. A JSON backup from this app is required.":"Не удалось прочитать данные. Нужна резервная копия JSON из этого приложения.","Couldn't open the file":"Не удалось открыть файл","warm-up separately: ":"разминка отдельно: ","Sets":"Подходов","Best e1RM":"Лучший e1RM","Average RIR":"Средний RIR","· training days:":"· дней с тренировкой:"," · avg rest ":" · средний отдых ","Analytics":"Аналитика","Exercises for the period":"Упражнения за период","No completed sets in this period. Tick off sets in the diary.":"За этот период нет выполненных подходов. Отметьте галочкой подходы в дневнике.","Best set ":"Лучший подход "," sets without weight: enter weight to calculate e1RM":" подх. без веса: впишите вес, чтобы считать e1RM","Warm-up only":"Только разминка"," · warm-up: ":" · разминка: ","Load map":"Карта нагрузки","Working sets per muscle for the period. Supporting work counts as a fraction of a set.":"Рабочие подходы по мышцам за период. Вспомогательная работа считается долей подхода.","Front":"Спереди","Rear":"Сзади","Only working sets are highlighted.":"Подсвечиваются только рабочие подходы.","Muscle: ":"Мышца: ","direct ·":"прямых ·","indirect":"косвенных","sets":"подх.","Close muscle card":"Закрыть карточку мышцы","Volume: ":"Объём: ","Primary":"Основная","Supporting":"Вспомогательная","sets · volume":"подх. · тоннаж","Best:":"Лучший:","This muscle wasn't trained in the selected period.":"За выбранный период эту мышцу не нагружали.","In your program it's trained by:":"В программе её нагружает:","Tap a muscle to see sets and exercises.":"Нажмите на мышцу, чтобы увидеть подходы и упражнения.","Not linked to muscles:":"Не привязаны к мышцам:","Movement balance":"Баланс движений","Push and pull by sets for the period":"Жим и тяга по подходам за период","Not enough data for the period.":"Недостаточно данных за период.","Push":"Жим","Pull":"Тяга","· pull":"· тяга","sets including supporting muscles":"подх. с учётом вспомогательных мышц","PR wall":"Стена рекордов","All time, working sets only":"За всё время, только рабочие подходы","No completed sets yet":"Пока нет выполненных подходов","Max weight":"Макс. вес","Hide exercises without records":"Скрыть упражнения без рекордов","Workout history":"История тренировок","Completed workouts with survey results":"Завершённые тренировки с итогами опроса","No completed workouts yet":"Пока нет завершённых тренировок","Once you complete all working sets of a day, the workout will appear here.":"Когда закроете все рабочие подходы дня, тренировка появится здесь.","· C":"· Ц"," · early":" · досрочно","Time":"Время","min":"мин","Finished early: some exercises or sets weren't done.":"Завершена досрочно: часть упражнений или подходов не выполнена.","Survey not filled in":"Опрос не заполнен","Survey skipped":"Опрос пропущен","Make-up":"Доработка","rating ":"оценка ","Collapse":"Свернуть","Show all (":"Показать все (","Activity calendar":"Календарь активности","Last 8 weeks, columns start on Monday":"Последние 8 недель, столбцы начинаются с понедельника",", workout":", тренировка","Workout ·":"Тренировка ·","Off-gym ·":"Вне зала ·","Both":"Оба","Weekly volume":"Тоннаж по неделям",": gray — previous cycle":": серый — прошлый цикл","No data for this cycle yet.":"Пока нет данных по этому циклу.","Average e1RM":"Средний e1RM","Comparison will appear once the previous cycle has completed sets.":"Сравнение появится, когда в предыдущем цикле будут выполненные подходы.","AI coach":"AI-тренер","A structured summary of workouts, weights, cycle trends and off-gym notes for the selected period.":"Структурированная сводка по тренировкам, весам, динамике циклов и заметкам «Вне зала» за выбранный период.","Copy report for AI coach":"Скопировать отчет для AI-тренера","Report text":"Текст отчета","Backup":"Резервная копия","Move data between phone and computer: save the file on one device and load it on another.":"Перенос данных между телефоном и компьютером: сохраните файл на одном устройстве и загрузите на другом.","Download backup (JSON)":"Скачать резервную копию (JSON)","Download history (CSV)":"Скачать историю (CSV)","Load from file":"Загрузить из файла","Install to Home Screen":"Установить на экран «Домой»","Backup text":"Текст резервной копии","Hide text input":"Скрыть ввод текста","Or paste backup text":"Или вставить текст копии","Paste backup text":"Вставьте текст резервной копии","Paste the backup JSON here":"Вставьте сюда JSON резервной копии","Check text":"Проверить текст","Replace current data?":"Заменить текущие данные?","In backup:":"В копии:",". Data on this device will be replaced.":". Данные на этом устройстве будут заменены.","Data loaded":"Данные загружены","Replace current":"Заменить текущие","The diary failed to start":"Дневник не запустился","Your records in the browser are untouched. Error text:":"Ваши записи в браузере не тронуты. Текст ошибки:","Clear cache and reload":"Очистить кэш и перезагрузить","Data copied":"Данные скопированы","Couldn't copy":"Не удалось скопировать","Copy data":"Скопировать данные","Tap again: delete diary":"Нажмите ещё раз: удалить дневник","Reset diary data":"Сбросить данные дневника","Diary":"Дневник","Offline · data is saved on this device":"Офлайн · данные сохраняются на устройстве","Sections":"Разделы","Summary copied":"Итог скопирован","Couldn't copy the summary":"Не удалось скопировать итог","{{n}} of 5":"{{n}} из 5","Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).":"Старт цикла: на 5–10% ниже пика недели 3 ({{w}} {{u}}).","Last time RIR was 0 (to failure): hold the weight, no increase.":"В прошлый раз RIR 0 (в отказ): закрепите вес без прибавки.","Reps dropped below {{lo}}: hold the weight.":"Повторы упали ниже {{lo}}: закрепите вес.","All sets reached {{hi}} reps at RIR ≥ 1: +{{s}} {{u}}, reps from {{lo}}.":"Все подходы {{hi}} повт. при RIR ≥ 1: +{{s}} {{u}}, повторы с {{lo}}.","Top of the range reached, but some sets were at RIR 0: hold the weight.":"Верх диапазона закрыт, но часть подходов с RIR 0: закрепите вес.","Top of the range ({{hi}}) not reached in every set: same weight, +1 rep.":"Верх диапазона {{hi}} закрыт не во всех подходах: тот же вес, +1 повт.","Set {{t}}":"Подход {{t}}","Rest, {{t}} left":"Отдых, осталось {{t}}","l":"л","not started · {{n}} sets":"не начато · {{n}} подх.","{{done}} of {{plan}} · {{left}} left":"{{done}} из {{plan}} · осталось {{left}}","Tomorrow · {{d}}":"Завтра · {{d}}","Move to {{d}}":"Перенести на {{d}}","{{h}} h {{m}} min":"{{h}} ч {{m}} мин","{{m}} min":"{{m}} мин","{{delta}} {{u}} vs cycle {{c}} ({{prev}} {{u}})":"{{delta}} {{u}} к циклу {{c}} ({{prev}} {{u}})","last date — {{d}}":"последняя дата — {{d}}","No backup saved yet":"Резервная копия ещё не сохранялась","Last backup: {{d}} · {{ago}}":"Последняя копия: {{d}} · {{ago}}","More than two weeks have passed: update your backup.":"Прошло больше двух недель: обновите копию.","{{n}} sets":"{{n}} подх.","Weight, set {{n}}":"Вес, подход {{n}}","Reps, set {{n}}":"Повторения, подход {{n}}","RIR, set {{n}}":"RIR, подход {{n}}","Cycle {{c}} vs cycle {{p}}":"Цикл {{c}} к циклу {{p}}","Language":"Язык","Interface language. The AI coach report and CSV export stay in Russian.":"Язык интерфейса. Отчёт для AI-тренера и CSV остаются на русском.","Search language":"Найти язык","No languages found":"Язык не найден","Translation in progress":"Перевод в работе","Close":"Закрыть","Full Body A":"Фулбади A","Full Body B":"Фулбади B","Full Body C":"Фулбади C","Full Body":"Фулбади","Whole body three times a week":"Всё тело три раза в неделю","Every session trains all the major muscle groups with a few big compound lifts. Three days a week with rest days in between hit each muscle about every 48 hours.":"Каждая тренировка нагружает все крупные группы мышц через несколько базовых упражнений. Три дня в неделю с днями отдыха между ними бьют по каждой мышце примерно раз в 48 часов.","Each muscle works three times a week, so the main lifts progress quickly":"Каждая мышца работает три раза в неделю, поэтому базовые упражнения быстро прогрессируют","Only three days a week: easy to fit around work and life":"Всего три дня в неделю: легко вписать в рабочий график","A missed session is easy to move without breaking the plan":"Пропущенную тренировку легко перенести, не ломая план","Good for learning technique: the same lifts come around often":"Хорошо подходит для освоения техники: одни и те же движения повторяются часто","Little volume per muscle in one session, so experienced lifters stall sooner":"В одной тренировке мало объёма на каждую мышцу, поэтому опытные атлеты быстрее упираются в потолок","Sessions feel long because the whole body works every time":"Тренировки кажутся длинными: каждый раз работает всё тело","Little room for extra arm, shoulder and calf work":"Мало места для дополнительной работы на руки, плечи и икры","Upper A":"Верх A","Lower A":"Низ A","Upper B":"Верх B","Lower B":"Низ B","Upper / Lower":"Верх / Низ","Upper and lower body on alternate days":"Верх и низ тела по очереди","Four days a week: two upper-body sessions and two lower-body sessions. Each muscle group works twice a week, which balances volume and recovery well.":"Четыре дня в неделю: две тренировки верха и две низа тела. Каждая группа мышц работает дважды в неделю, это хороший баланс объёма и восстановления.","Each muscle twice a week: a proven frequency for growth":"Каждая мышца дважды в неделю: проверенная частота для роста","Enough volume per session without marathon workouts":"Достаточно объёма за тренировку без многочасовых занятий","Upper and lower days alternate, so one half of the body rests while the other works":"Верх и низ чередуются: одна половина тела отдыхает, пока работает другая","Suits beginners moving on and experienced lifters alike":"Подходит и тем, кто вышел из новичков, и опытным","Four fixed days a week: a missed session shifts the whole schedule":"Четыре фиксированных дня в неделю: пропуск сдвигает всё расписание","Upper days are long: chest, back, shoulders and arms in one session":"Дни верха получаются длинными: грудь, спина, плечи и руки в одной тренировке","Legs get only two sessions a week, and both are hard":"Ноги тренируются лишь дважды в неделю, и обе тренировки тяжёлые","Push day":"Жим","Pull day":"Тяга","Legs day":"Ноги","Push / Pull / Legs":"Жим / Тяга / Ноги","Pushing, pulling and legs on separate days":"Жимовые, тяговые и ноги отдельными днями","Muscles are grouped by movement: Push trains chest, shoulders and triceps, Pull trains back and biceps, Legs trains the lower body. Run it as 3 days a week, or repeat the three sessions twice for a 6-day week.":"Мышцы сгруппированы по типу движения: в жимовой день работают грудь, плечи и трицепс, в тяговый спина и бицепс, в день ног нижняя часть тела. Можно заниматься 3 дня в неделю или повторить три тренировки дважды за неделю, тогда выйдет 6 дней.","Muscles that work together train together, so sessions don't overlap":"Работающие вместе мышцы тренируются в один день, поэтому нагрузки не пересекаются","More exercises and sets per muscle than in a full-body session":"На каждую мышцу больше упражнений и подходов, чем в фулбади","Scales from 3 to 6 days as your schedule and recovery allow":"Масштабируется от 3 до 6 дней в зависимости от графика и восстановления","Clear structure: easy to remember what comes next":"Понятная структура: легко запомнить, что дальше","On the 3-day plan each muscle trains only once a week":"При трёх днях в неделю каждая мышца тренируется лишь раз в неделю","The 6-day plan leaves almost no days off and demands good recovery":"Шесть дней в неделю почти не оставляют выходных и требуют хорошего восстановления","A missed day leaves a muscle group without a session that week":"Пропущенный день оставляет группу мышц без тренировки на всю неделю","Upper Power":"Верх: сила","Lower Power":"Низ: сила","Upper Hypertrophy":"Верх: гипертрофия","Lower Hypertrophy":"Низ: гипертрофия","PHUL":"PHUL","Two strength days and two hypertrophy days":"Два силовых дня и два на гипертрофию","Power Hypertrophy Upper Lower. Two heavy days build strength on the big lifts, two higher-volume days build muscle size. Upper and lower body each train twice a week.":"Power Hypertrophy Upper Lower. Два тяжёлых дня развивают силу в базовых упражнениях, два более объёмных дня работают на размер мышц. Верх и низ тела тренируются по два раза в неделю.","Strength and muscle size are trained in one plan":"Сила и размер мышц развиваются в одном плане","Heavy days use long rests, volume days use shorter ones":"Тяжёлые дни идут с длинным отдыхом, объёмные с коротким","Each muscle twice a week with a different stimulus":"Каждая мышца дважды в неделю с разной нагрузкой","A clear way to get stronger in bench, squat and deadlift":"Понятный путь к росту силы в жиме, приседе и становой","Needs four training days and good recovery":"Нужны четыре тренировочных дня и хорошее восстановление","Heavy compound lifts are demanding for beginners":"Тяжёлые базовые упражнения сложны для новичков","Chest day":"Грудь","Back day":"Спина","Shoulders day":"Плечи","Arms day":"Руки","Bro split":"Бро-сплит","One muscle group a day, five days a week":"Одна группа мышц в день, пять дней в неделю","The classic bodybuilding split: chest, back, legs, shoulders and arms each get their own day. Every muscle group is hit hard once a week and then rests for six days.":"Классический бодибилдинг-сплит: грудь, спина, ноги, плечи и руки получают по отдельному дню. Каждая группа мышц получает тяжёлую тренировку раз в неделю и потом отдыхает шесть дней.","Lots of volume and exercise variety for one muscle group in a session":"Много объёма и разнообразия упражнений на одну группу мышц за тренировку","A full week of recovery for each muscle":"Целая неделя восстановления для каждой мышцы","Focused sessions: all your energy goes to one muscle group":"Тренировки сфокусированы: вся энергия уходит на одну группу мышц","Easy to add extra work for a lagging muscle group":"Легко добавить работу для отстающей группы мышц","Each muscle trains only once a week, less often than most programs for growth":"Каждая мышца работает раз в неделю, это реже, чем в большинстве программ на рост","Five days a week: a missed day leaves a muscle untrained for two weeks":"Пять дней в неделю: пропущенный день оставляет мышцу без нагрузки две недели","Less suited to beginners, who progress faster with higher frequency":"Хуже подходит новичкам, которые быстрее прогрессируют при большей частоте","{{n}}-day split":"{{n}}-дневный сплит","Active program":"Активная программа","Program catalog":"Каталог программ","Main program":"Основная программа","My main":"Моя основная","Active":"Активна","Active now":"Активна сейчас","Compare programs":"Сравнить программы","Choose this program":"Выбрать эту программу","Return to main program":"Вернуться к основной программе","Switch anyway":"Всё равно переключить","Active program: {{name}}":"Активная программа: {{name}}","Cycle {{c}} of the current program isn't finished. Its progress stays saved, and you can come back to it any time.":"Цикл {{c}} текущей программы не завершён. Прогресс сохранится, и вы сможете вернуться к ней в любой момент.","Who it suits":"Кому подходит","Main benefits":"Главные преимущества","Drawbacks and limits":"Минусы и ограничения","Split":"Состав сплита","Level":"Уровень","Days per week":"Дней в неделю","Workout length":"Длительность тренировки","Goal":"Цель","Main focus":"Основной фокус","Recovery demand":"Сложность восстановления","Parameter":"Параметр","{{d}} d/wk":"{{d}} дн./нед.","~{{m}} min":"~{{m}} мин","Beginner":"Новичок","Intermediate":"Средний","Advanced":"Расширенное","Strength":"Силовые","Muscle mass":"Набор массы","Fat loss":"Снижение жира","Maintenance":"Поддержание формы","Hypertrophy":"Гипертрофия","Endurance":"Выносливость","Low load":"Низкая","Moderate load":"Средняя","High load":"Высокая","Every major muscle group gets direct work":"Каждая крупная группа мышц получает прямую работу","Good frequency: {{list}} train on two or more days a week":"Хорошая частота: {{list}} тренируются два раза в неделю и чаще","Pushing and pulling are balanced ({{push}} vs {{pull}} exercises)":"Жим и тяга сбалансированы ({{push}} против {{pull}} упражнений)","Legs get solid work: {{e}}":"Ноги получают серьёзную работу: {{e}}","Few training days a week ({{n}}): easy to fit in and to recover from":"Мало тренировочных дней в неделю ({{n}}): легко вписать в график и восстановиться","Short sessions: about {{m}} min":"Короткие тренировки: около {{m}} мин","Your history is kept here: {{w}}":"Здесь хранится ваша история: {{w}}","Machine setup notes are saved for: {{e}}":"Заметки по настройке тренажёров сохранены для: {{e}}","You choose every exercise, so it fits your equipment and preferences":"Каждое упражнение выбрано вами, поэтому программа подходит вашему залу и предпочтениям","Day “{{d}}” has no exercises":"В дне «{{d}}» нет упражнений","No direct work for: {{list}}":"Нет прямой работы на: {{list}}","{{list}} train only once a week":"{{list}} тренируются лишь раз в неделю","Legs are under-represented: {{n}} of {{t}} exercises":"Ног мало: {{n}} из {{t}} упражнений","More pushing than pulling ({{push}} vs {{pull}}): add rows or pulldowns to balance the shoulders":"Жима больше, чем тяги ({{push}} против {{pull}}): добавьте тяги, чтобы уравновесить плечи","More pulling than pushing ({{pull}} vs {{push}}): add presses to balance the shoulders":"Тяги больше, чем жима ({{pull}} против {{push}}): добавьте жимы, чтобы уравновесить плечи","The longest day has {{n}} exercises, about {{m}} min":"В самый длинный день {{n}} упражнений, примерно {{m}} мин","Few training days ({{n}}): weekly volume stays small":"Мало тренировочных дней ({{n}}): недельный объём остаётся небольшим","Many training days ({{n}}) leave little time to recover":"Много тренировочных дней ({{n}}) оставляют мало времени на восстановление","Not linked to muscles: {{list}}. The load map skips them.":"Не привязаны к мышцам: {{list}}. Карта нагрузки их пропускает.","The split is yours alone and nobody checks it, so review it every few cycles":"Сплит целиком ваш и никем не проверяется, поэтому пересматривайте его раз в несколько циклов","Your own {{n}}-day split: {{days}}. {{e}} in total, about {{m}} min per workout.":"Ваш {{n}}-дневный сплит: {{days}}. Всего {{e}}, примерно {{m}} мин на тренировку.","Your own {{n}}-day split, {{e}}":"Ваш {{n}}-дневный сплит, {{e}}","The benefits and drawbacks above are generated from your current exercises and update when you edit the program.":"Преимущества и минусы выше собраны по вашим текущим упражнениям и меняются, когда вы правите программу.","Swipe the table sideways. Tap a program name to open its card.":"Таблицу можно листать вбок. Нажмите на название программы, чтобы открыть её карточку.","Workout length is estimated from the number of exercises. For your own program, level and focus are approximate.":"Длительность оценена по числу упражнений. Для вашей программы уровень и фокус указаны приблизительно.","Your own program: level and focus are approximate.":"Ваша программа: уровень и фокус указаны приблизительно.","Days, exercises and steps can be edited at any time":"Дни, упражнения и шаги можно менять в любой момент","The main chest press: chest, front delts and triceps work together.":"Базовый жим для груди: вместе работают грудь, передняя дельта и трицепс.","Pull the shoulder blades together, keep the feet planted and lower the bar to mid-chest.":"Сведите лопатки, упритесь ногами в пол и опускайте штангу к середине груди.","Chest press with a longer range of motion where each arm works on its own.":"Жим на грудь с большей амплитудой, где каждая рука работает отдельно.","Lower until the elbows sit just below the bench, then press up and slightly together.":"Опускайте гантели, пока локти не окажутся чуть ниже скамьи, и жмите вверх и немного к центру.","A stable chest press for safe, hard sets close to failure.":"Устойчивый жим для груди: безопасно работать близко к отказу.","Set the handles at mid-chest height and don't let the shoulders roll forward.":"Поставьте рукояти на уровень середины груди и не заводите плечи вперёд.","Machine press that copies the dip: chest, triceps and front delts.":"Жим в тренажёре, повторяющий брусья: грудь, трицепс и передняя дельта.","Lean slightly forward and press through the palms.":"Слегка наклонитесь вперёд и давите ладонями.","Bodyweight press that loads the lower chest and triceps.":"Жим с весом тела: нагружает нижнюю часть груди и трицепс.","Lean forward for more chest, stay upright for more triceps.":"Наклон вперёд добавляет груди, вертикальный корпус добавляет трицепсу.","Chest isolation with constant tension.":"Изоляция груди с постоянным натяжением.","Keep a soft bend in the elbows and squeeze for a second at the centre.":"Слегка согните локти и на секунду задержитесь в центре.","Vertical pull for lats and biceps; add weight when bodyweight gets easy.":"Вертикальная тяга для широчайших и бицепса; добавляйте вес, когда собственного станет мало.","Start by pulling the shoulders down, then bring the chest to the bar.":"Сначала опустите плечи вниз, потом тяните грудь к перекладине.","Cable version of the pull-up: lats, upper back and biceps.":"Блочная версия подтягиваний: широчайшие, верх спины и бицепс.","Pull the bar to the upper chest with the elbows down and slightly forward.":"Тяните рукоять к верху груди, локти вниз и немного вперёд.","Heavy horizontal pull for the whole back.":"Тяжёлая горизонтальная тяга для всей спины.","Hinge at the hips, keep the back flat and pull to the lower ribs.":"Наклонитесь в тазу, держите спину ровной и тяните к нижним рёбрам.","Controlled row for mid-back thickness.":"Контролируемая тяга для толщины середины спины.","Don't swing: pull the elbows back and squeeze the shoulder blades.":"Без раскачки: тяните локти назад и сводите лопатки.","One-sided row that evens out strength between the left and right.":"Тяга одной рукой выравнивает силу правой и левой сторон.","Keep the torso still and pull the dumbbell toward the hip, not the shoulder.":"Держите корпус неподвижным и тяните гантель к бедру, а не к плечу.","A supported row that loads the back without tiring the lower back.":"Тяга с упором: нагружает спину и не утомляет поясницу.","Press the chest into the pad and finish every rep with the shoulder blades together.":"Прижмите грудь к подушке и в конце каждого повтора сводите лопатки.","Strengthens the lower back and glutes.":"Укрепляет поясницу и ягодицы.","Move from the hips and stop in a straight line; don't hyperextend.":"Работайте тазом и останавливайтесь на прямой линии, без прогиба.","The heaviest full-body pull: hamstrings, glutes and back.":"Самая тяжёлая тяга для всего тела: задняя поверхность бедра, ягодицы и спина.","Keep the bar over the mid-foot and push the floor away.":"Держите штангу над серединой стопы и отталкивайтесь от пола.","Standing barbell press: shoulders and triceps with a braced core.":"Жим штанги стоя: плечи и трицепс при напряжённом корпусе.","Squeeze the glutes, keep the ribs down and move the head through at the top.":"Напрягите ягодицы, держите рёбра вниз и наверху выведите голову вперёд.","Shoulder press with free arms and back support.":"Жим на плечи со свободными руками и опорой для спины.","Press slightly inward and don't let the lower back arch.":"Жмите немного к центру и не прогибайте поясницу.","A guided press that lets you push the shoulders hard and safely.":"Жим по фиксированной траектории: можно безопасно работать на плечи в полную силу.","Adjust the seat so the handles start at ear level.":"Подберите сиденье так, чтобы рукояти стартовали на уровне ушей.","The main side-delt isolation for wider-looking shoulders.":"Главная изоляция средней дельты, делает плечи шире.","Lead with the elbows to shoulder height and don't swing the weight.":"Ведите локтями до уровня плеч и не раскачивайте вес.","Side delts with constant tension across the whole range.":"Средняя дельта с постоянным натяжением на всём ходе.","Stand sideways to the stack and keep the wrist below the elbow.":"Встаньте боком к блоку и держите кисть ниже локтя.","Guided side raise that is easy to take to failure.":"Махи по фиксированной траектории: легко довести до отказа.","Press with the elbows against the pads, not with the hands.":"Давите локтями на подушки, а не кистями.","Rear delts and upper back, often neglected.":"Задняя дельта и верх спины, которые часто недооценивают.","Use light weight and slow reps; think of spreading the arms apart.":"Лёгкий вес и медленные повторы; разводите руки в стороны.","Rear delts and upper back, good for healthy shoulders.":"Задняя дельта и верх спины, полезно для здоровья плеч.","Pull the rope toward the face and rotate the hands outward.":"Тяните канат к лицу и разворачивайте кисти наружу.","Isolates the front delts.":"Изолированно работает передняя дельта.","Raise to eye level without leaning back.":"Поднимайте до уровня глаз, не откидываясь назад.","Side delts and traps in one pull.":"Средняя дельта и трапеции в одной тяге.","Use a wide grip and stop at chest height to spare the shoulders.":"Широкий хват и остановка на уровне груди берегут плечи.","The classic mass builder for the biceps.":"Классика для массы бицепса.","Keep the elbows by the sides and lower slowly.":"Прижмите локти к бокам и опускайте медленно.","Biceps curl with a free wrist path.":"Сгибание на бицепс со свободным положением кисти.","Rotate the palm up as you curl and avoid swinging.":"Разворачивайте ладонь вверх при подъёме и не раскачивайтесь.","Works the biceps and forearms for thicker arms.":"Нагружает бицепс и предплечья, руки становятся толще.","Keep the thumbs up and the elbows still.":"Большие пальцы вверх, локти неподвижны.","Biceps with constant cable tension.":"Бицепс с постоянным натяжением блока.","Stand a step back so the cable pulls even at the bottom.":"Отойдите на шаг, чтобы блок тянул и в нижней точке.","Triceps isolation lying on a bench.":"Изоляция трицепса лёжа на скамье.","Keep the upper arms still and lower to the forehead or just behind it.":"Плечи неподвижны, опускайте штангу ко лбу или чуть за голову.","Triceps pushdown with an easy-to-adjust load.":"Разгибание на трицепс на блоке с лёгкой настройкой веса.","Pin the elbows to the ribs and fully straighten the arms.":"Прижмите локти к рёбрам и полностью разгибайте руки.","Triceps pushdown with an underhand grip.":"Разгибание на трицепс обратным хватом.","Keep the wrists neutral and stop if the elbows complain.":"Кисти в нейтральном положении; при боли в локтях остановитесь.","Triceps-focused press that still loads the chest.":"Жим с упором на трицепс, который ещё и нагружает грудь.","Hands about shoulder-width apart, elbows tucked.":"Хват примерно на ширине плеч, локти прижаты.","The king of leg exercises: quads, glutes and the core.":"Главное упражнение для ног: квадрицепсы, ягодицы и корпус.","Knees track over the toes; go deeper only if the back stays neutral.":"Колени идут по линии носков; опускайтесь глубже, только если спина остаётся нейтральной.","Upright squat that emphasises the quads.":"Присед с вертикальным корпусом и акцентом на квадрицепсы.","Keep the elbows high so the bar doesn't roll forward.":"Держите локти высоко, чтобы штанга не скатывалась вперёд.","Machine squat with back support that loads the quads.":"Присед в тренажёре с упором для спины, хорошо нагружает квадрицепсы.","Feet lower on the platform for more quads, higher for more glutes.":"Ноги ниже на платформе дают больше квадрицепсов, выше — больше ягодиц.","Heavy leg work without loading the spine.":"Тяжёлая работа ног без нагрузки на позвоночник.","Don't lock the knees at the top and keep the hips on the seat.":"Не выпрямляйте колени до упора и не отрывайте таз от сиденья.","One-leg work for quads and glutes that also trains balance.":"Работа на одной ноге для квадрицепсов и ягодиц, развивает баланс.","Take a long step and lower the back knee straight down.":"Делайте длинный шаг и опускайте заднее колено вертикально вниз.","A lunge that is kinder to the knees and loads the glutes.":"Выпад назад: мягче для коленей и сильнее нагружает ягодицы.","Step back and keep most of the weight on the front foot.":"Шагните назад и держите основной вес на передней ноге.","Quad isolation that is easy to take to failure.":"Изоляция квадрицепса, которую легко довести до отказа.","Pause for a second at the top and control the way down.":"Задержитесь наверху на секунду и опускайте под контролем.","Hip hinge for the hamstrings and glutes.":"Наклон в тазу для задней поверхности бедра и ягодиц.","Push the hips back, keep the bar close and feel the stretch behind the thighs.":"Уводите таз назад, держите штангу близко и чувствуйте растяжение сзади бёдер.","The same hinge with dumbbells, easier to learn.":"То же движение с гантелями, его проще освоить.","Slide the dumbbells along the thighs and keep the back flat.":"Ведите гантели вдоль бёдер и держите спину ровной.","Hamstring isolation on the machine.":"Изоляция задней поверхности бедра в тренажёре.","Keep the hips pressed to the pad and don't jerk the weight.":"Прижмите таз к скамье и не дёргайте вес.","Hamstrings worked in a stretched position, good for growth.":"Задняя поверхность бедра работает в растянутом положении, это хорошо для роста.","Set the pad just above the heels and pull smoothly.":"Подушку ставьте чуть выше пяток и тяните плавно.","Direct glute work with a short, safe range of motion.":"Прямая работа на ягодицы с короткой и безопасной амплитудой.","Tuck the ribs down and squeeze the glutes at the top.":"Опустите рёбра и сожмите ягодицы вверху.","The main calf builder with straight legs.":"Основное упражнение для икр на прямых ногах.","Use the full range and pause in the bottom stretch.":"Работайте на полной амплитуде и задерживайтесь внизу.","Targets the deeper soleus muscle of the calf.":"Нагружает камбаловидную мышцу, лежащую глубже в голени.","Slow reps with a pause at the bottom.":"Медленные повторы с паузой внизу.","Calf raise on the leg press for heavy loads.":"Подъёмы на икры в жиме ногами с большим весом.","Keep the knees almost straight and push through the balls of the feet.":"Колени почти прямые, давите передней частью стопы.","A calf raise you can do at home or on a step.":"Подъёмы на икры, которые можно делать дома или на ступеньке.","Hold a dumbbell and rise high, pausing at the top.":"Держите гантель и поднимайтесь высоко, делая паузу наверху.","The basic abs exercise.":"Базовое упражнение на пресс.","Lift only the shoulder blades and keep the lower back on the floor.":"Отрывайте только лопатки, поясница остаётся на полу.","A hard exercise for the abs and hip flexors.":"Сложное упражнение для пресса и сгибателей бедра.","Curl the pelvis up instead of swinging the legs.":"Подкручивайте таз вверх, а не раскачивайте ноги.","A static hold for the whole core.":"Статическое удержание для всего корпуса.","Squeeze the glutes and keep the body in one line.":"Напрягите ягодицы и держите тело в одну линию.","Weighted abs exercise you can progress.":"Пресс с отягощением, в котором можно прогрессировать.","Round the spine and bring the elbows toward the knees.":"Скругляйте позвоночник и тяните локти к коленям.","A hip hinge for the lower back and hamstrings.":"Наклон в тазу для поясницы и задней поверхности бедра.","Use a light weight and keep the back flat.":"Берите лёгкий вес и держите спину ровной.","Back & lats":"Спина","Shoulders":"Плечи","Arms":"Руки","Legs & glutes":"Ноги и ягодицы","Core & abs":"Пресс и корпус","Barbell":"Штанга","Dumbbells":"Гантели","Machine":"Тренажёр","Cable":"Блок","Bodyweight":"Свой вес","How to perform":"Как выполнять","Tip":"Совет","Add":"Добавить","Add from library":"Добавить из списка","Exercise library":"Список упражнений","Search exercises":"Найти упражнение","Nothing found":"Ничего не найдено","Add your own exercise":"Добавить своё упражнение","Build your own program":"Собрать свою программу","Program builder":"Конструктор программы","Pick exercises from the library, day by day.":"Выбирайте упражнения из списка по дням.","Program name":"Название программы","My program":"Моя программа","Day {{n}}":"День {{n}}","Days":"Дни","Add day":"Добавить день","Delete day":"Удалить день","No exercises yet. Add the first one from the library.":"Упражнений пока нет. Добавьте первое из списка.","Move up":"Выше","Move down":"Ниже","Remove":"Убрать","Live check":"Проверка на лету","Add at least one exercise to see the check.":"Добавьте хотя бы одно упражнение, чтобы увидеть проверку.","Create program":"Создать программу","Add at least one exercise to create the program.":"Добавьте хотя бы одно упражнение, чтобы создать программу.","You can keep up to 8 of your own programs. Delete one first.":"Можно хранить до 8 своих программ. Сначала удалите одну.","Program created: {{name}}":"Программа создана: {{name}}","Custom":"Своя","Delete program":"Удалить программу","Tap again: delete program":"Нажмите ещё раз: удалить программу","The program will be deleted. Its workouts stay in the history.":"Программа будет удалена. Её тренировки останутся в истории.","Program deleted":"Программа удалена","Mode":"Режим","Walking":"Ходьба","Running":"Бег","Cycling":"Велосипед","Elliptical":"Эллипс","Swimming":"Плавание","Rowing":"Гребля","Stair climber":"Степпер","Intervals":"Интервалы","Other":"Другое","mi":"миль","km":"км","bpm":"уд/мин","kcal":"ккал","{{n}} min":"{{n}} мин","Very easy":"Очень легко","Easy":"Легко","Moderate":"Умеренно","Tough":"Тяжело","Note":"Заметка","Data on this device will be replaced.":"Данные на этом устройстве будут заменены.","All-out":"На пределе","New cardio session":"Новое кардио","Activity":"Вид активности","Duration, min":"Длительность, мин","Distance, {{u}}":"Дистанция, {{u}}","Average heart rate":"Средний пульс","How did it feel?":"Как ощущения?","1 is very easy, 5 is all-out":"1 — очень легко, 5 — на пределе","Calories, kcal":"Калории, ккал","auto":"авто","≈ {{n}} kcal by activity, time and weight {{w}} {{u}}. Enter your own number to replace it.":"≈ {{n}} ккал по виду активности, времени и весу {{w}} {{u}}. Введите своё число, чтобы заменить оценку.","Leave empty to use the automatic estimate (±20%).":"Оставьте пустым, чтобы взять автоматическую оценку (±20%).","Route, treadmill incline, how you felt":"Маршрут, наклон дорожки, самочувствие","Save session":"Сохранить","Enter the duration in minutes":"Укажите время в минутах","Cardio saved":"Кардио сохранено","Today":"Сегодня","Yesterday":"Вчера","Minutes":"Минуты","Sessions":"Тренировки","Calories":"Калории","of {{n}}":"из {{n}}","no goal":"без цели","Set weekly goals in the Goals tab.":"Задайте недельные цели во вкладке «Цели».","Weekly goal met. Nice work!":"Цель недели выполнена. Отличная работа!","Weeks with the goal met in a row: {{n}}":"Недель подряд с выполненной целью: {{n}}","Every session counts toward this week's goal.":"Каждая тренировка идёт в зачёт цели недели.","Add cardio session":"Добавить кардио","History":"История","No cardio yet. Add your first session.":"Кардио пока нет. Добавьте первую тренировку.","Session deleted":"Тренировка удалена","Tap again to delete":"Нажмите ещё раз, чтобы удалить","Delete session":"Удалить тренировку","Delete":"Удалить","Show less":"Свернуть","Show all ({{n}})":"Показать все ({{n}})","Calories are an estimate (±20%) from activity, time, speed and your latest weight.":"Калории оцениваются (±20%) по виду активности, времени, скорости и вашему последнему весу.","Body weight":"Вес тела","Weigh-in":"Взвешивание","Weight, {{u}}":"Вес, {{u}}","Save weight":"Сохранить вес","Enter a realistic weight":"Укажите реальный вес","Weight saved":"Вес сохранён","Target saved":"Цель сохранена","No weigh-ins yet. Save the first one above.":"Взвешиваний пока нет. Сохраните первое выше.","Now":"Сейчас","Since start":"С начала","from {{w}}":"с {{w}}","Last 7 days":"За 7 дней","need more data":"мало данных","Target reached":"Цель достигнута","To go: {{n}} {{u}}":"Осталось: {{n}} {{u}}","Target":"Цель","Trend":"Тренд","Period":"Период","30 days":"30 дней","90 days":"90 дней","All time":"Всё время","Add at least two weigh-ins to see the chart.":"Добавьте хотя бы два взвешивания, чтобы увидеть график.","The line is a smoothed trend; dots are single weigh-ins.":"Линия показывает сглаженный тренд, точки — отдельные взвешивания.","Weight trend chart":"График веса","Target weight":"Целевой вес","Set target":"Задать","Clear target":"Убрать цель","Weigh-ins":"Взвешивания","Delete weigh-in":"Удалить взвешивание","Decrease":"Меньше","Increase":"Больше","Off":"Выкл","Minutes per week":"Минут в неделю","WHO suggests 150 or more":"ВОЗ советует от 150","Sessions per week":"Тренировок в неделю","Calories per week":"Ккал в неделю","Optional, from estimates":"Необязательно, по оценке","A week counts when every goal that is on is reached.":"Неделя засчитывается, когда достигнуты все включённые цели.","This week":"Эта неделя","Left this week: {{n}} min. About {{d}} min a day.":"Осталось на неделе: {{n}} мин. Примерно {{d}} мин в день.","Keep going to reach the other goals.":"Продолжайте, чтобы выполнить остальные цели.","Last 8 weeks":"Последние 8 недель","Goal met: {{n}} of 8":"Цель выполнена: {{n}} из 8","Bright bars are weeks with the goal met. The dashed line is your minutes goal.":"Яркие столбцы — недели с выполненной целью. Пунктир — цель по минутам.","Weeks in a row: {{n}}":"Недель подряд: {{n}}","Minutes per week, last 8 weeks":"Минуты по неделям, последние 8 недель","{{n}} entries saved and no backup yet.":"Записей уже {{n}}, а резервной копии нет.","New entries since the last backup: {{n}}.":"Новых записей с последней копии: {{n}}.","Download cardio and weight (CSV)":"Скачать кардио и вес (CSV)","No cardio or weight entries to export yet":"Кардио и веса для экспорта пока нет","In backup: cardio {{c}}, weigh-ins {{w}}, workouts {{s}}.":"В копии: кардио — {{c}}, взвешиваний — {{w}}, силовых — {{s}}.","Replace":"Заменить","Switch between strength training and cardio. Data of both modes is kept and shows in Analytics.":"Переключайтесь между силовыми и кардио. Данные обоих режимов сохраняются и видны в аналитике.","Weekly goals":"Недельные цели","Cardio and weight":"Кардио и вес","Distance":"Дистанция","By activity":"По видам активности","Longest session":"Самая долгая","Farthest":"Самая дальняя","No cardio or weigh-ins yet.":"Кардио и взвешиваний пока нет.","No cardio in this period.":"За период кардио нет.","Strength training":"Силовые тренировки","Workouts":"Тренировки","Full strength analytics: switch to Strength mode in the Program tab.":"Подробная силовая аналитика: переключите режим «Силовые» во вкладке «Программа».","Cardio, weight and workouts":"Кардио, вес и силовые","cardio":"кардио","Cardio ·":"Кардио ·","cardio {{c}}, weigh-ins {{w}}":"кардио — {{c}}, взвешиваний — {{w}}","App background":"Фон приложения","Cards":"Карточки","Fields and controls":"Поля и кнопки","Tab bar glass":"Нижняя панель","Text":"Текст","Secondary text":"Второй текст","Muted text":"Приглушённый текст","Borders":"Границы","Accent border":"Граница акцента","Accent":"Акцент","Accent tint":"Подложка акцента","Second tone":"Второй тон","Low intensity":"Слабая нагрузка","Peak intensity":"Пиковая нагрузка","Text on accent":"Текст на акценте","Danger":"Опасность","Danger tint":"Подложка опасности","Glow":"Свечение","Body map fill":"Силуэт: заливка","Body map outline":"Силуэт: контур","Shadow":"Тень","opacity":"прозрачность","Start from":"Начать с","Main theme":"Основная","Dark theme":"Тёмная","Light theme":"Светлая","Custom theme":"Пользовательская","Main colors":"Основные цвета","Quick accent":"Быстрый акцент","Every color in detail":"Каждый цвет подробно","Changing a main color resets the fine settings that depend on it.":"Смена основного цвета сбрасывает зависящие от него тонкие настройки.","Reset fine settings":"Сбросить тонкие настройки","Hide theme text":"Скрыть текст темы","Share or import theme text":"Поделиться темой или загрузить из текста","Theme text":"Текст темы","Paste theme text here":"Вставьте текст темы сюда","Copy my theme":"Скопировать мою тему","Apply text":"Применить","Theme applied":"Тема применена","Couldn't read the theme text":"Не удалось прочитать текст темы","Theme copied":"Тема скопирована","Copy the text below":"Скопируйте текст ниже","Settings, appearance and data":"Настройки, оформление и данные","More":"Прочее","Appearance":"Оформление","Pick a theme or build your own palette.":"Выберите тему или соберите свою палитру.","Theme":"Тема","Card corner radius":"Скругление карточек","Control corner radius":"Скругление кнопок и полей","Interface scale":"Масштаб интерфейса","Reset appearance":"Сбросить оформление","Workspace":"Рабочее пространство","Move blocks up and down, set their width and size, or hide them. Open a screen in layout mode:":"Двигайте блоки вверх и вниз, меняйте ширину и размер или скрывайте их. Откройте экран в режиме расположения:","The Diary and this screen keep a fixed layout. Block names are saved per language.":"Дневник и этот экран остаются с фиксированным расположением. Настройки блоков хранятся отдельно для каждого языка.","Layouts reset":"Расположение сброшено","Tap again: reset all layouts":"Нажмите ещё раз: сбросить всё расположение","Reset all layouts":"Сбросить всё расположение","Block layout":"Расположение блока","Width":"Ширина","Smaller":"Меньше","Larger":"Крупнее","Show block":"Показать блок","Hide block":"Скрыть блок","Layout mode":"Режим расположения","Reset screen":"Сбросить экран","Goals":"Цели","Add goal":"Добавить цель","Strength targets with a forecast from your pace":"Силовые цели с прогнозом по вашему темпу","No goals yet":"Целей пока нет","Pick an exercise, set a target for e1RM or working weight and a date. The app tracks progress and forecasts when you will get there.":"Выберите упражнение, задайте цель по e1RM или рабочему весу и срок. Приложение покажет прогресс и спрогнозирует, когда вы её достигнете.","New goal":"Новая цель","Edit goal":"Изменить цель","Target type":"Тип цели","Working weight":"Рабочий вес","e1RM is the estimated one-rep max from your working sets.":"e1RM — расчётный максимум на одно повторение по вашим рабочим подходам.","The heaviest weight you lifted in a working set.":"Самый тяжёлый вес, который вы подняли в рабочем подходе.","Target, {{u}}":"Цель, {{u}}","Now: {{v}} {{u}}":"Сейчас: {{v}} {{u}}","No data for this exercise yet":"По этому упражнению пока нет данных","Use {{v}} {{u}}":"Подставить {{v}} {{u}}","Deadline (optional)":"Срок (по желанию)","In 6 weeks":"Через 6 недель","In 12 weeks":"Через 12 недель","No deadline":"Без срока","Save goal":"Сохранить цель","Enter a target weight":"Введите целевой вес","The goal must be above your current result ({{v}} {{u}})":"Цель должна быть выше текущего результата ({{v}} {{u}})","Pick a future date":"Выберите дату в будущем","You already have this goal":"Такая цель уже есть","Goal limit reached (24)":"Достигнут предел целей (24)","Goal saved":"Цель сохранена","Goal deleted":"Цель удалена","Delete goal":"Удалить цель","Tap again: delete goal":"Нажмите ещё раз: удалить цель","until {{d}}":"до {{d}}","no deadline":"без срока","of {{v}} {{u}}":"из {{v}} {{u}}","Reached":"Достигнута","On track":"На курсе","Almost on pace":"Почти успеваете","Needs a faster pace":"Нужен темп выше","Progress has stalled":"Рост остановился","Deadline passed":"Срок прошёл","Forecast ready":"Есть прогноз","Not enough data":"Мало данных","Forecast: {{d}}":"Прогноз: {{d}}","Forecast is more than 3 years away":"Прогноз дальше 3 лет","Pace: +{{v}} {{u}}/wk":"Темп: +{{v}} {{u}}/нед.","At least 3 sessions over 3 weeks are needed for a forecast":"Для прогноза нужны минимум 3 тренировки за 3 недели","Needs +{{v}} {{u}}/wk to make the deadline":"Чтобы успеть к сроку, нужно +{{v}} {{u}}/нед.","{{n}} d left":"осталось {{n}} дн.","Started at {{v}} {{u}}":"Старт: {{v}} {{u}}","created {{d}}":"создана {{d}}","Reached goals: {{n}}":"Достигнутые цели: {{n}}","Reached {{d}}":"Достигнута {{d}}","Goal: {{k}} {{v}} / {{t}} {{u}}":"Цель: {{k}} {{v}} / {{t}} {{u}}","Set a goal":"Поставить цель","Add another goal":"Добавить ещё цель","Goal reached: {{n}}, {{t}} {{u}}":"Цель достигнута: {{n}}, {{t}} {{u}}","Deload":"Разгрузка","Deload week":"Неделя разгрузки","Deload: about 15% lighter than usual.":"Разгрузка: вес примерно на 15% ниже обычного.","e1RM is down in {{n}} of {{m}} exercises (up to −{{p}}%): {{names}}":"e1RM снизился в {{n}} из {{m}} упражнений (до −{{p}}%): {{names}}","Reps in reserve fell: RIR {{a}} vs {{b}} before":"Запас повторений упал: RIR {{a}} против {{b}} раньше","{{p}}% of working sets fell short of the target reps":"{{p}}% рабочих подходов не дотянули до нижней границы повторений","Discomfort marked on training days in the last 2 weeks: {{n}}":"Дискомфорт отмечен в тренировочные дни за последние 2 недели: {{n}}","Wellbeing after workouts averages {{a}} out of 5":"Самочувствие после тренировок в среднем {{a}} из 5","Weeks in a row without a deload: {{n}}":"Недель подряд без разгрузки: {{n}}","Deload recommended":"Нужна разгрузка","Consider a deload":"Стоит разгрузиться","Keep an eye on it":"Присмотритесь","All good":"Всё в порядке","Weights about 15% lower, 2 working sets per exercise. Keep 3–4 reps in reserve.":"Вес примерно на 15% ниже, по 2 рабочих подхода на упражнение. Оставляйте запас 3–4 повторения.","Normal week restored":"Обычная неделя возвращена","Back to a normal week":"Вернуть обычную неделю","Your body needs a lighter week":"Организму нужна лёгкая неделя","Time to think about a deload":"Стоит подумать о разгрузке","This week is already light in your plan: add no weight and keep 3–4 reps in reserve.":"Эта неделя и так лёгкая по плану: не добавляйте вес и держите запас 3–4 повторения.","Make this a deload week":"Сделать эту неделю разгрузочной","Not now":"Не сейчас","Deload week on: 2 working sets, weights −15%":"Неделя разгрузки включена: по 2 подхода, вес −15%","Recovery":"Восстановление","Fatigue signals from your recent training":"Сигналы усталости по вашим последним тренировкам","No signs of overload. Strength and reps in reserve look normal.":"Признаков перегрузки нет. Силовые показатели и запас повторений в норме.","At least 3 workout days in the last 5 weeks and 2 in the last 10 days are needed for an assessment.":"Для оценки нужны минимум 3 тренировочных дня за последние 5 недель и 2 за последние 10 дней.","Last deload: {{d}}":"Последняя разгрузка: {{d}}","No deloads yet":"Разгрузок пока не было","A deload was done recently, so no new suggestions for now.":"Недавно была разгрузка, поэтому новых предложений пока нет.","Deload weeks":"Недели разгрузки","Cycle {{c}} · week {{w}}":"Цикл {{c}} · неделя {{w}}","How it works":"Как это работает","The app compares your last 10 days with the previous 4 weeks: e1RM, reps in reserve, missed reps, discomfort marks, wellbeing and how many weeks in a row you have trained. A deload week keeps the exercises but cuts working sets to 2 and weights by about 15%. Deload weeks are skipped when the next cycle's weights are planned and in these comparisons.":"Приложение сравнивает последние 10 дней с предыдущими 4 неделями: e1RM, запас повторений, недобор повторений, отметки дискомфорта, самочувствие и число недель подряд без паузы. В неделе разгрузки упражнения те же, но рабочих подходов 2, а вес примерно на 15% ниже. Недели разгрузки не учитываются ни при планировании весов следующего цикла, ни в этих сравнениях.","Rest {{t}}":"Отдых {{t}}","Superset":"Суперсет","Superset with next":"Суперсет со следующим","Remove from superset":"Убрать из суперсета","Superset created: sets alternate":"Суперсет создан: подходы чередуются","Superset removed":"Суперсет разъединён","A superset holds up to 3 exercises":"В суперсете не больше 3 упражнений","Nothing to link with":"Не с чем связывать: упражнение последнее","Switch":"Переход","switch":"переход","Sets alternate between the exercises; rest is timed after each round.":"Подходы чередуются: Р1 первого, Р1 второго и так далее. Отдых засекается после каждого круга, переход между упражнениями пишется отдельно.","Body measurements":"Замеры тела","Add measurements":"Добавить замеры","Save measurements":"Сохранить замеры","Neck":"Шея","Waist":"Талия","Hips":"Бёдра","Thigh":"Бедро","Calf":"Икра","Body fat, %":"Жир, %","cm":"см","in":"дюйм","Last 30 days":"За 30 дней","Check the value: {{name}}":"Проверьте значение: {{name}}","Enter at least one measurement":"Введите хотя бы один замер","Measurements saved":"Замеры сохранены","Measurement deleted":"Замер удалён","Delete measurement":"Удалить замер","Measure at the same time of day, relaxed; keep the tape snug but not tight. Fill in only what you measured.":"Измеряйте в одно время суток, расслабленно; лента плотно, но не сжимая. Заполните только то, что измерили.","No measurements yet. Add the first ones above.":"Замеров пока нет. Добавьте первые выше.","Pick a measurement to see its trend":"Выберите показатель, чтобы увидеть динамику","Add at least two measurements to see the chart.":"Добавьте минимум два замера, чтобы увидеть график.","Weight vs {{name}}":"Вес и {{name}}","Change since the first entry in the period, %":"Изменение с первой записи периода, %","Download measurements (CSV)":"Скачать замеры (CSV)","No measurements to export yet":"Пока нет замеров для экспорта","Measurements saved as CSV":"Замеры сохранены в CSV","Weekly review":"Недельный разбор","in progress":"идёт","Previous week":"Предыдущая неделя","Next week":"Следующая неделя","{{n}} of {{m}}":"{{n}} из {{m}}","last week: {{n}}":"прошлая неделя: {{n}}","vs last week":"к прошлой неделе","sessions: {{n}}":"занятий: {{n}}","goal met":"цель выполнена","goal not met":"цель не выполнена","How it went":"Как всё прошло","Body":"Тело","For next week":"На следующую неделю","No entries for this week.":"За эту неделю записей нет.","Copy review":"Скопировать разбор","Review copied":"Разбор скопирован","Fatigue signals are building: consider a deload week (see Recovery).":"Копятся признаки усталости: подумайте о неделе разгрузки (см. «Восстановление»).","{{n}} of {{m}} planned workouts were done. Pick fixed days for the missing ones.":"Выполнено {{n}} из {{m}} запланированных тренировок. Выберите постоянные дни для недостающих.","Cardio goal missed by {{n}} min: plan the sessions in advance.":"До цели по кардио не хватило {{n}} мин: запланируйте занятия заранее.","Cardio goal missed: plan the sessions in advance.":"Цель по кардио не выполнена: запланируйте занятия заранее.","Discomfort was marked ({{names}}): watch the technique and hold off on adding weight there. If pain persists, see a doctor.":"Отмечен дискомфорт ({{names}}): следите за техникой и не прибавляйте там вес. Если боль не проходит, обратитесь к врачу.","Wellbeing after workouts averages {{a}} out of 5: check your sleep and rest days.":"Самочувствие после тренировок в среднем {{a}} из 5: проверьте сон и дни отдыха.","Progression is working: keep the plan and don't rush the weights.":"Прогрессия работает: держите план и не форсируйте вес.","No changes needed: keep going to plan.":"Менять ничего не нужно: продолжайте по плану.","My swaps":"Мои замены","Suggestions":"Подсказки","Remember this swap":"Запомнить замену","Remove saved swap":"Убрать сохранённую замену","Saved swaps":"Сохранённые замены","Add a swap":"Добавить замену","Swap name":"Название замены","Swap saved: {{name}}":"Замена сохранена: {{name}}","Swap removed: {{name}}":"Замена убрана: {{name}}","Up to {{n}} saved swaps per exercise":"Не больше {{n}} сохранённых замен на упражнение","Already saved":"Эта замена уже сохранена","Saved swaps show up first in “Swap for today”.":"Сохранённые замены показываются первыми в «Заменить сегодня».","Skip to content":"Перейти к содержимому","Extras":"Ещё","Pick a theme and an accent color.":"Выберите тему и цвет акцента.","Accent color":"Цвет акцента","Your own palette, corner radius and the layout of the screens.":"Своя палитра, скругления и расположение блоков на экранах.","A custom theme is active. Its colors are in Advanced.":"Включена своя тема. Её цвета в разделе «Расширенное».","Lilac":"Сиреневый","Blue":"Синий","Cyan":"Голубой","Green":"Зелёный","Yellow":"Жёлтый","Orange":"Оранжевый","Pink":"Розовый","Mint":"Мятный","Exercise options":"Параметры упражнения","Cardio goals":"Цели кардио","Strength, cardio or both together. Data of every mode is kept and shows in Analytics.":"Силовые, кардио или оба вместе. Данные всех режимов сохраняются и видны в «Аналитике».","Welcome":"Добро пожаловать","Weekly goal":"Цель на неделю","Choose a program":"Выберите программу","How do you want to start?":"С чего начнём?","Step {{n}} of {{t}}":"Шаг {{n}} из {{t}}","Three short steps and you can train. Everything can be changed later in “More”.":"Три коротких шага, и можно тренироваться. Всё это потом меняется в «Прочее».","What will you log?":"Что будете записывать?","Sets, weights and progression by cycles":"Подходы, веса и прогрессия по циклам","Walking, running, cycling, body weight and weekly goals":"Ходьба, бег, велосипед, вес тела и цели на неделю","Strength workouts and cardio in one diary":"Силовые тренировки и кардио в одном дневнике","Set a target for the week. Progress rings in the diary follow it.":"Задайте цель на неделю. По ней считаются кольца прогресса.","Start from a ready program. You can edit it, switch it, or build your own in the “Program” tab.":"Начните с готовой программы. Её можно изменить, сменить или собрать свою во вкладке «Программа».","{{d}} days a week · ~{{m}} min":"{{d}} дн. в неделю · ~{{m}} мин","Data stays on this device. Save a backup from time to time in “More”.":"Данные хранятся на этом устройстве. Время от времени сохраняйте резервную копию в «Прочее».","Start from scratch":"Начать с чистого листа","An empty diary with your settings":"Пустой дневник с вашими настройками","Load a backup":"Загрузить резервную копию","A JSON file saved from this app on another device":"JSON-файл, сохранённый в этом приложении на другом устройстве","See it with sample data":"Посмотреть на примере","Two weeks of made-up workouts to explore the app. You can clear them with one tap.":"Две недели выдуманных тренировок, чтобы освоиться. Убираются одним нажатием.","Backup loaded":"Резервная копия загружена","Sample data: made-up workouts to show how the app works.":"Пример: выдуманные тренировки, чтобы показать, как всё работает.","Clear and start":"Очистить и начать","Sample data cleared":"Пример удалён","Height":"Рост","Other measurements":"Остальные замеры","Hide other measurements":"Скрыть остальные замеры","Show other measurements ({{n}})":"Остальные замеры ({{n}})","Collapse: {{t}}":"Свернуть: {{t}}","Period summary":"Итоги периода","Cycle volume":"Объём по циклам","Underweight":"недостаточный вес","Normal range":"норма","Overweight":"избыточный вес","Obesity":"ожирение","Body mass index":"Индекс массы тела","BMI":"ИМТ","From your latest weight and height. BMI doesn't account for muscle mass, so it reads high for people who lift a lot.":"По последним весу и росту. ИМТ не учитывает мышечную массу, поэтому у тех, кто много тренируется, он бывает завышен.","Add your height to see your BMI.":"Добавьте рост, чтобы видеть ИМТ.","Exercise settings":"Настройки упражнения","Swaps: {{n}}":"Замен: {{n}}","Exercises: {{n}}":"Упражнений: {{n}}","No exercises yet":"Упражнений пока нет","Workout":"Тренировка","best":"лучший","Completed":"Выполнено","{{d}}/{{t}} working sets":"{{d}}/{{t}} рабочих","Tick off at least one set to finish the workout":"Отметьте хотя бы один подход, чтобы закончить тренировку","Strength and cardio together":"Силовые и кардио вместе","Undo":"Отменить","Exercise deleted":"Упражнение удалено","Note deleted":"Заметка удалена","Set removed":"Подход удалён","Weigh-in deleted":"Взвешивание удалено","{{n}} workout and exercise names are still in another language.":"Названий тренировок и упражнений на другом языке: {{n}}.","Program names translated":"Названия программы переведены","Translate program names":"Перевести названия программы","Your data was restored from the browser's backup storage":"Данные восстановлены из запасного хранилища браузера","Storage is protected from automatic browser cleanup":"Хранилище защищено от автоочистки браузера","A spare copy is kept in the browser's second storage":"Запасная копия хранится во втором хранилище браузера","Pick at least one workout day or turn on the weigh-in reminder":"Выберите хотя бы один день тренировки или включите напоминание о взвешивании","Time to train":"Пора на тренировку","Calendar file saved. Open it to add the reminders to your calendar.":"Файл календаря сохранён. Откройте его, чтобы добавить напоминания в календарь.","Couldn't save the file here":"Не получилось сохранить файл здесь","Reminders":"Напоминания","Reminders go to your phone's calendar: it notifies you even when the app is closed.":"Напоминания попадают в календарь телефона: он напомнит, даже когда приложение закрыто.","Workout days":"Дни тренировок","Weekly weigh-in":"Еженедельное взвешивание","Same day and time each week gives a cleaner trend":"Один и тот же день и время дают более точный тренд","Weigh-in day":"День взвешивания","Weigh-in time":"Время взвешивания","Add to calendar":"Добавить в календарь","The file repeats every week. If you change the days, add the new file and delete the old events in the calendar.":"События повторяются каждую неделю. Если смените дни, добавьте новый файл и удалите старые события в календаре.","Warm-up {{n}}":"Разминка {{n}}","Set {{n}} of {{t}}":"Подход {{n}} из {{t}}","Show current set":"Показать текущий подход","Set in progress":"Идёт подход","Start":"Старт","About the app":"О приложении","version {{v}}":"версия {{v}}","All data stays on this device. The app has no accounts, ads or tracking.":"Все данные остаются на этом устройстве. В приложении нет аккаунтов, рекламы и слежки.","Questions and ideas":"Вопросы и идеи","Address copied":"Адрес скопирован","Select the address and copy it":"Выделите адрес и скопируйте его","Copy":"Копировать","Privacy policy":"Политика конфиденциальности","Terms of use":"Условия использования","The app gives general training guidance and is not medical advice. If you have health conditions, pain or injuries, talk to a doctor before training.":"Приложение даёт общие рекомендации по тренировкам и не является медицинской консультацией. Если есть заболевания, боль или травмы, перед тренировками посоветуйтесь с врачом.","Error copied. Send it to {{e}}":"Ошибка скопирована. Отправьте её на {{e}}","Copy error for the developer":"Скопировать ошибку для разработчика","Back to «{{name}}»":"Вернуться к «{{name}}»","plan: {{n}}, above plan":"план: {{n}}, сверх плана","Check the weight and reps":"Проверьте вес и повторы","Gray numbers are suggestions. Keep them or type your own.":"Серые цифры — подсказка. Оставьте их или введите свои.","Tap «Start» at the bottom":"Нажмите «Старт» внизу","Do the set. The timer counts how long it takes.":"Выполните подход, таймер засечёт время.","Tap the check when you finish":"Нажмите галочку, когда закончите","Rest starts counting by itself.":"Отдых начнёт считаться сам.","First set logged!":"Первый подход записан!","Keep going the same way. After a few workouts the app starts suggesting weights and shows your progress in Analytics.":"Продолжайте так же. Через пару тренировок приложение начнёт подсказывать веса и покажет прогресс в «Аналитике».","Got it":"Понятно","First workout":"Первая тренировка","How to log a set":"Как записать подход","Hide tips":"Скрыть подсказки","What weight do you usually use here?":"С каким весом вы обычно работаете?","We'll fill in the working sets and work out the warm-up.":"Заполним рабочие подходы и рассчитаем разминку.","e.g. 40":"например, 40","Fill in":"Заполнить","Not sure where to start?":"Не знаю, с чего начать","Pick a light weight you can lift 15 times with clean form: an empty bar (20 kg), light dumbbells or the lightest stack on the machine. If the last reps feel easy, add {{s}} next time. The app will then suggest weights by itself.":"Возьмите лёгкий вес, который чисто поднимете 15 раз: пустой гриф (20 кг), лёгкие гантели или самый лёгкий блок тренажёра. Если последние повторы даются легко, в следующий раз добавьте {{s}}. Дальше приложение будет подсказывать веса само.","Weights filled in. Adjust any set if needed.":"Веса заполнены. Поправьте любой подход, если нужно.","Month summary":"Итоги месяца","New records":"Новые рекорды","Consistency is the record this month":"Главный рекорд месяца — регулярность","Image saved":"Картинка сохранена","Couldn't create the image here":"Не получилось создать картинку здесь","Records":"Рекорды","Share as image":"Поделиться картинкой","{{n}} weeks in a row":"{{n}} нед. подряд по плану","New record! e1RM {{v}} {{u}} (+{{d}} {{u}})":"Новый рекорд! e1RM {{v}} {{u}} (+{{d}} {{u}})","Exercise diagram":"Схема упражнения","Diagram: {{n}}":"Схема: {{n}}","Your progress will show up here":"Здесь появится ваш прогресс","After the first workout: weekly review, volume, records, muscle load map and goals.":"После первой тренировки: недельный разбор, тоннаж, рекорды, карта мышц и цели.","Start the first workout":"Начать первую тренировку","No cardio yet":"Кардио пока нет","Walks, runs and rides appear here with minutes, distance and calories.":"Прогулки, пробежки и велосипед появятся здесь с минутами, дистанцией и калориями.","Your weight trend starts here":"Здесь начнётся тренд веса","Weigh in at the same time of day. After two entries you will see a smoothed trend.":"Взвешивайтесь в одно и то же время. После двух записей появится сглаженный тренд.","Recovery counts too":"Восстановление тоже считается","Imported {{w}} workouts from {{s}}":"Импортировано тренировок из {{s}}: {{w}}","This doesn't look like a Strong or Hevy export. Export a CSV in the app settings and try again.":"Не похоже на экспорт Strong или Hevy. Выгрузите CSV в настройках того приложения и попробуйте снова.","Couldn't read the file":"Не получилось прочитать файл","Move from another app":"Перенос из другого приложения","Bring your history from Strong or Hevy: export a CSV there and load it here. Records, exercise history and suggested weights will take it into account.":"Перенесите историю из Strong или Hevy: выгрузите там CSV и загрузите сюда. Рекорды, история упражнений и подсказки веса её учтут.","{{w}} workouts imported from {{s}}":"Из {{s}} перенесено тренировок: {{w}}","If the file has no units, the weights are in":"Если в файле не указаны единицы, веса в","Units in the file":"Единицы в файле","Load CSV from Strong or Hevy":"Загрузить CSV из Strong или Hevy","Imported history removed":"Импортированная история удалена","Remove imported history":"Удалить импортированную историю","import":"импорт","Best weights":"Лучшие веса","Choose exercises":"Выбрать упражнения","You can pick up to 3 exercises":"Можно выбрать до 3 упражнений","Pick up to three exercises to show here and on the image.":"Выберите до трёх упражнений, они появятся здесь и на картинке.","Up to 3. Only exercises done this month are listed.":"До трёх. В списке только упражнения, сделанные в этом месяце.","You marked poor sleep today":"Вы отметили плохой сон","You marked high fatigue today":"Вы отметили сильную усталость","Short sleep in Off-gym: {{h}} h":"Короткий сон во «Вне зала»: {{h}} ч","Low well-being in Off-gym: {{v}}/10":"Низкое самочувствие во «Вне зала»: {{v}}/10","You felt drained after the last workout":"После прошлой тренировки самочувствие было плохим","Fatigue has been building up in recent workouts":"В последних тренировках копится усталость","Light workout today":"Сегодня облегчённая тренировка","Working weights are 10% lower. Keep the technique clean and stop 2–3 reps short of failure.":"Рабочие веса снижены на 10%. Следите за техникой и оставляйте 2–3 повтора в запасе.","One working set less in each exercise. Keep the weights and leave 2–3 reps in reserve.":"В каждом упражнении на один рабочий подход меньше. Веса прежние, 2–3 повтора в запасе.","This workout won't lower your progression: next time suggestions are based on your normal sessions.":"Прогрессию это не собьёт: в следующий раз подсказки возьмутся из обычных тренировок.","Normal workout restored":"Обычная тренировка возвращена","Back to the normal workout":"Вернуть обычную тренировку","Smart adaptation":"Умная адаптация","Go lighter today?":"Сегодня облегчённо?","A lighter session keeps the habit and the training stimulus without loading your nervous system further.":"Облегчённая тренировка сохранит привычку и стимул, но не перегрузит нервную систему.","Light mode: weights −10%":"Облегчённый режим: веса −10%","Light mode: one set less":"Облегчённый режим: на подход меньше","−10% weight":"−10% веса","−1 set":"−1 подход","Train as planned":"Тренироваться как обычно","How are you today?":"Как вы сегодня?","Two taps. If you're tired, the app will offer a lighter session.":"Два нажатия. Если вы устали, приложение предложит облегчённую тренировку.","Normal":"Нормально","Energy":"Энергия","Tired":"Устал","Fresh":"Бодр","L":"Л","M":"С","H":"Т","W{{w}}":"Н{{w}}","Two workouts on {{d}}":"Две тренировки {{d}}","A second full session the same day mostly adds fatigue: the weights in it are usually 10–15% lower and technique gets worse.":"Вторая полноценная тренировка в тот же день в основном добавляет усталость: веса в ней обычно на 10–15% ниже, техника хуже.","Move one of them to another day.":"Перенесите одну из них на другой день.","If you really want two sessions, split them by at least 6 hours and keep the second one light.":"Если хочется именно две, разнесите их минимум на 6 часов и сделайте вторую лёгкой.","{{n}} days in a row: {{a}} – {{b}}":"{{n}} дня подряд: {{a}} – {{b}}","The nervous system and joints need about 48 hours between hard sessions. By the third day in a row working weights usually drop 5–10% and form slips, so the last workout gives less than it costs.":"Нервной системе и суставам нужно около 48 часов между тяжёлыми тренировками. К третьему дню подряд рабочие веса обычно падают на 5–10%, а техника «плывёт», так что последняя тренировка даёт меньше, чем забирает.","Put a rest or light cardio day in between.":"Поставьте между ними день отдыха или лёгкого кардио.","If the days train different muscles (upper/lower), back-to-back is acceptable: watch how you feel.":"Если дни на разные мышцы (верх/низ), подряд допустимо: следите за самочувствием.","Or keep the plan and make the third workout lighter (−10% weight).":"Или оставьте как есть и сделайте третью тренировку облегчённой (−10% веса).","Same muscles two days in a row: {{m}}":"Одни и те же мышцы два дня подряд: {{m}}","{{a}} and {{b}} hit the same main muscles. Big muscle groups recover in 48–72 hours, so the second day starts tired.":"«{{a}}» и «{{b}}» нагружают одни и те же основные мышцы. Крупные группы восстанавливаются 48–72 часа, поэтому второй день начнётся уставшим.","Leave a day between them or put the other workout in the middle.":"Оставьте между ними день или поставьте в середину другую тренировку.","Hard week with little rest":"Тяжёлая неделя без отдыха","In the hard week (4–6 reps) heavy sets tax the nervous system the most. 48 hours between sessions keeps the weights up.":"В тяжёлую неделю (4–6 повт.) тяжёлые подходы сильнее всего нагружают нервную систему. 48 часов между тренировками помогают удержать веса.","Spread the hard-week workouts every other day if your schedule allows.":"Если расписание позволяет, ставьте тренировки тяжёлой недели через день.","{{n}} days without training: {{a}} – {{b}}":"{{n}} дн. без тренировок: {{a}} – {{b}}","You won't lose strength in that time, but progress per week slows down. If it's a holiday or a busy week, that's fine.":"Сила за это время не уйдёт, но прогресс в неделю замедлится. Если это отпуск или загруженная неделя, всё нормально.","If you can, move one workout into the gap.":"Если получится, перенесите одну тренировку в этот промежуток.","Weeks overlap":"Недели наложились","{{a}} is planned after {{b}}. Progression goes light → medium → hard, so the weights may feel off.":"«{{a}}» стоит позже, чем «{{b}}». Прогрессия идёт лёгкая → средняя → тяжёлая, поэтому веса могут ощущаться непривычно.","Swap the dates or finish the previous week first.":"Поменяйте даты местами или сначала завершите прошлую неделю.","Looks well balanced":"Расписание сбалансировано","There is at least one day between workouts and the weeks go in order. That's an even load for recovery.":"Между тренировками есть хотя бы день, недели идут по порядку. Нагрузка на восстановление ровная.","Cycle {{c}}, week {{w}}":"цикл {{c}}, неделя {{w}}","Cycle plan":"План цикла","{{n}} of {{t}} workouts have a date":"С датой {{n}} из {{t}} тренировок","next: {{d}}":"следующая: {{d}}","Optional: put workouts on the calendar":"По желанию: расставьте тренировки по датам","{{n}} tips":"Советов: {{n}}","Plan cleared":"План очищен","Put at least one upcoming workout on a date first":"Сначала поставьте на дату хотя бы одну будущую тренировку","Calendar file saved. Open it to add the workouts to your calendar.":"Файл календаря сохранён. Откройте его, чтобы добавить тренировки в календарь.","Cycle {{c}}":"Цикл {{c}}","Dates are optional: plan all, some or none. Tap a workout below, then a day in the calendar. Change it any time.":"Даты необязательны: можно расставить все, часть или ни одной. Нажмите тренировку ниже, затем день в календаре. Менять можно в любой момент.","done":"сделано","Choose a day for: {{n}}":"Выберите день для: {{n}}","Week {{w}}":"Неделя {{w}}","done {{d}}":"сделано {{d}}","no date":"без даты","Date for {{n}}":"Дата для: {{n}}","Remove date":"Убрать дату","Schedule review":"Разбор расписания","Put at least two workouts on dates and tips about the order and rest will appear here.":"Поставьте на даты хотя бы две тренировки, и здесь появятся подсказки про порядок и отдых.","Moved {{n}} to {{d}}":"«{{n}}» перенесена на {{d}}","Move {{n}} to {{d}}":"Перенести «{{n}}» на {{d}}","These are tips, not rules. If your plan works for you, keep it.":"Это подсказки, а не правила. Если вам так удобно, оставляйте.","Quick fill":"Быстро заполнить","Mon Wed Fri":"Пн Ср Пт","Tue Thu Sat":"Вт Чт Сб","Mon Thu Sat":"Пн Чт Сб","Clear plan":"Очистить план","Time and duration come from Reminders in More. After changes, add the file again: most calendars update the same events.":"Время и длительность берутся из «Напоминаний» в «Прочее». После изменений добавьте файл заново: большинство календарей обновят те же события.","planned for today":"по плану сегодня","planned: {{d}}":"по плану: {{d}}","Places all remaining workouts from today on the chosen weekdays. Done ones stay as they are.":"Расставит все оставшиеся тренировки с сегодняшнего дня по выбранным дням недели. Сделанные не тронет.","Plan filled":"План заполнен","{{n}}-day split with wave periodization, {{e}}":"{{n}}-дневный сплит с волновой периодизацией, {{e}}","From the author (for the lazy)":"От автора (для ленивых)","The author's own program: review it every few cycles and adjust it to how you progress":"Авторская программа: пересматривайте её раз в несколько циклов и подстраивайте под свой прогресс","The author's {{n}}-day split with wave periodization: {{days}}. {{e}} in total, about {{m}} min per workout.":"Авторский {{n}}-дневный сплит с волновой периодизацией: {{days}}. Всего {{e}}, примерно {{m}} мин на тренировку.","The author considers pull-ups the best back exercise and does them at home on a doorway pull-up bar. He strongly recommends it to everyone.":"Автор считает подтягивания лучшим упражнением для спины и делает их дома на домашнем турнике. Крайне рекомендует всем.","Level and focus are approximate.":"Уровень и фокус указаны приблизительно.","all done":"всё сделано","{{n}} without a date":"без даты: {{n}}","no dates":"без дат","Workout · GymOtrYAd":"Тренировка · GymOtrYAd","Weigh-in · GymOtrYAd":"Взвешивание · GymOtrYAd","Error in GymOtrYAd":"Ошибка в GymOtrYAd","no workout days":"дни не выбраны","weigh-in {{d}} {{t}}":"взвешивание {{d}} {{t}}","Strong or Hevy, CSV file":"Strong или Hevy, файл CSV","scale {{n}}%":"масштаб {{n}}%","Back and biceps also get pull-ups at home on a doorway bar, which the author considers the best back exercise":"Спина и бицепс дополнительно работают в подтягиваниях дома на турнике: автор считает их лучшим упражнением для спины","Built around pull-ups at home: without them there is too little pulling and biceps work":"Рассчитана на подтягивания дома: без них тяговой работы и бицепса будет мало","Abs, biceps and front delts get no separate exercises on purpose: they work in squats, rows, presses and pull-ups":"Пресс, бицепс и передняя дельта намеренно без отдельных упражнений: они работают в приседе, тяге, жиме и подтягиваниях","Minimum exercises by design: if you want more arm or ab work, add one exercise to a day":"Минимум упражнений задуман специально: если хочется больше рук или пресса, добавьте по одному упражнению в день","Saving files isn't available here. Use More → Backup.":"Сохранение файлов здесь недоступно. Используйте «Прочее → Резервная копия».","Protect your workouts":"Защитите свои тренировки","Safari may delete a website's data if you don't open it for 7 days. Add GymOtrYAd to the Home Screen: there your records are kept reliably.":"Safari может удалить данные сайта, если не открывать его 7 дней. Добавьте GymOtrYAd на экран «Домой»: там записи хранятся надёжно.","Save a backup first: the Home Screen app has its own storage.":"Сначала сохраните резервную копию: у приложения на экране «Домой» своё хранилище.","Save backup":"Сохранить копию","Tap Share at the bottom of Safari.":"Нажмите «Поделиться» внизу Safari.","Choose «Add to Home Screen».":"Выберите «На экран „Домой“».","Open GymOtrYAd from the icon and load the copy: More → Backup → Load from file.":"Откройте GymOtrYAd с иконки и загрузите копию: «Прочее → Резервная копия → Загрузить из файла».","Hide steps":"Скрыть шаги","How to install":"Как установить","Later":"Позже","Install GymOtrYAd":"Установите GymOtrYAd","As an app it opens faster, works offline and keeps your data more reliably.":"Как приложение он открывается быстрее, работает без интернета и надёжнее хранит данные.","Install":"Установить","Time to save a backup":"Пора сохранить резервную копию","{{n}} entries and no backup yet. One file keeps everything safe if the phone is lost or reset.":"Записей уже {{n}}, а копии ещё нет. Один файл сохранит всё, если телефон потеряется или сбросится.","Last backup was {{d}} days ago.":"Последняя копия была {{d}} дн. назад.","Show the next tip":"Показать следующую подсказку","Interface language. Exports and the AI coach report follow it too.":"Язык интерфейса. На нём же будут файлы экспорта и отчёт для AI-тренера.","Incline barbell bench press":"Жим штанги на наклонной скамье","Press on a 30° bench that shifts the work to the upper chest.":"Жим на скамье под 30°, смещает нагрузку на верх груди.","Keep the angle low, about 30°: higher turns it into a shoulder press.":"Держите угол невысоким, около 30°: выше жим уходит в плечи.","Incline dumbbell press":"Жим гантелей на наклонной скамье","Upper chest press with a free path for each arm.":"Жим на верх груди, каждая рука двигается свободно.","Lower the dumbbells to the sides of the upper chest, elbows about 45° from the body.":"Опускайте гантели к верху груди, локти примерно под 45° к корпусу.","Decline bench press":"Жим штанги на скамье с наклоном вниз","Press with the head lower than the hips: more lower chest, less shoulder.":"Жим головой вниз: больше нижней части груди, меньше плеч.","Hook the legs securely and lower the bar to the lower chest.":"Надёжно зафиксируйте ноги и опускайте гриф к низу груди.","Smith machine bench press":"Жим лёжа в Смите","Bench press on a fixed track: easy to set up and safe without a spotter.":"Жим лёжа по фиксированной траектории: просто и безопасно без страхующего.","Place the bench so the bar touches mid-chest.":"Поставьте скамью так, чтобы гриф касался середины груди.","Incline chest press machine":"Жим в тренажёре на верх груди","Stable upper chest press for safe hard sets.":"Стабильный жим на верх груди для тяжёлых и безопасных подходов.","Keep the shoulder blades on the pad and press up and slightly together.":"Лопатки прижаты к спинке, жмите вверх и немного навстречу.","Dumbbell flyes":"Разведения гантелей лёжа","Chest isolation with a deep stretch at the bottom.":"Изоляция груди с глубоким растяжением внизу.","Keep a slight bend in the elbows and stop when you feel a stretch, not pain.":"Локти слегка согнуты, опускайте до растяжения, а не до боли.","Low-to-high cable fly":"Сведения в кроссовере снизу вверх","Cable fly from low pulleys that targets the upper chest.":"Сведения от нижних блоков с упором на верх груди.","Bring the hands up to chin height and squeeze at the top.":"Сводите руки до уровня подбородка и задерживайтесь вверху.","Push-ups":"Отжимания от пола","The classic bodyweight press: works anywhere, add a backpack for load.":"Классический жим весом тела: можно делать где угодно, для нагрузки добавьте рюкзак.","Keep the body in one line and lower the chest close to the floor.":"Тело в одну линию, опускайте грудь почти до пола.","Floor press":"Жим лёжа с пола","Partial bench press from the floor: strong lockout, kind to the shoulders.":"Жим с пола с короткой амплитудой: сила в дожиме и бережно к плечам.","Let the upper arms touch the floor for a moment, then press.":"Плечи касаются пола на мгновение, затем жим.","Chin-ups":"Подтягивания обратным хватом","Underhand pull-up with more biceps work.":"Подтягивания хватом снизу, больше работы бицепса.","Hands shoulder-width apart, pull the chest to the bar.":"Хват на ширине плеч, тянитесь грудью к перекладине.","Neutral-grip pull-ups":"Подтягивания параллельным хватом","Palms-facing pull-up, the easiest grip on the elbows and shoulders.":"Подтягивания ладонями друг к другу, самый щадящий хват для локтей и плеч.","Pull the elbows down to the ribs and avoid swinging.":"Тяните локти вниз к рёбрам, без раскачки.","Assisted pull-up machine":"Подтягивания в гравитроне","Pull-ups with a counterweight: a way to learn them and add reps.":"Подтягивания с противовесом: способ научиться и набрать повторы.","Less counterweight means more work: reduce it step by step.":"Чем меньше противовес, тем тяжелее: снижайте его постепенно.","Close-grip lat pulldown":"Тяга верхнего блока узким хватом","Pulldown with a V-handle for a longer pull through the lats.":"Тяга с V-рукоятью: длинная амплитуда для широчайших.","Lean back slightly and pull the handle to the upper chest.":"Чуть отклонитесь назад и тяните рукоять к верху груди.","Straight-arm pulldown":"Пуловер на блоке стоя","Lat isolation without the biceps.":"Изоляция широчайших без участия бицепса.","Keep the arms almost straight and push the bar down to the hips.":"Руки почти прямые, ведите рукоять вниз к бёдрам.","T-bar row":"Тяга Т-грифа","Heavy row with a landmine or T-bar for back thickness.":"Тяжёлая тяга Т-грифа для толщины спины.","Keep the back flat and pull the handles to the lower chest.":"Спина прямая, тяните рукояти к низу груди.","Chest-supported dumbbell row":"Тяга гантелей лёжа на наклонной скамье","Row with the chest on an incline bench: no lower back strain, no cheating.":"Тяга лёжа грудью на скамье: без нагрузки на поясницу и без читинга.","Let the dumbbells hang, then pull the elbows back and up.":"Опустите гантели вниз, затем тяните локти назад и вверх.","Pendlay row":"Тяга Пендлея","Explosive row from the floor with the torso parallel to it.":"Взрывная тяга от пола с корпусом параллельно полу.","Return the bar to the floor every rep and reset the back.":"Каждый повтор возвращайте гриф на пол и заново выстраивайте спину.","Inverted row":"Австралийские подтягивания","Horizontal bodyweight row under a bar or rings.":"Горизонтальная тяга весом тела под перекладиной или кольцами.","The lower the body, the harder it is: keep it in one straight line.":"Чем ниже корпус, тем тяжелее; тело держите одной линией.","Rack pull":"Тяга с плинтов","Partial deadlift from knee height for the upper back and lockout.":"Тяга с уровня колен для верха спины и дожима.","Keep the bar close to the legs and finish with the glutes.":"Гриф ведите вдоль ног, завершайте движение ягодицами.","Barbell shrug":"Шраги со штангой","Lifts the shoulders straight up for the upper traps.":"Подъём плеч строго вверх для верхней трапеции.","Shrug straight up, hold for a second and don't roll the shoulders.":"Поднимайте плечи вверх, задержитесь на секунду, не вращайте.","Dumbbell shrug":"Шраги с гантелями","Trap shrugs with dumbbells at the sides for a natural path.":"Шраги с гантелями по бокам: естественная траектория.","Let the arms hang loose; the movement is only in the shoulders.":"Руки свободно висят, двигаются только плечи.","Machine lat pulldown":"Тяга сверху в рычажном тренажёре","Plate-loaded pulldown with independent arms.":"Тяга сверху в рычажном тренажёре с независимыми рычагами.","Start each rep by pulling the shoulders down.":"Начинайте каждый повтор с опускания плеч.","Single-arm cable row":"Тяга блока одной рукой","One-arm row that lets the lat stretch further.":"Тяга одной рукой с большим растяжением широчайшей.","Let the shoulder go forward, then pull the elbow past the torso.":"Дайте плечу уйти вперёд, затем тяните локоть за корпус.","Arnold press":"Жим Арнольда","Dumbbell press with a turn of the palms for a longer range.":"Жим гантелей с разворотом ладоней и длинной амплитудой.","Start palms facing you and turn them out as you press.":"Начинайте ладонями к себе и разворачивайте их во время жима.","Push press":"Швунг жимовой","Overhead press helped by a short leg drive: more weight overhead.":"Жим стоя с подсевом: ногами помогаете поднять больший вес.","Dip a few centimetres, drive up and press the bar overhead.":"Подсядьте на несколько сантиметров, вытолкните и дожмите гриф.","Smith machine shoulder press":"Жим сидя в Смите","Seated overhead press on a fixed track.":"Жим сидя по фиксированной траектории.","Set the bench so the bar passes just in front of the face.":"Поставьте скамью так, чтобы гриф проходил чуть перед лицом.","Landmine press":"Жим штанги одной рукой (landmine)","Angled press that is easy on the shoulders.":"Жим под углом, щадящий плечевые суставы.","Press up and forward, keep the ribs down.":"Жмите вверх и вперёд, рёбра не задирайте.","Cable front raise":"Подъём перед собой на блоке","Front delt raise with constant cable tension.":"Подъём на переднюю дельту с постоянным натяжением блока.","Lift to eye level without swinging.":"Поднимайте до уровня глаз без раскачки.","Cable upright row":"Тяга к подбородку на блоке","Upright row on a cable for side delts and traps.":"Тяга к подбородку на блоке для средней дельты и трапеции.","Lead with the elbows and stop at chest height.":"Ведите движение локтями, останавливайтесь на уровне груди.","Seated rear delt raise":"Махи в наклоне сидя","Rear delt raise while seated and bent forward.":"Махи на заднюю дельту сидя в наклоне.","Lead with the elbows and keep the weight light.":"Ведите локтями, вес лёгкий.","Band pull-apart":"Разведение резины перед собой","Light rear delt and upper back work, good as a warm-up.":"Лёгкая работа на заднюю дельту и верх спины, хороша как разминка.","Keep the arms straight and pull the band to the chest.":"Руки прямые, растягивайте резину до груди.","Lying lateral raise":"Махи лёжа на боку","Side delt raise lying on a bench: loads the bottom of the range.":"Махи лёжа на боку: нагрузка в нижней части амплитуды.","Raise the dumbbell to just above horizontal.":"Поднимайте гантель чуть выше горизонтали.","EZ-bar curl":"Сгибания с EZ-грифом","Barbell curl with an angled grip that is easier on the wrists.":"Сгибания с изогнутым грифом, бережнее для запястий.","Keep the elbows at the sides and don't swing.":"Локти прижаты к корпусу, без раскачки.","Preacher curl":"Сгибания на скамье Скотта","Strict curl with the arms on a pad.":"Строгие сгибания с упором рук в подставку.","Lower almost to straight arms, but stay under control.":"Опускайте почти до прямых рук, но подконтрольно.","Incline dumbbell curl":"Сгибания гантелей сидя на наклонной скамье","Curl with the arms behind the body for a deep biceps stretch.":"Сгибания с руками позади корпуса: глубокое растяжение бицепса.","Let the arms hang straight down at the start.":"В начале руки свободно висят вниз.","Concentration curl":"Концентрированные сгибания","One-arm curl with the elbow braced on the thigh.":"Сгибания одной рукой с упором локтя в бедро.","Squeeze at the top and lower slowly.":"Задержитесь вверху и опускайте медленно.","Machine curl":"Сгибания в тренажёре","Biceps curl on a machine for safe hard sets.":"Сгибания на бицепс в тренажёре для безопасных тяжёлых подходов.","Line the elbows up with the machine's pivot.":"Совместите локти с осью вращения тренажёра.","Reverse curl":"Сгибания обратным хватом","Overhand curl for the brachialis and forearms.":"Сгибания хватом сверху для плечевой мышцы и предплечий.","Keep the wrists straight throughout.":"Запястья держите прямыми всё движение.","Rope hammer curl":"Молотковые сгибания на блоке с канатом","Hammer curl with a rope for constant tension.":"Молотковые сгибания с канатом: постоянное натяжение.","Keep the palms facing each other and the elbows still.":"Ладони смотрят друг на друга, локти неподвижны.","Rope pushdown":"Разгибания на блоке с канатом","Triceps pushdown with a rope; spread the ends at the bottom.":"Разгибания на трицепс с канатом, внизу разводите концы.","Pin the elbows to your sides and spread the rope at the bottom.":"Локти прижаты, внизу разводите канат в стороны.","Overhead dumbbell triceps extension":"Французский жим гантели из-за головы","Overhead extension that stretches the long head of the triceps.":"Разгибание из-за головы: растягивает длинную головку трицепса.","Keep the elbows pointing up and lower behind the head.":"Локти смотрят вверх, опускайте гантель за голову.","Overhead cable triceps extension":"Разгибания на блоке из-за головы","Cable extension facing away from the stack.":"Разгибания стоя спиной к блоку.","Lean forward slightly and extend the arms fully.":"Слегка наклонитесь вперёд и полностью выпрямляйте руки.","Dumbbell skull crusher":"Французский жим с гантелями лёжа","Lying triceps extension with dumbbells for a free path.":"Разгибания лёжа с гантелями, свободная траектория.","Lower the dumbbells beside the head, elbows still.":"Опускайте гантели к голове, локти неподвижны.","Triceps kickback":"Разгибание гантели в наклоне","Light triceps isolation in a bent-over position.":"Лёгкая изоляция трицепса в наклоне.","Keep the upper arm parallel to the floor and straighten fully.":"Плечо параллельно полу, выпрямляйте руку полностью.","Bench dips":"Обратные отжимания от скамьи","Bodyweight triceps exercise with the hands on a bench.":"Упражнение на трицепс весом тела с руками на скамье.","Keep the back close to the bench and don't go too deep.":"Спина рядом со скамьёй, не опускайтесь слишком глубоко.","Triceps dip machine":"Разгибания в тренажёре на трицепс","Machine dip focused on the triceps.":"Тренажёрный жим вниз с акцентом на трицепс.","Sit upright and press until the arms are straight.":"Сидите прямо и жмите до полного выпрямления рук.","Goblet squat":"Гоблет-присед","Squat holding a dumbbell at the chest: easy to learn, good depth.":"Присед с гантелью у груди: легко освоить, хорошая глубина.","Sit between the heels and keep the chest up.":"Садитесь между пяток, грудь вверх.","Bulgarian split squat":"Болгарские выпады","Single-leg squat with the rear foot on a bench.":"Присед на одной ноге, задняя стопа на скамье.","Most weight goes on the front leg; lower straight down.":"Основной вес на передней ноге, опускайтесь вертикально вниз.","Walking lunges":"Выпады в ходьбе","Lunges travelling forward for legs and balance.":"Выпады с продвижением вперёд для ног и равновесия.","Take long steps and lower the back knee close to the floor.":"Делайте длинные шаги, заднее колено почти до пола.","Step-ups":"Зашагивания на тумбу","Step up onto a box: one leg at a time.":"Зашагивания на тумбу, по одной ноге.","Push through the heel of the top leg; don't bounce off the bottom one.":"Толкайтесь пяткой верхней ноги, не отталкивайтесь нижней.","Smith machine squat":"Присед в Смите","Squat on a fixed track with the feet a little forward.":"Присед по фиксированной траектории, стопы чуть впереди.","Place the feet so the knees and toes stay in line.":"Поставьте стопы так, чтобы колени шли по линии носков.","Box squat":"Присед на ящик","Squat to a box for consistent depth and hip drive.":"Присед до ящика: постоянная глубина и работа таза.","Sit back to the box, pause briefly and stand up without rocking.":"Садитесь назад на ящик, короткая пауза, вставайте без раскачки.","Pendulum squat":"Присед в маятниковом тренажёре","Machine squat that loads the quads deeply.":"Тренажёрный присед с глубокой нагрузкой на квадрицепсы.","Go as deep as you can with the heels flat.":"Опускайтесь максимально глубоко, пятки на платформе.","Belt squat":"Присед с поясом","Squat with the load on a hip belt: no spine loading.":"Присед с весом на поясе: без нагрузки на позвоночник.","Keep the torso upright and squat straight down.":"Корпус вертикально, садитесь строго вниз.","Single-leg leg press":"Жим одной ногой","Leg press one side at a time to fix imbalances.":"Жим ногами по одной, чтобы выровнять стороны.","Use about half of your two-leg weight to start.":"Начните примерно с половины веса жима двумя ногами.","Sumo deadlift":"Становая тяга сумо","Wide-stance deadlift with more hips and quads.":"Становая с широкой постановкой: больше таза и квадрицепсов.","Push the knees out and keep the chest up.":"Разводите колени наружу, грудь вверх.","Trap bar deadlift":"Становая тяга с трэп-грифом","Deadlift with a hex bar: easier to learn, kinder to the back.":"Становая с шестигранным грифом: проще освоить и бережнее к спине.","Stand in the centre and push the floor away.":"Встаньте по центру и отталкивайте пол ногами.","Hip thrust":"Ягодичный мост со штангой от скамьи","The main glute exercise with the shoulders on a bench.":"Главное упражнение на ягодицы с упором лопатками в скамью.","Tuck the chin and finish with the hips fully locked out.":"Подбородок к груди, вверху полностью выпрямите таз.","Cable pull-through":"Протяжка на блоке","Hip hinge on a cable for glutes and hamstrings.":"Наклон с тросом между ног для ягодиц и задней поверхности бедра.","Push the hips back, then squeeze the glutes to stand.":"Отводите таз назад, вставайте за счёт ягодиц.","Kettlebell swing":"Махи гирей","Explosive hinge for the hips and conditioning.":"Взрывное движение тазом для ягодиц и выносливости.","Snap the hips forward; the arms only guide the bell.":"Резко выпрямляйте таз, руки только ведут гирю.","Nordic hamstring curl":"Нордические сгибания","Bodyweight hamstring eccentric that is very effective and hard.":"Негативные сгибания на бицепс бедра весом тела, очень эффективные и тяжёлые.","Lower as slowly as you can and catch yourself with the hands.":"Опускайтесь как можно медленнее и ловите себя руками.","Hip abduction machine":"Разведение ног в тренажёре","Isolation for the side glutes.":"Изоляция боковых ягодичных мышц.","Lean forward slightly to hit the glutes more.":"Слегка наклонитесь вперёд, чтобы сильнее нагрузить ягодицы.","Cable glute kickback":"Отведение ноги назад на блоке","Glute isolation one leg at a time.":"Изоляция ягодиц по одной ноге.","Kick back without arching the lower back.":"Отводите ногу назад, не прогибая поясницу.","Single-leg calf raise":"Подъём на носок на одной ноге","Calf raise on one leg for a full range.":"Подъём на носок на одной ноге с полной амплитудой.","Pause at the bottom stretch and at the top.":"Задерживайтесь внизу на растяжении и вверху.","Hanging knee raise":"Подъём коленей в висе","An easier version of the hanging leg raise.":"Облегчённый вариант подъёма ног в висе.","Curl the pelvis up at the top instead of just lifting the knees.":"Вверху подкручивайте таз, а не просто поднимайте колени.","Captain's chair leg raise":"Подъём ног на брусьях","Leg raise with the forearms on pads.":"Подъём ног с упором предплечьями.","Press the back into the pad and lift without swinging.":"Прижмите спину к спинке и поднимайте без раскачки.","Reverse crunch":"Обратные скручивания","Crunch that lifts the hips toward the chest.":"Скручивания с подъёмом таза к груди.","Lift the hips off the floor, don't just swing the legs.":"Отрывайте таз от пола, не просто махайте ногами.","Decline crunch":"Скручивания на наклонной скамье","Crunch on a decline bench; hold a plate to add load.":"Скручивания на скамье головой вниз, для нагрузки держите блин.","Round the spine and don't pull on the neck.":"Скругляйте спину, не тяните шею руками.","Bicycle crunch":"Велосипед","Twisting crunch for the abs and obliques.":"Скручивания с поворотом для пресса и косых мышц.","Move slowly and rotate the shoulder, not just the elbow.":"Двигайтесь медленно и поворачивайте плечо, а не только локоть.","Ab wheel rollout":"Ролик для пресса","Rollout with an ab wheel: a hard core exercise.":"Выкатывание ролика: тяжёлое упражнение на пресс.","Keep the hips tucked and stop before the lower back sags.":"Подкрутите таз и остановитесь до прогиба в пояснице.","Side plank":"Боковая планка","Static hold for the obliques and side of the core.":"Статика для косых мышц и боковой поверхности корпуса.","Keep the hips high and the body in one line.":"Таз высоко, тело в одну линию.","Russian twist":"Русские скручивания","Seated twists for the obliques.":"Повороты сидя для косых мышц живота.","Turn the shoulders, not just the arms.":"Поворачивайте плечи, а не только руки.","Pallof press":"Жим Паллофа","Anti-rotation press on a cable for core stability.":"Жим от груди на блоке против скручивания для стабильности корпуса.","Stand side-on to the cable and don't let it turn you.":"Встаньте боком к блоку и не давайте ему развернуть корпус.","Dead bug":"Мёртвый жук","Lying core exercise that teaches you to keep the back flat.":"Упражнение лёжа, учит держать поясницу прижатой.","Press the lower back into the floor while extending opposite arm and leg.":"Прижмите поясницу к полу и вытягивайте противоположные руку и ногу.","Farmer's walk":"Прогулка фермера","Walking with heavy weights for grip, traps and core.":"Ходьба с тяжёлым весом для хвата, трапеций и корпуса.","Stand tall and take short, steady steps.":"Держитесь прямо и делайте короткие ровные шаги.","Classic wave":"Классическая волна","Hypertrophy wave":"Волна на массу","Strength wave":"Волна на силу","No wave":"Без волны","Light, medium and hard weeks: volume first, then strength.":"Лёгкая, средняя и тяжёлая недели: сначала объём, потом сила.","Higher reps every week: more volume for muscle growth, easier on the joints.":"Больше повторов каждую неделю: больше объёма для роста мышц и бережнее к суставам.","Low reps and heavy weights: for strength in the main lifts.":"Мало повторов и большие веса: для силы в базовых упражнениях.","The same range every week: simple double progression, add weight when you hit the top.":"Один диапазон каждую неделю: простая двойная прогрессия, прибавляйте вес, когда дошли до верхней границы.","Periodization":"Периодизация","Your own ranges.":"Ваши собственные диапазоны.","from":"от","to":"до","Changes apply to suggestions from now on. Your history stays as it is.":"Изменения влияют на подсказки с этого момента. История тренировок не меняется.","Rep ranges come from the program's periodization, so power and volume days differ by exercise choice and rest time":"Диапазоны повторов задаёт периодизация программы, поэтому силовые и объёмные дни различаются выбором упражнений и отдыхом","Rep ranges come from the program's periodization: a weekly wave by default, changeable in Program → Periodization. The program starts at cycle 1, week 1. Weights and history of your other programs are kept.":"Диапазоны повторов задаёт периодизация программы: по умолчанию недельная волна, её можно изменить в «Программа → Периодизация». Программа начнётся с цикла 1, недели 1. Веса и история других программ сохранятся.","Wave + deload":"Волна + разгрузка","The classic wave plus a lighter fourth week to recover before the next cycle.":"Классическая волна и лёгкая четвёртая неделя, чтобы восстановиться перед новым циклом.","Rep ranges for each week of a cycle. Weight suggestions and progression use them. Saved for this program only.":"Диапазоны повторов для каждой недели цикла. По ним считаются подсказки веса и прогрессия. Сохраняются только для этой программы.","Your cycle":"Ваш цикл","Week type":"Тип недели","Remove week {{w}}":"Убрать неделю {{w}}","Add week":"Добавить неделю","Cycle review":"Оценка цикла","Excellent":"Отлично","Some risks":"Есть риски","Risky":"Рискованно","This is an assessment, not a rule. If the cycle works for you, keep it.":"Это оценка, а не правило. Если вам так подходит, оставляйте.","Planned deload week: about 15% lighter than your last working weight.":"Плановая разгрузочная неделя: примерно на 15% легче последнего рабочего веса.","Heavy sets load the joints and nervous system. After the third heavy week in a row fatigue usually outpaces progress, and weights stall or drop.":"Тяжёлые подходы нагружают суставы и нервную систему. После третьей тяжёлой недели подряд усталость обычно обгоняет прогресс, и веса стоят или падают.","Put a light or deload week after two heavy ones.":"Поставьте лёгкую или разгрузочную неделю после двух тяжёлых.","Or raise the reps in one of the weeks to 7–9.":"Или поднимите повторы в одной из недель до 7–9.","Two heavy weeks in a row":"Две тяжёлые недели подряд","Fine for most people if sleep and recovery are good. Watch the reps in reserve in the second week.":"Для большинства нормально, если хорошо со сном и восстановлением. Во вторую неделю следите за запасом повторов.","Long cycle without a deload":"Длинный цикл без разгрузки","After 4–6 weeks of hard training fatigue builds up. A lighter week lets you recover and come back stronger.":"За 4–6 недель тяжёлой работы копится усталость. Лёгкая неделя даёт восстановиться и вернуться сильнее.","Make the last week a deload week.":"Сделайте последнюю неделю разгрузочной.","Very low reps":"Очень мало повторов","1–3 reps are for experienced strength athletes. Technique errors cost more with near-maximal weights.":"1–3 повтора подходят опытным силовикам. С почти предельным весом ошибки техники обходятся дороже.","For most goals 4–6 reps give almost the same strength with less risk.":"Для большинства целей 4–6 повторов дают почти ту же силу с меньшим риском.","Very high reps":"Очень много повторов","Above about 20 reps sets train endurance more than strength or size, and they take long.":"Больше примерно 20 повторов тренируют скорее выносливость, чем силу или массу, и занимают много времени.","Use 12–15 reps for a light week instead.":"Для лёгкой недели лучше 12–15 повторов.","Very wide rep range":"Слишком широкий диапазон","With a wide range it's unclear when to add weight, and weeks blur together.":"С широким диапазоном непонятно, когда прибавлять вес, и недели сливаются.","Keep ranges 2–4 reps wide, for example 8–10.":"Держите диапазон в 2–4 повтора, например 8–10.","Fixed number of reps":"Фиксированное число повторов","With one rep target you can only progress by adding weight, which gets hard quickly.":"С одной целью по повторам прогрессировать можно только весом, а это быстро упирается в потолок.","Give the week a range of 2–3 reps.":"Дайте неделе диапазон в 2–3 повтора.","Deload at the start of the cycle":"Разгрузка в начале цикла","A deload helps after hard weeks; at the start you haven't built up fatigue yet.":"Разгрузка помогает после тяжёлых недель, а в начале цикла усталость ещё не накопилась.","Move the deload to the end of the cycle.":"Перенесите разгрузку в конец цикла.","Too many deload weeks":"Слишком много разгрузок","Too much rest and the training stimulus gets too small to keep progressing.":"При избытке отдыха нагрузки становится мало для дальнейшего прогресса.","One deload week per 3–6 weeks is usually enough.":"Обычно хватает одной разгрузки на 3–6 недель.","One-week cycle":"Цикл из одной недели","Every week is the same: simple, but there's no planned change of load.":"Все недели одинаковые: просто, но без плановой смены нагрузки.","Fine for beginners; add weeks later if progress slows.":"Для новичков нормально; добавьте недели, когда прогресс замедлится.","Very long cycle":"Очень длинный цикл","Weights from the previous cycle are compared less often, so progress feels slower.":"Сравнение с прошлым циклом происходит реже, поэтому прогресс ощущается медленнее.","4–6 weeks is a common cycle length.":"Обычная длина цикла — 4–6 недель.","Well-built cycle":"Цикл построен хорошо","Load rises from week to week and there's room to recover. That's a solid structure for steady progress.":"Нагрузка растёт от недели к неделе, и есть место для восстановления. Хорошая основа для стабильного прогресса.","A steady, simple structure. Progress comes from adding reps and weight within the range.":"Ровная и простая схема. Прогресс идёт за счёт повторов и веса в пределах диапазона.","Heavy weeks in a row: {{n}}":"Тяжёлых недель подряд: {{n}}","Week type doesn't match its reps":"Тип недели не совпадает с повторами","The type is only a label, the reps set the load. A «hard» week with 10+ reps or a «light» week with 6 or fewer is easy to misread later.":"Тип — это подпись, нагрузку задают повторы. «Тяжёлую» неделю с 10+ повторами или «лёгкую» с 6 и меньше легко потом неверно понять.","Change the type or the range so they match.":"Поменяйте тип или диапазон, чтобы они совпадали.","D":"Р","L — light, M — medium, H — hard, D — deload week; number — workout":"Л — лёгкая, С — средняя, Т — тяжёлая, Р — разгрузочная неделя; цифра — номер тренировки","Week {{w}}: {{t}}, {{lo}}–{{hi}} reps. You can change the range below.":"Неделя {{w}}: {{t}}, {{lo}}–{{hi}} повт. Диапазон можно изменить ниже.","Picking a week type fills in a typical range: light 10–12, medium 7–9, hard 4–6, deload 10–12 with lighter weights.":"Выбор типа недели подставляет типичный диапазон: лёгкая 10–12, средняя 7–9, тяжёлая 4–6, разгрузочная 10–12 с облегчёнными весами.","More analytics":"Больше аналитики","Load map, recovery, goals, weekly review and the AI coach are in advanced mode (More).":"Карта нагрузки, восстановление, цели, недельный разбор и AI-тренер — в продвинутом режиме («Прочее»).","App mode":"Режим приложения","Simple shows the essentials. Advanced adds planning, periodization, recovery and deep analytics.":"Простой показывает главное. Продвинутый добавляет планирование, периодизацию, восстановление и подробную аналитику.","diary, program, records":"дневник, программа, рекорды","all features":"все функции","Simple mode on":"Включён простой режим","Advanced mode on":"Включён продвинутый режим","How much to show":"Сколько показывать","Diary, program, history and records. Everything else can be turned on later.":"Дневник, программа, история и рекорды. Остальное можно включить позже.","All features at once: planning, periodization, recovery, AI coach.":"Все функции сразу: планирование, периодизация, восстановление, AI-тренер.","File linked. It will be updated after every workout.":"Файл связан. Он будет обновляться после каждой тренировки.","Couldn't write to the file":"Не удалось записать файл","File updated":"Файл обновлён","Auto backup":"Автокопия","A copy is saved automatically after every workout. Last: {{d}} · copies kept: {{n}}.":"Копия сохраняется сама после каждой тренировки. Последняя: {{d}} · хранится копий: {{n}}.","A copy will be saved automatically after every completed workout.":"Копия будет сохраняться сама после каждой завершённой тренировки.","Hide copies":"Скрыть копии","Restore from a copy":"Восстановить из копии","Data restored from the copy of {{d}}":"Данные восстановлены из копии от {{d}}","Replace current data":"Заменить текущие данные","Restore":"Восстановить","Linked file: {{n}}. It is updated after every workout.":"Связанный файл: {{n}}. Он обновляется после каждой тренировки.","Allow writing to the file":"Разрешить запись в файл","Unlink":"Отвязать","Link a backup file on this computer":"Связать файл автокопии","These copies live inside this browser and protect against mistakes and failed imports. To move data to another device or protect against losing the phone, save a file with the button above.":"Эти копии хранятся внутри браузера и спасают от ошибок и неудачного импорта. Чтобы перенести данные на другое устройство или не потерять их вместе с телефоном, сохраните файл кнопкой выше.","the day after tomorrow":"послезавтра","Next workout":"Следующая тренировка","Cycle {{c}} complete. Next up":"Цикл {{c}} завершён. Дальше","Next up":"Дальше","Added to the cycle plan":"Добавлено в план цикла","Planned in the cycle plan":"Запланировано в плане цикла","No date yet. Plan it?":"Дата пока не выбрана. Запланировать?","The diary has already switched to it.":"Дневник уже переключён на неё.","Pick a date":"Выбрать дату","See the tips in the cycle plan.":"Подробнее — в плане цикла.","Simple mode is on":"Сейчас включён простой режим","We start with the essentials on purpose: diary, program, history and records. That way nothing distracts you in the first weeks and the app doesn't feel chaotic.":"Мы специально начинаем с самого нужного: дневник, программа, история и рекорды. Так в первые недели ничего не отвлекает и приложение не превращается в хаос из настроек.","When you're comfortable, planning, periodization, recovery and detailed analytics open with one tap: here or in More → App mode.":"Когда освоитесь, планирование, периодизация, восстановление и подробная аналитика открываются в одно нажатие: здесь или в «Прочее → Режим приложения».","Open everything":"Открыть всё","Recommended to start: diary, program, history and records without extra settings. Everything else opens with one tap later.":"Рекомендуем для старта: дневник, программа, история и рекорды без лишних настроек. Остальное откроется в одно нажатие позже.","plural.exercises_one":"{{count}} упражнение","plural.exercises_few":"{{count}} упражнения","plural.exercises_many":"{{count}} упражнений","plural.exercises_other":"{{count}} упражнения","plural.workouts_one":"{{count}} тренировка","plural.workouts_few":"{{count}} тренировки","plural.workouts_many":"{{count}} тренировок","plural.workouts_other":"{{count}} тренировки","plural.offNotes_one":"{{count}} заметка «Вне зала»","plural.offNotes_few":"{{count}} заметки «Вне зала»","plural.offNotes_many":"{{count}} заметок «Вне зала»","plural.offNotes_other":"{{count}} заметки «Вне зала»","plural.daysAgo_one":"{{count}} день назад","plural.daysAgo_few":"{{count}} дня назад","plural.daysAgo_many":"{{count}} дней назад","plural.daysAgo_other":"{{count}} дня назад","plural.hintDone_one":"Уже {{count}} завершённая тренировка: сохраните копию.","plural.hintDone_few":"Уже {{count}} завершённые тренировки: сохраните копию.","plural.hintDone_many":"Уже {{count}} завершённых тренировок: сохраните копию.","plural.hintDone_other":"Уже {{count}} завершённой тренировки: сохраните копию.","plural.hintAdded_one":"С последней копии добавилась {{count}} тренировка: обновите копию.","plural.hintAdded_few":"С последней копии добавились {{count}} тренировки: обновите копию.","plural.hintAdded_many":"С последней копии добавилось {{count}} тренировок: обновите копию.","plural.hintAdded_other":"С последней копии добавилось {{count}} тренировки: обновите копию.","plural.noPr_one":"Ещё {{count}} упражнение без рекордов","plural.noPr_few":"Ещё {{count}} упражнения без рекордов","plural.noPr_many":"Ещё {{count}} упражнений без рекордов","plural.noPr_other":"Ещё {{count}} упражнения без рекордов","plural.moreTips_one":"ещё подсказка","plural.moreTips_few":"ещё подсказки","plural.moreTips_many":"ещё подсказок","plural.moreTips_other":"ещё подсказки","plural.weeks_one":"{{count}} неделя","plural.weeks_few":"{{count}} недели","plural.weeks_many":"{{count}} недель","plural.weeks_other":"{{count}} недели","plural.reps_one":"{{count}} повторение","plural.reps_few":"{{count}} повторения","plural.reps_many":"{{count}} повторений","plural.reps_other":"{{count}} повторения"}, en: {"plural.exercises_one":"{{count}} exercise","plural.exercises_other":"{{count}} exercises","plural.workouts_one":"{{count}} workout","plural.workouts_other":"{{count}} workouts","plural.offNotes_one":"{{count}} off-gym note","plural.offNotes_other":"{{count}} off-gym notes","plural.daysAgo_one":"{{count}} day ago","plural.daysAgo_other":"{{count}} days ago","plural.hintDone_one":"Already {{count}} completed workout: save a backup.","plural.hintDone_other":"Already {{count}} completed workouts: save a backup.","plural.hintAdded_one":"{{count}} new workout since the last backup: update your backup.","plural.hintAdded_other":"{{count}} new workouts since the last backup: update your backup.","plural.noPr_one":"{{count}} more exercise without records","plural.noPr_other":"{{count}} more exercises without records","plural.moreTips_one":"more tip","plural.moreTips_other":"more tips","plural.weeks_one":"{{count}} week","plural.weeks_other":"{{count}} weeks","plural.reps_one":"{{count}} rep","plural.reps_other":"{{count}} reps"}, de: {"Light":"Leicht","Medium":"Mittel","Hard":"Schwer","Sauna/Steam bath":"Sauna/Dampfbad","20 min, 3 rounds":"20 Min.","Pull-up bar/Dips":"Klimmzugstange/Dips","4×8 pull-ups":"4×8 Klimmz.","Sleep":"Schlaf","7 h 30 min":"7,5 Std.","Well-being":"Wohlbefinden","Rating 1–10":"Note 1–10","Cardio":"Cardio","30 min, 5 km":"30 Min., 5 km","Workout 1":"Training 1","Bent-over row":"Vorgebeugtes Rudern","Seated calf raise":"Wadenheben sitzend","Reverse-grip extensions":"Trizeps-Streckung im Untergriff","Workout 2":"Training 2","Dip machine press":"Dip-Maschine","Reverse pec deck":"Reverse Butterfly","Standing calf raise":"Wadenheben stehend","Pec deck / chest fly":"Butterfly / Brustfliegende","Workout 3":"Training 3","Squat":"Kniebeuge","Lateral raise machine":"Seitheben-Maschine","Romanian deadlift":"Rumänisches Kreuzheben","kg":"kg","ml":"ml","Cycle start":"Zyklusstart","Hold the weight":"Gewicht halten","set":"Satz","rest":"Pause","Cancel set":"Satz abbrechen","Skip":"Überspringen","e1RM trend":"e1RM-Verlauf","Swap for today":"Für heute tauschen","Close swap panel":"Tauschfenster schließen","Custom exercise name":"Eigener Übungsname","Custom name":"Eigener Name","OK":"OK","Measurement system":"Maßsystem","Metric":"Metrisch","kg · ml":"kg · ml","Imperial":"Imperial","Wrecked":"Erschöpft","Poor":"Schlecht","Okay":"Okay","Good":"Gut","Full of energy":"Voller Energie","Unfinished exercises":"Unvollständige Übungen","Some exercises and sets are unfinished":"Einige Übungen und Sätze sind nicht abgeschlossen","When to make it up?":"Wann nachholen?","Back to workout":"Zurück zum Training","Move them to another day?":"Auf einen anderen Tag verschieben?","Pick a day to make up":"Tag zum Nachholen wählen","Finish without moving":"Beenden ohne Verschieben","Only these exercises and the remaining sets will be moved, with the same target weights and reps.":"Nur diese Übungen und die übrigen Sätze werden verschoben, mit denselben Zielgewichten und Wiederholungen.","Make-up day":"Nachholtag","Another date":"Anderes Datum","There is already a make-up on this day: the exercises will be added as a separate block.":"Für diesen Tag gibt es bereits ein Nachholtraining: Die Übungen werden als eigener Block hinzugefügt.","Choose a day":"Tag wählen","Back":"Zurück","Workout summary":"Trainingszusammenfassung","Workout complete":"Training abgeschlossen","Close summary":"Zusammenfassung schließen","Duration":"Dauer","Volume":"Volumen","This is the first record of this workout: nothing to compare with yet.":"Das ist die erste Aufzeichnung dieses Trainings: Es gibt noch nichts zum Vergleichen.","New e1RM records":"Neue e1RM-Rekorde","No records in this workout. That's fine.":"Keine Rekorde in diesem Training. Das ist in Ordnung.","was":"vorher","How did it go?":"Wie war es?","Optional: you can skip it.":"Optional: Du kannst es überspringen.","Water":"Wasser","not set":"nicht angegeben","Water, ":"Wasser, ","Reset water":"Wasser zurücksetzen","Workout rating":"Trainingsbewertung","Workout rating from 1 to 5":"Trainingsbewertung von 1 bis 5","Well-being from 1 to 5":"Wohlbefinden von 1 bis 5","Save workout":"Training speichern","For AI coach":"Für den KI-Coach","Rest":"Pause","Discomfort":"Beschwerden","What bothers you in this workout":"Was stört dich bei diesem Training","e.g. left shoulder pulls":"z. B. linke Schulter zieht","History: ":"Verlauf: ","Recent workouts":"Letzte Trainings","Close history":"Verlauf schließen","No past workouts with this exercise yet":"Noch keine früheren Trainings mit dieser Übung","C":"Z","·W":"·W","Finish set":"Satz beenden","Start set":"Satz starten","Swapped for today only: ":"Nur für heute getauscht: ","Restored: ":"Wiederhergestellt: ","Make-up: ":"Nachholtraining: ","Make-up moved to ":"Nachholtraining verschoben auf ","Make-up deleted":"Nachholtraining gelöscht","Workout saved without survey":"Training ohne Umfrage gespeichert","Workout saved":"Training gespeichert","Exit":"Beenden","Exercise":"Übung","of":"von","Exercise history: ":"Übungsverlauf: ","Plan: ":"Plan: "," (+1 rep)":" (+1 Wdh.)","Weight, ":"Gewicht, ","Reps":"Wdh.","Working sets":"Arbeitssätze","W":"A","Weight, set ":"Gewicht, Satz ","Reps, set ":"Wdh., Satz ","RIR is not needed for warm-up":"Für das Aufwärmen wird kein RIR benötigt","RIR, set ":"RIR, Satz ","Set done":"Satz erledigt","Weight":"Gewicht",", set ":", Satz ","Decrease weight by one step":"Gewicht um einen Schritt verringern","Increase weight by one step":"Gewicht um einen Schritt erhöhen","Repetitions":"Wiederholungen","Minus one rep":"Eine Wiederholung weniger","Plus one rep":"Eine Wiederholung mehr","All sets done":"Alle Sätze erledigt","Prev":"Zurück","Next":"Weiter","Cycle":"Zyklus","· Week":"· Woche","Close menu":"Menü schließen","Previous cycle":"Vorheriger Zyklus","Next cycle":"Nächster Zyklus","Week":"Woche","reps":"Wdh.","Measurement units":"Maßeinheiten","Week plan: ":"Wochenplan: ","Week shifted by 7 days":"Woche um 7 Tage verschoben","Shift week by +7 days":"Woche um +7 Tage verschieben","Tap again: start cycle ":"Erneut tippen: Zyklus starten ","Start a new cycle":"Neuen Zyklus starten","Make-up · C":"Nachholtraining · Z","Make-ups":"Nachholtrainings","today":"heute","tomorrow":"morgen","since ":"seit ","Open":"Öffnen","Delete make-up":"Nachholtraining löschen","· goal":"· Ziel","Summary":"Zusammenfassung","Finish":"Fertig","Working sets completed":"Arbeitssätze abgeschlossen","No exercises in this day yet. Add them in the \"Program\" tab.":"An diesem Tag gibt es noch keine Übungen. Füge sie im Tab „Programm“ hinzu.","Drag to reorder exercise":"Ziehen, um die Übung neu anzuordnen","Done":"Erledigt","Single-exercise mode":"Einzelübungsmodus","Expand exercise":"Übung aufklappen","Collapse exercise":"Übung zuklappen","Swapped for today":"Für heute getauscht","Restore original:":"Original wiederherstellen:","Machine setup note":"Notiz zur Geräteeinstellung","Add a setup note…":"Einstellungsnotiz hinzufügen…","Note / machine setup":"Notiz / Geräteeinstellung","Last cycle's goal reached: recommend +":"Ziel des letzten Zyklus erreicht: empfohlen wird +","→ today":"→ heute","To add weight you need":"Für mehr Gewicht brauchst du","reps in all working sets.":"Wdh. in allen Arbeitssätzen.","Rest before exercise":"Pause vor der Übung","Warm-up set ":"Aufwärmsatz ","Working set ":"Arbeitssatz ","Rest until next":"Pause bis zum nächsten","Set":"Satz","Remove last working set":"Letzten Arbeitssatz entfernen","End workout":"Training beenden","Workout diary":"Trainingstagebuch","New exercise":"Neue Übung","3-day split":"3er-Split","Program":"Programm","Data is always stored in kg and ml; the switch only changes display and input.":"Daten werden immer in kg und ml gespeichert; der Schalter ändert nur Anzeige und Eingabe.","Day name":"Name des Tages","Exercise name":"Name der Übung","Progression step":"Progressionsschritt","Decrease step":"Schritt verringern","Increase step":"Schritt erhöhen","Delete exercise":"Übung löschen","Rest between sets, s":"Pause zwischen Sätzen, s","Rest between sets, seconds":"Pause zwischen Sätzen, Sekunden","Add exercise":"Übung hinzufügen","Data":"Daten","Everything is stored in this browser. Reset will delete workouts, notes and settings with no way back.":"Alles wird in diesem Browser gespeichert. Das Zurücksetzen löscht Trainings, Notizen und Einstellungen unwiderruflich.","Data reset":"Daten zurückgesetzt","Tap again: delete everything":"Erneut tippen: alles löschen","Reset all data":"Alle Daten zurücksetzen","Cancel":"Abbrechen","Recovery and daily life":"Erholung und Alltag","Off-gym":"Außerhalb des Studios","Date":"Datum","Duration or volume":"Dauer oder Umfang","Comment":"Kommentar","Comment: how it went, how you feel":"Kommentar: wie es lief, wie du dich fühlst","Add note":"Notiz hinzufügen","No notes yet. Log a sauna, sleep or home pull-up bar, and they will go into the AI coach report.":"Noch keine Notizen. Trage Sauna, Schlaf oder die Klimmzugstange zu Hause ein, dann landen sie im Bericht für den KI-Coach.","Delete note":"Notiz löschen","Day":"Tag","Month":"Monat","Weekly volume: current and previous cycle":"Wochenvolumen: aktueller und vorheriger Zyklus","No completed sets for this exercise yet.":"Für diese Übung gibt es noch keine abgeschlossenen Sätze.","Chest":"Brust","Front delts":"Vordere Schulter","Side delts":"Seitliche Schulter","Rear delts":"Hintere Schulter","Biceps":"Bizeps","Triceps":"Trizeps","Lats":"Latissimus","Upper back":"Oberer Rücken","Lower back":"Unterer Rücken","Abs":"Bauch","Quads":"Quadrizeps","Hamstrings":"Beinbeuger","Glutes":"Gesäß","Calves":"Waden","Barbell bench press":"Bankdrücken mit Langhantel","Dumbbell bench press":"Bankdrücken mit Kurzhanteln","Seated chest press machine":"Brustpresse sitzend","Dips":"Dips","Cable crossover":"Kabelzug-Überkreuzen","Lat pulldown":"Latzug","Pull-ups":"Klimmzüge","Seated cable row":"Rudern am Kabelzug sitzend","One-arm dumbbell row":"Einarmiges Kurzhantelrudern","Lever row machine":"Rudermaschine","Barbell bent-over row":"Vorgebeugtes Langhantelrudern","Cable face pull":"Face Pulls am Kabel","Bent-over dumbbell flyes":"Vorgebeugtes Fliegen mit Kurzhanteln","Cable rear delt flyes":"Hintere Schulter am Kabel","Seated dumbbell press":"Schulterdrücken sitzend mit Kurzhanteln","Shoulder press machine":"Schulterpresse","Overhead press":"Schulterdrücken","Dumbbell front raise":"Frontheben mit Kurzhanteln","Dumbbell lateral raise":"Seitheben mit Kurzhanteln","Cable lateral raise":"Seitheben am Kabel","Barbell upright row":"Aufrechtes Rudern mit Langhantel","Barbell curl":"Langhantel-Curl","Dumbbell curl":"Kurzhantel-Curl","Hammer curl":"Hammer-Curl","Cable curl":"Kabel-Curl","Skull crusher":"Stirndrücken","Cable triceps extension":"Trizepsstrecken am Kabel","Close-grip bench press":"Enges Bankdrücken","Leg press":"Beinpresse","Hack squat":"Hackenschmidt-Kniebeuge","Dumbbell lunges":"Ausfallschritte mit Kurzhanteln","Front squat":"Frontkniebeuge","Leg extension":"Beinstrecker","Dumbbell Romanian deadlift":"Rumänisches Kreuzheben mit Kurzhanteln","Lying leg curl":"Beinbeuger liegend","Seated leg curl":"Beinbeuger sitzend","Back extension":"Rückenstrecker","Glute bridge":"Glute Bridge","Reverse lunges":"Rückwärts-Ausfallschritte","High-foot leg press":"Beinpresse mit hoher Fußstellung","Calf press on leg press":"Wadenheben an der Beinpresse","Dumbbell calf raise":"Wadenheben mit Kurzhantel","Crunches":"Crunches","Hanging leg raise":"Beinheben im Hang","Plank":"Plank","Cable crunch":"Kabel-Crunch","Deadlift":"Kreuzheben","Good morning":"Good Morning","Not trained":"Nicht trainiert","Low volume, maintenance load":"Geringes Volumen, Erhaltungsbelastung","Optimal volume for growth":"Optimales Volumen für Wachstum","High load, overtraining risk":"Hohe Belastung, Übertrainingsrisiko","Front view":"Vorderansicht","Back view":"Rückansicht",", selected":", ausgewählt","Deleted exercise":"Gelöschte Übung","Day, ":"Tag, ","Week, ":"Woche, ","Month, ":"Monat, ","Cycle ":"Zyklus ","Report selected below: copy it manually":"Bericht unten markiert: bitte manuell kopieren","Report copied. Paste it into the AI chat":"Bericht kopiert. Füge ihn in den KI-Chat ein","Backup saved":"Sicherung gespeichert","Backup shared":"Sicherung geteilt","Save cancelled":"Speichern abgebrochen","Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file":"Der Download ist hier nicht verfügbar; die Sicherung wurde in die Zwischenablage kopiert. Füge sie in Notizen ein oder speichere sie als .json-Datei","Download isn't available here. Copy the text below and save it as a .json file":"Der Download ist hier nicht verfügbar. Kopiere den Text unten und speichere ihn als .json-Datei","No completed sets to export yet":"Noch keine abgeschlossenen Sätze zum Exportieren","History saved as CSV":"Verlauf als CSV gespeichert","Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file":"Der Download ist hier nicht verfügbar; die CSV wurde in die Zwischenablage kopiert. Füge sie in Notizen ein und speichere sie als .csv-Datei","Download isn't available here. Copy the text below and save it as a .csv file":"Der Download ist hier nicht verfügbar. Kopiere den Text unten und speichere ihn als .csv-Datei","Couldn't read the data. A JSON backup from this app is required.":"Die Daten konnten nicht gelesen werden. Erforderlich ist eine JSON-Sicherung dieser App.","Couldn't open the file":"Die Datei konnte nicht geöffnet werden","warm-up separately: ":"Aufwärmen separat: ","Sets":"Sätze","Best e1RM":"Bestes e1RM","Average RIR":"Durchschnittlicher RIR","· training days:":"· Trainingstage:"," · avg rest ":" · Ø Pause ","Analytics":"Analyse","Exercises for the period":"Übungen im Zeitraum","No completed sets in this period. Tick off sets in the diary.":"Keine abgeschlossenen Sätze in diesem Zeitraum. Hake Sätze im Tagebuch ab.","Best set ":"Bester Satz "," sets without weight: enter weight to calculate e1RM":" Sätze ohne Gewicht: Gewicht eintragen, um das e1RM zu berechnen","Warm-up only":"Nur Aufwärmen"," · warm-up: ":" · Aufwärmen: ","Load map":"Belastungskarte","Working sets per muscle for the period. Supporting work counts as a fraction of a set.":"Arbeitssätze pro Muskel im Zeitraum. Unterstützende Arbeit zählt als Bruchteil eines Satzes.","Front":"Vorne","Rear":"Hinten","Only working sets are highlighted.":"Es werden nur Arbeitssätze hervorgehoben.","Muscle: ":"Muskel: ","direct ·":"direkt ·","indirect":"indirekt","sets":"Sätze","Close muscle card":"Muskelkarte schließen","Volume: ":"Umfang: ","Primary":"Hauptmuskel","Supporting":"Unterstützend","sets · volume":"Sätze · Volumen","Best:":"Bestwert:","This muscle wasn't trained in the selected period.":"Dieser Muskel wurde im gewählten Zeitraum nicht trainiert.","In your program it's trained by:":"In deinem Programm wird er trainiert durch:","Tap a muscle to see sets and exercises.":"Tippe auf einen Muskel, um Sätze und Übungen zu sehen.","Not linked to muscles:":"Keinen Muskeln zugeordnet:","Movement balance":"Bewegungsbalance","Push and pull by sets for the period":"Drücken und Ziehen nach Sätzen im Zeitraum","Not enough data for the period.":"Nicht genug Daten für den Zeitraum.","Push":"Drücken","Pull":"Ziehen","· pull":"· Ziehen","sets including supporting muscles":"Sätze inklusive unterstützender Muskeln","PR wall":"Rekordwand","All time, working sets only":"Gesamte Zeit, nur Arbeitssätze","No completed sets yet":"Noch keine abgeschlossenen Sätze","Max weight":"Höchstgewicht","Hide exercises without records":"Übungen ohne Rekorde ausblenden","Workout history":"Trainingsverlauf","Completed workouts with survey results":"Abgeschlossene Trainings mit Umfrageergebnissen","No completed workouts yet":"Noch keine abgeschlossenen Trainings","Once you complete all working sets of a day, the workout will appear here.":"Sobald du alle Arbeitssätze eines Tages abgeschlossen hast, erscheint das Training hier.","· C":"· Z"," · early":" · vorzeitig","Time":"Zeit","min":"Min.","Finished early: some exercises or sets weren't done.":"Vorzeitig beendet: Einige Übungen oder Sätze wurden nicht gemacht.","Survey not filled in":"Umfrage nicht ausgefüllt","Survey skipped":"Umfrage übersprungen","Make-up":"Nachholtraining","rating ":"Bewertung ","Collapse":"Einklappen","Show all (":"Alle anzeigen (","Activity calendar":"Aktivitätskalender","Last 8 weeks, columns start on Monday":"Letzte 8 Wochen, Spalten beginnen am Montag",", workout":", Training","Workout ·":"Training ·","Off-gym ·":"Außerhalb des Studios ·","Both":"Beides","Weekly volume":"Wochenvolumen",": gray — previous cycle":": grau – vorheriger Zyklus","No data for this cycle yet.":"Für diesen Zyklus gibt es noch keine Daten.","Average e1RM":"Durchschnittliches e1RM","Comparison will appear once the previous cycle has completed sets.":"Der Vergleich erscheint, sobald der vorherige Zyklus abgeschlossene Sätze hat.","AI coach":"KI-Coach","A structured summary of workouts, weights, cycle trends and off-gym notes for the selected period.":"Eine strukturierte Zusammenfassung von Trainings, Gewichten, Zyklustrends und Notizen außerhalb des Studios für den gewählten Zeitraum.","Copy report for AI coach":"Bericht für den KI-Coach kopieren","Report text":"Berichtstext","Backup":"Sicherung","Move data between phone and computer: save the file on one device and load it on another.":"Daten zwischen Handy und Computer übertragen: Datei auf einem Gerät speichern und auf dem anderen laden.","Download backup (JSON)":"Sicherung herunterladen (JSON)","Download history (CSV)":"Verlauf herunterladen (CSV)","Load from file":"Aus Datei laden","Install to Home Screen":"Zum Home-Bildschirm hinzufügen","Backup text":"Sicherungstext","Hide text input":"Texteingabe ausblenden","Or paste backup text":"Oder Sicherungstext einfügen","Paste backup text":"Sicherungstext einfügen","Paste the backup JSON here":"Sicherungs-JSON hier einfügen","Check text":"Text prüfen","Replace current data?":"Aktuelle Daten ersetzen?","In backup:":"In der Sicherung:",". Data on this device will be replaced.":". Die Daten auf diesem Gerät werden ersetzt.","Data loaded":"Daten geladen","Replace current":"Aktuelle ersetzen","The diary failed to start":"Das Tagebuch konnte nicht gestartet werden","Your records in the browser are untouched. Error text:":"Deine Einträge im Browser sind unverändert. Fehlertext:","Clear cache and reload":"Cache leeren und neu laden","Data copied":"Daten kopiert","Couldn't copy":"Kopieren nicht möglich","Copy data":"Daten kopieren","Tap again: delete diary":"Erneut tippen: Tagebuch löschen","Reset diary data":"Tagebuchdaten zurücksetzen","Diary":"Tagebuch","Offline · data is saved on this device":"Offline · Daten werden auf diesem Gerät gespeichert","Sections":"Bereiche","Summary copied":"Zusammenfassung kopiert","Couldn't copy the summary":"Zusammenfassung konnte nicht kopiert werden","{{n}} of 5":"{{n}} von 5","Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).":"Zyklusstart: 5–10 % unter dem Höchstwert von Woche 3 ({{w}} {{u}}).","Last time RIR was 0 (to failure): hold the weight, no increase.":"Beim letzten Mal war der RIR 0 (bis zum Versagen): Gewicht halten, nicht erhöhen.","Reps dropped below {{lo}}: hold the weight.":"Die Wiederholungen sind unter {{lo}} gefallen: Gewicht halten.","All sets reached {{hi}} reps at RIR ≥ 1: +{{s}} {{u}}, reps from {{lo}}.":"Alle Sätze erreichten {{hi}} Wdh. bei RIR ≥ 1: +{{s}} {{u}}, Wdh. ab {{lo}}.","Top of the range reached, but some sets were at RIR 0: hold the weight.":"Obergrenze erreicht, aber einige Sätze hatten RIR 0: Gewicht halten.","Top of the range ({{hi}}) not reached in every set: same weight, +1 rep.":"Obergrenze ({{hi}}) nicht in jedem Satz erreicht: gleiches Gewicht, +1 Wdh.","Set {{t}}":"Satz {{t}}","Rest, {{t}} left":"Pause, noch {{t}}","l":"l","not started · {{n}} sets":"nicht begonnen · {{n}} Sätze","{{done}} of {{plan}} · {{left}} left":"{{done}} von {{plan}} · {{left}} übrig","Tomorrow · {{d}}":"Morgen · {{d}}","Move to {{d}}":"Auf {{d}} verschieben","{{h}} h {{m}} min":"{{h}} Std. {{m}} Min.","{{m}} min":"{{m}} Min.","{{delta}} {{u}} vs cycle {{c}} ({{prev}} {{u}})":"{{delta}} {{u}} gegenüber Zyklus {{c}} ({{prev}} {{u}})","last date — {{d}}":"letztes Datum — {{d}}","No backup saved yet":"Noch keine Sicherung gespeichert","Last backup: {{d}} · {{ago}}":"Letzte Sicherung: {{d}} · {{ago}}","More than two weeks have passed: update your backup.":"Mehr als zwei Wochen sind vergangen: Sicherung aktualisieren.","{{n}} sets":"{{n}} Sätze","Weight, set {{n}}":"Gewicht, Satz {{n}}","Reps, set {{n}}":"Wdh., Satz {{n}}","RIR, set {{n}}":"RIR, Satz {{n}}","Cycle {{c}} vs cycle {{p}}":"Zyklus {{c}} gegenüber Zyklus {{p}}","Language":"Sprache","Interface language. The AI coach report and CSV export stay in Russian.":"Sprache der Oberfläche. Bericht für den KI-Coach und CSV-Export bleiben auf Russisch.","Search language":"Sprache suchen","No languages found":"Keine Sprachen gefunden","Translation in progress":"Übersetzung in Arbeit","Close":"Schließen","plural.exercises_one":"{{count}} Übung","plural.exercises_other":"{{count}} Übungen","plural.workouts_one":"{{count}} Training","plural.workouts_other":"{{count}} Trainings","plural.offNotes_one":"{{count}} Notiz außerhalb des Studios","plural.offNotes_other":"{{count}} Notizen außerhalb des Studios","plural.daysAgo_one":"vor {{count}} Tag","plural.daysAgo_other":"vor {{count}} Tagen","plural.hintDone_one":"Schon {{count}} abgeschlossenes Training: speichere eine Sicherung.","plural.hintDone_other":"Schon {{count}} abgeschlossene Trainings: speichere eine Sicherung.","plural.hintAdded_one":"{{count}} neues Training seit der letzten Sicherung: aktualisiere deine Sicherung.","plural.hintAdded_other":"{{count}} neue Trainings seit der letzten Sicherung: aktualisiere deine Sicherung.","plural.noPr_one":"{{count}} weitere Übung ohne Rekorde","plural.noPr_other":"{{count}} weitere Übungen ohne Rekorde","Full Body A":"Ganzkörper A","Full Body B":"Ganzkörper B","Full Body C":"Ganzkörper C","Full Body":"Ganzkörper","Whole body three times a week":"Ganzer Körper dreimal pro Woche","Every session trains all the major muscle groups with a few big compound lifts. Three days a week with rest days in between hit each muscle about every 48 hours.":"Jede Einheit trainiert alle großen Muskelgruppen mit wenigen großen Grundübungen. Drei Tage pro Woche mit Ruhetagen dazwischen treffen jeden Muskel etwa alle 48 Stunden.","Each muscle works three times a week, so the main lifts progress quickly":"Jeder Muskel arbeitet dreimal pro Woche, deshalb steigen die Hauptübungen schnell","Only three days a week: easy to fit around work and life":"Nur drei Tage pro Woche: lässt sich leicht mit Arbeit und Alltag vereinbaren","A missed session is easy to move without breaking the plan":"Eine verpasste Einheit lässt sich leicht verschieben, ohne den Plan zu sprengen","Good for learning technique: the same lifts come around often":"Gut zum Technik-Lernen: dieselben Übungen kommen oft wieder","Little volume per muscle in one session, so experienced lifters stall sooner":"Wenig Volumen pro Muskel in einer Einheit, daher stagnieren Erfahrene früher","Sessions feel long because the whole body works every time":"Die Einheiten fühlen sich lang an, weil jedes Mal der ganze Körper arbeitet","Little room for extra arm, shoulder and calf work":"Wenig Platz für Zusatzarbeit an Armen, Schultern und Waden","Upper A":"Oberkörper A","Lower A":"Unterkörper A","Upper B":"Oberkörper B","Lower B":"Unterkörper B","Upper / Lower":"Oberkörper / Unterkörper","Upper and lower body on alternate days":"Ober- und Unterkörper im Wechsel","Four days a week: two upper-body sessions and two lower-body sessions. Each muscle group works twice a week, which balances volume and recovery well.":"Vier Tage pro Woche: zwei Oberkörper- und zwei Unterkörpereinheiten. Jede Muskelgruppe arbeitet zweimal pro Woche, das bringt Volumen und Erholung gut ins Gleichgewicht.","Each muscle twice a week: a proven frequency for growth":"Jeder Muskel zweimal pro Woche: eine bewährte Frequenz für Wachstum","Enough volume per session without marathon workouts":"Genug Volumen pro Einheit ohne Marathon-Trainings","Upper and lower days alternate, so one half of the body rests while the other works":"Ober- und Unterkörpertage wechseln sich ab, eine Hälfte ruht, während die andere arbeitet","Suits beginners moving on and experienced lifters alike":"Passt für Einsteiger, die weiterkommen wollen, und für Erfahrene","Four fixed days a week: a missed session shifts the whole schedule":"Vier feste Tage pro Woche: eine verpasste Einheit verschiebt den ganzen Plan","Upper days are long: chest, back, shoulders and arms in one session":"Oberkörpertage sind lang: Brust, Rücken, Schultern und Arme in einer Einheit","Legs get only two sessions a week, and both are hard":"Die Beine bekommen nur zwei Einheiten pro Woche, und beide sind hart","Push day":"Drücktag","Pull day":"Zugtag","Legs day":"Beintag","Push / Pull / Legs":"Push / Pull / Beine","Pushing, pulling and legs on separate days":"Drücken, Ziehen und Beine an getrennten Tagen","Muscles are grouped by movement: Push trains chest, shoulders and triceps, Pull trains back and biceps, Legs trains the lower body. Run it as 3 days a week, or repeat the three sessions twice for a 6-day week.":"Die Muskeln sind nach Bewegung gruppiert: Push trainiert Brust, Schultern und Trizeps, Pull trainiert Rücken und Bizeps, Beine den Unterkörper. Als 3 Tage pro Woche oder die drei Einheiten zweimal für eine 6-Tage-Woche.","Muscles that work together train together, so sessions don't overlap":"Muskeln, die zusammenarbeiten, trainieren zusammen, daher überschneiden sich die Einheiten nicht","More exercises and sets per muscle than in a full-body session":"Mehr Übungen und Sätze pro Muskel als in einer Ganzkörpereinheit","Scales from 3 to 6 days as your schedule and recovery allow":"Lässt sich von 3 bis 6 Tagen anpassen, je nach Zeitplan und Erholung","Clear structure: easy to remember what comes next":"Klare Struktur: leicht zu merken, was als Nächstes kommt","On the 3-day plan each muscle trains only once a week":"Im 3-Tage-Plan trainiert jeder Muskel nur einmal pro Woche","The 6-day plan leaves almost no days off and demands good recovery":"Der 6-Tage-Plan lässt kaum freie Tage und verlangt gute Erholung","A missed day leaves a muscle group without a session that week":"Ein verpasster Tag lässt eine Muskelgruppe in dieser Woche ohne Einheit","Upper Power":"Oberkörper Kraft","Lower Power":"Unterkörper Kraft","Upper Hypertrophy":"Oberkörper Hypertrophie","Lower Hypertrophy":"Unterkörper Hypertrophie","PHUL":"PHUL","Two strength days and two hypertrophy days":"Zwei Krafttage und zwei Hypertrophietage","Power Hypertrophy Upper Lower. Two heavy days build strength on the big lifts, two higher-volume days build muscle size. Upper and lower body each train twice a week.":"Power Hypertrophy Upper Lower. Zwei schwere Tage bauen Kraft in den großen Übungen auf, zwei Tage mit mehr Volumen bauen Muskelmasse auf. Ober- und Unterkörper trainieren je zweimal pro Woche.","Strength and muscle size are trained in one plan":"Kraft und Muskelmasse werden in einem Plan trainiert","Heavy days use long rests, volume days use shorter ones":"Schwere Tage mit langen Pausen, Volumentage mit kürzeren","Each muscle twice a week with a different stimulus":"Jeder Muskel zweimal pro Woche mit unterschiedlichem Reiz","A clear way to get stronger in bench, squat and deadlift":"Ein klarer Weg zu mehr Kraft beim Bankdrücken, Kniebeugen und Kreuzheben","Needs four training days and good recovery":"Braucht vier Trainingstage und gute Erholung","Heavy compound lifts are demanding for beginners":"Schwere Grundübungen sind für Einsteiger anspruchsvoll","Chest day":"Brusttag","Back day":"Rückentag","Shoulders day":"Schultertag","Arms day":"Armtag","Bro split":"Bro-Split","One muscle group a day, five days a week":"Eine Muskelgruppe pro Tag, fünf Tage pro Woche","The classic bodybuilding split: chest, back, legs, shoulders and arms each get their own day. Every muscle group is hit hard once a week and then rests for six days.":"Der klassische Bodybuilding-Split: Brust, Rücken, Beine, Schultern und Arme bekommen je einen eigenen Tag. Jede Muskelgruppe wird einmal pro Woche hart trainiert und ruht dann sechs Tage.","Lots of volume and exercise variety for one muscle group in a session":"Viel Volumen und Übungsvielfalt für eine Muskelgruppe in einer Einheit","A full week of recovery for each muscle":"Eine volle Woche Erholung für jeden Muskel","Focused sessions: all your energy goes to one muscle group":"Fokussierte Einheiten: die ganze Energie geht in eine Muskelgruppe","Easy to add extra work for a lagging muscle group":"Leicht, Zusatzarbeit für eine schwächere Muskelgruppe einzubauen","Each muscle trains only once a week, less often than most programs for growth":"Jeder Muskel trainiert nur einmal pro Woche, seltener als in den meisten Programmen für Wachstum","Five days a week: a missed day leaves a muscle untrained for two weeks":"Fünf Tage pro Woche: ein verpasster Tag lässt einen Muskel zwei Wochen untrainiert","Less suited to beginners, who progress faster with higher frequency":"Weniger geeignet für Einsteiger, die mit höherer Frequenz schneller vorankommen","{{n}}-day split":"{{n}}-Tage-Split","Active program":"Aktives Programm","Program catalog":"Programmkatalog","Main program":"Hauptprogramm","My main":"Mein Hauptprogramm","Active":"Aktiv","Active now":"Gerade aktiv","Compare programs":"Programme vergleichen","Choose this program":"Dieses Programm wählen","Return to main program":"Zurück zum Hauptprogramm","Switch anyway":"Trotzdem wechseln","Active program: {{name}}":"Aktives Programm: {{name}}","Cycle {{c}} of the current program isn't finished. Its progress stays saved, and you can come back to it any time.":"Zyklus {{c}} des aktuellen Programms ist nicht abgeschlossen. Der Fortschritt bleibt gespeichert, du kannst jederzeit zurückkehren.","Who it suits":"Für wen es passt","Main benefits":"Hauptvorteile","Drawbacks and limits":"Nachteile und Grenzen","Split":"Split","Level":"Niveau","Days per week":"Tage pro Woche","Workout length":"Trainingsdauer","Goal":"Ziel","Main focus":"Hauptfokus","Recovery demand":"Erholungsbedarf","Parameter":"Parameter","{{d}} d/wk":"{{d}} T./Wo.","~{{m}} min":"~{{m}} Min.","Beginner":"Einsteiger","Intermediate":"Fortgeschritten","Advanced":"Erweitert","Strength":"Kraft","Muscle mass":"Muskelmasse","Fat loss":"Fettabbau","Maintenance":"Erhalt","Hypertrophy":"Hypertrophie","Endurance":"Ausdauer","Low load":"Geringe Belastung","Moderate load":"Mittlere Belastung","High load":"Hohe Belastung","Every major muscle group gets direct work":"Jede große Muskelgruppe wird direkt trainiert","Good frequency: {{list}} train on two or more days a week":"Gute Frequenz: {{list}} trainieren an zwei oder mehr Tagen pro Woche","Pushing and pulling are balanced ({{push}} vs {{pull}} exercises)":"Drücken und Ziehen sind ausgeglichen ({{push}} zu {{pull}} Übungen)","Legs get solid work: {{e}}":"Die Beine werden ordentlich trainiert: {{e}}","Few training days a week ({{n}}): easy to fit in and to recover from":"Wenige Trainingstage pro Woche ({{n}}): leicht unterzubringen und gut zu regenerieren","Short sessions: about {{m}} min":"Kurze Einheiten: etwa {{m}} Min.","Your history is kept here: {{w}}":"Dein Verlauf bleibt hier gespeichert: {{w}}","Machine setup notes are saved for: {{e}}":"Notizen zur Geräteeinstellung sind gespeichert für: {{e}}","You choose every exercise, so it fits your equipment and preferences":"Du wählst jede Übung selbst, passend zu deiner Ausrüstung und deinen Vorlieben","Day “{{d}}” has no exercises":"Tag „{{d}}“ hat keine Übungen","No direct work for: {{list}}":"Keine direkte Arbeit für: {{list}}","{{list}} train only once a week":"{{list}} trainieren nur einmal pro Woche","Legs are under-represented: {{n}} of {{t}} exercises":"Die Beine sind unterrepräsentiert: {{n}} von {{t}} Übungen","More pushing than pulling ({{push}} vs {{pull}}): add rows or pulldowns to balance the shoulders":"Mehr Drücken als Ziehen ({{push}} zu {{pull}}): füge Rudern oder Latziehen hinzu, um die Schultern auszugleichen","More pulling than pushing ({{pull}} vs {{push}}): add presses to balance the shoulders":"Mehr Ziehen als Drücken ({{pull}} zu {{push}}): füge Drückübungen hinzu, um die Schultern auszugleichen","The longest day has {{n}} exercises, about {{m}} min":"Der längste Tag hat {{n}} Übungen, etwa {{m}} Min.","Few training days ({{n}}): weekly volume stays small":"Wenige Trainingstage ({{n}}): das Wochenvolumen bleibt klein","Many training days ({{n}}) leave little time to recover":"Viele Trainingstage ({{n}}) lassen wenig Zeit zur Erholung","Not linked to muscles: {{list}}. The load map skips them.":"Keinen Muskeln zugeordnet: {{list}}. Die Belastungskarte lässt sie aus.","The split is yours alone and nobody checks it, so review it every few cycles":"Der Split gehört nur dir und niemand prüft ihn, also schau ihn dir alle paar Zyklen an","Your own {{n}}-day split: {{days}}. {{e}} in total, about {{m}} min per workout.":"Dein eigener {{n}}-Tage-Split: {{days}}. Insgesamt {{e}}, etwa {{m}} Min. pro Training.","Your own {{n}}-day split, {{e}}":"Dein eigener {{n}}-Tage-Split, {{e}}","The benefits and drawbacks above are generated from your current exercises and update when you edit the program.":"Die Vor- und Nachteile oben werden aus deinen aktuellen Übungen erzeugt und aktualisieren sich, wenn du das Programm bearbeitest.","Swipe the table sideways. Tap a program name to open its card.":"Wische die Tabelle seitwärts. Tippe auf einen Programmnamen, um seine Karte zu öffnen.","Workout length is estimated from the number of exercises. For your own program, level and focus are approximate.":"Die Trainingsdauer wird aus der Zahl der Übungen geschätzt. Bei deinem eigenen Programm sind Niveau und Fokus ungefähr.","Your own program: level and focus are approximate.":"Dein eigenes Programm: Niveau und Fokus sind ungefähr.","Days, exercises and steps can be edited at any time":"Tage, Übungen und Schritte lassen sich jederzeit bearbeiten","The main chest press: chest, front delts and triceps work together.":"Die wichtigste Brustdrückübung: Brust, vordere Schultern und Trizeps arbeiten zusammen.","Pull the shoulder blades together, keep the feet planted and lower the bar to mid-chest.":"Schulterblätter zusammenziehen, Füße fest am Boden und die Stange zur Brustmitte senken.","Chest press with a longer range of motion where each arm works on its own.":"Brustdrücken mit größerem Bewegungsumfang, bei dem jeder Arm für sich arbeitet.","Lower until the elbows sit just below the bench, then press up and slightly together.":"Senken, bis die Ellbogen knapp unter der Bank sind, dann hoch und leicht zusammen drücken.","A stable chest press for safe, hard sets close to failure.":"Stabiles Brustdrücken für sichere, harte Sätze nahe am Muskelversagen.","Set the handles at mid-chest height and don't let the shoulders roll forward.":"Griffe auf Höhe der Brustmitte einstellen und die Schultern nicht nach vorn rollen lassen.","Machine press that copies the dip: chest, triceps and front delts.":"Maschinendrücken, das den Dip nachahmt: Brust, Trizeps und vordere Schultern.","Lean slightly forward and press through the palms.":"Leicht nach vorn lehnen und über die Handflächen drücken.","Bodyweight press that loads the lower chest and triceps.":"Drückübung mit Körpergewicht für untere Brust und Trizeps.","Lean forward for more chest, stay upright for more triceps.":"Nach vorn lehnen für mehr Brust, aufrecht bleiben für mehr Trizeps.","Chest isolation with constant tension.":"Brustisolation mit konstanter Spannung.","Keep a soft bend in the elbows and squeeze for a second at the centre.":"Ellbogen leicht gebeugt halten und in der Mitte eine Sekunde anspannen.","Vertical pull for lats and biceps; add weight when bodyweight gets easy.":"Vertikaler Zug für Latissimus und Bizeps; Gewicht hinzufügen, wenn das Körpergewicht leicht wird.","Start by pulling the shoulders down, then bring the chest to the bar.":"Zuerst die Schultern nach unten ziehen, dann die Brust zur Stange bringen.","Cable version of the pull-up: lats, upper back and biceps.":"Kabelvariante des Klimmzugs: Latissimus, oberer Rücken und Bizeps.","Pull the bar to the upper chest with the elbows down and slightly forward.":"Die Stange zur oberen Brust ziehen, Ellbogen nach unten und leicht nach vorn.","Heavy horizontal pull for the whole back.":"Schwerer horizontaler Zug für den ganzen Rücken.","Hinge at the hips, keep the back flat and pull to the lower ribs.":"In der Hüfte beugen, Rücken gerade halten und zu den unteren Rippen ziehen.","Controlled row for mid-back thickness.":"Kontrolliertes Rudern für einen dicken mittleren Rücken.","Don't swing: pull the elbows back and squeeze the shoulder blades.":"Nicht schwingen: Ellbogen nach hinten ziehen und die Schulterblätter zusammendrücken.","One-sided row that evens out strength between the left and right.":"Einseitiges Rudern, das Kraftunterschiede zwischen links und rechts ausgleicht.","Keep the torso still and pull the dumbbell toward the hip, not the shoulder.":"Oberkörper ruhig halten und die Hantel zur Hüfte ziehen, nicht zur Schulter.","A supported row that loads the back without tiring the lower back.":"Gestütztes Rudern, das den Rücken belastet, ohne den unteren Rücken zu ermüden.","Press the chest into the pad and finish every rep with the shoulder blades together.":"Brust gegen das Polster drücken und jede Wiederholung mit zusammengezogenen Schulterblättern beenden.","Strengthens the lower back and glutes.":"Stärkt unteren Rücken und Gesäß.","Move from the hips and stop in a straight line; don't hyperextend.":"Aus der Hüfte bewegen und in einer geraden Linie stoppen; nicht überstrecken.","The heaviest full-body pull: hamstrings, glutes and back.":"Die schwerste Ganzkörper-Zugübung: Beinbeuger, Gesäß und Rücken.","Keep the bar over the mid-foot and push the floor away.":"Stange über dem Mittelfuß halten und den Boden wegdrücken.","Standing barbell press: shoulders and triceps with a braced core.":"Stehendes Langhantel-Drücken: Schultern und Trizeps mit festem Rumpf.","Squeeze the glutes, keep the ribs down and move the head through at the top.":"Gesäß anspannen, Rippen unten halten und oben den Kopf durch die Arme bringen.","Shoulder press with free arms and back support.":"Schulterdrücken mit freien Armen und Rückenstütze.","Press slightly inward and don't let the lower back arch.":"Leicht nach innen drücken und kein Hohlkreuz machen.","A guided press that lets you push the shoulders hard and safely.":"Geführtes Drücken, mit dem du die Schultern hart und sicher belasten kannst.","Adjust the seat so the handles start at ear level.":"Sitz so einstellen, dass die Griffe auf Ohrhöhe starten.","The main side-delt isolation for wider-looking shoulders.":"Die wichtigste Isolation für die seitlichen Schultern, für breiter wirkende Schultern.","Lead with the elbows to shoulder height and don't swing the weight.":"Mit den Ellbogen bis Schulterhöhe führen und das Gewicht nicht schwingen.","Side delts with constant tension across the whole range.":"Seitliche Schultern mit konstanter Spannung über den ganzen Bewegungsumfang.","Stand sideways to the stack and keep the wrist below the elbow.":"Seitlich zum Gewichtsturm stehen, Handgelenk unter dem Ellbogen.","Guided side raise that is easy to take to failure.":"Geführtes Seitheben, das sich leicht bis zum Muskelversagen ausführen lässt.","Press with the elbows against the pads, not with the hands.":"Mit den Ellbogen gegen die Polster drücken, nicht mit den Händen.","Rear delts and upper back, often neglected.":"Hintere Schultern und oberer Rücken, oft vernachlässigt.","Use light weight and slow reps; think of spreading the arms apart.":"Leichtes Gewicht und langsame Wiederholungen; denk daran, die Arme auseinanderzuziehen.","Rear delts and upper back, good for healthy shoulders.":"Hintere Schultern und oberer Rücken, gut für gesunde Schultern.","Pull the rope toward the face and rotate the hands outward.":"Das Seil zum Gesicht ziehen und die Hände nach außen drehen.","Isolates the front delts.":"Isoliert die vorderen Schultern.","Raise to eye level without leaning back.":"Bis auf Augenhöhe heben, ohne sich nach hinten zu lehnen.","Side delts and traps in one pull.":"Seitliche Schultern und Nacken in einer Zugbewegung.","Use a wide grip and stop at chest height to spare the shoulders.":"Breiter Griff und auf Brusthöhe stoppen, um die Schultern zu schonen.","The classic mass builder for the biceps.":"Der klassische Masseaufbauer für den Bizeps.","Keep the elbows by the sides and lower slowly.":"Ellbogen am Körper halten und langsam absenken.","Biceps curl with a free wrist path.":"Bizepscurl mit freier Handgelenksbewegung.","Rotate the palm up as you curl and avoid swinging.":"Beim Curlen die Handfläche nach oben drehen und nicht schwingen.","Works the biceps and forearms for thicker arms.":"Trainiert Bizeps und Unterarme für dickere Arme.","Keep the thumbs up and the elbows still.":"Daumen oben und Ellbogen ruhig halten.","Biceps with constant cable tension.":"Bizeps mit konstanter Kabelspannung.","Stand a step back so the cable pulls even at the bottom.":"Einen Schritt zurück stehen, damit das Kabel auch unten zieht.","Triceps isolation lying on a bench.":"Trizepsisolation liegend auf der Bank.","Keep the upper arms still and lower to the forehead or just behind it.":"Oberarme ruhig halten und zur Stirn oder knapp dahinter absenken.","Triceps pushdown with an easy-to-adjust load.":"Trizepsdrücken am Kabel mit leicht einstellbarem Gewicht.","Pin the elbows to the ribs and fully straighten the arms.":"Ellbogen an die Rippen pressen und die Arme ganz strecken.","Triceps pushdown with an underhand grip.":"Trizepsdrücken im Untergriff.","Keep the wrists neutral and stop if the elbows complain.":"Handgelenke neutral halten und aufhören, wenn die Ellbogen schmerzen.","Triceps-focused press that still loads the chest.":"Trizeps-betontes Drücken, das auch die Brust belastet.","Hands about shoulder-width apart, elbows tucked.":"Hände etwa schulterbreit, Ellbogen am Körper.","The king of leg exercises: quads, glutes and the core.":"Die Königin der Beinübungen: Quadrizeps, Gesäß und Rumpf.","Knees track over the toes; go deeper only if the back stays neutral.":"Knie über den Zehen führen; nur tiefer gehen, wenn der Rücken neutral bleibt.","Upright squat that emphasises the quads.":"Aufrechte Kniebeuge mit Fokus auf den Quadrizeps.","Keep the elbows high so the bar doesn't roll forward.":"Ellbogen hoch halten, damit die Stange nicht nach vorn rollt.","Machine squat with back support that loads the quads.":"Maschinen-Kniebeuge mit Rückenstütze, die den Quadrizeps belastet.","Feet lower on the platform for more quads, higher for more glutes.":"Füße tiefer auf der Plattform für mehr Quadrizeps, höher für mehr Gesäß.","Heavy leg work without loading the spine.":"Schwere Beinarbeit ohne Belastung der Wirbelsäule.","Don't lock the knees at the top and keep the hips on the seat.":"Knie oben nicht durchstrecken und die Hüfte auf dem Sitz lassen.","One-leg work for quads and glutes that also trains balance.":"Einbeinige Arbeit für Quadrizeps und Gesäß, die auch das Gleichgewicht trainiert.","Take a long step and lower the back knee straight down.":"Einen langen Schritt machen und das hintere Knie gerade nach unten senken.","A lunge that is kinder to the knees and loads the glutes.":"Ein Ausfallschritt, der die Knie schont und das Gesäß belastet.","Step back and keep most of the weight on the front foot.":"Nach hinten treten und das meiste Gewicht auf dem vorderen Fuß halten.","Quad isolation that is easy to take to failure.":"Quadrizepsisolation, die sich leicht bis zum Muskelversagen ausführen lässt.","Pause for a second at the top and control the way down.":"Oben eine Sekunde halten und den Weg nach unten kontrollieren.","Hip hinge for the hamstrings and glutes.":"Hüftbeugung für Beinbeuger und Gesäß.","Push the hips back, keep the bar close and feel the stretch behind the thighs.":"Hüfte nach hinten schieben, Stange nah am Körper und die Dehnung hinten an den Oberschenkeln spüren.","The same hinge with dumbbells, easier to learn.":"Dieselbe Hüftbeugung mit Kurzhanteln, leichter zu lernen.","Slide the dumbbells along the thighs and keep the back flat.":"Kurzhanteln an den Oberschenkeln entlang führen und den Rücken gerade halten.","Hamstring isolation on the machine.":"Beinbeuger-Isolation an der Maschine.","Keep the hips pressed to the pad and don't jerk the weight.":"Hüfte ans Polster drücken und das Gewicht nicht reißen.","Hamstrings worked in a stretched position, good for growth.":"Beinbeuger in gedehnter Position trainiert, gut für Wachstum.","Set the pad just above the heels and pull smoothly.":"Polster knapp über den Fersen einstellen und gleichmäßig ziehen.","Direct glute work with a short, safe range of motion.":"Direkte Gesäßarbeit mit kurzem, sicherem Bewegungsumfang.","Tuck the ribs down and squeeze the glutes at the top.":"Rippen nach unten ziehen und oben das Gesäß anspannen.","The main calf builder with straight legs.":"Der wichtigste Wadenaufbauer mit gestreckten Beinen.","Use the full range and pause in the bottom stretch.":"Den vollen Bewegungsumfang nutzen und unten in der Dehnung kurz halten.","Targets the deeper soleus muscle of the calf.":"Zielt auf den tieferen Schollenmuskel der Wade.","Slow reps with a pause at the bottom.":"Langsame Wiederholungen mit Pause unten.","Calf raise on the leg press for heavy loads.":"Wadenheben an der Beinpresse für schwere Lasten.","Keep the knees almost straight and push through the balls of the feet.":"Knie fast gestreckt halten und über die Fußballen drücken.","A calf raise you can do at home or on a step.":"Wadenheben, das du zu Hause oder auf einer Stufe machen kannst.","Hold a dumbbell and rise high, pausing at the top.":"Eine Kurzhantel halten, hoch hinauf und oben kurz halten.","The basic abs exercise.":"Die Grundübung für die Bauchmuskeln.","Lift only the shoulder blades and keep the lower back on the floor.":"Nur die Schulterblätter anheben, der untere Rücken bleibt am Boden.","A hard exercise for the abs and hip flexors.":"Eine harte Übung für Bauch und Hüftbeuger.","Curl the pelvis up instead of swinging the legs.":"Das Becken nach oben einrollen, statt die Beine zu schwingen.","A static hold for the whole core.":"Ein statisches Halten für den ganzen Rumpf.","Squeeze the glutes and keep the body in one line.":"Gesäß anspannen und den Körper in einer Linie halten.","Weighted abs exercise you can progress.":"Bauchübung mit Gewicht, die sich steigern lässt.","Round the spine and bring the elbows toward the knees.":"Wirbelsäule runden und die Ellbogen zu den Knien bringen.","A hip hinge for the lower back and hamstrings.":"Hüftbeugung für unteren Rücken und Beinbeuger.","Use a light weight and keep the back flat.":"Leichtes Gewicht nehmen und den Rücken gerade halten.","Back & lats":"Rücken & Latissimus","Shoulders":"Schultern","Arms":"Arme","Legs & glutes":"Beine & Gesäß","Core & abs":"Rumpf & Bauch","Barbell":"Langhantel","Dumbbells":"Kurzhanteln","Machine":"Maschine","Cable":"Kabel","Bodyweight":"Körpergewicht","How to perform":"Ausführung","Tip":"Tipp","Add":"Hinzufügen","Add from library":"Aus der Bibliothek hinzufügen","Exercise library":"Übungsbibliothek","Search exercises":"Übungen suchen","Nothing found":"Nichts gefunden","Add your own exercise":"Eigene Übung hinzufügen","Build your own program":"Eigenes Programm erstellen","Program builder":"Programm-Baukasten","Pick exercises from the library, day by day.":"Wähle Übungen aus der Bibliothek, Tag für Tag.","Program name":"Programmname","My program":"Mein Programm","Day {{n}}":"Tag {{n}}","Days":"Tage","Add day":"Tag hinzufügen","Delete day":"Tag löschen","No exercises yet. Add the first one from the library.":"Noch keine Übungen. Füge die erste aus der Bibliothek hinzu.","Move up":"Nach oben","Move down":"Nach unten","Remove":"Entfernen","Live check":"Live-Check","Add at least one exercise to see the check.":"Füge mindestens eine Übung hinzu, um den Check zu sehen.","Create program":"Programm erstellen","Add at least one exercise to create the program.":"Füge mindestens eine Übung hinzu, um das Programm zu erstellen.","You can keep up to 8 of your own programs. Delete one first.":"Du kannst bis zu 8 eigene Programme behalten. Lösche zuerst eins.","Program created: {{name}}":"Programm erstellt: {{name}}","Custom":"Eigenes","Delete program":"Programm löschen","Tap again: delete program":"Nochmal tippen: Programm löschen","The program will be deleted. Its workouts stay in the history.":"Das Programm wird gelöscht. Seine Trainings bleiben im Verlauf.","Program deleted":"Programm gelöscht","Mode":"Modus","Walking":"Gehen","Running":"Laufen","Cycling":"Radfahren","Elliptical":"Crosstrainer","Swimming":"Schwimmen","Rowing":"Rudern","Stair climber":"Stepper","Intervals":"Intervalle","Other":"Sonstiges","mi":"mi","km":"km","bpm":"S/min","kcal":"kcal","{{n}} min":"{{n}} Min.","Very easy":"Sehr leicht","Easy":"Leicht","Moderate":"Mittel","Tough":"Hart","Note":"Notiz","Data on this device will be replaced.":"Die Daten auf diesem Gerät werden ersetzt.","All-out":"Vollgas","New cardio session":"Neue Cardio-Einheit","Activity":"Aktivität","Duration, min":"Dauer, Min.","Distance, {{u}}":"Distanz, {{u}}","Average heart rate":"Durchschnittspuls","How did it feel?":"Wie hat es sich angefühlt?","1 is very easy, 5 is all-out":"1 ist sehr leicht, 5 ist Vollgas","Calories, kcal":"Kalorien, kcal","auto":"auto","≈ {{n}} kcal by activity, time and weight {{w}} {{u}}. Enter your own number to replace it.":"≈ {{n}} kcal nach Aktivität, Zeit und Gewicht {{w}} {{u}}. Gib eine eigene Zahl ein, um sie zu ersetzen.","Leave empty to use the automatic estimate (±20%).":"Leer lassen für die automatische Schätzung (±20 %).","Route, treadmill incline, how you felt":"Strecke, Laufbandsteigung, wie du dich gefühlt hast","Save session":"Einheit speichern","Enter the duration in minutes":"Gib die Dauer in Minuten ein","Cardio saved":"Cardio gespeichert","Today":"Heute","Yesterday":"Gestern","Minutes":"Minuten","Sessions":"Einheiten","Calories":"Kalorien","of {{n}}":"von {{n}}","no goal":"kein Ziel","Set weekly goals in the Goals tab.":"Wochenziele legst du im Tab „Ziele“ fest.","Weekly goal met. Nice work!":"Wochenziel erreicht. Stark!","Weeks with the goal met in a row: {{n}}":"Wochen in Folge mit erreichtem Ziel: {{n}}","Every session counts toward this week's goal.":"Jede Einheit zählt für das Ziel dieser Woche.","Add cardio session":"Cardio-Einheit hinzufügen","History":"Verlauf","No cardio yet. Add your first session.":"Noch kein Cardio. Füge deine erste Einheit hinzu.","Session deleted":"Einheit gelöscht","Tap again to delete":"Nochmal tippen zum Löschen","Delete session":"Einheit löschen","Delete":"Löschen","Show less":"Weniger anzeigen","Show all ({{n}})":"Alle anzeigen ({{n}})","Calories are an estimate (±20%) from activity, time, speed and your latest weight.":"Kalorien sind eine Schätzung (±20 %) aus Aktivität, Zeit, Tempo und deinem letzten Gewicht.","Body weight":"Körpergewicht","Weigh-in":"Wiegen","Weight, {{u}}":"Gewicht, {{u}}","Save weight":"Gewicht speichern","Enter a realistic weight":"Gib ein realistisches Gewicht ein","Weight saved":"Gewicht gespeichert","Target saved":"Zielgewicht gespeichert","No weigh-ins yet. Save the first one above.":"Noch keine Messungen. Speichere oben die erste.","Now":"Jetzt","Since start":"Seit Beginn","from {{w}}":"von {{w}}","Last 7 days":"Letzte 7 Tage","need more data":"mehr Daten nötig","Target reached":"Ziel erreicht","To go: {{n}} {{u}}":"Noch: {{n}} {{u}}","Target":"Ziel","Trend":"Trend","Period":"Zeitraum","30 days":"30 Tage","90 days":"90 Tage","All time":"Gesamte Zeit","Add at least two weigh-ins to see the chart.":"Füge mindestens zwei Messungen hinzu, um das Diagramm zu sehen.","The line is a smoothed trend; dots are single weigh-ins.":"Die Linie ist ein geglätteter Trend, die Punkte sind einzelne Messungen.","Weight trend chart":"Diagramm Gewichtstrend","Target weight":"Zielgewicht","Set target":"Ziel festlegen","Clear target":"Ziel entfernen","Weigh-ins":"Messungen","Delete weigh-in":"Messung löschen","Decrease":"Verringern","Increase":"Erhöhen","Off":"Aus","Minutes per week":"Minuten pro Woche","WHO suggests 150 or more":"Die WHO empfiehlt 150 oder mehr","Sessions per week":"Einheiten pro Woche","Calories per week":"Kalorien pro Woche","Optional, from estimates":"Optional, aus Schätzungen","A week counts when every goal that is on is reached.":"Eine Woche zählt, wenn jedes aktive Ziel erreicht ist.","This week":"Diese Woche","Left this week: {{n}} min. About {{d}} min a day.":"Noch übrig diese Woche: {{n}} Min. Etwa {{d}} Min. pro Tag.","Keep going to reach the other goals.":"Bleib dran, um die anderen Ziele zu erreichen.","Last 8 weeks":"Letzte 8 Wochen","Goal met: {{n}} of 8":"Ziel erreicht: {{n}} von 8","Bright bars are weeks with the goal met. The dashed line is your minutes goal.":"Helle Balken sind Wochen mit erreichtem Ziel. Die gestrichelte Linie ist dein Minutenziel.","Weeks in a row: {{n}}":"Wochen in Folge: {{n}}","Minutes per week, last 8 weeks":"Minuten pro Woche, letzte 8 Wochen","{{n}} entries saved and no backup yet.":"{{n}} Einträge gespeichert und noch keine Sicherung.","New entries since the last backup: {{n}}.":"Neue Einträge seit der letzten Sicherung: {{n}}.","Download cardio and weight (CSV)":"Cardio und Gewicht herunterladen (CSV)","No cardio or weight entries to export yet":"Noch keine Cardio- oder Gewichtseinträge zum Exportieren","In backup: cardio {{c}}, weigh-ins {{w}}, workouts {{s}}.":"In der Sicherung: Cardio {{c}}, Messungen {{w}}, Trainings {{s}}.","Replace":"Ersetzen","Switch between strength training and cardio. Data of both modes is kept and shows in Analytics.":"Wechsle zwischen Krafttraining und Cardio. Die Daten beider Modi bleiben erhalten und erscheinen in der Analyse.","Weekly goals":"Wochenziele","Cardio and weight":"Cardio und Gewicht","Distance":"Distanz","By activity":"Nach Aktivität","Longest session":"Längste Einheit","Farthest":"Weiteste","No cardio or weigh-ins yet.":"Noch kein Cardio und keine Messungen.","No cardio in this period.":"Kein Cardio in diesem Zeitraum.","Strength training":"Krafttraining","Workouts":"Trainings","Full strength analytics: switch to Strength mode in the Program tab.":"Volle Kraftanalyse: wechsle im Tab „Programm“ in den Kraftmodus.","Cardio, weight and workouts":"Cardio, Gewicht und Trainings","cardio":"Cardio","Cardio ·":"Cardio ·","cardio {{c}}, weigh-ins {{w}}":"Cardio {{c}}, Messungen {{w}}","App background":"App-Hintergrund","Cards":"Karten","Fields and controls":"Felder und Bedienelemente","Tab bar glass":"Glas der Tab-Leiste","Text":"Text","Secondary text":"Sekundärer Text","Muted text":"Gedämpfter Text","Borders":"Rahmen","Accent border":"Akzentrahmen","Accent":"Akzent","Accent tint":"Akzent-Tönung","Second tone":"Zweiter Ton","Low intensity":"Geringe Intensität","Peak intensity":"Spitzenintensität","Text on accent":"Text auf Akzent","Danger":"Gefahr","Danger tint":"Gefahr-Tönung","Glow":"Leuchten","Body map fill":"Körperkarte Füllung","Body map outline":"Körperkarte Umriss","Shadow":"Schatten","opacity":"Deckkraft","Start from":"Ausgehend von","Main theme":"Standard","Dark theme":"Dunkles Thema","Light theme":"Helles Thema","Custom theme":"Eigenes Thema","Main colors":"Hauptfarben","Quick accent":"Schneller Akzent","Every color in detail":"Jede Farbe im Detail","Changing a main color resets the fine settings that depend on it.":"Wenn du eine Hauptfarbe änderst, werden die davon abhängigen Feineinstellungen zurückgesetzt.","Reset fine settings":"Feineinstellungen zurücksetzen","Hide theme text":"Thema-Text ausblenden","Share or import theme text":"Thema-Text teilen oder importieren","Theme text":"Thema-Text","Paste theme text here":"Thema-Text hier einfügen","Copy my theme":"Mein Thema kopieren","Apply text":"Text anwenden","Theme applied":"Thema angewendet","Couldn't read the theme text":"Der Thema-Text konnte nicht gelesen werden","Theme copied":"Thema kopiert","Copy the text below":"Kopiere den Text unten","Settings, appearance and data":"Einstellungen, Aussehen und Daten","More":"Mehr","Appearance":"Aussehen","Pick a theme or build your own palette.":"Wähle ein Thema oder stelle deine eigene Palette zusammen.","Theme":"Thema","Card corner radius":"Eckenradius der Karten","Control corner radius":"Eckenradius der Bedienelemente","Interface scale":"Skalierung der Oberfläche","Reset appearance":"Aussehen zurücksetzen","Workspace":"Arbeitsbereich","Move blocks up and down, set their width and size, or hide them. Open a screen in layout mode:":"Verschiebe Blöcke nach oben und unten, stelle Breite und Größe ein oder blende sie aus. Öffne einen Bildschirm im Layout-Modus:","The Diary and this screen keep a fixed layout. Block names are saved per language.":"Das Tagebuch und dieser Bildschirm haben ein festes Layout. Blocknamen werden pro Sprache gespeichert.","Layouts reset":"Layouts zurückgesetzt","Tap again: reset all layouts":"Nochmal tippen: alle Layouts zurücksetzen","Reset all layouts":"Alle Layouts zurücksetzen","Block layout":"Block-Layout","Width":"Breite","Smaller":"Kleiner","Larger":"Größer","Show block":"Block anzeigen","Hide block":"Block ausblenden","Layout mode":"Layout-Modus","Reset screen":"Bildschirm zurücksetzen","Goals":"Ziele","Add goal":"Ziel hinzufügen","Strength targets with a forecast from your pace":"Kraftziele mit Prognose aus deinem Tempo","No goals yet":"Noch keine Ziele","Pick an exercise, set a target for e1RM or working weight and a date. The app tracks progress and forecasts when you will get there.":"Wähle eine Übung, setze ein Ziel für e1RM oder Arbeitsgewicht und ein Datum. Die App verfolgt den Fortschritt und schätzt, wann du dort ankommst.","New goal":"Neues Ziel","Edit goal":"Ziel bearbeiten","Target type":"Zieltyp","Working weight":"Arbeitsgewicht","e1RM is the estimated one-rep max from your working sets.":"e1RM ist das geschätzte Maximum für eine Wiederholung aus deinen Arbeitssätzen.","The heaviest weight you lifted in a working set.":"Das schwerste Gewicht, das du in einem Arbeitssatz bewegt hast.","Target, {{u}}":"Ziel, {{u}}","Now: {{v}} {{u}}":"Jetzt: {{v}} {{u}}","No data for this exercise yet":"Noch keine Daten für diese Übung","Use {{v}} {{u}}":"{{v}} {{u}} übernehmen","Deadline (optional)":"Frist (optional)","In 6 weeks":"In 6 Wochen","In 12 weeks":"In 12 Wochen","No deadline":"Keine Frist","Save goal":"Ziel speichern","Enter a target weight":"Gib ein Zielgewicht ein","The goal must be above your current result ({{v}} {{u}})":"Das Ziel muss über deinem aktuellen Ergebnis liegen ({{v}} {{u}})","Pick a future date":"Wähle ein Datum in der Zukunft","You already have this goal":"Dieses Ziel hast du schon","Goal limit reached (24)":"Zielgrenze erreicht (24)","Goal saved":"Ziel gespeichert","Goal deleted":"Ziel gelöscht","Delete goal":"Ziel löschen","Tap again: delete goal":"Nochmal tippen: Ziel löschen","until {{d}}":"bis {{d}}","no deadline":"keine Frist","of {{v}} {{u}}":"von {{v}} {{u}}","Reached":"Erreicht","On track":"Im Plan","Almost on pace":"Fast im Tempo","Needs a faster pace":"Braucht ein schnelleres Tempo","Progress has stalled":"Fortschritt stagniert","Deadline passed":"Frist abgelaufen","Forecast ready":"Prognose bereit","Not enough data":"Zu wenig Daten","Forecast: {{d}}":"Prognose: {{d}}","Forecast is more than 3 years away":"Prognose liegt mehr als 3 Jahre entfernt","Pace: +{{v}} {{u}}/wk":"Tempo: +{{v}} {{u}}/Wo.","At least 3 sessions over 3 weeks are needed for a forecast":"Für eine Prognose braucht es mindestens 3 Einheiten über 3 Wochen","Needs +{{v}} {{u}}/wk to make the deadline":"Braucht +{{v}} {{u}}/Wo., um die Frist zu schaffen","{{n}} d left":"noch {{n}} T.","Started at {{v}} {{u}}":"Gestartet bei {{v}} {{u}}","created {{d}}":"erstellt {{d}}","Reached goals: {{n}}":"Erreichte Ziele: {{n}}","Reached {{d}}":"Erreicht {{d}}","Goal: {{k}} {{v}} / {{t}} {{u}}":"Ziel: {{k}} {{v}} / {{t}} {{u}}","Set a goal":"Ziel setzen","Add another goal":"Weiteres Ziel hinzufügen","Goal reached: {{n}}, {{t}} {{u}}":"Ziel erreicht: {{n}}, {{t}} {{u}}","Deload":"Deload","Deload week":"Deload-Woche","Deload: about 15% lighter than usual.":"Deload: etwa 15 % leichter als sonst.","e1RM is down in {{n}} of {{m}} exercises (up to −{{p}}%): {{names}}":"e1RM ist in {{n}} von {{m}} Übungen gesunken (bis −{{p}} %): {{names}}","Reps in reserve fell: RIR {{a}} vs {{b}} before":"Wiederholungen in Reserve gesunken: RIR {{a}} gegenüber {{b}} vorher","{{p}}% of working sets fell short of the target reps":"{{p}} % der Arbeitssätze haben die Zielwiederholungen verfehlt","Discomfort marked on training days in the last 2 weeks: {{n}}":"Beschwerden an Trainingstagen in den letzten 2 Wochen: {{n}}","Wellbeing after workouts averages {{a}} out of 5":"Das Befinden nach dem Training liegt im Schnitt bei {{a}} von 5","Weeks in a row without a deload: {{n}}":"Wochen in Folge ohne Deload: {{n}}","Deload recommended":"Deload empfohlen","Consider a deload":"Denk über ein Deload nach","Keep an eye on it":"Im Auge behalten","All good":"Alles gut","Weights about 15% lower, 2 working sets per exercise. Keep 3–4 reps in reserve.":"Gewichte etwa 15 % niedriger, 2 Arbeitssätze pro Übung. 3–4 Wiederholungen in Reserve lassen.","Normal week restored":"Normale Woche wiederhergestellt","Back to a normal week":"Zurück zur normalen Woche","Your body needs a lighter week":"Dein Körper braucht eine leichtere Woche","Time to think about a deload":"Zeit, an ein Deload zu denken","This week is already light in your plan: add no weight and keep 3–4 reps in reserve.":"Diese Woche ist in deinem Plan schon leicht: kein Gewicht hinzufügen und 3–4 Wiederholungen in Reserve lassen.","Make this a deload week":"Diese Woche zum Deload machen","Not now":"Nicht jetzt","Deload week on: 2 working sets, weights −15%":"Deload-Woche an: 2 Arbeitssätze, Gewichte −15 %","Recovery":"Erholung","Fatigue signals from your recent training":"Ermüdungssignale aus deinem letzten Training","No signs of overload. Strength and reps in reserve look normal.":"Keine Anzeichen von Überlastung. Kraft und Wiederholungen in Reserve sehen normal aus.","At least 3 workout days in the last 5 weeks and 2 in the last 10 days are needed for an assessment.":"Für eine Einschätzung braucht es mindestens 3 Trainingstage in den letzten 5 Wochen und 2 in den letzten 10 Tagen.","Last deload: {{d}}":"Letztes Deload: {{d}}","No deloads yet":"Noch kein Deload","A deload was done recently, so no new suggestions for now.":"Ein Deload war vor Kurzem, daher vorerst keine neuen Vorschläge.","Deload weeks":"Deload-Wochen","Cycle {{c}} · week {{w}}":"Zyklus {{c}} · Woche {{w}}","How it works":"So funktioniert es","The app compares your last 10 days with the previous 4 weeks: e1RM, reps in reserve, missed reps, discomfort marks, wellbeing and how many weeks in a row you have trained. A deload week keeps the exercises but cuts working sets to 2 and weights by about 15%. Deload weeks are skipped when the next cycle's weights are planned and in these comparisons.":"Die App vergleicht deine letzten 10 Tage mit den 4 Wochen davor: e1RM, Wiederholungen in Reserve, verfehlte Wiederholungen, Beschwerden, Befinden und wie viele Wochen du am Stück trainiert hast. Eine Deload-Woche behält die Übungen, kürzt aber die Arbeitssätze auf 2 und die Gewichte um etwa 15 %. Deload-Wochen werden bei der Gewichtsplanung des nächsten Zyklus und bei diesen Vergleichen übersprungen.","Rest {{t}}":"Pause {{t}}","Superset":"Supersatz","Superset with next":"Supersatz mit der nächsten","Remove from superset":"Aus dem Supersatz entfernen","Superset created: sets alternate":"Supersatz erstellt: die Sätze wechseln sich ab","Superset removed":"Supersatz aufgelöst","A superset holds up to 3 exercises":"Ein Supersatz umfasst bis zu 3 Übungen","Nothing to link with":"Nichts zum Verbinden","Switch":"Wechsel","switch":"Wechsel","Sets alternate between the exercises; rest is timed after each round.":"Die Sätze wechseln zwischen den Übungen; die Pause läuft nach jeder Runde.","Body measurements":"Körpermaße","Add measurements":"Maße hinzufügen","Save measurements":"Maße speichern","Neck":"Hals","Waist":"Taille","Hips":"Hüfte","Thigh":"Oberschenkel","Calf":"Wade","Body fat, %":"Körperfett, %","cm":"cm","in":"in","Last 30 days":"Letzte 30 Tage","Check the value: {{name}}":"Prüfe den Wert: {{name}}","Enter at least one measurement":"Gib mindestens ein Maß ein","Measurements saved":"Maße gespeichert","Measurement deleted":"Maß gelöscht","Delete measurement":"Maß löschen","Measure at the same time of day, relaxed; keep the tape snug but not tight. Fill in only what you measured.":"Miss immer zur gleichen Tageszeit und entspannt; das Maßband anliegend, aber nicht straff. Fülle nur aus, was du gemessen hast.","No measurements yet. Add the first ones above.":"Noch keine Maße. Füge oben die ersten hinzu.","Pick a measurement to see its trend":"Wähle ein Maß, um seinen Verlauf zu sehen","Add at least two measurements to see the chart.":"Füge mindestens zwei Messungen hinzu, um das Diagramm zu sehen.","Weight vs {{name}}":"Gewicht gegenüber {{name}}","Change since the first entry in the period, %":"Veränderung seit dem ersten Eintrag im Zeitraum, %","Download measurements (CSV)":"Maße herunterladen (CSV)","No measurements to export yet":"Noch keine Maße zum Exportieren","Measurements saved as CSV":"Maße als CSV gespeichert","Weekly review":"Wochenrückblick","in progress":"läuft","Previous week":"Vorherige Woche","Next week":"Nächste Woche","{{n}} of {{m}}":"{{n}} von {{m}}","last week: {{n}}":"letzte Woche: {{n}}","vs last week":"gegenüber letzter Woche","sessions: {{n}}":"Einheiten: {{n}}","goal met":"Ziel erreicht","goal not met":"Ziel nicht erreicht","How it went":"Wie es lief","Body":"Körper","For next week":"Für nächste Woche","No entries for this week.":"Keine Einträge in dieser Woche.","Copy review":"Rückblick kopieren","Review copied":"Rückblick kopiert","Fatigue signals are building: consider a deload week (see Recovery).":"Ermüdungssignale nehmen zu: denk über eine Deload-Woche nach (siehe Erholung).","{{n}} of {{m}} planned workouts were done. Pick fixed days for the missing ones.":"{{n}} von {{m}} geplanten Trainings wurden gemacht. Leg feste Tage für die fehlenden fest.","Cardio goal missed by {{n}} min: plan the sessions in advance.":"Cardio-Ziel um {{n}} Min. verfehlt: plane die Einheiten im Voraus.","Cardio goal missed: plan the sessions in advance.":"Cardio-Ziel verfehlt: plane die Einheiten im Voraus.","Discomfort was marked ({{names}}): watch the technique and hold off on adding weight there. If pain persists, see a doctor.":"Beschwerden wurden markiert ({{names}}): achte auf die Technik und erhöhe dort vorerst kein Gewicht. Wenn der Schmerz bleibt, geh zum Arzt.","Wellbeing after workouts averages {{a}} out of 5: check your sleep and rest days.":"Das Befinden nach dem Training liegt im Schnitt bei {{a}} von 5: prüfe Schlaf und Ruhetage.","Progression is working: keep the plan and don't rush the weights.":"Die Progression funktioniert: bleib beim Plan und erhöhe die Gewichte nicht überstürzt.","No changes needed: keep going to plan.":"Keine Änderungen nötig: weiter nach Plan.","My swaps":"Meine Ersatzübungen","Suggestions":"Vorschläge","Remember this swap":"Diesen Ersatz merken","Remove saved swap":"Gemerkten Ersatz entfernen","Saved swaps":"Gemerkte Ersatzübungen","Add a swap":"Ersatz hinzufügen","Swap name":"Name der Ersatzübung","Swap saved: {{name}}":"Ersatz gemerkt: {{name}}","Swap removed: {{name}}":"Ersatz entfernt: {{name}}","Up to {{n}} saved swaps per exercise":"Bis zu {{n}} gemerkte Ersatzübungen pro Übung","Already saved":"Schon gemerkt","Saved swaps show up first in “Swap for today”.":"Gemerkte Ersatzübungen erscheinen zuerst unter „Heute ersetzen“.","Skip to content":"Zum Inhalt springen","Extras":"Extras","Pick a theme and an accent color.":"Wähle ein Thema und eine Akzentfarbe.","Accent color":"Akzentfarbe","Your own palette, corner radius and the layout of the screens.":"Deine eigene Palette, Eckenradius und das Layout der Bildschirme.","A custom theme is active. Its colors are in Advanced.":"Ein eigenes Thema ist aktiv. Seine Farben findest du unter „Erweitert“.","Lilac":"Flieder","Blue":"Blau","Cyan":"Cyan","Green":"Grün","Yellow":"Gelb","Orange":"Orange","Pink":"Pink","Mint":"Mint","Exercise options":"Übungsoptionen","Cardio goals":"Cardio-Ziele","Strength, cardio or both together. Data of every mode is kept and shows in Analytics.":"Kraft, Cardio oder beides zusammen. Die Daten jedes Modus bleiben erhalten und erscheinen in der Analyse.","Welcome":"Willkommen","Weekly goal":"Wochenziel","Choose a program":"Programm wählen","How do you want to start?":"Wie möchtest du starten?","Step {{n}} of {{t}}":"Schritt {{n}} von {{t}}","Three short steps and you can train. Everything can be changed later in “More”.":"Drei kurze Schritte und du kannst trainieren. Alles lässt sich später unter „Mehr“ ändern.","What will you log?":"Was willst du festhalten?","Sets, weights and progression by cycles":"Sätze, Gewichte und Progression in Zyklen","Walking, running, cycling, body weight and weekly goals":"Gehen, Laufen, Radfahren, Körpergewicht und Wochenziele","Strength workouts and cardio in one diary":"Krafttraining und Cardio in einem Tagebuch","Set a target for the week. Progress rings in the diary follow it.":"Setze ein Ziel für die Woche. Die Fortschrittsringe im Tagebuch richten sich danach.","Start from a ready program. You can edit it, switch it, or build your own in the “Program” tab.":"Starte mit einem fertigen Programm. Du kannst es im Tab „Programm“ bearbeiten, wechseln oder ein eigenes erstellen.","{{d}} days a week · ~{{m}} min":"{{d}} Tage pro Woche · ~{{m}} Min.","Data stays on this device. Save a backup from time to time in “More”.":"Die Daten bleiben auf diesem Gerät. Speichere ab und zu eine Sicherung unter „Mehr“.","Start from scratch":"Bei null anfangen","An empty diary with your settings":"Ein leeres Tagebuch mit deinen Einstellungen","Load a backup":"Sicherung laden","A JSON file saved from this app on another device":"Eine JSON-Datei, die mit dieser App auf einem anderen Gerät gespeichert wurde","See it with sample data":"Mit Beispieldaten ansehen","Two weeks of made-up workouts to explore the app. You can clear them with one tap.":"Zwei Wochen ausgedachter Trainings, um die App zu erkunden. Mit einem Tipp wieder gelöscht.","Backup loaded":"Sicherung geladen","Sample data: made-up workouts to show how the app works.":"Beispieldaten: ausgedachte Trainings, die zeigen, wie die App funktioniert.","Clear and start":"Löschen und starten","Sample data cleared":"Beispieldaten gelöscht","Height":"Größe","Other measurements":"Weitere Maße","Hide other measurements":"Weitere Maße ausblenden","Show other measurements ({{n}})":"Weitere Maße anzeigen ({{n}})","Collapse: {{t}}":"Einklappen: {{t}}","Period summary":"Zusammenfassung des Zeitraums","Cycle volume":"Volumen pro Zyklus","Underweight":"Untergewicht","Normal range":"Normalbereich","Overweight":"Übergewicht","Obesity":"Adipositas","Body mass index":"Body-Mass-Index","BMI":"BMI","From your latest weight and height. BMI doesn't account for muscle mass, so it reads high for people who lift a lot.":"Aus deinem letzten Gewicht und deiner Größe. Der BMI berücksichtigt keine Muskelmasse und fällt bei Kraftsportlern daher hoch aus.","Add your height to see your BMI.":"Gib deine Größe ein, um deinen BMI zu sehen.","Exercise settings":"Übungseinstellungen","Swaps: {{n}}":"Ersatzübungen: {{n}}","Exercises: {{n}}":"Übungen: {{n}}","No exercises yet":"Noch keine Übungen","Workout":"Training","best":"bester","Completed":"Erledigt","{{d}}/{{t}} working sets":"{{d}}/{{t}} Arbeitssätze","Tick off at least one set to finish the workout":"Hake mindestens einen Satz ab, um das Training zu beenden","Strength and cardio together":"Kraft und Cardio zusammen","Undo":"Rückgängig","Exercise deleted":"Übung gelöscht","Note deleted":"Notiz gelöscht","Set removed":"Satz entfernt","Weigh-in deleted":"Messung gelöscht","{{n}} workout and exercise names are still in another language.":"{{n}} Trainings- und Übungsnamen sind noch in einer anderen Sprache.","Program names translated":"Programmnamen übersetzt","Translate program names":"Programmnamen übersetzen","Your data was restored from the browser's backup storage":"Deine Daten wurden aus dem Sicherungsspeicher des Browsers wiederhergestellt","Storage is protected from automatic browser cleanup":"Der Speicher ist vor automatischer Bereinigung durch den Browser geschützt","A spare copy is kept in the browser's second storage":"Eine Ersatzkopie liegt im zweiten Speicher des Browsers","Pick at least one workout day or turn on the weigh-in reminder":"Wähle mindestens einen Trainingstag oder schalte die Erinnerung zum Wiegen ein","Time to train":"Zeit zum Trainieren","Calendar file saved. Open it to add the reminders to your calendar.":"Kalenderdatei gespeichert. Öffne sie, um die Erinnerungen in deinen Kalender zu übernehmen.","Couldn't save the file here":"Die Datei konnte hier nicht gespeichert werden","Reminders":"Erinnerungen","Reminders go to your phone's calendar: it notifies you even when the app is closed.":"Erinnerungen landen im Kalender deines Handys: er erinnert dich, auch wenn die App geschlossen ist.","Workout days":"Trainingstage","Weekly weigh-in":"Wöchentliches Wiegen","Same day and time each week gives a cleaner trend":"Gleicher Tag und gleiche Uhrzeit jede Woche ergeben einen saubereren Trend","Weigh-in day":"Tag zum Wiegen","Weigh-in time":"Uhrzeit zum Wiegen","Add to calendar":"Zum Kalender hinzufügen","The file repeats every week. If you change the days, add the new file and delete the old events in the calendar.":"Die Datei wiederholt sich jede Woche. Wenn du die Tage änderst, füge die neue Datei hinzu und lösche die alten Termine im Kalender.","Warm-up {{n}}":"Aufwärmen {{n}}","Set {{n}} of {{t}}":"Satz {{n}} von {{t}}","Show current set":"Aktuellen Satz anzeigen","Set in progress":"Satz läuft","Start":"Start","About the app":"Über die App","version {{v}}":"Version {{v}}","All data stays on this device. The app has no accounts, ads or tracking.":"Alle Daten bleiben auf diesem Gerät. Die App hat keine Konten, keine Werbung und kein Tracking.","Questions and ideas":"Fragen und Ideen","Address copied":"Adresse kopiert","Select the address and copy it":"Markiere die Adresse und kopiere sie","Copy":"Kopieren","Privacy policy":"Datenschutzerklärung","Terms of use":"Nutzungsbedingungen","The app gives general training guidance and is not medical advice. If you have health conditions, pain or injuries, talk to a doctor before training.":"Die App gibt allgemeine Trainingshinweise und ist keine medizinische Beratung. Bei Erkrankungen, Schmerzen oder Verletzungen sprich vor dem Training mit einem Arzt.","Error copied. Send it to {{e}}":"Fehler kopiert. Schick ihn an {{e}}","Copy error for the developer":"Fehler für den Entwickler kopieren","Back to «{{name}}»":"Zurück zu «{{name}}»","plan: {{n}}, above plan":"Plan: {{n}}, über dem Plan","Check the weight and reps":"Prüfe Gewicht und Wiederholungen","Gray numbers are suggestions. Keep them or type your own.":"Graue Zahlen sind Vorschläge. Übernimm sie oder gib eigene ein.","Tap «Start» at the bottom":"Tippe unten auf «Start»","Do the set. The timer counts how long it takes.":"Mach den Satz. Der Timer misst, wie lange er dauert.","Tap the check when you finish":"Tippe am Ende auf den Haken","Rest starts counting by itself.":"Die Pause wird automatisch gezählt.","First set logged!":"Erster Satz eingetragen!","Keep going the same way. After a few workouts the app starts suggesting weights and shows your progress in Analytics.":"Mach so weiter. Nach ein paar Trainings schlägt die App Gewichte vor und zeigt deinen Fortschritt in der Analyse.","Got it":"Verstanden","First workout":"Erstes Training","How to log a set":"So trägst du einen Satz ein","Hide tips":"Tipps ausblenden","What weight do you usually use here?":"Welches Gewicht nimmst du hier normalerweise?","We'll fill in the working sets and work out the warm-up.":"Wir füllen die Arbeitssätze aus und berechnen das Aufwärmen.","e.g. 40":"z. B. 40","Fill in":"Ausfüllen","Not sure where to start?":"Weißt du nicht, womit du anfangen sollst?","Pick a light weight you can lift 15 times with clean form: an empty bar (20 kg), light dumbbells or the lightest stack on the machine. If the last reps feel easy, add {{s}} next time. The app will then suggest weights by itself.":"Nimm ein leichtes Gewicht, das du 15-mal sauber bewegen kannst: eine leere Stange (20 kg), leichte Kurzhanteln oder die leichteste Platte an der Maschine. Wenn die letzten Wiederholungen leicht fallen, nimm beim nächsten Mal {{s}} mehr. Danach schlägt die App die Gewichte selbst vor.","Weights filled in. Adjust any set if needed.":"Gewichte ausgefüllt. Passe einzelne Sätze bei Bedarf an.","Month summary":"Monatsübersicht","New records":"Neue Rekorde","Consistency is the record this month":"Beständigkeit ist der Rekord dieses Monats","Image saved":"Bild gespeichert","Couldn't create the image here":"Das Bild konnte hier nicht erstellt werden","Records":"Rekorde","Share as image":"Als Bild teilen","{{n}} weeks in a row":"{{n}} Wochen in Folge","New record! e1RM {{v}} {{u}} (+{{d}} {{u}})":"Neuer Rekord! e1RM {{v}} {{u}} (+{{d}} {{u}})","Exercise diagram":"Übungsdiagramm","Diagram: {{n}}":"Diagramm: {{n}}","Your progress will show up here":"Hier erscheint dein Fortschritt","After the first workout: weekly review, volume, records, muscle load map and goals.":"Nach dem ersten Training: Wochenrückblick, Volumen, Rekorde, Belastungskarte der Muskeln und Ziele.","Start the first workout":"Erstes Training starten","No cardio yet":"Noch kein Cardio","Walks, runs and rides appear here with minutes, distance and calories.":"Spaziergänge, Läufe und Radtouren erscheinen hier mit Minuten, Distanz und Kalorien.","Your weight trend starts here":"Hier beginnt dein Gewichtstrend","Weigh in at the same time of day. After two entries you will see a smoothed trend.":"Wiege dich zur gleichen Tageszeit. Nach zwei Einträgen siehst du einen geglätteten Trend.","Recovery counts too":"Erholung zählt auch","Imported {{w}} workouts from {{s}}":"{{w}} Trainings aus {{s}} importiert","This doesn't look like a Strong or Hevy export. Export a CSV in the app settings and try again.":"Das sieht nicht nach einem Export aus Strong oder Hevy aus. Exportiere in den Einstellungen der App eine CSV und versuch es noch einmal.","Couldn't read the file":"Die Datei konnte nicht gelesen werden","Move from another app":"Aus einer anderen App umziehen","Bring your history from Strong or Hevy: export a CSV there and load it here. Records, exercise history and suggested weights will take it into account.":"Bring deinen Verlauf aus Strong oder Hevy mit: exportiere dort eine CSV und lade sie hier. Rekorde, Übungsverlauf und Gewichtsvorschläge berücksichtigen ihn.","{{w}} workouts imported from {{s}}":"{{w}} Trainings aus {{s}} importiert","If the file has no units, the weights are in":"Wenn die Datei keine Einheiten hat, sind die Gewichte in","Units in the file":"Einheiten in der Datei","Load CSV from Strong or Hevy":"CSV aus Strong oder Hevy laden","Imported history removed":"Importierter Verlauf entfernt","Remove imported history":"Importierten Verlauf entfernen","import":"Import","Best weights":"Beste Gewichte","Choose exercises":"Übungen wählen","You can pick up to 3 exercises":"Du kannst bis zu 3 Übungen wählen","Pick up to three exercises to show here and on the image.":"Wähle bis zu drei Übungen, die hier und auf dem Bild erscheinen.","Up to 3. Only exercises done this month are listed.":"Bis zu 3. Es werden nur Übungen aus diesem Monat angezeigt.","You marked poor sleep today":"Du hast heute schlechten Schlaf angegeben","You marked high fatigue today":"Du hast heute starke Müdigkeit angegeben","Short sleep in Off-gym: {{h}} h":"Kurzer Schlaf unter „Außerhalb des Studios“: {{h}} Std.","Low well-being in Off-gym: {{v}}/10":"Geringes Befinden unter „Außerhalb des Studios“: {{v}}/10","You felt drained after the last workout":"Nach dem letzten Training warst du ausgelaugt","Fatigue has been building up in recent workouts":"In den letzten Trainings hat sich Müdigkeit aufgebaut","Light workout today":"Heute leichtes Training","Working weights are 10% lower. Keep the technique clean and stop 2–3 reps short of failure.":"Die Arbeitsgewichte sind 10 % niedriger. Halte die Technik sauber und hör 2–3 Wiederholungen vor dem Versagen auf.","One working set less in each exercise. Keep the weights and leave 2–3 reps in reserve.":"Ein Arbeitssatz weniger pro Übung. Gewichte bleiben, 2–3 Wiederholungen in Reserve lassen.","This workout won't lower your progression: next time suggestions are based on your normal sessions.":"Dieses Training senkt deine Progression nicht: die nächsten Vorschläge basieren auf deinen normalen Einheiten.","Normal workout restored":"Normales Training wiederhergestellt","Back to the normal workout":"Zurück zum normalen Training","Smart adaptation":"Smarte Anpassung","Go lighter today?":"Heute leichter trainieren?","A lighter session keeps the habit and the training stimulus without loading your nervous system further.":"Eine leichtere Einheit hält die Gewohnheit und den Trainingsreiz, ohne dein Nervensystem weiter zu belasten.","Light mode: weights −10%":"Leichter Modus: Gewichte −10 %","Light mode: one set less":"Leichter Modus: ein Satz weniger","−10% weight":"−10 % Gewicht","−1 set":"−1 Satz","Train as planned":"Wie geplant trainieren","How are you today?":"Wie geht es dir heute?","Two taps. If you're tired, the app will offer a lighter session.":"Zwei Tipps. Wenn du müde bist, bietet dir die App eine leichtere Einheit an.","Normal":"Normal","Energy":"Energie","Tired":"Müde","Fresh":"Frisch","L":"L","M":"M","H":"S","W{{w}}":"W{{w}}","Two workouts on {{d}}":"Zwei Trainings am {{d}}","A second full session the same day mostly adds fatigue: the weights in it are usually 10–15% lower and technique gets worse.":"Eine zweite volle Einheit am selben Tag bringt vor allem Müdigkeit: die Gewichte darin sind meist 10–15 % niedriger und die Technik wird schlechter.","Move one of them to another day.":"Verschiebe eins davon auf einen anderen Tag.","If you really want two sessions, split them by at least 6 hours and keep the second one light.":"Wenn du wirklich zwei Einheiten willst, lass mindestens 6 Stunden dazwischen und halte die zweite leicht.","{{n}} days in a row: {{a}} – {{b}}":"{{n}} Tage in Folge: {{a}} – {{b}}","The nervous system and joints need about 48 hours between hard sessions. By the third day in a row working weights usually drop 5–10% and form slips, so the last workout gives less than it costs.":"Nervensystem und Gelenke brauchen etwa 48 Stunden zwischen harten Einheiten. Am dritten Tag in Folge sinken die Arbeitsgewichte meist um 5–10 % und die Technik leidet, das letzte Training bringt also weniger, als es kostet.","Put a rest or light cardio day in between.":"Leg einen Ruhetag oder leichtes Cardio dazwischen.","If the days train different muscles (upper/lower), back-to-back is acceptable: watch how you feel.":"Wenn die Tage verschiedene Muskeln trainieren (Ober-/Unterkörper), ist es direkt hintereinander okay: achte auf dein Befinden.","Or keep the plan and make the third workout lighter (−10% weight).":"Oder behalte den Plan und mach das dritte Training leichter (−10 % Gewicht).","Same muscles two days in a row: {{m}}":"Dieselben Muskeln zwei Tage in Folge: {{m}}","{{a}} and {{b}} hit the same main muscles. Big muscle groups recover in 48–72 hours, so the second day starts tired.":"{{a}} und {{b}} treffen dieselben Hauptmuskeln. Große Muskelgruppen erholen sich in 48–72 Stunden, der zweite Tag beginnt also müde.","Leave a day between them or put the other workout in the middle.":"Lass einen Tag dazwischen oder leg das andere Training in die Mitte.","Hard week with little rest":"Harte Woche mit wenig Pause","In the hard week (4–6 reps) heavy sets tax the nervous system the most. 48 hours between sessions keeps the weights up.":"In der harten Woche (4–6 Wiederholungen) belasten schwere Sätze das Nervensystem am meisten. 48 Stunden zwischen den Einheiten halten die Gewichte oben.","Spread the hard-week workouts every other day if your schedule allows.":"Verteile die Trainings der harten Woche auf jeden zweiten Tag, wenn dein Zeitplan es erlaubt.","{{n}} days without training: {{a}} – {{b}}":"{{n}} Tage ohne Training: {{a}} – {{b}}","You won't lose strength in that time, but progress per week slows down. If it's a holiday or a busy week, that's fine.":"In dieser Zeit verlierst du keine Kraft, aber der Fortschritt pro Woche wird langsamer. Bei Urlaub oder einer vollen Woche ist das in Ordnung.","If you can, move one workout into the gap.":"Wenn möglich, leg ein Training in die Lücke.","Weeks overlap":"Wochen überschneiden sich","{{a}} is planned after {{b}}. Progression goes light → medium → hard, so the weights may feel off.":"{{a}} ist nach {{b}} geplant. Die Progression geht leicht → mittel → schwer, die Gewichte können sich also falsch anfühlen.","Swap the dates or finish the previous week first.":"Tausch die Daten oder schließ zuerst die vorherige Woche ab.","Looks well balanced":"Sieht ausgewogen aus","There is at least one day between workouts and the weeks go in order. That's an even load for recovery.":"Zwischen den Trainings liegt mindestens ein Tag und die Wochen folgen der Reihe nach. Das ist eine gleichmäßige Belastung für die Erholung.","Cycle {{c}}, week {{w}}":"Zyklus {{c}}, Woche {{w}}","Cycle plan":"Zyklusplan","{{n}} of {{t}} workouts have a date":"{{n}} von {{t}} Trainings haben ein Datum","next: {{d}}":"nächstes: {{d}}","Optional: put workouts on the calendar":"Optional: Trainings in den Kalender eintragen","{{n}} tips":"{{n}} Tipps","Plan cleared":"Plan geleert","Put at least one upcoming workout on a date first":"Leg zuerst mindestens ein anstehendes Training auf ein Datum","Calendar file saved. Open it to add the workouts to your calendar.":"Kalenderdatei gespeichert. Öffne sie, um die Trainings in deinen Kalender zu übernehmen.","Cycle {{c}}":"Zyklus {{c}}","Dates are optional: plan all, some or none. Tap a workout below, then a day in the calendar. Change it any time.":"Daten sind optional: plane alle, einige oder keine. Tippe unten auf ein Training, dann auf einen Tag im Kalender. Jederzeit änderbar.","done":"erledigt","Choose a day for: {{n}}":"Wähle einen Tag für: {{n}}","Week {{w}}":"Woche {{w}}","done {{d}}":"erledigt {{d}}","no date":"kein Datum","Date for {{n}}":"Datum für {{n}}","Remove date":"Datum entfernen","Schedule review":"Planprüfung","Put at least two workouts on dates and tips about the order and rest will appear here.":"Lege mindestens zwei Trainings auf Daten, dann erscheinen hier Tipps zu Reihenfolge und Pausen.","Moved {{n}} to {{d}}":"{{n}} auf {{d}} verschoben","Move {{n}} to {{d}}":"{{n}} auf {{d}} verschieben","These are tips, not rules. If your plan works for you, keep it.":"Das sind Tipps, keine Regeln. Wenn dein Plan für dich funktioniert, behalte ihn.","Quick fill":"Schnell ausfüllen","Mon Wed Fri":"Mo Mi Fr","Tue Thu Sat":"Di Do Sa","Mon Thu Sat":"Mo Do Sa","Clear plan":"Plan leeren","Time and duration come from Reminders in More. After changes, add the file again: most calendars update the same events.":"Uhrzeit und Dauer kommen aus „Erinnerungen“ unter „Mehr“. Füge die Datei nach Änderungen erneut hinzu: die meisten Kalender aktualisieren dieselben Termine.","planned for today":"für heute geplant","planned: {{d}}":"geplant: {{d}}","Places all remaining workouts from today on the chosen weekdays. Done ones stay as they are.":"Legt alle übrigen Trainings ab heute auf die gewählten Wochentage. Erledigte bleiben, wie sie sind.","Plan filled":"Plan ausgefüllt","{{n}}-day split with wave periodization, {{e}}":"{{n}}-Tage-Split mit Wellenperiodisierung, {{e}}","From the author (for the lazy)":"Vom Autor (für Bequeme)","The author's own program: review it every few cycles and adjust it to how you progress":"Das eigene Programm des Autors: schau es dir alle paar Zyklen an und passe es an deinen Fortschritt an","The author's {{n}}-day split with wave periodization: {{days}}. {{e}} in total, about {{m}} min per workout.":"Der {{n}}-Tage-Split des Autors mit Wellenperiodisierung: {{days}}. Insgesamt {{e}}, etwa {{m}} Min. pro Training.","The author considers pull-ups the best back exercise and does them at home on a doorway pull-up bar. He strongly recommends it to everyone.":"Der Autor hält Klimmzüge für die beste Rückenübung und macht sie zu Hause an einer Türrahmen-Klimmzugstange. Er empfiehlt das allen ausdrücklich.","Level and focus are approximate.":"Niveau und Fokus sind ungefähr.","all done":"alles erledigt","{{n}} without a date":"{{n}} ohne Datum","no dates":"keine Daten","Workout · GymOtrYAd":"Training · GymOtrYAd","Weigh-in · GymOtrYAd":"Wiegen · GymOtrYAd","Error in GymOtrYAd":"Fehler in GymOtrYAd","no workout days":"keine Trainingstage","weigh-in {{d}} {{t}}":"Wiegen {{d}} {{t}}","Strong or Hevy, CSV file":"Strong oder Hevy, CSV-Datei","scale {{n}}%":"Skalierung {{n}} %","Back and biceps also get pull-ups at home on a doorway bar, which the author considers the best back exercise":"Rücken und Bizeps bekommen zusätzlich Klimmzüge zu Hause an der Türrahmenstange, die der Autor für die beste Rückenübung hält","Built around pull-ups at home: without them there is too little pulling and biceps work":"Auf Klimmzüge zu Hause ausgelegt: ohne sie gibt es zu wenig Zug- und Bizepsarbeit","Abs, biceps and front delts get no separate exercises on purpose: they work in squats, rows, presses and pull-ups":"Bauch, Bizeps und vordere Schultern haben absichtlich keine eigenen Übungen: sie arbeiten bei Kniebeugen, Rudern, Drücken und Klimmzügen mit","Minimum exercises by design: if you want more arm or ab work, add one exercise to a day":"Absichtlich minimal viele Übungen: wenn du mehr für Arme oder Bauch willst, füge einem Tag eine Übung hinzu","Saving files isn't available here. Use More → Backup.":"Dateien speichern ist hier nicht verfügbar. Nutze Mehr → Sicherung.","Protect your workouts":"Schütze deine Trainings","Safari may delete a website's data if you don't open it for 7 days. Add GymOtrYAd to the Home Screen: there your records are kept reliably.":"Safari kann die Daten einer Website löschen, wenn du sie 7 Tage nicht öffnest. Füge GymOtrYAd zum Home-Bildschirm hinzu: dort bleiben deine Einträge zuverlässig erhalten.","Save a backup first: the Home Screen app has its own storage.":"Speichere zuerst eine Sicherung: die App auf dem Home-Bildschirm hat ihren eigenen Speicher.","Save backup":"Sicherung speichern","Tap Share at the bottom of Safari.":"Tippe unten in Safari auf „Teilen“.","Choose «Add to Home Screen».":"Wähle «Zum Home-Bildschirm».","Open GymOtrYAd from the icon and load the copy: More → Backup → Load from file.":"Öffne GymOtrYAd über das Symbol und lade die Kopie: Mehr → Sicherung → Aus Datei laden.","Hide steps":"Schritte ausblenden","How to install":"So installierst du es","Later":"Später","Install GymOtrYAd":"GymOtrYAd installieren","As an app it opens faster, works offline and keeps your data more reliably.":"Als App öffnet es schneller, funktioniert offline und speichert deine Daten zuverlässiger.","Install":"Installieren","Time to save a backup":"Zeit für eine Sicherung","{{n}} entries and no backup yet. One file keeps everything safe if the phone is lost or reset.":"{{n}} Einträge und noch keine Sicherung. Eine Datei hält alles sicher, falls das Handy verloren geht oder zurückgesetzt wird.","Last backup was {{d}} days ago.":"Die letzte Sicherung ist {{d}} Tage her.","Show the next tip":"Nächsten Tipp zeigen","Interface language. Exports and the AI coach report follow it too.":"Sprache der Oberfläche. Exporte und der Bericht für den KI-Coach folgen ihr auch.","Incline barbell bench press":"Schrägbankdrücken mit Langhantel","Press on a 30° bench that shifts the work to the upper chest.":"Drücken auf einer 30°-Bank, das die Arbeit auf die obere Brust verlagert.","Keep the angle low, about 30°: higher turns it into a shoulder press.":"Halte den Winkel flach, etwa 30°: steiler wird es zum Schulterdrücken.","Incline dumbbell press":"Schrägbankdrücken mit Kurzhanteln","Upper chest press with a free path for each arm.":"Drücken für die obere Brust mit freier Bahn für jeden Arm.","Lower the dumbbells to the sides of the upper chest, elbows about 45° from the body.":"Kurzhanteln seitlich an die obere Brust senken, Ellbogen etwa 45° vom Körper.","Decline bench press":"Negativbankdrücken","Press with the head lower than the hips: more lower chest, less shoulder.":"Drücken mit dem Kopf tiefer als die Hüfte: mehr untere Brust, weniger Schulter.","Hook the legs securely and lower the bar to the lower chest.":"Beine sicher einhaken und die Stange zur unteren Brust senken.","Smith machine bench press":"Bankdrücken an der Multipresse","Bench press on a fixed track: easy to set up and safe without a spotter.":"Bankdrücken auf fester Führung: leicht einzurichten und sicher ohne Partner.","Place the bench so the bar touches mid-chest.":"Bank so stellen, dass die Stange die Brustmitte berührt.","Incline chest press machine":"Schrägbank-Brustpresse","Stable upper chest press for safe hard sets.":"Stabiles Drücken für die obere Brust, sicher für harte Sätze.","Keep the shoulder blades on the pad and press up and slightly together.":"Schulterblätter am Polster lassen und nach oben und leicht zusammen drücken.","Dumbbell flyes":"Fliegende mit Kurzhanteln","Chest isolation with a deep stretch at the bottom.":"Brustisolation mit tiefer Dehnung unten.","Keep a slight bend in the elbows and stop when you feel a stretch, not pain.":"Ellbogen leicht gebeugt halten und stoppen, wenn du Dehnung spürst, nicht Schmerz.","Low-to-high cable fly":"Kabelzug von unten nach oben","Cable fly from low pulleys that targets the upper chest.":"Fliegende am Kabel von unteren Rollen, zielt auf die obere Brust.","Bring the hands up to chin height and squeeze at the top.":"Hände bis auf Kinnhöhe führen und oben anspannen.","Push-ups":"Liegestütze","The classic bodyweight press: works anywhere, add a backpack for load.":"Der Klassiker mit Körpergewicht: geht überall, mit Rucksack für mehr Last.","Keep the body in one line and lower the chest close to the floor.":"Körper in einer Linie halten und die Brust nah zum Boden senken.","Floor press":"Bodendrücken","Partial bench press from the floor: strong lockout, kind to the shoulders.":"Teilbewegung des Bankdrückens vom Boden: starkes Durchdrücken, schont die Schultern.","Let the upper arms touch the floor for a moment, then press.":"Oberarme kurz den Boden berühren lassen, dann drücken.","Chin-ups":"Klimmzüge im Untergriff","Underhand pull-up with more biceps work.":"Klimmzug im Untergriff mit mehr Bizepsarbeit.","Hands shoulder-width apart, pull the chest to the bar.":"Hände schulterbreit, die Brust zur Stange ziehen.","Neutral-grip pull-ups":"Klimmzüge im Neutralgriff","Palms-facing pull-up, the easiest grip on the elbows and shoulders.":"Klimmzug mit zueinander zeigenden Handflächen, der schonendste Griff für Ellbogen und Schultern.","Pull the elbows down to the ribs and avoid swinging.":"Ellbogen nach unten zu den Rippen ziehen und nicht schwingen.","Assisted pull-up machine":"Klimmzug-Maschine mit Unterstützung","Pull-ups with a counterweight: a way to learn them and add reps.":"Klimmzüge mit Gegengewicht: so lernst du sie und steigerst die Wiederholungen.","Less counterweight means more work: reduce it step by step.":"Weniger Gegengewicht heißt mehr Arbeit: reduziere es Schritt für Schritt.","Close-grip lat pulldown":"Latziehen eng","Pulldown with a V-handle for a longer pull through the lats.":"Latziehen mit V-Griff für einen längeren Zug über den Latissimus.","Lean back slightly and pull the handle to the upper chest.":"Leicht nach hinten lehnen und den Griff zur oberen Brust ziehen.","Straight-arm pulldown":"Latziehen mit gestreckten Armen","Lat isolation without the biceps.":"Latissimus-Isolation ohne Bizeps.","Keep the arms almost straight and push the bar down to the hips.":"Arme fast gestreckt halten und die Stange bis zur Hüfte drücken.","T-bar row":"T-Bar-Rudern","Heavy row with a landmine or T-bar for back thickness.":"Schweres Rudern mit Landmine oder T-Bar für einen dicken Rücken.","Keep the back flat and pull the handles to the lower chest.":"Rücken gerade halten und die Griffe zur unteren Brust ziehen.","Chest-supported dumbbell row":"Brustgestütztes Kurzhantelrudern","Row with the chest on an incline bench: no lower back strain, no cheating.":"Rudern mit der Brust auf der Schrägbank: keine Belastung des unteren Rückens, kein Mogeln.","Let the dumbbells hang, then pull the elbows back and up.":"Kurzhanteln hängen lassen, dann die Ellbogen nach hinten und oben ziehen.","Pendlay row":"Pendlay-Rudern","Explosive row from the floor with the torso parallel to it.":"Explosives Rudern vom Boden mit dem Oberkörper parallel dazu.","Return the bar to the floor every rep and reset the back.":"Die Stange bei jeder Wiederholung auf den Boden zurücklegen und den Rücken neu ausrichten.","Inverted row":"Umgekehrtes Rudern","Horizontal bodyweight row under a bar or rings.":"Horizontales Rudern mit Körpergewicht unter einer Stange oder an Ringen.","The lower the body, the harder it is: keep it in one straight line.":"Je tiefer der Körper, desto schwerer: halte ihn in einer geraden Linie.","Rack pull":"Rack Pull","Partial deadlift from knee height for the upper back and lockout.":"Teil-Kreuzheben ab Kniehöhe für oberen Rücken und Durchdrücken.","Keep the bar close to the legs and finish with the glutes.":"Stange nah an den Beinen halten und mit dem Gesäß abschließen.","Barbell shrug":"Shrugs mit Langhantel","Lifts the shoulders straight up for the upper traps.":"Hebt die Schultern gerade nach oben für den oberen Trapezmuskel.","Shrug straight up, hold for a second and don't roll the shoulders.":"Gerade nach oben ziehen, eine Sekunde halten und die Schultern nicht kreisen.","Dumbbell shrug":"Shrugs mit Kurzhanteln","Trap shrugs with dumbbells at the sides for a natural path.":"Shrugs für den Trapezmuskel mit Kurzhanteln seitlich für eine natürliche Bahn.","Let the arms hang loose; the movement is only in the shoulders.":"Arme locker hängen lassen; die Bewegung kommt nur aus den Schultern.","Machine lat pulldown":"Latzug-Maschine","Plate-loaded pulldown with independent arms.":"Latziehen mit Scheibenbeladung und unabhängigen Armen.","Start each rep by pulling the shoulders down.":"Jede Wiederholung damit beginnen, die Schultern nach unten zu ziehen.","Single-arm cable row":"Einarmiges Kabelrudern","One-arm row that lets the lat stretch further.":"Einarmiges Rudern, das den Latissimus weiter dehnen lässt.","Let the shoulder go forward, then pull the elbow past the torso.":"Schulter nach vorn gehen lassen, dann den Ellbogen am Oberkörper vorbei ziehen.","Arnold press":"Arnold Press","Dumbbell press with a turn of the palms for a longer range.":"Kurzhanteldrücken mit Drehung der Handflächen für einen längeren Weg.","Start palms facing you and turn them out as you press.":"Handflächen zu dir starten und beim Drücken nach außen drehen.","Push press":"Push Press","Overhead press helped by a short leg drive: more weight overhead.":"Überkopfdrücken mit kurzem Schwung aus den Beinen: mehr Gewicht über Kopf.","Dip a few centimetres, drive up and press the bar overhead.":"Ein paar Zentimeter einsinken, hochdrücken und die Stange über Kopf bringen.","Smith machine shoulder press":"Schulterdrücken an der Multipresse","Seated overhead press on a fixed track.":"Sitzendes Überkopfdrücken auf fester Führung.","Set the bench so the bar passes just in front of the face.":"Bank so stellen, dass die Stange knapp vor dem Gesicht vorbeiläuft.","Landmine press":"Landmine Press","Angled press that is easy on the shoulders.":"Schräges Drücken, das die Schultern schont.","Press up and forward, keep the ribs down.":"Nach oben und vorn drücken, Rippen unten halten.","Cable front raise":"Frontheben am Kabel","Front delt raise with constant cable tension.":"Frontheben für die vorderen Schultern mit konstanter Kabelspannung.","Lift to eye level without swinging.":"Bis auf Augenhöhe heben, ohne zu schwingen.","Cable upright row":"Aufrechtes Rudern am Kabel","Upright row on a cable for side delts and traps.":"Aufrechtes Rudern am Kabel für seitliche Schultern und Trapez.","Lead with the elbows and stop at chest height.":"Mit den Ellbogen führen und auf Brusthöhe stoppen.","Seated rear delt raise":"Reverse Flys sitzend","Rear delt raise while seated and bent forward.":"Seitheben für die hinteren Schultern, sitzend und vorgebeugt.","Lead with the elbows and keep the weight light.":"Mit den Ellbogen führen und das Gewicht leicht halten.","Band pull-apart":"Band Pull-Apart","Light rear delt and upper back work, good as a warm-up.":"Leichte Arbeit für hintere Schultern und oberen Rücken, gut zum Aufwärmen.","Keep the arms straight and pull the band to the chest.":"Arme gestreckt halten und das Band zur Brust auseinanderziehen.","Lying lateral raise":"Seitheben liegend","Side delt raise lying on a bench: loads the bottom of the range.":"Seitheben auf der Bank liegend: belastet den unteren Teil der Bewegung.","Raise the dumbbell to just above horizontal.":"Die Kurzhantel bis knapp über die Waagerechte heben.","EZ-bar curl":"SZ-Curls","Barbell curl with an angled grip that is easier on the wrists.":"Langhantelcurl mit gewinkeltem Griff, schonender für die Handgelenke.","Keep the elbows at the sides and don't swing.":"Ellbogen seitlich halten und nicht schwingen.","Preacher curl":"Scottcurls","Strict curl with the arms on a pad.":"Strenger Curl mit den Armen auf einem Polster.","Lower almost to straight arms, but stay under control.":"Fast bis zu gestreckten Armen senken, aber kontrolliert bleiben.","Incline dumbbell curl":"Schrägbank-Curls mit Kurzhanteln","Curl with the arms behind the body for a deep biceps stretch.":"Curl mit den Armen hinter dem Körper für eine tiefe Bizepsdehnung.","Let the arms hang straight down at the start.":"Arme zu Beginn gerade nach unten hängen lassen.","Concentration curl":"Konzentrationscurls","One-arm curl with the elbow braced on the thigh.":"Einarmiger Curl mit dem Ellbogen am Oberschenkel abgestützt.","Squeeze at the top and lower slowly.":"Oben anspannen und langsam absenken.","Machine curl":"Bizepsmaschine","Biceps curl on a machine for safe hard sets.":"Bizepscurl an der Maschine für sichere harte Sätze.","Line the elbows up with the machine's pivot.":"Ellbogen mit dem Drehpunkt der Maschine ausrichten.","Reverse curl":"Reverse Curls","Overhand curl for the brachialis and forearms.":"Curl im Obergriff für Brachialis und Unterarme.","Keep the wrists straight throughout.":"Handgelenke die ganze Zeit gerade halten.","Rope hammer curl":"Hammercurls am Seil","Hammer curl with a rope for constant tension.":"Hammercurl am Seil für konstante Spannung.","Keep the palms facing each other and the elbows still.":"Handflächen zueinander und Ellbogen ruhig halten.","Rope pushdown":"Trizepsdrücken am Seil","Triceps pushdown with a rope; spread the ends at the bottom.":"Trizepsdrücken mit Seil; unten die Enden auseinanderziehen.","Pin the elbows to your sides and spread the rope at the bottom.":"Ellbogen an den Seiten fixieren und das Seil unten auseinanderziehen.","Overhead dumbbell triceps extension":"Überkopf-Trizepsstrecken mit Kurzhantel","Overhead extension that stretches the long head of the triceps.":"Überkopfstrecken, das den langen Trizepskopf dehnt.","Keep the elbows pointing up and lower behind the head.":"Ellbogen nach oben zeigen lassen und hinter den Kopf senken.","Overhead cable triceps extension":"Überkopf-Trizepsstrecken am Kabel","Cable extension facing away from the stack.":"Strecken am Kabel mit dem Rücken zum Gewichtsturm.","Lean forward slightly and extend the arms fully.":"Leicht nach vorn lehnen und die Arme ganz strecken.","Dumbbell skull crusher":"Stirndrücken mit Kurzhanteln","Lying triceps extension with dumbbells for a free path.":"Liegendes Trizepsstrecken mit Kurzhanteln für eine freie Bahn.","Lower the dumbbells beside the head, elbows still.":"Kurzhanteln neben den Kopf senken, Ellbogen ruhig.","Triceps kickback":"Trizeps-Kickbacks","Light triceps isolation in a bent-over position.":"Leichte Trizepsisolation in vorgebeugter Haltung.","Keep the upper arm parallel to the floor and straighten fully.":"Oberarm parallel zum Boden halten und ganz strecken.","Bench dips":"Bank-Dips","Bodyweight triceps exercise with the hands on a bench.":"Trizepsübung mit Körpergewicht, Hände auf einer Bank.","Keep the back close to the bench and don't go too deep.":"Rücken nah an der Bank halten und nicht zu tief gehen.","Triceps dip machine":"Dip-Maschine für Trizeps","Machine dip focused on the triceps.":"Maschinen-Dip mit Fokus auf den Trizeps.","Sit upright and press until the arms are straight.":"Aufrecht sitzen und drücken, bis die Arme gestreckt sind.","Goblet squat":"Goblet Squat","Squat holding a dumbbell at the chest: easy to learn, good depth.":"Kniebeuge mit einer Kurzhantel vor der Brust: leicht zu lernen, gute Tiefe.","Sit between the heels and keep the chest up.":"Zwischen die Fersen setzen und die Brust oben halten.","Bulgarian split squat":"Bulgarische Kniebeuge","Single-leg squat with the rear foot on a bench.":"Einbeinige Kniebeuge mit dem hinteren Fuß auf einer Bank.","Most weight goes on the front leg; lower straight down.":"Das meiste Gewicht liegt auf dem vorderen Bein; gerade nach unten senken.","Walking lunges":"Ausfallschritte gehend","Lunges travelling forward for legs and balance.":"Ausfallschritte vorwärts für Beine und Gleichgewicht.","Take long steps and lower the back knee close to the floor.":"Lange Schritte machen und das hintere Knie nah zum Boden senken.","Step-ups":"Step-ups","Step up onto a box: one leg at a time.":"Auf eine Box steigen: ein Bein nach dem anderen.","Push through the heel of the top leg; don't bounce off the bottom one.":"Über die Ferse des oberen Beins drücken; nicht vom unteren abfedern.","Smith machine squat":"Kniebeuge an der Multipresse","Squat on a fixed track with the feet a little forward.":"Kniebeuge auf fester Führung mit den Füßen etwas vorn.","Place the feet so the knees and toes stay in line.":"Füße so stellen, dass Knie und Zehen in einer Linie bleiben.","Box squat":"Box Squat","Squat to a box for consistent depth and hip drive.":"Kniebeuge auf eine Box für gleichbleibende Tiefe und Hüftstreckung.","Sit back to the box, pause briefly and stand up without rocking.":"Nach hinten auf die Box setzen, kurz halten und ohne Schaukeln aufstehen.","Pendulum squat":"Pendel-Kniebeuge","Machine squat that loads the quads deeply.":"Maschinen-Kniebeuge, die den Quadrizeps tief belastet.","Go as deep as you can with the heels flat.":"So tief wie möglich mit flachen Fersen.","Belt squat":"Belt Squat","Squat with the load on a hip belt: no spine loading.":"Kniebeuge mit der Last an einem Hüftgurt: keine Belastung der Wirbelsäule.","Keep the torso upright and squat straight down.":"Oberkörper aufrecht halten und gerade nach unten beugen.","Single-leg leg press":"Einbeinige Beinpresse","Leg press one side at a time to fix imbalances.":"Beinpresse einseitig, um Ungleichgewichte auszugleichen.","Use about half of your two-leg weight to start.":"Beginne mit etwa der Hälfte deines beidbeinigen Gewichts.","Sumo deadlift":"Sumo-Kreuzheben","Wide-stance deadlift with more hips and quads.":"Kreuzheben mit breitem Stand und mehr Hüfte und Quadrizeps.","Push the knees out and keep the chest up.":"Knie nach außen drücken und die Brust oben halten.","Trap bar deadlift":"Trap-Bar-Kreuzheben","Deadlift with a hex bar: easier to learn, kinder to the back.":"Kreuzheben mit Sechseckstange: leichter zu lernen, schonender für den Rücken.","Stand in the centre and push the floor away.":"In die Mitte stellen und den Boden wegdrücken.","Hip thrust":"Hip Thrust","The main glute exercise with the shoulders on a bench.":"Die wichtigste Gesäßübung mit den Schultern auf einer Bank.","Tuck the chin and finish with the hips fully locked out.":"Kinn anziehen und mit vollständig gestreckter Hüfte abschließen.","Cable pull-through":"Cable Pull-Through","Hip hinge on a cable for glutes and hamstrings.":"Hüftbeugung am Kabel für Gesäß und Beinbeuger.","Push the hips back, then squeeze the glutes to stand.":"Hüfte nach hinten schieben, dann das Gesäß anspannen und aufrichten.","Kettlebell swing":"Kettlebell Swing","Explosive hinge for the hips and conditioning.":"Explosive Hüftbeugung für Hüfte und Kondition.","Snap the hips forward; the arms only guide the bell.":"Hüfte nach vorn schnellen lassen; die Arme führen die Kugel nur.","Nordic hamstring curl":"Nordic Hamstring Curl","Bodyweight hamstring eccentric that is very effective and hard.":"Exzentrische Beinbeugerübung mit Körpergewicht, sehr wirksam und hart.","Lower as slowly as you can and catch yourself with the hands.":"So langsam wie möglich absenken und dich mit den Händen abfangen.","Hip abduction machine":"Abduktorenmaschine","Isolation for the side glutes.":"Isolation für das seitliche Gesäß.","Lean forward slightly to hit the glutes more.":"Leicht nach vorn lehnen, um das Gesäß stärker zu treffen.","Cable glute kickback":"Gesäß-Kickback am Kabel","Glute isolation one leg at a time.":"Gesäßisolation, ein Bein nach dem anderen.","Kick back without arching the lower back.":"Nach hinten treten, ohne ins Hohlkreuz zu gehen.","Single-leg calf raise":"Einbeiniges Wadenheben","Calf raise on one leg for a full range.":"Wadenheben auf einem Bein für den vollen Bewegungsumfang.","Pause at the bottom stretch and at the top.":"Unten in der Dehnung und oben kurz halten.","Hanging knee raise":"Knieheben im Hang","An easier version of the hanging leg raise.":"Eine leichtere Variante des Beinhebens im Hang.","Curl the pelvis up at the top instead of just lifting the knees.":"Oben das Becken einrollen, statt nur die Knie zu heben.","Captain's chair leg raise":"Beinheben am Dip-Stuhl","Leg raise with the forearms on pads.":"Beinheben mit den Unterarmen auf Polstern.","Press the back into the pad and lift without swinging.":"Rücken ans Polster drücken und ohne Schwung heben.","Reverse crunch":"Reverse Crunch","Crunch that lifts the hips toward the chest.":"Crunch, der die Hüfte zur Brust hebt.","Lift the hips off the floor, don't just swing the legs.":"Hüfte vom Boden heben, nicht nur die Beine schwingen.","Decline crunch":"Crunch auf der Negativbank","Crunch on a decline bench; hold a plate to add load.":"Crunch auf der Negativbank; halte eine Hantelscheibe für mehr Last.","Round the spine and don't pull on the neck.":"Wirbelsäule runden und nicht am Nacken ziehen.","Bicycle crunch":"Fahrrad-Crunch","Twisting crunch for the abs and obliques.":"Crunch mit Drehung für gerade und schräge Bauchmuskeln.","Move slowly and rotate the shoulder, not just the elbow.":"Langsam bewegen und die Schulter drehen, nicht nur den Ellbogen.","Ab wheel rollout":"Ab-Wheel Rollout","Rollout with an ab wheel: a hard core exercise.":"Rollout mit dem Bauchroller: eine harte Rumpfübung.","Keep the hips tucked and stop before the lower back sags.":"Becken eingerollt halten und stoppen, bevor der untere Rücken durchhängt.","Side plank":"Seitstütz","Static hold for the obliques and side of the core.":"Statisches Halten für schräge Bauchmuskeln und die Rumpfseite.","Keep the hips high and the body in one line.":"Hüfte hoch und Körper in einer Linie halten.","Russian twist":"Russian Twist","Seated twists for the obliques.":"Drehungen im Sitzen für die schrägen Bauchmuskeln.","Turn the shoulders, not just the arms.":"Die Schultern drehen, nicht nur die Arme.","Pallof press":"Pallof Press","Anti-rotation press on a cable for core stability.":"Anti-Rotations-Drücken am Kabel für Rumpfstabilität.","Stand side-on to the cable and don't let it turn you.":"Seitlich zum Kabel stehen und dich nicht verdrehen lassen.","Dead bug":"Dead Bug","Lying core exercise that teaches you to keep the back flat.":"Rumpfübung im Liegen, die lehrt, den Rücken flach zu halten.","Press the lower back into the floor while extending opposite arm and leg.":"Unteren Rücken in den Boden drücken, während du gegenüberliegenden Arm und Bein streckst.","Farmer's walk":"Farmer's Walk","Walking with heavy weights for grip, traps and core.":"Gehen mit schweren Gewichten für Griff, Trapez und Rumpf.","Stand tall and take short, steady steps.":"Aufrecht stehen und kurze, gleichmäßige Schritte machen.","Classic wave":"Klassische Welle","Hypertrophy wave":"Hypertrophie-Welle","Strength wave":"Kraftwelle","No wave":"Ohne Welle","Light, medium and hard weeks: volume first, then strength.":"Leichte, mittlere und schwere Wochen: zuerst Volumen, dann Kraft.","Higher reps every week: more volume for muscle growth, easier on the joints.":"Jede Woche mehr Wiederholungen: mehr Volumen für Muskelwachstum, schonender für die Gelenke.","Low reps and heavy weights: for strength in the main lifts.":"Wenige Wiederholungen und schwere Gewichte: für Kraft in den Hauptübungen.","The same range every week: simple double progression, add weight when you hit the top.":"Jede Woche derselbe Bereich: einfache Doppelprogression, Gewicht erhöhen, wenn du die Obergrenze erreichst.","Periodization":"Periodisierung","Your own ranges.":"Deine eigenen Bereiche.","from":"von","to":"bis","Changes apply to suggestions from now on. Your history stays as it is.":"Änderungen gelten ab jetzt für die Vorschläge. Dein Verlauf bleibt, wie er ist.","Rep ranges come from the program's periodization, so power and volume days differ by exercise choice and rest time":"Die Wiederholungsbereiche kommen aus der Periodisierung des Programms, Kraft- und Volumentage unterscheiden sich daher durch Übungsauswahl und Pausenlänge","Rep ranges come from the program's periodization: a weekly wave by default, changeable in Program → Periodization. The program starts at cycle 1, week 1. Weights and history of your other programs are kept.":"Die Wiederholungsbereiche kommen aus der Periodisierung des Programms: standardmäßig eine Wochenwelle, änderbar unter Programm → Periodisierung. Das Programm startet bei Zyklus 1, Woche 1. Gewichte und Verlauf deiner anderen Programme bleiben erhalten.","Wave + deload":"Welle + Deload","The classic wave plus a lighter fourth week to recover before the next cycle.":"Die klassische Welle plus eine leichtere vierte Woche zur Erholung vor dem nächsten Zyklus.","Rep ranges for each week of a cycle. Weight suggestions and progression use them. Saved for this program only.":"Wiederholungsbereiche für jede Woche eines Zyklus. Gewichtsvorschläge und Progression nutzen sie. Nur für dieses Programm gespeichert.","Your cycle":"Dein Zyklus","Week type":"Wochentyp","Remove week {{w}}":"Woche {{w}} entfernen","Add week":"Woche hinzufügen","Cycle review":"Zyklus-Bewertung","Excellent":"Ausgezeichnet","Some risks":"Einige Risiken","Risky":"Riskant","This is an assessment, not a rule. If the cycle works for you, keep it.":"Das ist eine Einschätzung, keine Regel. Wenn der Zyklus für dich funktioniert, behalte ihn.","Planned deload week: about 15% lighter than your last working weight.":"Geplante Deload-Woche: etwa 15 % leichter als dein letztes Arbeitsgewicht.","Heavy sets load the joints and nervous system. After the third heavy week in a row fatigue usually outpaces progress, and weights stall or drop.":"Schwere Sätze belasten Gelenke und Nervensystem. Nach der dritten schweren Woche in Folge übertrifft die Müdigkeit meist den Fortschritt, und die Gewichte stagnieren oder sinken.","Put a light or deload week after two heavy ones.":"Leg nach zwei schweren Wochen eine leichte oder Deload-Woche ein.","Or raise the reps in one of the weeks to 7–9.":"Oder erhöhe die Wiederholungen in einer der Wochen auf 7–9.","Two heavy weeks in a row":"Zwei schwere Wochen in Folge","Fine for most people if sleep and recovery are good. Watch the reps in reserve in the second week.":"Für die meisten in Ordnung, wenn Schlaf und Erholung stimmen. Achte in der zweiten Woche auf die Wiederholungen in Reserve.","Long cycle without a deload":"Langer Zyklus ohne Deload","After 4–6 weeks of hard training fatigue builds up. A lighter week lets you recover and come back stronger.":"Nach 4–6 Wochen hartem Training baut sich Müdigkeit auf. Eine leichtere Woche lässt dich erholen und stärker zurückkommen.","Make the last week a deload week.":"Mach die letzte Woche zur Deload-Woche.","Very low reps":"Sehr wenige Wiederholungen","1–3 reps are for experienced strength athletes. Technique errors cost more with near-maximal weights.":"1–3 Wiederholungen sind etwas für erfahrene Kraftsportler. Technikfehler kosten bei fast maximalen Gewichten mehr.","For most goals 4–6 reps give almost the same strength with less risk.":"Für die meisten Ziele bringen 4–6 Wiederholungen fast dieselbe Kraft mit weniger Risiko.","Very high reps":"Sehr viele Wiederholungen","Above about 20 reps sets train endurance more than strength or size, and they take long.":"Ab etwa 20 Wiederholungen trainieren Sätze eher Ausdauer als Kraft oder Masse, und sie dauern lange.","Use 12–15 reps for a light week instead.":"Nimm für eine leichte Woche lieber 12–15 Wiederholungen.","Very wide rep range":"Sehr breiter Wiederholungsbereich","With a wide range it's unclear when to add weight, and weeks blur together.":"Bei einem breiten Bereich ist unklar, wann du Gewicht erhöhen sollst, und die Wochen verschwimmen.","Keep ranges 2–4 reps wide, for example 8–10.":"Halte die Bereiche 2–4 Wiederholungen breit, zum Beispiel 8–10.","Fixed number of reps":"Feste Wiederholungszahl","With one rep target you can only progress by adding weight, which gets hard quickly.":"Mit nur einem Wiederholungsziel kannst du nur über mehr Gewicht vorankommen, und das wird schnell schwer.","Give the week a range of 2–3 reps.":"Gib der Woche einen Bereich von 2–3 Wiederholungen.","Deload at the start of the cycle":"Deload am Anfang des Zyklus","A deload helps after hard weeks; at the start you haven't built up fatigue yet.":"Ein Deload hilft nach harten Wochen; am Anfang hast du noch keine Müdigkeit aufgebaut.","Move the deload to the end of the cycle.":"Verschiebe das Deload ans Ende des Zyklus.","Too many deload weeks":"Zu viele Deload-Wochen","Too much rest and the training stimulus gets too small to keep progressing.":"Zu viel Erholung, und der Trainingsreiz wird zu klein, um weiter voranzukommen.","One deload week per 3–6 weeks is usually enough.":"Eine Deload-Woche pro 3–6 Wochen reicht meist.","One-week cycle":"Zyklus aus einer Woche","Every week is the same: simple, but there's no planned change of load.":"Jede Woche ist gleich: einfach, aber ohne geplanten Belastungswechsel.","Fine for beginners; add weeks later if progress slows.":"Für Einsteiger in Ordnung; füge später Wochen hinzu, wenn der Fortschritt langsamer wird.","Very long cycle":"Sehr langer Zyklus","Weights from the previous cycle are compared less often, so progress feels slower.":"Die Gewichte aus dem vorherigen Zyklus werden seltener verglichen, der Fortschritt fühlt sich also langsamer an.","4–6 weeks is a common cycle length.":"4–6 Wochen sind eine übliche Zykluslänge.","Well-built cycle":"Gut aufgebauter Zyklus","Load rises from week to week and there's room to recover. That's a solid structure for steady progress.":"Die Belastung steigt von Woche zu Woche, und es gibt Raum zur Erholung. Eine solide Struktur für stetigen Fortschritt.","A steady, simple structure. Progress comes from adding reps and weight within the range.":"Eine gleichmäßige, einfache Struktur. Der Fortschritt kommt durch mehr Wiederholungen und Gewicht innerhalb des Bereichs.","Heavy weeks in a row: {{n}}":"Schwere Wochen in Folge: {{n}}","Week type doesn't match its reps":"Wochentyp passt nicht zu den Wiederholungen","The type is only a label, the reps set the load. A «hard» week with 10+ reps or a «light» week with 6 or fewer is easy to misread later.":"Der Typ ist nur eine Bezeichnung, die Wiederholungen bestimmen die Belastung. Eine «schwere» Woche mit 10+ Wiederholungen oder eine «leichte» mit 6 oder weniger wird später leicht falsch gelesen.","Change the type or the range so they match.":"Ändere den Typ oder den Bereich, damit sie zusammenpassen.","D":"D","L — light, M — medium, H — hard, D — deload week; number — workout":"L — leicht, M — mittel, S — schwer, D — Deload-Woche; Zahl — Training","Week {{w}}: {{t}}, {{lo}}–{{hi}} reps. You can change the range below.":"Woche {{w}}: {{t}}, {{lo}}–{{hi}} Wdh. Den Bereich kannst du unten ändern.","Picking a week type fills in a typical range: light 10–12, medium 7–9, hard 4–6, deload 10–12 with lighter weights.":"Die Wahl eines Wochentyps setzt einen typischen Bereich: leicht 10–12, mittel 7–9, schwer 4–6, Deload 10–12 mit leichteren Gewichten.","More analytics":"Mehr Analyse","Load map, recovery, goals, weekly review and the AI coach are in advanced mode (More).":"Belastungskarte, Erholung, Ziele, Wochenrückblick und der KI-Coach sind im erweiterten Modus (Mehr).","App mode":"App-Modus","Simple shows the essentials. Advanced adds planning, periodization, recovery and deep analytics.":"Einfach zeigt das Wesentliche. Erweitert bringt Planung, Periodisierung, Erholung und tiefe Analyse dazu.","diary, program, records":"Tagebuch, Programm, Rekorde","all features":"alle Funktionen","Simple mode on":"Einfacher Modus an","Advanced mode on":"Erweiterter Modus an","How much to show":"Wie viel anzeigen","Diary, program, history and records. Everything else can be turned on later.":"Tagebuch, Programm, Verlauf und Rekorde. Alles andere lässt sich später einschalten.","All features at once: planning, periodization, recovery, AI coach.":"Alle Funktionen auf einmal: Planung, Periodisierung, Erholung, KI-Coach.","File linked. It will be updated after every workout.":"Datei verknüpft. Sie wird nach jedem Training aktualisiert.","Couldn't write to the file":"In die Datei konnte nicht geschrieben werden","File updated":"Datei aktualisiert","Auto backup":"Automatische Sicherung","A copy is saved automatically after every workout. Last: {{d}} · copies kept: {{n}}.":"Nach jedem Training wird automatisch eine Kopie gespeichert. Zuletzt: {{d}} · gespeicherte Kopien: {{n}}.","A copy will be saved automatically after every completed workout.":"Nach jedem abgeschlossenen Training wird automatisch eine Kopie gespeichert.","Hide copies":"Kopien ausblenden","Restore from a copy":"Aus einer Kopie wiederherstellen","Data restored from the copy of {{d}}":"Daten aus der Kopie vom {{d}} wiederhergestellt","Replace current data":"Aktuelle Daten ersetzen","Restore":"Wiederherstellen","Linked file: {{n}}. It is updated after every workout.":"Verknüpfte Datei: {{n}}. Sie wird nach jedem Training aktualisiert.","Allow writing to the file":"Schreiben in die Datei erlauben","Unlink":"Verknüpfung lösen","Link a backup file on this computer":"Sicherungsdatei auf diesem Computer verknüpfen","These copies live inside this browser and protect against mistakes and failed imports. To move data to another device or protect against losing the phone, save a file with the button above.":"Diese Kopien liegen in diesem Browser und schützen vor Fehlern und missglückten Importen. Um Daten auf ein anderes Gerät zu bringen oder dich gegen den Verlust des Handys abzusichern, speichere mit der Schaltfläche oben eine Datei.","the day after tomorrow":"übermorgen","Next workout":"Nächstes Training","Cycle {{c}} complete. Next up":"Zyklus {{c}} abgeschlossen. Als Nächstes","Next up":"Als Nächstes","Added to the cycle plan":"Zum Zyklusplan hinzugefügt","Planned in the cycle plan":"Im Zyklusplan geplant","No date yet. Plan it?":"Noch kein Datum. Planen?","The diary has already switched to it.":"Das Tagebuch ist schon dorthin gewechselt.","Pick a date":"Datum wählen","See the tips in the cycle plan.":"Sieh dir die Tipps im Zyklusplan an.","Simple mode is on":"Der einfache Modus ist an","We start with the essentials on purpose: diary, program, history and records. That way nothing distracts you in the first weeks and the app doesn't feel chaotic.":"Wir starten absichtlich mit dem Wesentlichen: Tagebuch, Programm, Verlauf und Rekorde. So lenkt dich in den ersten Wochen nichts ab, und die App wirkt nicht chaotisch.","When you're comfortable, planning, periodization, recovery and detailed analytics open with one tap: here or in More → App mode.":"Wenn du dich eingewöhnt hast, öffnen sich Planung, Periodisierung, Erholung und ausführliche Analyse mit einem Tipp: hier oder unter Mehr → App-Modus.","Open everything":"Alles öffnen","Recommended to start: diary, program, history and records without extra settings. Everything else opens with one tap later.":"Empfohlen für den Start: Tagebuch, Programm, Verlauf und Rekorde ohne zusätzliche Einstellungen. Alles andere öffnet sich später mit einem Tipp.",",":",","warm-up":"Aufwärmen","working":"Arbeit","Workout summary: ":"Trainingsübersicht: ","Duration: ":"Dauer: "," min":" Min.","no data":"keine Daten"," · volume: ":" · Volumen: ","Comparison: first record of this workout":"Vergleich: erster Eintrag dieses Trainings","Vs cycle ":"Gegenüber Zyklus "," (swap for ":" (Ersatz für ","water: ":"Wasser: ","workout rating: ":"Trainingsbewertung: ","well-being: ":"Befinden: ","Post-workout survey: ":"Umfrage nach dem Training: ","New e1RM records: ":"Neue e1RM-Rekorde: "," (was ":" (vorher ","No new e1RM records":"Keine neuen e1RM-Rekorde",", since ":", seit ","Simple":"Einfach","# AI coach report (GymOtrYAd)":"# Bericht für den KI-Coach (GymOtrYAd)","Period: ":"Zeitraum: ","## Period summary":"## Zusammenfassung des Zeitraums","- Volume: ":"- Volumen: ","- Best e1RM: ":"- Bester e1RM: ","- Average RIR: ":"- Durchschnittlicher RIR: ","- Average rest between sets: ":"- Durchschnittliche Pause zwischen Sätzen: ","## Workouts":"## Trainings","No completed sets in this period.":"Keine abgeschlossenen Sätze in diesem Zeitraum.","; setup: ":"; Einstellung: ","; superset with ":"; Supersatz mit ","no RIR":"ohne RIR",", set time ":", Satzdauer ",", rest before set ":", Pause vor dem Satz ",", superset transition ":", Supersatz-Wechsel ",". Volume ":". Volumen ",", best e1RM ":", bester e1RM ","## Cycle trends":"## Trends über Zyklen",": total volume ":": Gesamtvolumen "," (by week: ":" (nach Wochen: ","Volume change: ":"Volumenänderung: ","Best e1RM change by exercise:":"Änderung des besten e1RM nach Übung:","No previous cycle data to compare yet.":"Noch keine Daten aus einem vorherigen Zyklus zum Vergleich.","## Recovery and deload":"## Erholung und Deload","Assessment: ":"Einschätzung: ","not enough data":"zu wenig Daten","; weeks in a row without a deload: ":"; Wochen in Folge ohne Deload: ","; last deload ":"; letztes Deload ","; no deloads yet":"; noch kein Deload","This is a deload week (weights −15%, 2 working sets each).":"Dies ist eine Deload-Woche (Gewichte −15 %, je 2 Arbeitssätze).","## Strength goals":"## Kraftziele","No active goals.":"Keine aktiven Ziele.","working weight":"Arbeitsgewicht",", due ":", fällig ",", no deadline":", keine Frist",", pace +":", Tempo +","/wk":"/Wo.",", forecast ":", Prognose ",", needed for the deadline +":", nötig für die Frist +","Goals reached: ":"Erreichte Ziele: ","## Weekly review":"## Wochenrückblick","## Cardio and weight":"## Cardio und Gewicht",", HR ":", Puls "," kcal":" kcal",", feeling ":", Gefühl ","Body weight: ":"Körpergewicht: ","Body measurements (latest values and change since the first entry):":"Körpermaße (letzte Werte und Veränderung seit dem ersten Eintrag):","Target weight: ":"Zielgewicht: ","Weekly cardio goals: ":"Wöchentliche Cardio-Ziele: "," sessions":" Einheiten","## Off-gym (recovery and daily life)":"## Außerhalb des Studios (Erholung und Alltag)","No notes in this period.":"Keine Notizen in diesem Zeitraum.","## What I want":"## Was ich möchte","Analyse the trends, assess progression and fatigue taking sleep, sauna and home pull-ups into account, and suggest how to adjust the load and weights for the next week and cycle.":"Analysiere die Trends, bewerte Progression und Müdigkeit unter Berücksichtigung von Schlaf, Sauna und Klimmzügen zu Hause und schlage vor, wie Belastung und Gewichte für die nächste Woche und den nächsten Zyklus angepasst werden sollen.","plural.moreTips_one":"weiterer Tipp","plural.moreTips_other":"weitere Tipps","plural.weeks_one":"{{count}} Woche","plural.weeks_other":"{{count}} Wochen","plural.reps_one":"{{count}} Wiederholung","plural.reps_other":"{{count}} Wiederholungen","Changes are saved to this program. Your active program stays the same until you switch.":"Änderungen werden in diesem Programm gespeichert. Dein aktives Programm bleibt gleich, bis du wechselst.","Open a workout to add, remove or reorder exercises.":"Öffne ein Training, um Übungen hinzuzufügen, zu entfernen oder umzusortieren.","Add a workout day":"Trainingstag hinzufügen","Program restored":"Programm wiederhergestellt","Restore the original exercises":"Ursprüngliche Übungen wiederherstellen","Order":"Reihenfolge","Move day up":"Tag nach oben","Move day down":"Tag nach unten","Day deleted":"Tag gelöscht","Edit exercises":"Übungen bearbeiten","Edited":"Geändert","You changed this program's exercises: the benefits and drawbacks describe its original version.":"Du hast die Übungen dieses Programms geändert: Vor- und Nachteile beschreiben die ursprüngliche Version."} };
let CUR = LANGS.find(x => x.code === 'ru');
let OVERRIDE = null;
const LANG_SUBS = new Set();

const miniI18n = () => {
  const bundles = {};
  let lng = 'en';
  const rule = (l, n) => { try { return new Intl.PluralRules(l).select(n); } catch (e) { return n === 1 ? 'one' : 'other'; } };
  const pick = (l, key, v) => {
    const b = bundles[l];
    if (!b) return undefined;
    if (v && v.count != null) {
      const k = key + '_' + rule(l, Number(v.count));
      if (b[k] != null) return b[k];
      if (b[key + '_other'] != null) return b[key + '_other'];
    }
    return b[key] != null ? b[key] : undefined;
  };
  const chain = l => { const c = [l]; const i = String(l).indexOf('-'); if (i > 0) c.push(l.slice(0, i)); c.push('en'); return c; };
  return {
    isMini: true,
    init(o) { Object.keys(o.resources || {}).forEach(l => { bundles[l] = Object.assign({}, o.resources[l].translation); }); lng = o.lng || 'en'; },
    t(key, v) {
      const use = (v && v.lng) || lng;
      let s;
      for (const l of chain(use)) { s = pick(l, key, v); if (s != null) break; }
      if (s == null) s = key;
      return s;
    },
    changeLanguage(l) { lng = l; return Promise.resolve(); },
    addResourceBundle(l, ns, res) { bundles[l] = Object.assign(bundles[l] || {}, res); },
    hasResourceBundle(l) { return !!bundles[l]; }
  };
};
let i18n = null;
try {
  const lib = typeof window !== 'undefined' ? window.i18next : null;
  i18n = lib && lib.createInstance ? lib.createInstance() : miniI18n();
  i18n.init({
    lng: 'en', fallbackLng: 'en', resources: { en: { translation: RES.en }, ru: { translation: RES.ru }, de: { translation: RES.de } },
    keySeparator: false, nsSeparator: false, interpolation: { escapeValue: false }, returnNull: false, initImmediate: false
  });
} catch (e) {
  try { i18n = miniI18n(); i18n.init({ lng: 'en', resources: { en: { translation: RES.en }, ru: { translation: RES.ru }, de: { translation: RES.de } } }); } catch (e2) { i18n = null; }
}
/* ключ = английский текст: если перевода нет, показывается он сам; {{x}} подставляется в любом случае */
const i18t = (key, v) => {
  try {
    let s = i18n ? i18n.t(key, OVERRIDE ? Object.assign({}, v, { lng: OVERRIDE }) : v) : key;
    if (typeof s !== 'string') s = String(key);
    if (v && s.indexOf('{{') >= 0) s = s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => v[k] != null ? String(v[k]) : m);
    return s;
  } catch (e) { return String(key); }
};
const i18p = (key, n, v) => i18t(key, Object.assign({}, v, { count: n }));
/* отчёт для AI-тренера и CSV остаются на русском независимо от языка интерфейса */
/* Перевод названий программы: известные названия (из словаря приложения) переводятся между русским и английским; свои названия не трогаются */
/* Названия из словаря приложения переводятся между всеми встроенными языками: любое известное название → английский ключ → нужный язык */
let RU2EN = null;
const ru2en = () => { if (!RU2EN) { RU2EN = {}; ['ru', 'de'].forEach(l => { const R = RES[l] || {}; Object.keys(R).forEach(k => { const v = R[k]; if (typeof v === 'string' && !(v in RU2EN) && !/_(one|other|few|many)$/.test(k)) RU2EN[v] = k; }); }); } return RU2EN; };
const trName = (name, target) => {
  const n = String(name == null ? '' : name);
  if (!n) return n;
  const key = ru2en()[n] || n;
  if (target === 'en') return key;
  const R = RES[target];
  return R && typeof R[key] === 'string' ? R[key] : (key !== n ? key : n);
};
const trProgram = (pr, target) => (Array.isArray(pr) ? pr : []).map(d => ({ ...d, name: trName(d.name, target), exercises: (d.exercises || []).map(e => ({ ...e, name: trName(e.name, target), ...(Array.isArray(e.subs) ? { subs: e.subs.map(x => ({ ...x, name: trName(x.name, target) })) } : {}) })) }));
function translateNames(state, target) {
  const programs = {};
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; programs[k] = v && Array.isArray(v.program) ? { ...v, program: trProgram(v.program, target) } : v; });
  return { ...state, program: trProgram(state.program, target), programs };
}
function countUntranslated(state, target) {
  let n = 0;
  const walk = pr => (pr || []).forEach(d => { if (trName(d.name, target) !== d.name) n++; (d.exercises || []).forEach(e => { if (trName(e.name, target) !== e.name) n++; }); });
  walk(state.program);
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; if (v) walk(v.program); });
  return n;
}
const inRu = fn => { const p = OVERRIDE; OVERRIDE = 'ru'; try { return fn(); } finally { OVERRIDE = p; } };

const locCache = {};
const LOC = () => {
  const c = OVERRIDE ? 'ru-RU' : CUR.code;
  if (locCache[c]) return locCache[c];
  let out = 'en';
  try {
    const base = c.split('-')[0];
    const cand = /^(ar|hi|th)$/.test(base) ? c + '-u-nu-latn' : c;
    out = Intl.NumberFormat.supportedLocalesOf([cand]).length ? cand : 'en';
  } catch (e) { out = 'en'; }
  return (locCache[c] = out);
};
const weekdayShort = d => { try { return new Date(2024, 0, 1 + d).toLocaleDateString(LOC(), { weekday: 'short' }); } catch (e) { return String(d + 1); } };

const loadedRes = { en: true, ru: true, de: true };
const loadRes = async res => {
  if (loadedRes[res] || !i18n) return true;
  try {
    const r = await fetch('locales/' + res + '.json');
    if (!r.ok) return false;
    const data = await r.json();
    const flat = {};
    Object.keys(data).forEach(k => { if (typeof data[k] === 'string' && k.indexOf('@@') !== 0) flat[k] = data[k]; });
    i18n.addResourceBundle(res, 'translation', flat, true, true);
    loadedRes[res] = true;
    return true;
  } catch (e) { return false; }
};
const applyDoc = e => { try { const el = document.documentElement; el.setAttribute('lang', e.code); el.setAttribute('dir', e.rtl ? 'rtl' : 'ltr'); } catch (err) {} };
const setLanguage = (code, save) => {
  const e = LANGS.find(x => x.code === code) || LANGS.find(x => x.code === 'en-US');
  const finish = () => {
    CUR = e;
    try { if (i18n) i18n.changeLanguage(e.res); } catch (err) {}
    applyDoc(e);
    if (save !== false) { try { localStorage.setItem(LANG_KEY, e.code); } catch (err) {} }
    LANG_SUBS.forEach(fn => { try { fn(); } catch (err) {} });
  };
  if (loadedRes[e.res] || !i18n) { finish(); return Promise.resolve(); }
  return loadRes(e.res).then(finish, finish);
};
const matchLang = raw => {
  const p = String(raw || '').replace(/_/g, '-').toLowerCase().split('-');
  const full = p.join('-');
  const has = c => LANGS.some(x => x.code === c);
  const hit = LANGS.find(x => x.code.toLowerCase() === full);
  if (hit) return hit.code;
  let base = p[0];
  const rest = p.slice(1);
  if (base === 'nb' || base === 'nn') base = 'no';
  if (base === 'iw') base = 'he';
  if (base === 'in') base = 'id';
  let cand = null;
  if (base === 'zh') cand = rest.includes('hant') || rest.some(x => /^(tw|hk|mo)$/.test(x)) ? 'zh-Hant' : 'zh-Hans';
  else if (base === 'es') cand = rest.some(x => /^(mx|ar|cl|co|pe|ve|ec|gt|cu|bo|do|hn|py|sv|ni|cr|pa|uy|pr|us|419)$/.test(x)) ? 'es-MX' : 'es-ES';
  else if (base === 'pt') cand = rest.includes('pt') ? 'pt-PT' : 'pt-BR';
  else if (base === 'en') cand = rest.some(x => /^(gb|ie|nz|za|in)$/.test(x)) ? 'en-GB' : rest.includes('au') ? 'en-AU' : rest.includes('ca') ? 'en-CA' : 'en-US';
  else if (base === 'fr') cand = rest.includes('ca') ? 'fr-CA' : 'fr-FR';
  if (cand && has(cand)) return cand;
  const b = LANGS.find(x => x.code.split('-')[0].toLowerCase() === base);
  return b ? b.code : null;
};
/* порядок: сохранённый выбор → уже существующая установка остаётся на русском → язык устройства → английский */
const detectLang = () => {
  try { const s = localStorage.getItem(LANG_KEY); if (s && LANGS.some(x => x.code === s)) return s; } catch (e) {}
  try { if (localStorage.getItem(KEY)) return 'ru'; } catch (e) {}
  let list = [];
  try { list = (navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : [navigator.language]).filter(Boolean); } catch (e) {}
  for (const raw of list) { const c = matchLang(raw); if (c) return c; }
  return 'en-US';
};
const useLang = () => {
  const [, bump] = useState(0);
  useEffect(() => { const fn = () => bump(x => x + 1); LANG_SUBS.add(fn); return () => { LANG_SUBS.delete(fn); }; }, []);
  return CUR.code;
};
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const L10 = (id, en) => { const a = [id]; Object.defineProperty(a, 1, { get: () => i18t(en), enumerable: true }); return a; };


/* ---------- Иконки в стиле Lucide ---------- */
const ICONS = {
  plus: "M5 12h14|M12 5v14", minus: "M5 12h14", check: "M20 6 9 17l-5-5",
  trash: "M3 6h18|M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6|M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2|M10 11v6|M14 11v6",
  play: "M6 3l14 9-14 9z", pause: "M14 4h4v16h-4z|M6 4h4v16H6z",
  reset: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8|M3 3v5h5",
  left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6",
  dumbbell: "m6.5 6.5 11 11|m21 21-1-1|m3 3 1 1|m18 22 4-4|m2 6 4-4|m3 10 7-7|m14 21 7-7",
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",
  heart: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
  activity: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
  bar: "M5 3h14|m18 13-6-6-6 6|M12 7v14",
  chart: "M3 3v16a2 2 0 0 0 2 2h16|M18 17V9|M13 17V5|M8 17v-3",
  list: "m3 17 2 2 4-4|m3 7 2 2 4-4|M13 6h8|M13 12h8|M13 18h8",
  copy: "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z|M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
  trend: "M22 7 13.5 15.5 8.5 10.5 2 17|M16 7h6v6",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|m7 10 5 5 5-5|M12 15V3",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|m17 8-5-5-5 5|M12 3v12",
  trophy: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6|M18 9h1.5a2.5 2.5 0 0 0 0-5H18|M4 22h16|M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22|M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22|M18 2H6v7a6 6 0 0 0 12 0V2Z",
  chevd: "m6 9 6 6 6-6",
  grip: "M4 7h16|M4 12h16|M4 17h16",
  warn: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3|M12 9v4|M12 17h.01",
  cal: "M8 2v4|M16 2v4|M3 10h18|M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  history: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8|M3 3v5h5|M12 7v5l4 2",
  x: "M18 6 6 18|m6 6 12 12",
  expand: "M8 3H5a2 2 0 0 0-2 2v3|M21 8V5a2 2 0 0 0-2-2h-3|M3 16v3a2 2 0 0 0 2 2h3|M16 21h3a2 2 0 0 0 2-2v-3",
  swap: "m16 3 4 4-4 4|M20 7H4|m8 21-4-4 4-4|M4 17h16",
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7|M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  arrowl: "m12 19-7-7 7-7|M19 12H5", arrowr: "M5 12h14|m12 5 7 7-7 7", chevu: "m18 15-6-6-6 6",
  dots: "M5 12h.01|M12 12h.01|M19 12h.01", sliders: "M4 21v-7|M4 10V3|M12 21v-9|M12 8V3|M20 21v-5|M20 12V3|M1 14h6|M9 8h6|M17 16h6", eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeoff: "M3 3l18 18|M10.6 6.1A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2|M6.6 6.7C3.6 8.5 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1|M9.9 9.9a3 3 0 0 0 4.2 4.2"
};
const Icon = ({ n, size = 20, sw = 2, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className + (n === 'left' || n === 'right' || n === 'arrowl' || n === 'arrowr' ? ' rtl-flip' : '')} aria-hidden="true">
    {ICONS[n].split('|').map((d, i) => <path key={i} d={d} />)}
  </svg>
);

/* Переключатель тренировок: «Тренировка 1/2/3» на узком экране не превращаются в одинаковые «Трениро…».
   Общее начало названий уходит мелкой строкой наверх, отличие — крупно. */
function daySplit(names) {
  if (!names || names.length < 2) return null;
  const est = names.reduce((a, n) => a + String(n || '').length * 8 + 16, 0);
  const room = (typeof window !== 'undefined' ? Math.min(window.innerWidth, 720) : 400) - 72;
  if (est <= room) return null;
  const ws = names.map(n => String(n || '').trim().split(/\s+/));
  let k = 0;
  while (ws.every(w => w.length > k + 1 && w[k].toLowerCase() === ws[0][k].toLowerCase())) k++;
  if (!k) return null;
  const suf = ws.map(w => w.slice(k).join(' '));
  if (new Set(suf.map(x => x.toLowerCase())).size !== suf.length) return null;
  return { pre: ws[0].slice(0, k).join(' '), suf };
}
/* Колонки строки подхода: на узких экранах (320px) поля веса не обрезают «102.5» */
const SET_COLS = 'clamp(26px,8vw,32px) minmax(0,1fr) minmax(0,1fr) clamp(42px,13vw,56px) 48px';
const SET_COLS_F = 'clamp(28px,8vw,36px) minmax(0,1fr) minmax(0,1fr) clamp(44px,14vw,64px) clamp(48px,15vw,56px)';
const NARROW_FS = 'clamp(14px,4.4vw,17px)'; /* поля даты/времени на экранах 320px */
const SET_FS = 'clamp(15px,4.6vw,17px)', SET_FS_F = 'clamp(17px,5.8vw,22px)';
const APP = { version: '1.13.0', dev: 'DgrD otrYAd', email: 'borys.horlynykyi@gmail.com' };
const hostedPages = () => { try { return !!document.querySelector('link[rel="manifest"]') && /^https?:$/.test(window.location.protocol); } catch (e) { return false; } };
const copyText = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };
const toastBus = { fn: null, undo: null };
const notify = m => { if (toastBus.fn) toastBus.fn(m); };
/* Простой режим: только главное. Нет поля — значит продвинутый (у тех, кто уже пользуется приложением) */
const isSimple = st => !!st && st.level === 'simple';
const undoable = m => { if (toastBus.undo) toastBus.undo(m); else notify(m); };

/* ---------- Данные ---------- */
const ACCENT = 'var(--accent)';
/* Периодизация: диапазоны повторов по неделям цикла. Хранится у каждой программы (st.per), PER выставляется в App при каждом рендере */
const PER_MAXW = 8;
const PER_TYPES = ['light', 'medium', 'hard', 'deload'];
const PER_PRESETS = [
  { id: 'wave', name: 'Classic wave', w: [[10, 12, 'light'], [7, 9, 'medium'], [4, 6, 'hard']], about: 'Light, medium and hard weeks: volume first, then strength.' },
  { id: 'wave4', name: 'Wave + deload', w: [[10, 12, 'light'], [7, 9, 'medium'], [4, 6, 'hard'], [10, 12, 'deload']], about: 'The classic wave plus a lighter fourth week to recover before the next cycle.' },
  { id: 'hyper', name: 'Hypertrophy wave', w: [[12, 15, 'light'], [10, 12, 'medium'], [8, 10, 'hard']], about: 'Higher reps every week: more volume for muscle growth, easier on the joints.' },
  { id: 'strength', name: 'Strength wave', w: [[6, 8, 'light'], [5, 6, 'medium'], [3, 5, 'hard']], about: 'Low reps and heavy weights: for strength in the main lifts.' },
  { id: 'flat', name: 'No wave', w: [[8, 12, 'medium'], [8, 12, 'medium'], [8, 12, 'medium']], about: 'The same range every week: simple double progression, add weight when you hit the top.' },
];
const cloneW = w => w.map(r => [r[0], r[1], r[2]]);
function normPer(p) {
  const base = PER_PRESETS[0];
  if (!p || typeof p !== 'object') return { preset: 'wave', w: cloneW(base.w) };
  const pr = PER_PRESETS.find(x => x.id === p.preset);
  if (pr) return { preset: pr.id, w: cloneW(pr.w) };
  const src = Array.isArray(p.w) && p.w.length ? p.w.slice(0, PER_MAXW) : base.w;
  const w = src.map((r, i) => {
    const d = base.w[Math.min(i, 2)];
    r = Array.isArray(r) ? r : d;
    let lo = Math.round(+r[0]), hi = Math.round(+r[1]);
    if (!(lo >= 1)) lo = d[0]; if (!(hi >= 1)) hi = d[1];
    lo = Math.min(Math.max(lo, 1), 30); hi = Math.min(Math.max(hi, lo), 30);
    const t = PER_TYPES.includes(r[2]) ? r[2] : d[2];
    return [lo, hi, t];
  });
  return { preset: 'custom', w };
}
const PER = normPer(null);
const WEEK_TYPE_NAME = { light: 'Light', medium: 'Medium', hard: 'Hard', deload: 'Deload' };
/* Единые названия типов недель: Лёгкая / Средняя / Тяжёлая / Разгрузочная */
const weekTypeName = t => t === 'deload' ? RQ('Разгрузочная', 'Deload') : i18t(WEEK_TYPE_NAME[t] || 'Medium');
const WEEK_TYPE_SHORT = { light: 'L', medium: 'M', hard: 'H', deload: 'D' };
const WEEK_TYPE_RANGE = { light: [10, 12], medium: [7, 9], hard: [4, 6], deload: [10, 12] };
const perFlat = () => PER.w.length > 1 && PER.w.every(r => r[0] === PER.w[0][0] && r[1] === PER.w[0][1] && r[2] !== 'deload');
const perName = p => p.preset === 'custom' ? i18t("Custom") : i18t((PER_PRESETS.find(x => x.id === p.preset) || PER_PRESETS[0]).name);
const WEEKS = [];
function applyPer(p) {
  const pp = normPer(p);
  PER.preset = pp.preset; PER.w = pp.w;
  WEEKS.length = 0;
  pp.w.forEach((r, i) => WEEKS.push({
    n: i + 1, type: r[2],
    get name() { return perFlat() ? PER.w[i][0] + '–' + PER.w[i][1] + ' ' + i18t("reps") : weekTypeName(PER.w[i][2]); },
    color: r[2] === 'light' || r[2] === 'deload' ? 'var(--accent-mid)' : 'var(--accent)',
    get lo() { return PER.w[i][0]; }, get hi() { return PER.w[i][1]; },
  }));
}
applyPer(null);
const NW = () => WEEKS.length;
const weekNums = () => WEEKS.map(x => x.n);
/* Оценка конструкции цикла: балл 1–10 и подсказки с объяснением, без запретов */
function perReview(p) {
  const w = normPer(p).w, H = [];
  let score = 10;
  const heavy = r => r[2] === 'hard' || (r[2] !== 'deload' && r[1] <= 6);
  let run = 0, maxRun = 0;
  w.forEach(r => { if (heavy(r)) { run++; maxRun = Math.max(maxRun, run); } else if (r[2] === 'deload' || r[2] === 'light') run = 0; else run = Math.max(0, run - 1); });
  const hasRelief = w.some(r => r[2] === 'deload' || r[2] === 'light');
  if (maxRun >= 3) { score -= 3 + (maxRun - 3) + (hasRelief ? 0 : 1); H.push({ lvl: 'warn', title: i18t("Heavy weeks in a row: {{n}}", { n: maxRun }), why: i18t("Heavy sets load the joints and nervous system. After the third heavy week in a row fatigue usually outpaces progress, and weights stall or drop."), alt: [i18t("Put a light or deload week after two heavy ones."), i18t("Or raise the reps in one of the weeks to 7–9.")] }); }
  else if (maxRun === 2) { score -= 1; H.push({ lvl: 'info', title: i18t("Two heavy weeks in a row"), why: i18t("Fine for most people if sleep and recovery are good. Watch the reps in reserve in the second week."), alt: [] }); }
  if (w.length >= 5 && !w.some(r => r[2] === 'deload')) { score -= 2; H.push({ lvl: 'warn', title: i18t("Long cycle without a deload"), why: i18t("After 4–6 weeks of hard training fatigue builds up. A lighter week lets you recover and come back stronger."), alt: [i18t("Make the last week a deload week.")] }); }
  if (w.some(r => r[2] !== 'deload' && r[1] <= 3)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very low reps"), why: i18t("1–3 reps are for experienced strength athletes. Technique errors cost more with near-maximal weights."), alt: [i18t("For most goals 4–6 reps give almost the same strength with less risk.")] }); }
  if (w.some(r => r[0] >= 20)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very high reps"), why: i18t("Above about 20 reps sets train endurance more than strength or size, and they take long."), alt: [i18t("Use 12–15 reps for a light week instead.")] }); }
  if (w.some(r => r[1] - r[0] >= 7)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very wide rep range"), why: i18t("With a wide range it's unclear when to add weight, and weeks blur together."), alt: [i18t("Keep ranges 2–4 reps wide, for example 8–10.")] }); }
  if (w.some(r => r[0] === r[1] && r[2] !== 'deload')) H.push({ lvl: 'info', title: i18t("Fixed number of reps"), why: i18t("With one rep target you can only progress by adding weight, which gets hard quickly."), alt: [i18t("Give the week a range of 2–3 reps.")] });
  if (w[0] && w[0][2] === 'deload') { score -= 1; H.push({ lvl: 'info', title: i18t("Deload at the start of the cycle"), why: i18t("A deload helps after hard weeks; at the start you haven't built up fatigue yet."), alt: [i18t("Move the deload to the end of the cycle.")] }); }
  if (w.filter(r => r[2] === 'deload').length > Math.max(1, Math.floor(w.length / 3))) { score -= 2; H.push({ lvl: 'warn', title: i18t("Too many deload weeks"), why: i18t("Too much rest and the training stimulus gets too small to keep progressing."), alt: [i18t("One deload week per 3–6 weeks is usually enough.")] }); }
  if (w.some(r => (r[2] === 'hard' && r[0] >= 10) || (r[2] === 'light' && r[1] <= 6))) H.push({ lvl: 'info', title: i18t("Week type doesn't match its reps"), why: i18t("The type is only a label, the reps set the load. A «hard» week with 10+ reps or a «light» week with 6 or fewer is easy to misread later."), alt: [i18t("Change the type or the range so they match.")] });
  if (w.length === 1) H.push({ lvl: 'info', title: i18t("One-week cycle"), why: i18t("Every week is the same: simple, but there's no planned change of load."), alt: [i18t("Fine for beginners; add weeks later if progress slows.")] });
  if (w.length > 6) { score -= 1; H.push({ lvl: 'info', title: i18t("Very long cycle"), why: i18t("Weights from the previous cycle are compared less often, so progress feels slower."), alt: [i18t("4–6 weeks is a common cycle length.")] }); }
  if (!H.length) H.push({ lvl: 'ok', title: i18t("Well-built cycle"), why: hasRelief ? i18t("Load rises from week to week and there's room to recover. That's a solid structure for steady progress.") : i18t("A steady, simple structure. Progress comes from adding reps and weight within the range."), alt: [] });
  score = Math.max(1, Math.min(10, Math.round(score)));
  const verdict = score >= 9 ? i18t("Excellent") : score >= 7 ? i18t("Good") : score >= 5 ? i18t("Some risks") : i18t("Risky");
  return { score, verdict, hints: H };
}
const TAGS = [
  { id: 'sauna', get name() { return i18t("Sauna/Steam bath"); }, icon: 'flame', color: ACCENT, get ph() { return i18t("20 min, 3 rounds"); } },
  { id: 'bar', get name() { return i18t("Pull-up bar/Dips"); }, icon: 'bar', color: ACCENT, get ph() { return i18t("4×8 pull-ups"); } },
  { id: 'sleep', get name() { return i18t("Sleep"); }, icon: 'moon', color: ACCENT, get ph() { return i18t("7 h 30 min"); } },
  { id: 'feel', get name() { return i18t("Well-being"); }, icon: 'heart', color: ACCENT, get ph() { return i18t("Rating 1–10"); } },
  { id: 'cardio', get name() { return i18t("Cardio"); }, icon: 'activity', color: ACCENT, get ph() { return i18t("30 min, 5 km"); } },
];
const ex = (id, name, step) => ({ id, name, step, note: '' });

/* ---------- Суперсеты: подряд идущие упражнения дня с общим ключом ss (2–3 штуки), подходы чередуются ---------- */
const SS_MAX = 3;
const stripSs = x => { const { ss, ...r } = x; return r; };
function ssRunOf(exs, id) {
  const list = Array.isArray(exs) ? exs : [];
  const i = list.findIndex(x => x && x.id === id), g = i >= 0 ? list[i].ss : null;
  if (!g || typeof g !== 'string') return null;
  let a = i, b = i;
  while (a > 0 && list[a - 1] && list[a - 1].ss === g) a--;
  while (b < list.length - 1 && list[b + 1] && list[b + 1].ss === g) b++;
  return b > a ? list.slice(a, b + 1) : null;
}
function ssLinkNext(exs, id) {
  const list = Array.isArray(exs) ? exs : [], i = list.findIndex(x => x && x.id === id);
  if (i < 0 || i >= list.length - 1) return { exs: list, ok: false, why: 'none' };
  const nx = list[i + 1], r1 = ssRunOf(list, id) || [list[i]], r2 = ssRunOf(list, nx.id) || [nx];
  if (r1.some(x => x.id === nx.id)) return { exs: list, ok: false, why: 'linked' };
  if (r1.length + r2.length > SS_MAX) return { exs: list, ok: false, why: 'max' };
  const g = (typeof list[i].ss === 'string' && list[i].ss) || (typeof nx.ss === 'string' && nx.ss) || 'ss' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const ids = new Set([...r1, ...r2].map(x => x.id));
  return { exs: list.map(x => ids.has(x.id) ? { ...x, ss: g } : x), ok: true };
}
function ssUnlink(exs, id) {
  const list = Array.isArray(exs) ? exs : [], run = ssRunOf(list, id);
  const ids = new Set(run ? run.map(x => x.id) : [id]);
  return list.map(x => ids.has(x.id) && x.ss != null ? stripSs(x) : x);
}
/* следующая ячейка круга: подходы чередуются по номеру строки (Р1 первого, Р1 второго, Р2 первого …) */
function ssNextCell(run, id, i, setsOf) {
  const cells = [], maxN = Math.max(...run.map(x => setsOf(x).length));
  for (let j = 0; j < maxN; j++) run.forEach(x => { if (j < setsOf(x).length) cells.push({ id: x.id, i: j }); });
  const cur = cells.findIndex(c => c.id === id && c.i === i);
  for (let k = 1; k < cells.length; k++) {
    const c = cells[(cur + k) % cells.length];
    if (!setsOf(run.find(x => x.id === c.id))[c.i].done) return c;
  }
  return null;
}
const defaultState = () => ({
  program: [
    { id: 'd1', name: i18t("Workout 1"), exercises: [ex('e1', i18t("Bent-over row"), 2.5), ex('e2', i18t("Seated calf raise"), 2.5), ex('e3', i18t("Reverse-grip extensions"), 1.5)] },
    { id: 'd2', name: i18t("Workout 2"), exercises: [ex('e4', i18t("Dip machine press"), 2.5), ex('e5', i18t("Reverse pec deck"), 1.5), ex('e6', i18t("Standing calf raise"), 2.5), ex('e7', i18t("Pec deck / chest fly"), 1.5)] },
    { id: 'd3', name: i18t("Workout 3"), exercises: [ex('e8', i18t("Squat"), 2.5), ex('e9', i18t("Lateral raise machine"), 1.5), ex('e10', i18t("Romanian deadlift"), 2.5)] },
  ],
  cycle: 1, maxCycle: 1, week: 1, day: 'd1', logs: {}, notes: [], progId: 'main', progName: '', programs: {}, mode: 'strength', ui: normUi(null), sGoals: [], deloads: [], dlSkip: '', cardio: [], body: [], girth: [], cGoals: { min: 150, sessions: 3, kcal: 0, target: 0 }, v: 2,
});
function renameOld(s) {
  return { ...s, program: s.program.map(d => ({ ...d, exercises: d.exercises.map(x => x.name === 'Обратный трицепс / разгибания обратным хватом' ? { ...x, name: i18t("Reverse-grip extensions") } : x) })) };
}
function migrate(s) {
  if (s.v >= 2) return s;
  const logs = {};
  Object.keys(s.logs).forEach(k => {
    const e = s.logs[k], sets = (e && e.sets) || [];
    if (sets.length && !sets.some(x => x.wu)) {
      const wu = [0, 1].map(() => ({ w: '', r: '', rir: null, done: false, d: null, wu: true }));
      const work = [...sets];
      while (work.length < 4) work.push({ w: '', r: '', rir: 2, done: false, d: null, wu: false });
      logs[k] = { ...e, sets: [...wu, ...work] };
    } else logs[k] = e;
  });
  return { ...s, logs, v: 2 };
}
function isWarmupSet(x) {
  if (!x || typeof x !== 'object') return false;
  if (x.wu === true || x.wu === 'true' || x.warmup === true || x.type === 'warmup') return true;
  return typeof x.label === 'string' && /^[PР]/i.test(x.label.trim());
}
const isWorkingSet = x => !isWarmupSet(x);
function normProgram(arr) {
  const nm = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  return (Array.isArray(arr) ? arr : []).filter(x => x && typeof x === 'object' && x.id != null).map(x => ({ ...x, id: String(x.id), name: String(x.name == null ? '' : x.name), exercises: (Array.isArray(x.exercises) ? x.exercises : []).filter(e => e && e.id != null).map(e => { const { subs: sb, ...er } = e; const ns = normSubs(sb); return { ...er, id: String(e.id), name: String(e.name == null ? '' : e.name), step: nm(e.step) > 0 ? nm(e.step) : 2.5, note: typeof e.note === 'string' ? e.note : '', ...(ns.length ? { subs: ns } : {}) }; }) }));
}
function sane(s) {
  const nm = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  const d = defaultState();
  const prog = normProgram(s.program);
  const program = prog.length ? prog : d.program;
  const logs = {};
  const src = s.logs && typeof s.logs === 'object' ? s.logs : {};
  Object.keys(src).forEach(k => { const e = src[k]; if (e && Array.isArray(e.sets)) logs[k] = { ...e, sets: e.sets.filter(x => x && typeof x === 'object').map(x => ({ ...x, wu: isWarmupSet(x), w: (x.w === 0 || x.w === '0' || x.w == null) ? '' : x.w })) }; });
  const cycle = Math.max(1, Math.floor(nm(s.cycle)) || 1);
  const progId = typeof s.progId === 'string' && s.progId.length > 0 && s.progId.length < 40 ? s.progId : 'main';
  const programs = {};
  if (s.programs && typeof s.programs === 'object' && !Array.isArray(s.programs)) Object.keys(s.programs).forEach(id => {
    const q = s.programs[id];
    if (id === progId || !q || typeof q !== 'object') return;
    const pr = normProgram(q.program);
    if (!pr.length) return;
    const cy = Math.max(1, Math.floor(nm(q.cycle)) || 1);
    programs[id] = { name: typeof q.name === 'string' ? q.name.slice(0, 60) : '', program: pr, cycle: cy, maxCycle: Math.max(cy, Math.floor(nm(q.maxCycle)) || 1), week: Math.min(normPer(q.per).w.length, Math.max(1, Math.round(Number(q.week)) || 1)), day: pr.some(x => x.id === q.day) ? q.day : pr[0].id, plan: q.plan && typeof q.plan === 'object' && !Array.isArray(q.plan) ? q.plan : {}, per: q.per && typeof q.per === 'object' ? normPer(q.per) : null };
  });
  registerLib(program); Object.keys(programs).forEach(k => registerLib(programs[k].program));
  return { ...s, ui: normUi(s.ui), sGoals: normSGoals(s.sGoals), deloads: normDeloads(s.deloads), dlSkip: typeof s.dlSkip === 'string' && s.dlSkip.length <= 60 ? s.dlSkip : '', mode: s.mode === 'cardio' || s.mode === 'both' ? s.mode : 'strength', cardio: normCardio(s.cardio), body: normBody(s.body), girth: normGirth(s.girth), cGoals: normGoals(s.cGoals), program, progId, progName: typeof s.progName === 'string' ? s.progName.slice(0, 60) : '', programs, logs, checkins: normCheckins(s.checkins), makeups: normMakeups(s.makeups), units: s.units === 'imperial' ? 'imperial' : 'metric', mkActive: typeof s.mkActive === 'string' ? s.mkActive : null, notes: Array.isArray(s.notes) ? s.notes.filter(n => n && typeof n === 'object') : [], cycle, maxCycle: Math.max(cycle, Math.floor(nm(s.maxCycle)) || 1), week: Math.min(normPer(s.per).w.length, Math.max(1, Math.round(Number(s.week)) || 1)), day: program.some(x => x.id === s.day) ? s.day : program[0].id };
}
/* Второе хранилище: копия состояния в IndexedDB. Если localStorage очистится, данные поднимаются оттуда. */
const IDB = {
  open() {
    return new Promise((res, rej) => {
      try {
        const idb = typeof window !== 'undefined' ? window.indexedDB : null;
        if (!idb) return rej(new Error('no idb'));
        const r = idb.open('smart-training-diary', 1);
        r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) {} };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async get(k) {
    const db = await IDB.open();
    return new Promise((res, rej) => { try { const q = db.transaction('kv', 'readonly').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
  },
  async set(k, v) {
    const db = await IDB.open();
    return new Promise((res, rej) => { try { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); } catch (e) { rej(e); } });
  },
};
const STORE = { persisted: null, mirror: false };
/* ---------- Автокопия: после каждой новой завершённой тренировки ---------- */
/* 1) снимок внутри браузера (последние 10); 2) если связан файл (Chrome/Edge на компьютере) — тихая перезапись файла */
const SNAP_MAX = 10;
const AUTO = { subs: [], snaps: null, file: null, filePerm: '', lastAt: 0, err: '' };
const autoPing = () => AUTO.subs.forEach(f => { try { f(); } catch (e) {} });
const canLinkFile = () => { try { return typeof window.showSaveFilePicker === 'function' && topLevel(); } catch (e) { return false; } };
async function loadAuto() {
  try { const raw = await IDB.get('snaps'); const a = raw ? JSON.parse(raw) : []; AUTO.snaps = Array.isArray(a) ? a.filter(x => x && x.at && x.data).slice(-SNAP_MAX) : []; } catch (e) { AUTO.snaps = []; }
  try { const h = await IDB.get('bkFile'); if (h && typeof h.queryPermission === 'function') { AUTO.file = h; AUTO.filePerm = await h.queryPermission({ mode: 'readwrite' }); } } catch (e) {}
  autoPing();
}
const backupText = state => JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2);
async function writeLinkedFile(state, ask) {
  const h = AUTO.file;
  if (!h) return false;
  try {
    let perm = await h.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted' && ask) perm = await h.requestPermission({ mode: 'readwrite' });
    AUTO.filePerm = perm;
    if (perm !== 'granted') { autoPing(); return false; }
    const w = await h.createWritable(); await w.write(backupText(state)); await w.close();
    try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date().toISOString(), lastBackupWorkoutsCount: entriesTotal(state) })); } catch (e) {}
    AUTO.err = ''; autoPing(); return true;
  } catch (e) { AUTO.err = String((e && e.message) || e); autoPing(); return false; }
}
async function autoBackup(state) {
  try {
    if (!AUTO.snaps) await loadAuto();
    const snaps = (AUTO.snaps || []).concat([{ at: Date.now(), workouts: countWorkouts(state), data: state }]).slice(-SNAP_MAX);
    await IDB.set('snaps', JSON.stringify(snaps));
    AUTO.snaps = snaps; AUTO.lastAt = Date.now();
  } catch (e) {}
  await writeLinkedFile(state, false);
  autoPing();
}
async function linkBackupFile(state) {
  const h = await window.showSaveFilePicker({ suggestedName: 'gymotryad-autobackup.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
  AUTO.file = h; AUTO.filePerm = 'granted';
  try { await IDB.set('bkFile', h); } catch (e) {}
  return writeLinkedFile(state, true);
}
async function unlinkBackupFile() { AUTO.file = null; AUTO.filePerm = ''; try { await IDB.set('bkFile', null); } catch (e) {} autoPing(); }
function useAuto() { const [, f] = useState(0); useEffect(() => { const g = () => f(x => x + 1); AUTO.subs.push(g); if (!AUTO.snaps) loadAuto(); return () => { AUTO.subs = AUTO.subs.filter(x => x !== g); }; }, []); return AUTO; }
function AutoBackup({ st, setSt }) {
  const A = useAuto();
  const [restore, setRestore] = useState(false);
  const [ask, setAsk] = useState(null);
  const [msg, setMsg] = useState('');
  const snaps = (A.snaps || []).slice().reverse();
  const when = at => new Date(at).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const link = async () => { setMsg(''); try { const ok = await linkBackupFile(st); setMsg(ok ? i18t("File linked. It will be updated after every workout.") : i18t("Couldn't write to the file")); } catch (e) { if (!(e && e.name === 'AbortError')) setMsg(i18t("Couldn't write to the file")); } };
  const regrant = async () => { const ok = await writeLinkedFile(st, true); setMsg(ok ? i18t("File updated") : i18t("Couldn't write to the file")); };
  return (
    <div className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
      <div className="flex items-center gap-2"><span className="flex" style={{ color: 'var(--accent)' }}><Icon n="history" size={16} /></span><span className="text-[14px] font-semibold">{i18t("Auto backup")}</span></div>
      <p className="text-[13px] t-sec leading-snug mt-1 num">{snaps.length ? i18t("A copy is saved automatically after every workout. Last: {{d}} · copies kept: {{n}}.", { d: when(snaps[0].at), n: snaps.length }) : i18t("A copy will be saved automatically after every completed workout.")}</p>
      {snaps.length > 0 && <button onClick={() => setRestore(v => !v)} aria-expanded={restore} className="mt-2 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{restore ? i18t("Hide copies") : i18t("Restore from a copy")}</button>}
      <div className={'fold' + (restore ? ' open' : '')} aria-hidden={!restore}><div className="fold-in"><div className="mt-2 space-y-1">
        {snaps.map(x => (
          <div key={x.at} className="flex items-center gap-2 rounded-[10px] bg-[var(--bg-card)] px-3 py-2">
            <span className="flex-1 min-w-0 text-[13px] num">{when(x.at)} · {i18p("plural.workouts", x.workouts || 0)}</span>
            {ask === x.at
              ? <button onClick={() => { setSt(sane(renameOld(migrate({ ...defaultState(), ...x.data })))); setAsk(null); setRestore(false); notify(i18t("Data restored from the copy of {{d}}", { d: when(x.at) })); }} className="shrink-0 h-8 px-3 rounded-full text-[12px] font-semibold" style={{ color: 'var(--danger)', border: '1px solid var(--danger)' }}>{i18t("Replace current data")}</button>
              : <button onClick={() => setAsk(x.at)} className="shrink-0 h-8 px-3 rounded-full text-[12px] font-semibold" style={btnSoft}>{i18t("Restore")}</button>}
          </div>
        ))}
      </div></div></div>
      {canLinkFile() ? (
        A.file
          ? <div className="mt-2 text-[13px] leading-snug">
              <div className="t-sec">{i18t("Linked file: {{n}}. It is updated after every workout.", { n: A.file.name || 'gymotryad-autobackup.json' })}</div>
              {A.filePerm !== 'granted' && <button onClick={regrant} className="mt-2 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Allow writing to the file")}</button>}
              <button onClick={unlinkBackupFile} className="mt-2 ms-2 h-9 px-3 rounded-full text-[13px] font-semibold t-sec bg-[var(--bg-card)]" style={tapStyle}>{i18t("Unlink")}</button>
            </div>
          : <button onClick={link} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnSoft}><Icon n="link" size={15} />{i18t("Link a backup file on this computer")}</button>
      ) : <p className="text-[12px] t-mut leading-snug mt-2">{i18t("These copies live inside this browser and protect against mistakes and failed imports. To move data to another device or protect against losing the phone, save a file with the button above.")}</p>}
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </div>
  );
}
const hasSaved = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && Array.isArray(p.program) && p.program.length && p.logs) return sane(renameOld(migrate({ ...defaultState(), ...p, v: p.v || 1 })));
    }
  } catch (e) {}
  return defaultState();
}

const pad = n => String(n).padStart(2, '0');
const toStr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => toStr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return toStr(new Date(y, m - 1, d + n)); };
const ruDate = s => s ? s.split('-').reverse().join('.') : '—';
/* Тексты экспорта и отчёта: русский при русском интерфейсе, иначе английский */
/* Короткие тексты прямо в коде: русский, английский; для других языков английский текст ищется в их словаре */
const RQ = (ru, en) => (CUR.res === 'ru' ? ru : (CUR.res !== 'en' && typeof en === 'string' && RES[CUR.res] && typeof RES[CUR.res][en] === 'string' ? RES[CUR.res][en] : en));
const csvSep = () => RQ(';', ',');
const csvDec = t => RQ(String(t).replace('.', ','), String(t));
const repDate = s => (CUR.res === 'ru' ? ruDate(s) : (s || '—'));
const fmtD = s => { if (!s) return '—'; try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return s; } };
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtN = n => (Math.round(n * 100) / 100).toLocaleString(LOC());
/* Единицы: всё хранится в кг и мл, меняется только показ и ввод. UNIT.sys выставляется в App при каждом рендере. */
const UNIT = { sys: 'metric' };
const KG_LBS = 2.20462, ML_FLOZ = 29.5735;
const wUnit = () => UNIT.sys === 'imperial' ? 'lbs' : 'kg';
const wLab = () => UNIT.sys === 'imperial' ? 'lbs' : i18t("kg");
const vLab = () => UNIT.sys === 'imperial' ? 'fl oz' : i18t("ml");
const r3 = n => Math.round(n * 1000) / 1000;
/* kg -> строка для показа; в lbs округление до 0,5 */
function formatWeight(kg, unit) {
  const v = Number(kg);
  if (!isFinite(v)) return '—';
  return unit === 'lbs' ? fmtN(Math.round(v * KG_LBS * 2) / 2) : fmtN(v);
}
/* введённое значение в выбранной единице -> кг (число); в lbs округление до 0,5 lbs, 3 знака у кг для стабильного круга туда-обратно */
function parseWeightInput(value, unit) {
  const v = num(value);
  if (!(v > 0)) return 0;
  return unit === 'lbs' ? r3(Math.round(v * 2) / 2 / KG_LBS) : v;
}
const fW = kg => formatWeight(kg, wUnit());
const kgStr = kg => String(r3(kg)).replace('.', ',');
/* шаг для lbs: ближайшее кратное 2,5 lbs, не меньше 2,5 */
const lbsStep = stepKg => Math.max(2.5, Math.round(stepKg * KG_LBS / 2.5) * 2.5);
const stepDisp = stepKg => wUnit() === 'lbs' ? fmtN(lbsStep(stepKg)) : fmtN(stepKg);
const stepAdj = (step, dir) => wUnit() === 'lbs'
  ? r3(Math.max(0.5, Math.round(step * KG_LBS * 2) / 2 + dir * 0.5) / KG_LBS)
  : (dir < 0 ? Math.max(0.25, Math.round((step - 0.25) * 100) / 100) : Math.round((step + 0.25) * 100) / 100);
const fmtKg = n => (wUnit() === 'lbs' ? Math.round(n * KG_LBS) : Math.round(n)).toLocaleString(LOC());
const uid = () => Math.random().toString(36).slice(2, 9);
const e1rm = (w, r) => w * (1 + r / 30);
const pct = (cur, prev) => prev > 0 ? ((cur - prev) / prev) * 100 : null;
const fmtPct = p => p == null ? '—' : (p > 0 ? '+' : '') + csvDec(p.toFixed(1)) + '%';
const defaultSets = () => [
  ...[0, 1].map(() => ({ w: '', r: '', rir: null, done: false, d: null, wu: true })),
  ...[0, 1, 2, 3].map(() => ({ w: '', r: '', rir: 2, done: false, d: null, wu: false })),
];
const workBase = (sets, sug, lw) => { const f = sets.find(x => !x.wu && num(x.w) > 0); return f ? num(f.w) : (sug ? sug.next : (lw || 0)); };
const warmRec = (sets, sug, i, step, lw) => {
  const b = workBase(sets, sug, lw), k = sets.slice(0, i).filter(x => x.wu).length, q = step > 0 ? step : 0.5;
  const v = b > 0 ? Math.round(b * (k === 0 ? 0.5 : 0.75) / q) * q : 0;
  return { w: Math.round(v * 100) / 100, r: k === 0 ? 10 : 5 };
};
/* Кэш по объекту logs: он меняется при любой записи, поэтому значения всегда свежие */
const _lwMemo = new WeakMap();
const lastWorkW = (logs, id) => { if (!logs || typeof logs !== 'object') return 0; let m = _lwMemo.get(logs); if (!m || m.dk !== DLX.set || m.ids !== DLX.ids) { m = { dk: DLX.set, ids: DLX.ids, v: new Map() }; _lwMemo.set(logs, m); } if (m.v.has(id)) return m.v.get(id); const r = lastWorkW0(logs, id); m.v.set(id, r); return r; };
const lastWorkW0 = (logs, id) => { let best = null; Object.keys(logs).forEach(k => { const p = k.split('|'); if (p[2] !== id) return; if (DLX.set && DLX.ids && DLX.set.has(p[0] + '|' + p[1]) && DLX.ids.has(id)) return; const ss = ((logs[k] && logs[k].sets) || []).filter(x => !x.wu && x.done && num(x.w) > 0); if (!ss.length) return; const sc = +p[0] * 10 + +p[1]; if (!best || sc > best.sc) best = { sc, w: num(ss[ss.length - 1].w) }; }); return best ? best.w : 0; };
const lk = (c, w, id) => c + '|' + w + '|' + id;
const getSets = (logs, c, w, id) => (logs[lk(c, w, id)] && logs[lk(c, w, id)].sets) || defaultSets();

function prevInfo(logs, c, w, id, dl) {
  for (let pc = c - 1; pc >= 1; pc--) {
    if (dl && dl.has(pc + '|' + w)) continue;
    const e = logs[lk(pc, w, id)];
    if (e && (e.sub || e.light)) continue;
    const done = ((e && e.sets) || []).filter(s => s.done && !s.wu && num(s.w) > 0 && num(s.r) > 0);
    if (done.length) return { cycle: pc, sets: done };
  }
  return null;
}
const roundStep = (v, k) => { const q = k > 0 ? k : 2.5; return Math.round(Math.round(v / q) * q * 100) / 100; };
function suggestion(logs, c, w, exercise, dl) {
  const p = prevInfo(logs, c, w, exercise.id, dl);
  const wkc = WEEKS[w - 1], lo = wkc.lo, hi = wkc.hi, step = exercise.step;
  let peak = 0;
  let lastW = NW(); while (lastW > 1 && WEEKS[lastW - 1].type === 'deload') lastW--;
  if (w === 1 && c > 1 && !(dl && dl.has((c - 1) + '|' + lastW))) {
    const e3 = ((logs[lk(c - 1, lastW, exercise.id)] || {}).sub ? [] : ((logs[lk(c - 1, lastW, exercise.id)] || {}).sets || [])).filter(x => x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0);
    if (e3.length) peak = Math.max(...e3.map(x => num(x.w)));
  }
  if (!p && !peak) return null;
  if (!p) {
    const next = roundStep(peak * 0.925, step);
    return { cycle: c - 1, sets: [], hit: false, base: peak, next, reps: lo, hi, kind: 'start', label: i18t("Cycle start"), why: i18t("Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).", { w: fW(peak), u: wLab() }) };
  }
  const reps = p.sets.map(x => num(x.r));
  const base = Math.max(...p.sets.map(x => num(x.w)));
  const rirs = p.sets.map(x => typeof x.rir === 'number' ? x.rir : 2);
  const avgRir = rirs.reduce((t, x) => t + x, 0) / rirs.length;
  const allHi = reps.every(r => r >= hi), below = reps.some(r => r < lo);
  let kind, next = base, rp, label = '', why = '';
  if (avgRir <= 0 || below) {
    kind = 'hold'; label = i18t("Hold the weight"); rp = Math.min(hi, Math.max(lo, Math.min(...reps)));
    why = avgRir <= 0 ? i18t("Last time RIR was 0 (to failure): hold the weight, no increase.") : i18t("Reps dropped below {{lo}}: hold the weight.", { lo });
  } else if (allHi && rirs.every(r => r >= 1)) {
    kind = 'up'; next = base + step; rp = lo;
    why = i18t("All sets reached {{hi}} reps at RIR ≥ 1: +{{s}} {{u}}, reps from {{lo}}.", { hi, s: fW(step), u: wLab(), lo });
  } else if (allHi) {
    kind = 'hold'; label = i18t("Hold the weight"); rp = hi;
    why = i18t("Top of the range reached, but some sets were at RIR 0: hold the weight.");
  } else {
    kind = 'rep'; rp = Math.min(hi, Math.min(...reps) + 1);
    why = i18t("Top of the range ({{hi}}) not reached in every set: same weight, +1 rep.", { hi });
  }
  if (peak > 0) {
    const cap = roundStep(peak * 0.95, step);
    if (next > cap) { next = cap; kind = 'start'; label = i18t("Cycle start"); rp = lo; why = i18t("Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).", { w: fW(peak), u: wLab() }); }
  }
  return { cycle: p.cycle, sets: p.sets, hit: kind === 'up', base, next, reps: rp, hi, kind, label, why };
}

/* ---------- Секундомер ---------- */
const TIMER_KEY = 'smart-training-diary-stopwatch';
const idleTimer = () => ({ startAt: null, elapsedBase: 0 });
function loadTimer() {
  try {
    const p = JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
    const n = Date.now(), fin = v => typeof v === 'number' && isFinite(v);
    if (!p || typeof p !== 'object') return idleTimer();
    const t = { startAt: fin(p.startAt) && p.startAt <= n ? p.startAt : null, elapsedBase: fin(p.elapsedBase) && p.elapsedBase >= 0 ? p.elapsedBase : 0 };
    if (t.startAt != null && n - t.startAt + t.elapsedBase > 3 * 3600 * 1000) return idleTimer();
    return t;
  } catch (e) { return idleTimer(); }
}
/* Свободный секундомер отдыха: считает вверх без потолка, время берётся из Date.now() */
function useStopwatch() {
  const [t, setT] = useState(loadTimer);
  const [now, setNow] = useState(Date.now());
  const ref = useRef(t);
  const commit = nt => {
    ref.current = nt;
    setT(nt);
    try { localStorage.setItem(TIMER_KEY, JSON.stringify(nt)); } catch (e) {}
  };
  const running = t.startAt != null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);
  // возврат на вкладку и фокус окна: пересчёт сразу, без ожидания интервала
  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible') setNow(Date.now()); };
    document.addEventListener('visibilitychange', on);
    window.addEventListener('focus', on);
    window.addEventListener('pageshow', on);
    on();
    return () => { document.removeEventListener('visibilitychange', on); window.removeEventListener('focus', on); window.removeEventListener('pageshow', on); };
  }, []);
  const elapsedMs = t.elapsedBase + (t.startAt != null ? Math.max(0, now - t.startAt) : 0);
  return {
    sec: Math.floor(elapsedMs / 1000), running,
    toggle() {
      const c = ref.current, n = Date.now();
      if (c.startAt != null) commit({ startAt: null, elapsedBase: c.elapsedBase + Math.max(0, n - c.startAt) });
      else commit({ startAt: n, elapsedBase: c.elapsedBase });
      setNow(n);
    },
    reset() { commit(idleTimer()); setNow(Date.now()); },
    restart() { const n = Date.now(); commit({ startAt: n, elapsedBase: 0 }); setNow(n); },
  };
}
/* Цикл подхода: ожидание → в работе (секундомер) → ожидание. Отдых ничем не ограничен: его просто засекает секундомер sw и записывает в подход */
const CYC_KEY = 'smart-training-diary-cycle';
const idleCycle = () => ({ phase: 'idle', ex: null, i: null, workStart: null, restSoFar: null, target: null, trans: false });
function loadCycle() {
  try {
    const p = JSON.parse(localStorage.getItem(CYC_KEY) || 'null'), n = Date.now(), fin = v => typeof v === 'number' && isFinite(v);
    if (!p || typeof p !== 'object') return idleCycle();
    const tg = p.target && typeof p.target.id === 'string' && Number.isInteger(p.target.i) ? { id: p.target.id, i: p.target.i } : null;
    if (p.phase === 'work' && fin(p.workStart) && p.workStart <= n && n - p.workStart < 3 * 3600 * 1000 && typeof p.ex === 'string' && Number.isInteger(p.i)) return { ...idleCycle(), phase: 'work', ex: p.ex, i: p.i, workStart: p.workStart, restSoFar: fin(p.restSoFar) ? p.restSoFar : null };
    // старая сохранённая фаза «rest» (обратный отсчёт) больше не существует: остаётся только цель следующего подхода
    return { ...idleCycle(), target: tg, trans: p.trans === true };
  } catch (e) {}
  return idleCycle();
}
function useSetCycle() {
  const [c, setC] = useState(loadCycle);
  const [now, setNow] = useState(Date.now());
  const [tick, setTick] = useState(0);
  const ref = useRef(c);
  const commit = nc => { ref.current = nc; setC(nc); try { localStorage.setItem(CYC_KEY, JSON.stringify(nc)); } catch (e) {} };
  const syncRef = useRef(null);
  syncRef.current = () => setNow(Date.now());
  const active = c.phase === 'work';
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => syncRef.current(), 250);
    return () => clearInterval(id);
  }, [active]);
  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible') syncRef.current(); };
    document.addEventListener('visibilitychange', on);
    window.addEventListener('focus', on);
    window.addEventListener('pageshow', on);
    on();
    return () => { document.removeEventListener('visibilitychange', on); window.removeEventListener('focus', on); window.removeEventListener('pageshow', on); };
  }, []);
  return {
    phase: c.phase, ex: c.ex, i: c.i, restSoFar: c.restSoFar, target: c.target, trans: !!c.trans, tick,
    workSec: c.phase === 'work' && c.workStart != null ? Math.max(0, Math.floor((now - c.workStart) / 1000)) : 0,
    startWork(ex, i, restSoFar) { const n = Date.now(); commit({ ...idleCycle(), phase: 'work', ex, i, workStart: n, restSoFar }); setNow(n); },
    finishWork(target, trans) {
      const cur = ref.current, n = Date.now();
      const dur = cur.phase === 'work' && cur.workStart != null ? Math.max(0, Math.round((n - cur.workStart) / 1000)) : null;
      commit({ ...idleCycle(), target, trans: !!trans });
      setTick(t => t + 1);
      setNow(n);
      return dur;
    },
    cancel() { commit({ ...idleCycle(), target: ref.current.target, trans: !!ref.current.trans }); },
    clear() { commit(idleCycle()); },
  };
}
const fmtTime = s => pad(Math.floor(s / 60)) + ':' + pad(s % 60);

function RestPill({ cyc, sw }) {
  const work = cyc.phase === 'work';
  const resting = !work && sw.running && !!cyc.target;
  if (!work && !resting) return null;
  const R = 17, C = 2 * Math.PI * R;
  const sec = work ? cyc.workSec : sw.sec;
  const frac = (sec % 60) / 60;
  const ring = work ? 'var(--accent)' : 'var(--accent-mid)';
  return (
    <div className="sticky z-40 flex justify-center pointer-events-none mb-3" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
      <div className="enter pointer-events-auto flex items-center gap-3 rounded-full glass shadow-[0_8px_30px_var(--shadow)] ps-1.5 pe-2 py-1.5" style={{ border: '1px solid ' + (work ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
        <div className="relative shrink-0" style={{ width: 42, height: 42 }} role="timer" aria-label={work ? i18t("Set {{t}}", { t: fmtTime(sec) }) : i18t("Rest {{t}}", { t: fmtTime(sec) })}>
          <svg width="42" height="42" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
            <circle cx="21" cy="21" r={R} fill="none" strokeWidth="3.5" style={{ stroke: 'var(--accent-low)' }} />
            <circle cx="21" cy="21" r={R} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} style={{ stroke: ring, opacity: frac > 0 ? 1 : 0 }} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center" style={{ color: work ? 'var(--accent)' : 'var(--text-secondary)' }}><Icon n={work ? 'dumbbell' : 'pause'} size={15} /></span>
        </div>
        <div className="flex flex-col leading-none pe-1">
          <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: work ? 'var(--accent)' : 'var(--text-secondary)' }}>{work ? i18t("set") : cyc.trans ? i18t("switch") : i18t("rest")}</span>
          <span className="num text-[20px] font-semibold tracking-tight mt-1" style={{ fontVariantNumeric: 'tabular-nums', color: work ? 'var(--accent-peak)' : 'var(--text-primary)' }} aria-live="off">{fmtTime(sec)}</span>
        </div>
        {work && <button onClick={cyc.cancel} aria-label={i18t("Cancel set")} className="w-9 h-9 rounded-full flex items-center justify-center t-mut" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={18} /></button>}
      </div>
    </div>
  );
}

function Spark({ v }) {
  if (!v || !v.length) return null;
  const W = 48, H = 18, p = 3;
  const mn = Math.min(...v), mx = Math.max(...v);
  const X = i => v.length === 1 ? W / 2 : p + (W - 2 * p) * i / (v.length - 1);
  const Y = x => mx === mn ? H / 2 : H - p - (H - 2 * p) * (x - mn) / (mx - mn);
  const d = v.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1)).join(' ');
  return (
    <svg width={W} height={H} viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={i18t("e1RM trend")} className="shrink-0">
      {v.length === 1
        ? <line x1={p} x2={W - p} y1={H / 2} y2={H / 2} strokeWidth="1.75" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
        : <path d={d} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />}
      <circle cx={X(v.length - 1)} cy={Y(v[v.length - 1])} r="2.5" style={{ fill: 'var(--accent-peak)' }} />
    </svg>
  );
}

/* Сохранённые замены упражнения: ex.subs = [{name, mus}] (до SUB_MAX), показываются первыми в «Заменить сегодня» */
const SUB_MAX = 6;
const normSubs = a => {
  const out = [], seen = new Set();
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const name = String(x.name == null ? '' : x.name).trim().slice(0, 60), k = name.toLowerCase();
    if (!name || seen.has(k) || out.length >= SUB_MAX) return;
    seen.add(k);
    let mus = null;
    if (x.mus && typeof x.mus === 'object') { const m = {}; Object.keys(x.mus).forEach(id => { const v = Number(x.mus[id]); if (id in MUSCLES && isFinite(v) && v > 0 && v <= 200) m[id] = v; }); if (Object.keys(m).length) mus = m; }
    out.push({ name, mus });
  });
  return out;
};
const subAdd = (subs, name, mus) => {
  const n = String(name == null ? '' : name).trim().slice(0, 60), cur = normSubs(subs);
  if (!n) return { ok: false, why: 'empty', subs: cur };
  if (cur.some(s => s.name.toLowerCase() === n.toLowerCase())) return { ok: false, why: 'dup', subs: cur };
  if (cur.length >= SUB_MAX) return { ok: false, why: 'max', subs: cur };
  return { ok: true, subs: normSubs([...cur, { name: n, mus }]) };
};
const subDel = (subs, name) => normSubs(subs).filter(s => s.name.toLowerCase() !== String(name == null ? '' : name).trim().toLowerCase());
const subMusFor = (ex, name) => { const w0 = exWeights(ex.id, ex.name) || {}, prim = Object.keys(w0).sort((a, b) => w0[b] - w0[a])[0] || null; return exWeights(null, name) || (prim ? { [prim]: 100 } : null); };
/* Диалоги: фокус внутрь, Esc закрывает верхний, Tab не выходит за пределы, фокус возвращается */
function useDialogFocus(onClose) {
  useEffect(() => {
    let el = null, prev = null;
    const top = () => { const a = document.querySelectorAll('[role="dialog"][aria-modal="true"]'); return a[a.length - 1] || null; };
    try {
      prev = document.activeElement; el = top();
      if (el) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    } catch (e) {}
    const key = e => {
      try {
        if (!el || !el.isConnected || top() !== el) return;
        if (e.key === 'Escape') { e.stopPropagation(); if (onClose) onClose(); return; }
        if (e.key !== 'Tab') return;
        const f = Array.from(el.querySelectorAll('button:not([disabled]),input:not([disabled]),select,textarea,a[href],[tabindex]:not([tabindex="-1"])')).filter(x => x.getClientRects().length > 0);
        if (!f.length) { e.preventDefault(); return; }
        const a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (a === first || a === el)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (a === last || a === el)) { e.preventDefault(); first.focus(); }
      } catch (err) {}
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); try { if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true }); } catch (err) {} };
  }, []);
}
function SubPanel({ ex, onPick, onClose, onSave, onForget }) {
  const [name, setName] = useState('');
  const [rem, setRem] = useState(false);
  const w0 = exWeights(ex.id, ex.name) || {};
  const prim = Object.keys(w0).sort((a, b) => w0[b] - w0[a])[0] || null;
  const saved = normSubs(ex.subs), savedKeys = new Set(saved.map(s => s.name.toLowerCase()));
  const alts = (prim && ALTS[prim] ? ALTS[prim] : []).map(a => [i18t(a[0]), a[1]]).filter(a => a[0].toLowerCase() !== String(ex.name).toLowerCase() && !savedKeys.has(a[0].toLowerCase())).slice(0, 5);
  const pick = (n, m) => { if (rem && onSave) onSave(n, m); onPick(n, m); };
  const custom = () => { const n = name.trim(); if (!n) return; pick(n, subMusFor(ex, n)); };
  const chip = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
  return (
    <div className="enter mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[13px] font-semibold min-w-0 truncate">{i18t("Swap for today")}{prim ? ' · ' + MUSCLES[prim] : ''}</div>
        <button aria-label={i18t("Close swap panel")} onClick={onClose} className="w-8 h-8 flex items-center justify-center t-sec"><Icon n="x" size={16} /></button>
      </div>
      {saved.length > 0 && (
        <div className="mt-2">
          <div className="text-[12px] t-mut mb-1.5">{i18t("My swaps")}</div>
          <div className="flex flex-wrap gap-2">{saved.map(s => (
            <span key={s.name} className="inline-flex items-center rounded-full max-w-full" style={chip}>
              <button onClick={() => onPick(s.name, s.mus || subMusFor(ex, s.name))} className="h-9 ps-3 pe-2 text-[13px] font-semibold min-w-0 truncate" style={{ touchAction: 'manipulation' }}>{s.name}</button>
              {onForget && <button aria-label={i18t("Remove saved swap") + ': ' + s.name} onClick={() => onForget(s.name)} className="w-8 h-9 flex items-center justify-center shrink-0" style={{ touchAction: 'manipulation' }}><Icon n="x" size={13} /></button>}
            </span>
          ))}</div>
        </div>
      )}
      {alts.length > 0 && <div className="mt-2">{saved.length > 0 && <div className="text-[12px] t-mut mb-1.5">{i18t("Suggestions")}</div>}<div className="flex flex-wrap gap-2">{alts.map(a => <button key={a[0]} onClick={() => pick(a[0], a[1])} className="h-9 px-3 rounded-full text-[13px] font-semibold" style={chip}>{a[0]}</button>)}</div></div>}
      <div className="mt-2 flex gap-2">
        <input aria-label={i18t("Custom exercise name")} id={'sub-' + ex.id} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 text-[14px]" placeholder={i18t("Custom name")} value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') custom(); }} />
        <button onClick={custom} disabled={!name.trim()} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("OK")}</button>
      </div>
      {onSave && (
        <button role="switch" aria-checked={rem} onClick={() => setRem(r => !r)} className="mt-2 h-9 flex items-center gap-2 text-[13px] font-semibold" style={{ color: rem ? 'var(--accent)' : 'var(--text-secondary)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
          <span className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: rem ? 'var(--accent)' : 'transparent', border: '1.5px solid ' + (rem ? 'var(--accent)' : 'var(--text-muted)'), color: 'var(--on-accent)' }}>{rem && <Icon n="check" size={13} sw={3} />}</span>
          {i18t("Remember this swap")}
        </button>
      )}
    </div>
  );
}
function SubsEditor({ ex, onChange }) {
  const [v, setV] = useState('');
  const saved = normSubs(ex.subs);
  const add = () => {
    const r = subAdd(ex.subs, v, subMusFor(ex, v));
    if (!r.ok) { if (r.why === 'max') notify(i18t("Up to {{n}} saved swaps per exercise", { n: SUB_MAX })); else if (r.why === 'dup') notify(i18t("Already saved")); return; }
    onChange(r.subs); setV('');
  };
  return (
    <div>
      <div className="text-[12px] t-mut px-1 mb-1.5">{i18t("Saved swaps")}</div>
      {saved.length > 0 && <div className="flex flex-wrap gap-2 mb-1.5">{saved.map(s => (
        <span key={s.name} className="inline-flex items-center rounded-full max-w-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>
          <span className="h-8 ps-3 pe-1.5 text-[13px] font-semibold flex items-center min-w-0 truncate">{s.name}</span>
          <button aria-label={i18t("Remove saved swap") + ': ' + s.name} onClick={() => onChange(subDel(ex.subs, s.name))} className="w-8 h-8 flex items-center justify-center shrink-0" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={13} /></button>
        </span>
      ))}</div>}
      <div className="flex gap-2">
        <input id={'subadd-' + ex.id} aria-label={i18t("Add a swap")} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 text-[14px]" placeholder={i18t("Swap name")} value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add(); }} />
        <button aria-label={i18t("Add a swap")} onClick={add} disabled={!v.trim()} className="w-10 h-10 rounded-[var(--radius-control)] flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="plus" size={16} /></button>
      </div>
      <div className="text-[12px] t-mut mt-1.5 px-1">{i18t("Saved swaps show up first in “Swap for today”.")}</div>
    </div>
  );
}

/* Поле веса: в стейте всегда кг; в lbs показывает и принимает фунты (черновик живёт, пока поле в фокусе) */
function WInput({ kg, onKg, ...rest }) {
  const [draft, setDraft] = useState(null);
  const imp = wUnit() === 'lbs';
  const shown = draft != null ? draft : (kg === '' || kg == null ? '' : (imp ? (num(kg) > 0 ? String(Math.round(num(kg) * KG_LBS * 2) / 2).replace('.', ',') : '') : kg));
  return <input {...rest} inputMode="decimal" value={shown} onFocus={selAll} onBlur={() => setDraft(null)} onChange={ev => {
    const t = cleanW(ev.target.value);
    setDraft(t);
    if (!imp) { onKg(t); return; }
    const k = parseWeightInput(t, 'lbs');
    onKg(t === '' || !(k > 0) ? '' : kgStr(k));
  }} />;
}
function UnitsSwitch({ st, setSt }) {
  const cur = st.units === 'imperial' ? 'imperial' : 'metric';
  return (
    <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Measurement system")}>
      {[['metric', i18t("Metric"), i18t("kg · ml")], ['imperial', i18t("Imperial"), 'lbs · fl oz']].map(([k, a, b]) => (
        <button key={k} role="radio" aria-checked={cur === k} onClick={() => setSt(p => ({ ...p, units: k }))} className={'flex-1 h-12 rounded-[var(--radius-control)] text-[13px] font-semibold px-1 leading-tight ' + (cur === k ? 'seg-on' : 'seg-off')}>{a}<span className="block text-[11px] font-medium num" style={{ opacity: 0.8 }}>{b}</span></button>
      ))}
    </div>
  );
}
/* Чек-ин после тренировки: хранится отдельно в st.checkins["цикл|неделя|день"] */
const WELL = new Proxy(["Wrecked", "Poor", "Okay", "Good", "Full of energy"], { get: (t, k) => (typeof k === 'string' && /^\d+$/.test(k) && typeof t[k] === 'string') ? i18t(t[k]) : t[k] });
const fmtWater = ml => UNIT.sys === 'imperial' ? Math.round(ml / ML_FLOZ) + ' fl oz' : ml >= 1000 ? (Math.round(ml / 10) / 100).toLocaleString(LOC()) + ' ' + i18t("l") : Math.round(ml) + ' ' + i18t("ml");
function normCheckin(x) {
  if (!x || typeof x !== 'object') return null;
  const wn = Number(x.waterIntake), r1 = Math.round(Number(x.workoutRating)), r2 = Math.round(Number(x.wellbeing));
  return {
    waterIntake: isFinite(wn) && wn > 0 ? Math.min(20000, Math.round(wn)) : null,
    workoutRating: r1 >= 1 && r1 <= 5 ? r1 : null,
    wellbeing: r2 >= 1 && r2 <= 5 ? r2 : null,
    skipped: x.skipped === true,
    date: typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '',
    savedAt: isFinite(Number(x.savedAt)) ? Number(x.savedAt) : 0,
  };
}
function normCheckins(m) {
  const out = {};
  if (m && typeof m === 'object' && !Array.isArray(m)) Object.keys(m).forEach(k => { const v = normCheckin(m[k]); if (v) out[k] = v; });
  return out;
}
function Face({ v, size = 22 }) {
  const c = [12.5, 14, 15.5, 17.5, 19.5][Math.max(0, Math.min(4, v - 1))];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9 10h.01M15 10h.01" />
      <path d={'M8 15.5Q12 ' + c + ' 16 15.5'} />
    </svg>
  );
}
function StarGlyph({ on, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z" />
    </svg>
  );
}
/* Доработки: перенос невыполненных упражнений на другой день (st.makeups) */
function normMakeups(a) {
  const out = [];
  (Array.isArray(a) ? a : []).forEach(m => {
    if (!m || typeof m !== 'object' || m.id == null) return;
    const items = (Array.isArray(m.items) ? m.items : []).filter(it => it && it.id != null).map(it => ({ id: String(it.id), name: String(it.name == null ? '' : it.name), left: Math.max(1, Math.round(Number(it.left)) || 1) }));
    const c = Math.max(1, Math.round(Number(m.c)) || 1), w = Number(m.w) >= 1 && Number(m.w) <= PER_MAXW ? Math.round(Number(m.w)) : 1;
    if (!items.length || typeof m.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.date)) return;
    out.push({ id: String(m.id), date: m.date, c, w, dayId: String(m.dayId == null ? '' : m.dayId), title: String(m.title == null ? 'Доработка' : m.title), items, created: isFinite(Number(m.created)) ? Number(m.created) : 0, done: m.done === true, doneAt: typeof m.doneAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.doneAt) ? m.doneAt : '' });
  });
  return out;
}
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 15) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const longDate = s => { try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return s; } };
function FinishDialog({ list, busy, onClose, onNoTransfer, onPick }) {
  const [step, setStep] = useState('ask');
  useDialogFocus(onClose);
  const [sel, setSel] = useState(null);
  const t0 = today();
  const days = [1, 2, 3, 4, 5, 6, 7].map(n => addDays(t0, n));
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-primary)', border: '1px solid transparent' };
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Unfinished exercises")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4 overflow-y-auto" style={{ border: '1px solid var(--border-accent)', maxHeight: '85vh' }}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[18px] font-bold" style={{ letterSpacing: '-0.02em' }}>{step === 'ask' ? i18t("Some exercises and sets are unfinished") : i18t("When to make it up?")}</h2>
            <button aria-label={i18t("Back to workout")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0"><Icon n="x" size={17} /></button>
          </div>
          <div className="mt-2 divide-y divide-[color:var(--border-subtle)]">
            {list.map(x => (
              <div key={x.id} className="py-2 flex items-center justify-between gap-3 text-[14px]">
                <span className="min-w-0 truncate">{x.name}</span>
                <span className="num shrink-0 t-sec text-[13px]">{x.dn === 0 ? i18t("not started · {{n}} sets", { n: x.left }) : i18t("{{done}} of {{plan}} · {{left}} left", { done: x.dn, plan: x.pl, left: x.left })}</span>
              </div>
            ))}
          </div>
          {step === 'ask' ? (
            <>
              <div className="text-[14px] t-sec mt-3">{i18t("Move them to another day?")}</div>
              <button onClick={() => setStep('day')} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("Pick a day to make up")}</button>
              <button onClick={onNoTransfer} className="mt-2 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri">{i18t("Finish without moving")}</button>
            </>
          ) : (
            <>
              <div className="text-[13px] t-sec mt-3">{i18t("Only these exercises and the remaining sets will be moved, with the same target weights and reps.")}</div>
              <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={i18t("Make-up day")}>
                {days.map(d => <button key={d} role="radio" aria-checked={sel === d} onClick={() => setSel(d)} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold px-2 truncate" style={sel === d ? segOn : segOff}>{d === days[0] ? i18t("Tomorrow · {{d}}", { d: longDate(d) }) : longDate(d)}</button>)}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label htmlFor="mk-date" className="text-[13px] t-sec shrink-0">{i18t("Another date")}</label>
                <input id="mk-date" type="date" min={days[0]} value={sel && !days.includes(sel) ? sel : ''} onChange={e => { const v = e.target.value; if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= days[0]) setSel(v); }} className="flex-1 min-w-0 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 num text-[14px]" />
              </div>
              {sel && busy.includes(sel) && <div className="text-[12px] t-mut mt-2">{i18t("There is already a make-up on this day: the exercises will be added as a separate block.")}</div>}
              <button disabled={!sel} onClick={() => onPick(sel)} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)', opacity: sel ? 1 : 0.4 }}>{sel ? i18t("Move to {{d}}", { d: longDate(sel) }) : i18t("Choose a day")}</button>
              <button onClick={() => setStep('ask')} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-sec">{i18t("Back")}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
function completedWorkouts(state) {
  const out = [], ck = state.checkins || {};
  try {
    programSets(state).forEach(ps => { for (let c = 1; c <= ps.maxCycle; c++) for (let w = 1; w <= PER_MAXW; w++) ps.program.forEach(d => {
      if (!d.exercises.length) return;
      let ok = true, ton = 0, sets = 0, date = '', t0 = Infinity, t1 = 0, anyDone = false;
      d.exercises.forEach(e => {
        const lg = state.logs[lk(c, w, e.id)], all = (lg && lg.sets) || [], ws = all.filter(x => !isWarmupSet(x));
        if (!(ws.length > 0 && ws.every(x => x.done))) ok = false;
        all.forEach(x => { if (!x.done) return; anyDone = true; ton += num(x.w) * num(x.r); if (!isWarmupSet(x)) sets += 1; if (x.d && x.d > date) date = x.d; if (x.t) { t0 = Math.min(t0, x.t); t1 = Math.max(t1, x.t); } });
      });
      const key = c + '|' + w + '|' + d.id;
      if (!ok && !(ck[key] && anyDone)) return;
      const mks = (state.makeups || []).filter(m => m.done && m.c === c && m.w === w && m.dayId === d.id).map(m => ({ id: m.id, date: m.doneAt || m.date, items: m.items.length, ci: ck['mk:' + m.id] || null }));
      out.push({ key, c, w, name: d.name, date, ton, sets, partial: !ok, mks, mins: t1 > t0 ? Math.round((t1 - t0) / 60000) : 0, ci: ck[key] || null });
    }); });
  } catch (e) {}
  out.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.c - a.c || b.w - a.w);
  return out;
}

/* ---------- После тренировки: переход к следующей и её дата ---------- */
function nextPos(state) {
  const days = (state.program || []).filter(d => d.exercises.length);
  if (!days.length) return null;
  const i = days.findIndex(d => d.id === state.day);
  if (i >= 0 && i < days.length - 1) return { cycle: state.cycle, week: state.week, day: days[i + 1].id, newCycle: false };
  if (state.week < NW()) return { cycle: state.cycle, week: state.week + 1, day: days[0].id, newCycle: false };
  return { cycle: state.cycle + 1, week: 1, day: days[0].id, newCycle: true };
}
function advanceTo(p, nx) { return { ...p, cycle: nx.cycle, maxCycle: Math.max(p.maxCycle || 1, nx.cycle), week: nx.week, day: nx.day }; }
const relDay = ds => { const n = dayDiff(today(), ds); return n === 0 ? i18t("today") : n === 1 ? i18t("tomorrow") : n === 2 ? i18t("the day after tomorrow") : ''; };
function NextSheet({ st, setSt, info, onClose }) {
  useDialogFocus(onClose);
  const day = st.program.find(d => d.id === info.day) || st.program[0];
  const key = schedKey(info.cycle, info.week, info.day);
  const planned = (st.sched && st.sched[key]) || '';
  const [picked, setPicked] = useState('');
  const wk = WEEKS[info.week - 1] || WEEKS[0];
  const adv = !isSimple(st);
  const setDate = d => { setPicked(d); setSt(p => ({ ...p, sched: { ...(p.sched || {}), [key]: d } })); };
  const date = picked || planned;
  const warns = date && adv ? planHints({ ...st, sched: { ...(st.sched || {}), [key]: date } }, info.cycle).filter(h => h.lvl === 'warn').slice(0, 1) : [];
  const chips = [1, 2, 3].map(k => addDays(today(), k));
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Next workout")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4" style={{ border: '1px solid var(--border-accent)' }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] t-sec">{info.newCycle ? i18t("Cycle {{c}} complete. Next up", { c: info.cycle - 1 }) : i18t("Next up")}</div>
              <h2 className="text-[20px] font-bold truncate" style={{ letterSpacing: '-0.02em' }}>{day.name}</h2>
              <div className="text-[13px] t-sec num">{i18t("Cycle {{c}}", { c: info.cycle })} · {i18t("Week {{w}}", { w: info.week })} · {wk.name} · {wk.lo}–{wk.hi} {i18t("reps")}</div>
            </div>
            <button aria-label={i18t("Close")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0"><Icon n="x" size={17} /></button>
          </div>
          {date ? (
            <div className="mt-3 rounded-[var(--radius-control)] p-3 flex items-center gap-3" style={{ background: 'var(--accent-soft)' }}>
              <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="cal" size={20} /></span>
              <div className="min-w-0"><div className="text-[15px] font-semibold num">{longDate(date)}{relDay(date) ? ' · ' + relDay(date) : ''}</div><div className="text-[12px] t-sec">{picked ? i18t("Added to the cycle plan") : i18t("Planned in the cycle plan")}</div></div>
            </div>
          ) : (
            <div className="mt-3 text-[14px] t-sec">{adv ? i18t("No date yet. Plan it?") : i18t("The diary has already switched to it.")}</div>
          )}
          {adv && (!planned || picked) && (
            <div className="mt-2">
              <div className="grid grid-cols-4 gap-1.5">
                {chips.map(d => <button key={d} onClick={() => setDate(d)} aria-pressed={date === d} className={'h-11 rounded-[var(--radius-control)] text-[12px] font-semibold leading-tight ' + (date === d ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>{relDay(d) || shortDate(d)}<span className="block text-[11px] t-sec font-medium">{weekdayShort(weekdayIdx(d))}</span></button>)}
                <span className="relative h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec text-[13px] font-semibold"><Icon n="cal" size={16} /><input type="date" id="next-date" aria-label={i18t("Pick a date")} min={today()} value={date} onClick={ev => { try { ev.currentTarget.showPicker(); } catch (e) {} }} onChange={ev => ev.target.value && setDate(ev.target.value)} className="absolute inset-0 w-full h-full opacity-0" /></span>
              </div>
              {warns.map(h => <div key={h.id} className="mt-2 text-[13px] leading-snug rounded-[10px] px-3 py-2" style={{ background: 'var(--bg-control)', borderLeft: '3px solid var(--accent)' }}><span className="font-semibold">{h.title}.</span> <span className="t-sec">{i18t("See the tips in the cycle plan.")}</span></div>)}
            </div>
          )}
          <button onClick={onClose} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[15px] font-semibold" style={btnPri}>{i18t("Got it")}</button>
        </div>
      </div>
    </div>
  );
}

function SummarySheet({ d, ci, onClose, onCopy, onSave, onSkip }) {
  useDialogFocus(onClose);
  const [water, setWater] = useState(ci && ci.waterIntake ? ci.waterIntake : 0);
  const [rating, setRating] = useState(ci && ci.workoutRating ? ci.workoutRating : null);
  const [well, setWell] = useState(ci && ci.wellbeing ? ci.wellbeing : null);
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  const dur = d.mins <= 0 ? '—' : d.mins >= 60 ? i18t("{{h}} h {{m}} min", { h: Math.floor(d.mins / 60), m: pad(d.mins % 60) }) : i18t("{{m}} min", { m: d.mins });
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Workout summary")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4 overflow-y-auto" style={{ border: '1px solid var(--border-accent)', maxHeight: '80vh' }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] t-sec">{i18t("Workout complete")}</div>
              <h2 className="text-[20px] font-bold truncate" style={{ letterSpacing: '-0.02em' }}>{d.name}</h2>
            </div>
            <button aria-label={i18t("Close summary")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0"><Icon n="x" size={17} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3"><div className="text-[12px] t-sec">{i18t("Duration")}</div><div className="num text-[22px] font-bold mt-0.5">{dur}</div></div>
            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3"><div className="text-[12px] t-sec">{i18t("Volume")}</div><div className="num text-[22px] font-bold mt-0.5">{fmtKg(d.ton)}<span className="u">{wLab()}</span></div></div>
          </div>
          <div className="num text-[14px] mt-3" style={{ color: d.delta == null ? 'var(--text-secondary)' : d.delta >= 0 ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {d.delta == null ? i18t("This is the first record of this workout: nothing to compare with yet.") : i18t("{{delta}} {{u}} vs cycle {{c}} ({{prev}} {{u}})", { delta: (d.delta >= 0 ? '+' : '−') + fmtKg(Math.abs(d.delta)), u: wLab(), c: d.prevCycle, prev: fmtKg(d.prevTon) })}
          </div>
          <div className="mt-3">
            <div className="text-[13px] font-semibold">{i18t("New e1RM records")}</div>
            {d.prs.length === 0 ? <div className="text-[13px] t-sec mt-1">{i18t("No records in this workout. That's fine.")}</div> : (
              <div className="mt-1 divide-y divide-[color:var(--border-subtle)]">
                {d.prs.map(r => (
                  <div key={r.name} className="py-2 flex items-center justify-between gap-3 text-[14px]">
                    <span className="min-w-0 truncate">{r.name}</span>
                    <span className="num shrink-0" style={{ color: 'var(--accent)' }}>{fW(r.e1)}<span className="u">{wLab()}</span><span className="t-sec text-[12px]"> {' '}{i18t("was")}{' '}{fW(r.prev)}</span></span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="text-[15px] font-semibold">{i18t("How did it go?")}</div>
            <div className="text-[12px] t-sec">{i18t("Optional: you can skip it.")}</div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] t-sec">{i18t("Water")}</span>
                <span className="num text-[13px]" style={{ color: water > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>{water > 0 ? fmtWater(water) : i18t("not set")}</span>
              </div>
              <div className="mt-1.5 flex gap-2">
                {(UNIT.sys === 'imperial' ? [8, 16] : [250, 500]).map(n => <button key={n} onClick={() => setWater(x => Math.min(20000, x + (UNIT.sys === 'imperial' ? Math.round(n * ML_FLOZ) : n)))} className="h-10 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold num t-pri shrink-0">+{n} {vLab()}</button>)}
                <input id="ci-water" aria-label={i18t("Water, ") + vLab()} inputMode="numeric" placeholder={vLab()} value={water > 0 ? String(UNIT.sys === 'imperial' ? Math.round(water / ML_FLOZ) : water) : ''} onFocus={selAll} onChange={e => { const n = parseInt(String(e.target.value).replace(/\D/g, '').slice(0, 5), 10); setWater(isFinite(n) ? Math.min(20000, UNIT.sys === 'imperial' ? Math.round(n * ML_FLOZ) : n) : 0); }} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-center num text-[14px]" />
                <button aria-label={i18t("Reset water")} disabled={!water} onClick={() => setWater(0)} className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0" style={{ opacity: water ? 1 : 0.4 }}><Icon n="x" size={15} /></button>
              </div>
            </div>
            <div className="mt-3">
              <div className="text-[13px] t-sec">{i18t("Workout rating")}</div>
              <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={i18t("Workout rating from 1 to 5")}>
                {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={rating === n} aria-label={i18t("{{n}} of 5", { n })} onClick={() => setRating(rating === n ? null : n)} className="flex-1 h-11 rounded-[var(--radius-control)] flex items-center justify-center" style={rating != null && n <= rating ? segOn : segOff}><StarGlyph on={rating != null && n <= rating} /></button>)}
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] t-sec">{i18t("Well-being")}</span>
                <span className="text-[13px]" style={{ color: well ? 'var(--accent)' : 'var(--text-muted)' }}>{well ? WELL[well - 1] : i18t("not set")}</span>
              </div>
              <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={i18t("Well-being from 1 to 5")}>
                {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={well === n} aria-label={WELL[n - 1]} onClick={() => setWell(well === n ? null : n)} className="flex-1 h-11 rounded-[var(--radius-control)] flex items-center justify-center" style={well === n ? segOn : segOff}><Face v={n} /></button>)}
              </div>
            </div>
          </div>
          <button onClick={() => onSave({ waterIntake: water > 0 ? water : null, workoutRating: rating, wellbeing: well })} className="mt-4 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("Save workout")}</button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button onClick={onSkip} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-sec">{i18t("Skip")}</button>
            <button onClick={onCopy} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-pri flex items-center justify-center gap-1.5" style={{ border: '1px solid var(--border-accent)' }}><span style={{ color: 'var(--accent)' }} className="flex"><Icon n="copy" size={16} /></span>{i18t("For AI coach")}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Ring({ value, color, size = 84, stroke = 10, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} style={{ stroke: 'var(--accent-soft)' }} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset var(--t-data) var(--ease), opacity var(--dur) var(--ease)', opacity: v > 0 ? 1 : 0 }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

const cardCls = "bg-[var(--bg-card)] rounded-[var(--radius-card)] border border-[color:var(--border-subtle)]";
const fieldCls = "bg-[var(--bg-control)] rounded-[var(--radius-control)] h-12 w-full px-3 text-[17px] focus:ring-1 focus:ring-[color:var(--border-accent)]";

/* ---------- Вкладка «Дневник» ---------- */
function RestChip({ sec, live, running, color, label = i18t("Rest") }) {
  return (
    <div className="flex items-center gap-2 px-1">
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
      <span className="num text-[13px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5" style={live ? { background: 'var(--accent-soft)', color } : { background: 'var(--bg-control)', color: 'var(--text-secondary)' }}>
        {live && <span className="w-1.5 h-1.5 rounded-full" style={{ background: color, opacity: running ? 1 : 0.4 }} />}
        {label} {fmtTime(sec)}
      </span>
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
    </div>
  );
}

/* Недобор повторов: если ближайший выполненный рабочий подход ниже нижней границы недели, следующий предлагает вес на шаг упражнения ниже */
function lowRepAdjust(sets, i, step, lo, unit) {
  const s = sets[i];
  if (!s || s.wu || s.done) return null;
  for (let j = i - 1; j >= 0; j--) {
    const p = sets[j];
    if (!p || p.wu || !p.done) continue;
    const r = num(p.r), w = num(p.w);
    if (!(r > 0) || !(w > 0) || !(r < lo)) return null;
    if (unit === 'lbs') {
      const recL = Math.round((Math.round(w * KG_LBS * 2) / 2 - lbsStep(step > 0 ? step : 2.5)) * 2) / 2;
      return recL > 0 ? r3(recL / KG_LBS) : null;
    }
    const rec = Math.round((w - (step > 0 ? step : 2.5)) * 4) / 4;
    return rec > 0 ? rec : null;
  }
  return null;
}
/* Ввод чисел: выделение при фокусе, вес принимает запятую и точку */
const selAll = ev => { try { const t = ev.target; t.select(); if (t.setSelectionRange) t.setSelectionRange(0, 9999); } catch (e) {} };
/* RIR: только цифры 0–10; пустое поле = не указан (null). Если набрано больше 10, остаётся последняя набранная цифра */
const parseRir = v => { const d = String(v).replace(/[^0-9]/g, '').slice(0, 3); if (d === '') return null; let n = parseInt(d, 10); if (n > 10) n = parseInt(d.slice(-1), 10); return n; };
const rirText = r => (typeof r === 'number' && isFinite(r) ? String(r) : '');
const cleanW = v => { let t = String(v).replace(/[^0-9.,]/g, ''); const m = t.search(/[.,]/); if (m >= 0) t = t.slice(0, m + 1) + t.slice(m + 1).replace(/[.,]/g, ''); return t; };

/* Плановые даты недель: st.plan = { 'цикл|неделя': 'YYYY-MM-DD' } (начало недели); без записи считается от прошлой недели */
const mondayOf = ds => { const [y, m, d] = ds.split('-').map(Number); return addDays(ds, -((new Date(y, m - 1, d).getDay() + 6) % 7)); };
const weekDone = (state, c, w) => state.program.length > 0 && state.program.every(d => !d.exercises.length || d.exercises.every(e => { const lg = state.logs[lk(c, w, e.id)]; const ws = ((lg && lg.sets) || []).filter(x => !isWarmupSet(x)); return ws.length > 0 && ws.every(x => x.done); }));
function planStart(state, c, w) {
  const p = state.plan && state.plan[c + '|' + w];
  if (typeof p === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
  let min = '';
  state.program.forEach(d => d.exercises.forEach(e => { const lg = state.logs[lk(c, w, e.id)]; ((lg && lg.sets) || []).forEach(x => { if (x && x.done && x.d && (!min || x.d < min)) min = x.d; }); }));
  if (min) return mondayOf(min);
  if (c === 1 && w === 1) return mondayOf(today());
  return addDays(w > 1 ? planStart(state, c, w - 1) : planStart(state, c - 1, NW()), 7);
}
function shiftWeek(state) {
  const keys = [];
  for (let c = state.cycle; c <= Math.max(state.cycle, state.maxCycle); c++) for (let w = (c === state.cycle ? state.week : 1); w <= NW(); w++) if ((c === state.cycle && w === state.week) || !weekDone(state, c, w)) keys.push([c, w]);
  const starts = keys.map(([c, w]) => planStart(state, c, w));
  const plan = { ...(state.plan && typeof state.plan === 'object' ? state.plan : {}) };
  keys.forEach(([c, w], i) => { plan[c + '|' + w] = addDays(starts[i], 7); });
  return { ...state, plan };
}
const shortDate = ds => { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }); };

/* CSV: UTF-8 с BOM, разделитель «;» и десятичная запятая (так открывают Excel и Numbers в русской и немецкой локали) */
function buildCsv(state) {
  const names = {}, dayName = {}, dayIdx = {};
  allDays(state).forEach((d, di) => d.exercises.forEach(x => { names[x.id] = x.name; dayName[x.id] = d.name; dayIdx[x.id] = di; }));
  const esc = v => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[;,"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const nf = n => n > 0 ? csvDec(Math.round(n * 100) / 100) : '';
  const rows = [];
  Object.keys(state.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = state.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : (names[id] || id);
    const note = (lg.discomfort ? RQ('Дискомфорт', 'Discomfort') + (lg.sessionNote ? ': ' : '') : '') + (lg.sessionNote || '');
    lg.sets.forEach((x, i) => {
      if (!x || !x.done) return;
      const wu = isWarmupSet(x), wt = num(x.w), r = num(x.r);
      const e1 = !wu && wt > 0 && r > 0 ? Math.round(e1rm(wt, r) * 10) / 10 : 0;
      rows.push({ d: x.d || '', c, w, di: dayIdx[id] == null ? 99 : dayIdx[id], i, line: [x.d || '', c, w, esc(dayName[id] || ''), esc(nm), wu ? RQ('разминка', 'warm-up') : RQ('рабочий', 'working'), nf(wt), r > 0 ? r : '', !wu && typeof x.rir === 'number' ? x.rir : '', nf(e1), x.workDuration > 0 ? Math.round(x.workDuration) : '', !wu && x.rest > 0 ? Math.round(x.rest) : '', !wu && x.trans > 0 ? Math.round(x.trans) : '', esc(note)].join(csvSep()) });
    });
  });
  rows.sort((a, b) => (a.d === b.d ? (a.c - b.c) || (a.w - b.w) || (a.di - b.di) || (a.i - b.i) : (a.d < b.d ? -1 : 1)));
  const head = RQ(['Дата', 'Цикл', 'Неделя', 'Тренировка', 'Упражнение', 'Тип подхода', 'Вес, кг', 'Повторы', 'RIR', 'e1RM, кг', 'Время подхода, с', 'Отдых перед подходом, с', 'Переход в суперсете, с', 'Заметка'], ['Date', 'Cycle', 'Week', 'Workout', 'Exercise', 'Set type', 'Weight, kg', 'Reps', 'RIR', 'e1RM, kg', 'Set time, s', 'Rest before set, s', 'Superset transition, s', 'Note']).join(csvSep());
  return '\uFEFF' + [head, ...rows.map(r => r.line)].join('\r\n') + '\r\n';
}
const backupPreview = b => {
  let last = '';
  Object.keys(b.logs || {}).forEach(k => { ((b.logs[k] && b.logs[k].sets) || []).forEach(x => { if (x && x.done && typeof x.d === 'string' && x.d > last) last = x.d; }); });
  (b.notes || []).forEach(n => { if (n && typeof n.date === 'string' && n.date > last) last = n.date; });
  (b.cardio || []).forEach(x => { if (x && typeof x.date === 'string' && x.date > last) last = x.date; });
  return { n: countWorkouts(b), notes: (b.notes || []).length, c: (b.cardio || []).length, bw: (b.body || []).length, last: last ? fmtD(last) : '—' };
};

/* Пометка о дискомфорте: хранится только в записи конкретной тренировки (sessionNote, discomfort) */
function DiscChip({ on, onToggle }) {
  return <button aria-pressed={on} onClick={onToggle} className="shrink-0 h-9 px-3 rounded-full flex items-center gap-1.5 text-[13px] font-semibold" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', color: on ? 'var(--text-primary)' : 'var(--text-muted)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'var(--border-subtle)'), background: 'transparent' }}><Icon n="warn" size={13} />{i18t("Discomfort")}</button>;
}
function DiscField({ id, text, onText, autoFocus }) {
  return <input id={id} autoFocus={autoFocus} aria-label={i18t("What bothers you in this workout")} maxLength={80} className="mt-1.5 w-full h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[13px] t-pri" style={{ border: '1px solid var(--border-accent)' }} placeholder={i18t("e.g. left shoulder pulls")} value={text} onChange={ev => onText(ev.target.value)} />;
}

/* История упражнения: до 5 прошлых тренировок, только закрытые рабочие подходы */
function exHistory(st, e, curName, curSub) {
  const names = {};
  st.program.forEach(d => d.exercises.forEach(x => { names[x.id] = x.name; }));
  const curKey = st.cycle * 10 + st.week, out = [];
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = st.logs[k];
    if (!(c * 10 + w < curKey) || !lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : names[id];
    const same = curSub ? nm === curName : ((id === e.id && !lg.sub) || nm === curName);
    if (!same) return;
    const ws = lg.sets.filter(x => x && x.done && !isWarmupSet(x));
    if (!ws.length) return;
    const rows = ws.map(x => { const wt = num(x.w), r = num(x.r) > 0 ? num(x.r) : (WEEKS[w - 1] ? WEEKS[w - 1].hi : 0); return { w: wt, r, rir: typeof x.rir === 'number' ? x.rir : null, d: x.d || '' }; });
    const date = rows.reduce((m, x) => (x.d > m ? x.d : m), '');
    const e1 = rows.filter(x => x.w > 0 && x.r > 0).reduce((m, x) => Math.max(m, e1rm(x.w, x.r)), 0);
    const f = x => (x.w > 0 ? fW(x.w) : '—') + '×' + fmtN(x.r);
    const same1 = rows.every(x => x.w === rows[0].w && x.r === rows[0].r);
    const txt = same1 ? (rows.length > 1 ? rows.length + ' × ' : '') + (rows[0].w > 0 ? fW(rows[0].w) : '—') + ' × ' + fmtN(rows[0].r) : rows.map(f).join(', ');
    const rr = rows.filter(x => x.rir != null).map(x => x.rir);
    const rir = rr.length ? (Math.min(...rr) === Math.max(...rr) ? 'RIR ' + rr[0] : 'RIR ' + Math.min(...rr) + '–' + Math.max(...rr)) : '';
    out.push({ key: k, disc: lg.discomfort === true || !!lg.sessionNote ? (String(lg.sessionNote || '').trim() || i18t("Discomfort")) : '', c, w, date, txt, rir, e1: e1 > 0 ? Math.round(e1 * 10) / 10 : null, ord: c * 10 + w });
  });
  impSessionsFor(st, curName).forEach((x, i) => {
    const rows = x.sets.filter(z => !z.wu);
    if (!rows.length) return;
    const same1 = rows.every(z => z.w === rows[0].w && z.r === rows[0].r);
    const txt = same1 ? (rows.length > 1 ? rows.length + ' × ' : '') + (rows[0].w > 0 ? fW(rows[0].w) : '—') + ' × ' + fmtN(rows[0].r) : rows.map(z => (z.w > 0 ? fW(z.w) : '—') + '×' + fmtN(z.r)).join(', ');
    const e1 = rows.filter(z => z.w > 0 && z.r > 0).reduce((m, z) => Math.max(m, e1rm(z.w, z.r)), 0);
    out.push({ key: 'imp' + i, disc: '', c: 0, w: 0, imp: true, date: x.date, txt, rir: '', e1: e1 > 0 ? Math.round(e1 * 10) / 10 : null, ord: -1 });
  });
  out.sort((a, b) => (a.date === b.date ? b.ord - a.ord : (a.date < b.date ? 1 : -1)));
  return out.slice(0, 5);
}
function HistPanel({ items, open, onClose, name, extra }) {
  const dt = d => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }); };
  return (
    <div className={'hist' + (open ? ' open' : '')} aria-hidden={!open}>
      <div className="hist-in">
        <div role="region" aria-label={i18t("History: ") + name} onClick={open && onClose ? (ev => tapClose(ev, onClose)) : undefined} className="mt-2" style={{ background: 'var(--bg-control)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-subtle)', padding: '8px 12px' }}>
          <div className="flex items-center justify-between" style={{ minHeight: 28 }}>
            <span className="text-[12px] font-medium t-mut">{i18t("Recent workouts")}</span>
            <button aria-label={i18t("Close history")} tabIndex={open ? 0 : -1} onClick={onClose} className="w-8 h-8 -me-2 flex items-center justify-center t-mut" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={16} /></button>
          </div>
          {items.length === 0 ? <div className="text-[13px] t-mut pb-1.5">{i18t("No past workouts with this exercise yet")}</div> : (
            <div>
              {items.map((it, i) => (
                <div key={it.key} className="grid items-baseline gap-3 py-2" style={{ gridTemplateColumns: '64px minmax(0,1fr) auto', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div className="leading-tight"><div className="text-[13px] t-sec num">{dt(it.date) || '—'}</div><div className="text-[12px] t-mut num">{it.imp ? i18t("import") : i18t("C") + it.c + i18t("·W") + it.w}</div></div>
                  <div className="text-[13px] t-pri num min-w-0" style={{ fontVariantNumeric: 'tabular-nums' }}>{it.txt}{it.rir && <span className="t-mut"> · {it.rir}</span>}</div>
                  <div className="num text-[14px] font-semibold text-end" style={{ color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>{it.e1 != null ? <>{fW(it.e1)}<span className="u">{wLab()}</span></> : <span className="t-mut">—</span>}</div>
                  {it.disc && <div className="text-[12px] t-mut flex items-center gap-1.5" style={{ gridColumn: '1 / -1' }}><Icon n="warn" size={12} />{it.disc}</div>}
                </div>
              ))}
            </div>
          )}
          {extra}
        </div>
      </div>
    </div>
  );
}
const histBtnStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', font: 'inherit', color: 'inherit', background: 'none', border: 0, padding: 0, textAlign: 'start', minHeight: 40 };

/* Первый подход: подсказка из трёх шагов для нового пользователя */
const COACH = { seen: false };
const anyDoneEver = st => { try { return Object.keys(st.logs || {}).some(k => ((st.logs[k] && st.logs[k].sets) || []).some(x => x && x.done)); } catch (e) { return false; } };
/* ---------- Сохранение файлов: в Claude через downloads, на сайте (Vercel/GitHub Pages) через «Поделиться» или обычную загрузку ---------- */
const topLevel = () => { try { return window.top === window; } catch (e) { return false; } };
const localDownloads = {
  async save({ filename, data }) {
    const type = /\.json$/.test(filename) ? 'application/json' : /\.csv$/.test(filename) ? 'text/csv' : /\.ics$/.test(filename) ? 'text/calendar' : /\.png$/.test(filename) ? 'image/png' : 'application/octet-stream';
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    try {
      const file = new window.File([blob], filename, { type: blob.type || type });
      if (isIOS() && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return { status: 'shared' }; }
        catch (e) { if (e && e.name === 'AbortError') { const er = new Error('declined'); er.code = 'declined'; throw er; } }
      }
    } catch (e) { if (e && e.code === 'declined') throw e; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    return { status: 'saved' };
  },
};
function getDownloads() {
  const fallback = () => (topLevel() ? localDownloads : null);
  try {
    if (window.claude && window.claude.use) return window.claude.use('downloads').then(d => d || fallback()).catch(() => fallback());
  } catch (e) {}
  return Promise.resolve(fallback());
}
const isIOS = () => { try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } };
const isStandalone = () => { try { return navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); } catch (e) { return false; } };
const SAFE_KEY = 'smart-training-diary-safety';
const readSafe = () => { try { const v = JSON.parse(localStorage.getItem(SAFE_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
const entriesTotal = state => (state.cardio || []).length + (state.body || []).length + (state.girth || []).length + countWorkouts(state);
function backupState(state, bk) {
  const n = entriesTotal(state);
  const days = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const due = bk ? (days >= 14 || n - bk.count >= 5) : n >= 5;
  return { n, days, due, fresh: n - (bk ? bk.count : 0) };
}
/* Что показать сверху «Дневника»: установка на экран «Домой» (iPhone в Safari) или напоминание о копии */
function safetyNeed(state, env) {
  const now = env.now || Date.now(), sn = env.snooze || {};
  const hasData = entriesTotal(state) > 0 || Object.values(state.logs || {}).some(l => ((l && l.sets) || []).some(x => x && x.done));
  if (env.ios && !env.standalone && env.top && hasData && !(sn.install > now)) return 'install';
  const b = backupState(state, env.bk);
  if (b.due && !(sn.backup > now)) return 'backup';
  return null;
}
function SafetyCard({ st, onChange }) {
  const [snooze, setSnooze] = useState(readSafe);
  const [bk, setBk] = useState(readBk);
  const [dl, setDl] = useState(null);
  const [steps, setSteps] = useState(false);
  const [msg, setMsg] = useState('');
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  useEffect(() => { let o = false; getDownloads().then(d => { if (!o) setDl(d); }).catch(() => {}); return () => { o = true; }; }, []);
  useEffect(() => { const f = () => setCanInstall(!!installBus.ev); installBus.subs.push(f); f(); return () => { installBus.subs = installBus.subs.filter(x => x !== f); }; }, []);
  const need = safetyNeed(st, { ios: isIOS(), standalone: isStandalone(), top: topLevel(), bk, snooze });
  const androidInstall = !need && canInstall && !isStandalone() && !(snooze.install > Date.now()) && entriesTotal(st) > 0;
  if (!need && !androidInstall) return null;
  const later = k => { const v = { ...readSafe(), [k]: Date.now() + 7 * 86400000 }; try { localStorage.setItem(SAFE_KEY, JSON.stringify(v)); } catch (e) {} setSnooze(v); if (onChange) onChange(); };
  const saveCopy = async () => {
    if (!dl) { setMsg(i18t("Saving files isn't available here. Use More → Backup.")); return; }
    const text = JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
    try {
      const r = await dl.save({ filename: 'gymotryad-backup-' + today() + '.json', data: text });
      const at = Date.now(), count = entriesTotal(st);
      try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) {}
      setBk({ at, count });
      if (onChange) onChange();
      notify(r && r.status === 'shared' ? i18t("Backup shared") : i18t("Backup saved"));
    } catch (e) { setMsg(e && e.code === 'declined' ? i18t("Save cancelled") : i18t("Couldn't save the file here")); }
  };
  const doInstall = async () => { const ev = installBus.ev; if (!ev) return; try { await ev.prompt(); await ev.userChoice; } catch (e) {} installBus.ev = null; setCanInstall(false); };
  const b = backupState(st, bk);
  const icon = <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={need === 'backup' ? 'download' : 'warn'} size={17} /></span>;
  if (need === 'install') return (
    <section className={cardCls + " p-4"} style={{ border: '1px solid var(--border-accent)' }} aria-label={i18t("Protect your workouts")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Protect your workouts")}</h2>
        <p className="text-[13px] t-sec leading-snug mt-0.5">{i18t("Safari may delete a website's data if you don't open it for 7 days. Add GymOtrYAd to the Home Screen: there your records are kept reliably.")}</p>
      </div></div>
      <div className={'fold' + (steps ? ' open' : '')} aria-hidden={!steps}><div className="fold-in"><ol className="mt-3 space-y-2">
        {[
          [i18t("Save a backup first: the Home Screen app has its own storage."), <button key="b" onClick={saveCopy} className="mt-1.5 h-9 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={btnSoft}><Icon n="download" size={15} />{i18t("Save backup")}</button>],
          [i18t("Tap Share at the bottom of Safari."), null],
          [i18t("Choose «Add to Home Screen»."), null],
          [i18t("Open GymOtrYAd from the icon and load the copy: More → Backup → Load from file."), null],
        ].map(([t, extra], i) => <li key={i} className="flex gap-2.5"><span className="shrink-0 w-6 h-6 rounded-full text-[12px] font-bold num flex items-center justify-center" style={{ background: 'var(--bg-control)', color: 'var(--accent)' }}>{i + 1}</span><div className="min-w-0 text-[13px] leading-snug pt-0.5">{t}{extra}</div></li>)}
      </ol></div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => setSteps(v => !v)} aria-expanded={steps} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{steps ? i18t("Hide steps") : i18t("How to install")}</button>
        <button onClick={() => later('install')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </section>
  );
  if (androidInstall) return (
    <section className={cardCls + " p-4"} aria-label={i18t("Install GymOtrYAd")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Install GymOtrYAd")}</h2>
        <p className="text-[13px] t-sec leading-snug mt-0.5">{i18t("As an app it opens faster, works offline and keeps your data more reliably.")}</p>
      </div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={doInstall} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Install")}</button>
        <button onClick={() => later('install')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
    </section>
  );
  return (
    <section className={cardCls + " p-4"} aria-label={i18t("Time to save a backup")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Time to save a backup")}</h2>
        <p className="text-[13px] t-sec leading-snug mt-0.5 num">{!bk ? i18t("{{n}} entries and no backup yet. One file keeps everything safe if the phone is lost or reset.", { n: b.n }) : b.days >= 14 ? i18t("Last backup was {{d}} days ago.", { d: b.days }) : i18t("New entries since the last backup: {{n}}.", { n: b.fresh })}</p>
      </div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={saveCopy} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnPri}><Icon n="download" size={16} />{i18t("Save backup")}</button>
        <button onClick={() => later('backup')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </section>
  );
}

/* Первое знакомство: объясняем, почему включён простой режим и как открыть всё */
function SimpleIntro({ st, setSt }) {
  const done = lv => { setSt(p => ({ ...p, simpleNote: 1, ...(lv ? { level: lv } : {}) })); if (lv === 'pro') notify(i18t("Advanced mode on")); };
  return (
    <section className={cardCls + " p-4"} style={{ border: '1px solid var(--border-accent)' }} aria-label={i18t("Simple mode is on")}>
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="sliders" size={17} /></span>
        <div className="flex-1 min-w-0">
          <h2 className="text-[16px] font-semibold">{i18t("Simple mode is on")}</h2>
          <p className="text-[13px] t-sec leading-snug mt-0.5">{i18t("We start with the essentials on purpose: diary, program, history and records. That way nothing distracts you in the first weeks and the app doesn't feel chaotic.")}</p>
          <p className="text-[13px] t-sec leading-snug mt-1.5">{i18t("When you're comfortable, planning, periodization, recovery and detailed analytics open with one tap: here or in More → App mode.")}</p>
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => done()} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Got it")}</button>
        <button onClick={() => done('pro')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)]" style={tapStyle}>{i18t("Open everything")}</button>
      </div>
    </section>
  );
}

function FirstSetCoach({ st, setSt, working }) {
  const coach = (st.coach && typeof st.coach === 'object') ? st.coach : {};
  if (coach.first) return null;
  const done = anyDoneEver(st);
  if (!done) COACH.seen = true;
  if (done && !COACH.seen) return null;
  const close = v => setSt(p => ({ ...p, coach: { ...((p.coach && typeof p.coach === 'object') ? p.coach : {}), first: v } }));
  const steps = [
    [i18t("Check the weight and reps"), i18t("Gray numbers are suggestions. Keep them or type your own."), working || done],
    [i18t("Tap «Start» at the bottom"), i18t("Do the set. The timer counts how long it takes."), working || done],
    [i18t("Tap the check when you finish"), i18t("Rest starts counting by itself."), done],
  ];
  if (done) return (
    <section className={cardCls + " p-4 enter"} role="status" style={{ borderColor: 'var(--border-accent)', backgroundImage: 'linear-gradient(180deg, var(--accent-soft), transparent 160px)' }}>
      <div className="flex items-start gap-3">
        <span className="pop shrink-0 w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)', color: 'var(--on-accent)', boxShadow: '0 6px 18px var(--glow-accent)' }}><Icon n="check" size={22} sw={3} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold">{i18t("First set logged!")}</h2>
          <p className="text-[14px] t-sec mt-1 leading-snug">{i18t("Keep going the same way. After a few workouts the app starts suggesting weights and shows your progress in Analytics.")}</p>
        </div>
      </div>
      <button onClick={() => close('done')} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[15px] font-semibold" style={btnPri}>{i18t("Got it")}</button>
    </section>
  );
  return (
    <section className={cardCls + " p-4"} aria-labelledby="coach-h">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>{i18t("First workout")}</div>
          <h2 id="coach-h" className="text-[17px] font-semibold mt-0.5">{i18t("How to log a set")}</h2>
        </div>
        <button onClick={() => close('dismissed')} aria-label={i18t("Hide tips")} className="shrink-0 w-9 h-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={16} /></button>
      </div>
      <ol className="mt-3 space-y-2.5">
        {steps.map(([t, d, ok], i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center num text-[13px] font-bold" style={ok ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--bg-control)', color: 'var(--text-secondary)' }} aria-hidden="true">{ok ? <Icon n="check" size={14} sw={3} /> : i + 1}</span>
            <span className="min-w-0"><span className="block text-[15px] font-semibold" style={ok ? { color: 'var(--text-secondary)' } : undefined}>{t}</span><span className="block text-[13px] t-sec leading-snug">{d}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* Стартовый вес: для упражнения без истории спрашиваем рабочий вес и заполняем разминку и рабочие подходы */
function StartWeight({ step, onFill, onSkip, initial }) {
  const [v, setV] = useState(initial > 0 ? String(fW(initial)) : '');
  const [help, setHelp] = useState(false);
  const kg = parseWeightInput(v, wUnit());
  return (
    <div className="mt-3 p-3.5 rounded-[var(--radius-control)]" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-accent)' }}>
      <div className="text-[15px] font-semibold">{i18t("What weight do you usually use here?")}</div>
      <div className="text-[13px] t-sec mt-0.5 leading-snug">{i18t("We'll fill in the working sets and work out the warm-up.")}</div>
      <div className="flex gap-2 mt-2.5">
        <label className="relative flex-1 min-w-0">
          <span className="sr-only">{i18t("Working weight")}</span>
          <input inputMode="decimal" value={v} onFocus={selAll} onChange={e => setV(cleanW(e.target.value).slice(0, 6))} onKeyDown={e => { if (e.key === 'Enter' && kg > 0) onFill(kg); }} placeholder={i18t("e.g. 40")} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] ps-3 pe-10 text-[16px] font-semibold num" />
          <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[13px] t-sec">{wLab()}</span>
        </label>
        <button disabled={!(kg > 0)} onClick={() => onFill(kg)} className="shrink-0 h-11 px-4 rounded-[var(--radius-control)] text-[15px] font-semibold" style={btnPri}>{i18t("Fill in")}</button>
      </div>
      <div className="flex items-center justify-between gap-3 mt-2">
        <button onClick={() => setHelp(h => !h)} aria-expanded={help} className="h-9 text-[13px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>{i18t("Not sure where to start?")}</button>
        <button onClick={onSkip} className="h-9 text-[13px] font-semibold t-sec" style={tapStyle}>{i18t("Skip")}</button>
      </div>
      {help && <p className="text-[13px] t-sec leading-snug">{i18t("Pick a light weight you can lift 15 times with clean form: an empty bar (20 kg), light dumbbells or the lightest stack on the machine. If the last reps feel easy, add {{s}} next time. The app will then suggest weights by itself.", { s: fW(step) + ' ' + wLab() })}</p>}
    </div>
  );
}

/* ---------- Готовность к тренировке и облегчённый режим ---------- */
const firstNum = t => { const m = String(t || '').replace(',', '.').match(/\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : null; };
function readinessSignals(st, T) {
  const out = [];
  const y = addDays(T, -1);
  const rd = st.ready && st.ready[T];
  if (rd && rd.sleep === 'bad') out.push({ id: 'sleep', strong: true, text: i18t("You marked poor sleep today") });
  if (rd && rd.energy === 'low') out.push({ id: 'energy', strong: true, text: i18t("You marked high fatigue today") });
  (st.notes || []).filter(n => n && (n.date === T || n.date === y)).forEach(n => {
    const v = firstNum(n.amount || n.text);
    if (n.tag === 'sleep' && v != null && v > 0 && v < 6 && !out.some(o => o.id === 'sleepNote')) out.push({ id: 'sleepNote', strong: v < 5, text: i18t("Short sleep in Off-gym: {{h}} h", { h: fmtN(v) }) });
    if (n.tag === 'feel' && v != null && v >= 1 && v <= 4 && !out.some(o => o.id === 'feelNote')) out.push({ id: 'feelNote', strong: v <= 3, text: i18t("Low well-being in Off-gym: {{v}}/10", { v: fmtN(v) }) });
  });
  const ck = Object.values(st.checkins || {}).filter(c => c && c.date && c.date >= addDays(T, -2) && c.date <= T && typeof c.wellbeing === 'number').sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  if (ck && ck.wellbeing <= 2) out.push({ id: 'checkin', strong: false, text: i18t("You felt drained after the last workout") });
  try { const dc = deloadCheck(st, T); if (dc && dc.level === 'high' && !dc.current) out.push({ id: 'fatigue', strong: false, text: i18t("Fatigue has been building up in recent workouts") }); } catch (e) {}
  return out;
}
const lightKey = st => st.cycle + '|' + st.week + '|' + st.day;
const lightOf = st => (st.lightDay && st.lightDay[lightKey(st)]) || null;
/* облегчение: −10% к рабочим весам или −1 рабочий подход; логи помечаются, чтобы прогрессия не считала этот день ориентиром */
function applyLight(p, mode, why) {
  const day = p.program.find(d => d.id === p.day);
  if (!day) return p;
  const logs = { ...p.logs };
  day.exercises.forEach(e => {
    const k = lk(p.cycle, p.week, e.id);
    const lg = logs[k] || {};
    let sets = getSets(p.logs, p.cycle, p.week, e.id);
    if (mode === 'w') sets = sets.map(x => (!x.wu && !x.done && num(x.w) > 0 ? { ...x, w: kgStr(Math.max(e.step || 2.5, roundStep(num(x.w) * 0.9, e.step))) } : x));
    if (mode === 's') {
      const work = sets.map((x, i) => ({ x, i })).filter(o => !o.x.wu);
      const lastOpen = work.filter(o => !o.x.done).pop();
      if (work.length >= 2 && lastOpen) sets = sets.filter((_, i) => i !== lastOpen.i);
    }
    logs[k] = { ...lg, sets, light: mode };
  });
  return { ...p, logs, lightDay: { ...(p.lightDay || {}), [lightKey(p)]: { mode, date: today(), why: (why || []).slice(0, 4) } } };
}
function clearLight(p) {
  const day = p.program.find(d => d.id === p.day);
  const logs = { ...p.logs };
  (day ? day.exercises : []).forEach(e => { const k = lk(p.cycle, p.week, e.id); if (logs[k] && logs[k].light) { const { light, ...rest } = logs[k]; logs[k] = rest; } });
  const ld = { ...(p.lightDay || {}) }; delete ld[lightKey(p)];
  return { ...p, logs, lightDay: ld };
}
function ReadinessCard({ st, setSt, started }) {
  const T = today();
  const rd = (st.ready && st.ready[T]) || null;
  const light = lightOf(st);
  const sig = readinessSignals(st, T);
  const skipped = st.lightSkip === T + '|' + lightKey(st);
  const setRd = patch => setSt(p => ({ ...p, ready: { ...Object.fromEntries(Object.entries(p.ready || {}).filter(([d]) => d >= addDays(T, -30))), [T]: { ...((p.ready || {})[T] || {}), ...patch } } }));
  const chip = (on, label, onClick) => <button role="radio" aria-checked={on} onClick={onClick} className={'flex-1 h-10 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (on ? 'seg-on' : 't-sec')} style={tapStyle}>{label}</button>;
  if (light) return (
    <section className={cardCls + " p-4"} style={{ borderColor: 'var(--border-accent)' }} role="status">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="moon" size={18} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-semibold">{i18t("Light workout today")}</h2>
          <p className="text-[13px] t-sec leading-snug mt-0.5">{light.mode === 'w' ? i18t("Working weights are 10% lower. Keep the technique clean and stop 2–3 reps short of failure.") : i18t("One working set less in each exercise. Keep the weights and leave 2–3 reps in reserve.")}</p>
          <p className="text-[12px] t-mut leading-snug mt-1">{i18t("This workout won't lower your progression: next time suggestions are based on your normal sessions.")}</p>
        </div>
      </div>
      {!started && <button onClick={() => { undoable(i18t("Normal workout restored")); setSt(p => clearLight(p)); }} className="mt-3 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Back to the normal workout")}</button>}
    </section>
  );
  if (started) return null;
  if (sig.length && !skipped) return (
    <section className={cardCls + " p-4"} style={{ borderColor: 'var(--border-accent)', backgroundImage: 'linear-gradient(180deg, var(--accent-soft), transparent 150px)' }}>
      <div className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>{i18t("Smart adaptation")}</div>
      <h2 className="text-[17px] font-semibold mt-0.5">{i18t("Go lighter today?")}</h2>
      <ul className="mt-2 space-y-1">{sig.map(x => <li key={x.id} className="flex items-start gap-2 text-[13px] t-sec"><span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: x.strong ? 'var(--accent)' : 'var(--accent-mid)' }} />{x.text}</li>)}</ul>
      <p className="text-[13px] leading-snug mt-2">{i18t("A lighter session keeps the habit and the training stimulus without loading your nervous system further.")}</p>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={() => { setSt(p => applyLight(p, 'w', sig.map(x => x.id))); notify(i18t("Light mode: weights −10%")); }} className="h-12 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("−10% weight")}</button>
        <button onClick={() => { setSt(p => applyLight(p, 's', sig.map(x => x.id))); notify(i18t("Light mode: one set less")); }} className="h-12 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{i18t("−1 set")}</button>
      </div>
      <button onClick={() => setSt(p => ({ ...p, lightSkip: T + '|' + lightKey(p) }))} className="mt-2 w-full h-10 text-[14px] font-semibold t-sec" style={tapStyle}>{i18t("Train as planned")}</button>
    </section>
  );
  if (rd && rd.sleep && rd.energy) return null;
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-[16px] font-semibold">{i18t("How are you today?")}</h2><div className="text-[12px] t-sec mt-0.5">{i18t("Two taps. If you're tired, the app will offer a lighter session.")}</div></div>
        <button onClick={() => setRd({ sleep: (rd && rd.sleep) || 'ok', energy: (rd && rd.energy) || 'ok' })} aria-label={i18t("Skip")} className="shrink-0 w-8 h-8 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={14} /></button>
      </div>
      <div className="mt-3 text-[13px] font-medium t-sec mb-1">{i18t("Sleep")}</div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Sleep")}>
        {chip(rd && rd.sleep === 'bad', i18t("Poor"), () => setRd({ sleep: 'bad' }))}{chip(rd && rd.sleep === 'ok', i18t("Normal"), () => setRd({ sleep: 'ok' }))}{chip(rd && rd.sleep === 'good', i18t("Good"), () => setRd({ sleep: 'good' }))}
      </div>
      <div className="mt-2.5 text-[13px] font-medium t-sec mb-1">{i18t("Energy")}</div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Energy")}>
        {chip(rd && rd.energy === 'low', i18t("Tired"), () => setRd({ energy: 'low' }))}{chip(rd && rd.energy === 'ok', i18t("Normal"), () => setRd({ energy: 'ok' }))}{chip(rd && rd.energy === 'high', i18t("Fresh"), () => setRd({ energy: 'high' }))}
      </div>
    </section>
  );
}

/* ---------- Подсказки на главном экране: одна за раз, по важности ---------- */
function safetyShown(state) {
  try {
    const env = { ios: isIOS(), standalone: isStandalone(), top: topLevel(), bk: readBk(), snooze: readSafe() };
    if (safetyNeed(state, env)) return true;
    return !!installBus.ev && !env.standalone && !(env.snooze.install > Date.now()) && entriesTotal(state) > 0;
  } catch (e) { return false; }
}
function todayHints(state, ctx) {
  const out = [];
  if (isSimple(state) && !state.simpleNote && !ctx.working && !ctx.mk) out.push('simple');
  const coach = (state.coach && typeof state.coach === 'object') ? state.coach : {};
  if (!coach.first && (!anyDoneEver(state) || COACH.seen)) out.push('coach');
  if (!ctx.mk && !lightOf(state) && !ctx.started && !isSimple(state)) {
    const T = today(), rd = (state.ready && state.ready[T]) || null;
    const sig = readinessSignals(state, T), skipped = state.lightSkip === T + '|' + lightKey(state);
    if ((sig.length && !skipped) || !(rd && rd.sleep && rd.energy)) out.push('ready');
  }
  const chk = (ctx.started || isSimple(state)) ? { current: true } : deloadCheck(state, today());
  if (!isSimple(state) && !chk.current && !(WEEKS[state.week - 1] && WEEKS[state.week - 1].type === 'deload') && (chk.level === 'suggest' || chk.level === 'high') && !chk.suppress && !chk.skipped) out.push('deload');
  if (!ctx.mk && !ctx.working && safetyShown(state)) out.push('safety');
  return out;
}

function LogTab({ st, setSt, sw, cyc, last, setLast }) {
  const wk = WEEKS[st.week - 1];
  const dayFull = st.program.find(d => d.id === st.day) || st.program[0];
  const mkCand = st.mkActive && Array.isArray(st.makeups) ? st.makeups.find(m => m.id === st.mkActive && !m.done) : null;
  const mk = mkCand && mkCand.c === st.cycle && mkCand.w === st.week && mkCand.dayId === dayFull.id ? mkCand : null;
  const day = mk ? { ...dayFull, exercises: dayFull.exercises.filter(e => mk.items.some(it => it.id === e.id)), name: mk.title } : dayFull;
  const [menu, setMenu] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const [hintI, setHintI] = useState(0);
  const [nextInfo, setNextInfo] = useState(null);
  const [, setHintTick] = useState(0);
  const [noteOpen, setNoteOpen] = useState({});
  const [moreOpen, setMoreOpen] = useState({});
  const [startSkip, setStartSkip] = useState({});
  const [techOpen, setTechOpen] = useState({});
  const fillStart = (e, kg) => { let wi = 0; updateSets(e.id, a => a.map(x => { if (x.done || num(x.w) > 0) { if (x.wu) wi++; return x; } if (x.wu) { const f = wi++ === 0 ? 0.5 : 0.75; return { ...x, w: kgStr(Math.max(e.step || 2.5, roundStep(kg * f, e.step))) }; } return { ...x, w: kgStr(kg) }; })); notify(i18t("Weights filled in. Adjust any set if needed.")); };
  const [col, setCol] = useState({});
  const [planOpen, setPlanOpen] = useState({});
  const [focus, setFocus] = useState(null);
  const [histOpen, setHistOpen] = useState({});
  const seenTick = useRef(cyc.tick);
  useEffect(() => {
    if (cyc.tick === seenTick.current) return;
    seenTick.current = cyc.tick;
    const t = cyc.target;
    if (!t) return;
    if (focus && focus !== t.id) setFocus(t.id);
    setTimeout(() => {
      try {
        const el = document.getElementById(focus ? 'fmain-' + t.i : 'main-' + t.id + '-' + t.i);
        const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      } catch (e) {}
    }, 90);
  }, [cyc.tick]);
  const toggleHist = id => setHistOpen(o => ({ ...o, [id]: !o[id] }));
  const [subOpen, setSubOpen] = useState(null);
  const [summary, setSummary] = useState(false);
  /* Тренировка закончена: отдых больше не считается */
  const stopRest = () => { try { sw.reset(); cyc.clear(); } catch (e) {} setLast(null); };
  useEffect(() => { if (summary) stopRest(); }, [summary]);
  const [fin, setFin] = useState(null);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const cardRefs = useRef({});

  const updateSets = (id, fn) => setSt(p => {
    const k = lk(p.cycle, p.week, id);
    const cur = (p.logs[k] && p.logs[k].sets) || defaultSets();
    return { ...p, logs: { ...p.logs, [k]: { ...(p.logs[k] || {}), sets: fn(cur) } } };
  });
  const setMeta = (id, patch) => setSt(p => {
    const k = lk(p.cycle, p.week, id), cur = p.logs[k] || { sets: defaultSets() };
    return { ...p, logs: { ...p.logs, [k]: { ...cur, sets: cur.sets || defaultSets(), ...patch } } };
  });
  const metaOf = id => { const lg = st.logs[lk(st.cycle, st.week, id)] || {}; return { on: lg.discomfort === true, text: typeof lg.sessionNote === 'string' ? lg.sessionNote : '' }; };
  const toggleDisc = id => { const m = metaOf(id); setMeta(id, m.on ? { discomfort: false, sessionNote: '' } : { discomfort: true }); };
  const setField = (id, i, patch) => updateSets(id, sets => sets.map((s, j) => j === i ? { ...s, ...patch } : s));
  /* отдых до подхода: секундомер с конца прошлого подхода этой тренировки; у первого подхода дня и при простое больше часа отдыха нет */
  const restFor = () => {
    const any = day.exercises.some(x2 => getSets(st.logs, st.cycle, st.week, x2.id).some(x => x.done));
    return any && sw.sec > 0 && sw.sec <= 3600 ? sw.sec : null;
  };
  /* суперсеты: круг подходов, переход внутри круга пишется отдельно от отдыха между кругами */
  const ssEditable = !mkCand;
  const ssEdit = fn => setSt(p => ({ ...p, program: p.program.map(d => d.id !== day.id ? d : { ...d, exercises: fn(d.exercises) }) }));
  const saveSub = (e, name, mus, quiet) => {
    const r = subAdd(e.subs, name, mus);
    if (!r.ok) { if (r.why === 'max') notify(i18t("Up to {{n}} saved swaps per exercise", { n: SUB_MAX })); else if (r.why === 'dup' && !quiet) notify(i18t("Already saved")); return; }
    ssEdit(exs => exs.map(x => x.id === e.id ? { ...x, subs: r.subs } : x));
    if (!quiet) notify(i18t("Swap saved: {{name}}", { name: String(name).trim() }));
  };
  const forgetSub = (e, name) => { ssEdit(exs => exs.map(x => { if (x.id !== e.id) return x; const ns = subDel(x.subs, name), { subs: _s, ...r } = x; return ns.length ? { ...r, subs: ns } : r; })); notify(i18t("Swap removed: {{name}}", { name })); };
  const ssLinkHere = id => {
    const r = ssLinkNext(day.exercises, id);
    if (!r.ok) { notify(r.why === 'max' ? i18t("A superset holds up to 3 exercises") : i18t("Nothing to link with")); return; }
    ssEdit(() => r.exs); notify(i18t("Superset created: sets alternate"));
  };
  const ssUnlinkHere = id => { ssEdit(a => ssUnlink(a, id)); notify(i18t("Superset removed")); };
  const ssTrans = (id, i) => {
    const run = ssRunOf(day.exercises, id);
    if (!run) return false;
    const p = run.findIndex(x => x.id === id);
    if (p < 1) return false;
    const ps = getSets(st.logs, st.cycle, st.week, run[p - 1].id);
    return !!(ps[i] && ps[i].done);
  };
  const ssNext = (exercise, i) => {
    const run = ssRunOf(day.exercises, exercise.id);
    return run ? ssNextCell(run, exercise.id, i, x => getSets(st.logs, st.cycle, st.week, x.id)) : null;
  };
  const toggleDone = (exercise, i, extra) => {
    const sets = getSets(st.logs, st.cycle, st.week, exercise.id);
    const s = sets[i];
    const becoming = !s.done;
    const ent0 = st.logs[lk(st.cycle, st.week, exercise.id)];
    const sug = ent0 && ent0.sub ? null : sugFor(st, exercise);
    const prevWork = sets.slice(0, i).filter(x => !x.wu && x.w !== '').pop();
    const rc = warmRec(sets, sug, i, exercise.step, lastWorkW(st.logs, exercise.id));
    const adj = lowRepAdjust(sets, i, exercise.step, wk.lo, wUnit());
    const fill = num(s.w) > 0 ? s.w : (s.wu ? (rc.w > 0 ? String(rc.w).replace('.', ',') : '') : adj != null ? String(adj).replace('.', ',') : (prevWork ? prevWork.w : (sug ? String(sug.next).replace('.', ',') : (lastWorkW(st.logs, exercise.id) > 0 ? String(dlW(st, exercise, lastWorkW(st.logs, exercise.id))).replace('.', ',') : ''))));
    const rest = extra && 'restSoFar' in extra ? extra.restSoFar : restFor();
    const tr = becoming && ssTrans(exercise.id, i);
    const wdPatch = extra && extra.workDuration != null ? { workDuration: extra.workDuration } : {};
    if (becoming && !s.wu) {
      try {
        const w0 = num(fill), r0 = num(s.r === '' ? (sug ? sug.reps : wk.hi) : s.r);
        if (w0 > 0 && r0 > 0) {
          const key0 = lk(st.cycle, st.week, exercise.id);
          let prev = Math.max(bestE1Before(st.logs, exercise.id, key0), impBestE1(st, exercise.name));
          sets.forEach((x, j) => { if (j !== i && x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0) prev = Math.max(prev, e1rm(num(x.w), num(x.r))); });
          const e0 = e1rm(w0, r0);
          if (prev > 0 && e0 > prev + 0.01) setTimeout(() => { notify(i18t("New record! e1RM {{v}} {{u}} (+{{d}} {{u}})", { v: fW(e0), u: wLab(), d: fW(e0 - prev) })); try { if (navigator.vibrate) navigator.vibrate([20, 60, 20, 60, 40]); } catch (err) {} }, 250);
        }
      } catch (err) {}
    }
    updateSets(exercise.id, arr => arr.map((x, j) => j === i ? (becoming ? { ...x, ...wdPatch, done: true, w: fill, r: (x.wu && x.r === '' && fill !== '') ? String(rc.r) : (!x.wu && x.r === '') ? String(sug ? sug.reps : wk.hi) : x.r, d: today(), t: Date.now(), rest: tr ? null : rest, trans: tr ? rest : undefined } : { ...x, done: false, rest: null, trans: undefined, workDuration: undefined }) : x));
    let ended = false;
    if (becoming) {
      const will = day.exercises.every(x2 => { const ss0 = x2.id === exercise.id ? sets.map((x, j) => j === i ? { ...x, done: true } : x) : getSets(st.logs, st.cycle, st.week, x2.id); const w2 = ss0.filter(x => !x.wu); return w2.length > 0 && w2.every(x => x.done); });
      if (will) { ended = true; setTimeout(() => setSummary(true), 350); }
    }
    if (becoming) { if (ended) { sw.reset(); setLast(null); } else { sw.restart(); setLast({ id: exercise.id, i }); } try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) {} } else if (last && last.id === exercise.id && last.i === i) setLast(null);
  };
  const nextTarget = (exercise, i) => {
    const ssT = ssNext(exercise, i);
    if (ssT) return ssT;
    const exs = day.exercises, start = Math.max(0, exs.findIndex(x => x.id === exercise.id));
    for (let k = 0; k < exs.length; k++) {
      const ex2 = exs[(start + k) % exs.length], ss = getSets(st.logs, st.cycle, st.week, ex2.id);
      for (let j = 0; j < ss.length; j++) if (!(ex2.id === exercise.id && j === i) && !ss[j].done) return { id: ex2.id, i: j };
    }
    return null;
  };
  const buzz = pat => { try { if (navigator.vibrate) navigator.vibrate(pat); } catch (e) {} };
  const mainAction = (exercise, i) => {
    if (cyc.phase === 'work' && cyc.ex === exercise.id && cyc.i === i) {
      buzz([14, 60, 14]);
      const tgt = nextTarget(exercise, i), run = ssRunOf(day.exercises, exercise.id);
      const trans = !!(tgt && run && tgt.id !== exercise.id && tgt.i === i && run.findIndex(x => x.id === tgt.id) > run.findIndex(x => x.id === exercise.id));
      const dur = cyc.finishWork(tgt, trans);
      toggleDone(exercise, i, { workDuration: dur, restSoFar: cyc.restSoFar });
    } else {
      buzz(10);
      const rs = restFor();
      if (rs == null) sw.reset();
      cyc.startWork(exercise.id, i, rs);
    }
  };
  const mainBtn = (exercise, i, sz, fm) => {
    const working = cyc.phase === 'work' && cyc.ex === exercise.id && cyc.i === i;
    return (
      <button id={fm ? 'fmain-' + i : 'main-' + exercise.id + '-' + i} aria-label={working ? i18t("Finish set") : i18t("Start set")} onClick={() => mainAction(exercise, i)} className={sz + ' rounded-full flex items-center justify-center border-2'} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', background: working ? ACCENT : 'transparent', borderColor: working ? ACCENT : 'var(--border-accent)', color: working ? 'var(--on-accent)' : ACCENT }}>
        {working ? <span className="pop flex"><Icon n="check" size={fm ? 26 : 24} sw={3} /></span> : <Icon n="play" size={fm ? 22 : 19} />}
      </button>
    );
  };
  const addSet = id => updateSets(id, a => { FRESH.k = id + ':' + a.length; FRESH.t = Date.now(); return [...a, { w: a.length && !a[a.length - 1].wu ? a[a.length - 1].w : '', r: '', rir: 2, done: false, d: null, wu: false }]; });
  const delSet = id => undoable(i18t("Set removed")) || updateSets(id, a => a.filter(x => !x.wu).length > 1 && !a[a.length - 1].wu ? a.slice(0, -1) : a);
  const editNote = (id, note) => setSt(p => ({ ...p, program: p.program.map(d => ({ ...d, exercises: d.exercises.map(x => x.id === id ? { ...x, note } : x) })) }));

  /* Перетаскивание упражнений за иконку ≡ */
  const calcDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    const dy = d.y + window.scrollY - d.startY;
    const center = d.rects[d.id] + dy;
    const others = d.ids.filter(i => i !== d.id);
    const to = others.filter(i => d.rects[i] != null && d.rects[i] < center).length;
    d.to = to;
    setDrag(prev => (prev && prev.id === d.id && prev.dy === dy && prev.to === to) ? prev : { id: d.id, dy, to });
  };
  const startDrag = (ev, id) => {
    ev.preventDefault();
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (err) {}
    const ids = day.exercises.map(x => x.id);
    const rects = {};
    ids.forEach(i => { const el = cardRefs.current[i]; if (el) { const r = el.getBoundingClientRect(); rects[i] = r.top + window.scrollY + r.height / 2; } });
    const d = { id, ids, rects, startY: ev.pageY, y: ev.clientY, to: ids.indexOf(id), raf: 0 };
    dragRef.current = d;
    const tick = () => {
      if (dragRef.current !== d) return;
      if (d.y < 110) window.scrollBy(0, -12); else if (d.y > window.innerHeight - 170) window.scrollBy(0, 12);
      calcDrag();
      d.raf = requestAnimationFrame(tick);
    };
    calcDrag();
    d.raf = requestAnimationFrame(tick);
  };
  const moveDrag = ev => { const d = dragRef.current; if (!d) return; d.y = ev.clientY; calcDrag(); };
  const endDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    cancelAnimationFrame(d.raf);
    dragRef.current = null;
    const others = d.ids.filter(i => i !== d.id);
    const order = [...others.slice(0, d.to), d.id, ...others.slice(d.to)];
    if (order.join() !== d.ids.join()) {
      setSt(p => ({ ...p, program: p.program.map(x => x.id !== day.id ? x : { ...x, exercises: (() => { const inSub = new Set(order); let k = 0; return x.exercises.map(y => inSub.has(y.id) ? (x.exercises.find(z => z.id === order[k++]) || y) : y); })() }) }));
    }
    setDrag(null);
  };
  useEffect(() => () => { if (dragRef.current) cancelAnimationFrame(dragRef.current.raf); }, []);

  const applySub = (e, name, mus) => { setSt(p => { const k = lk(p.cycle, p.week, e.id); const cur = p.logs[k] || {}; return { ...p, logs: { ...p.logs, [k]: { ...cur, sets: cur.sets || defaultSets(), sub: { name, mus: mus || null } } } }; }); setSubOpen(null); notify(i18t("Swapped for today only: ") + name); };
  const restoreSub = e => { setSt(p => { const k = lk(p.cycle, p.week, e.id); const cur = { ...(p.logs[k] || {}) }; delete cur.sub; return { ...p, logs: { ...p.logs, [k]: cur } }; }); notify(i18t("Restored: ") + e.name); };
  const incompleteOf = () => {
    const out = [];
    day.exercises.forEach(e => {
      const ent = st.logs[lk(st.cycle, st.week, e.id)] || {};
      const ws = getSets(st.logs, st.cycle, st.week, e.id).filter(x => !x.wu);
      const pl = ws.length, dn = ws.filter(x => x.done).length;
      if (dn >= Math.min(pl, 4)) return;
      out.push({ id: e.id, name: ent.sub ? ent.sub.name : e.name, pl, dn, left: pl - dn });
    });
    return out;
  };
  const finishPress = () => { if (!day.exercises.some(e => getSets(st.logs, st.cycle, st.week, e.id).some(x => x.done))) { notify(i18t("Tick off at least one set to finish the workout")); return; } const l = incompleteOf(); if (l.length === 0) setSummary(true); else setFin(l); };
  const createMk = (list, date) => {
    const m = { id: uid(), date, c: st.cycle, w: st.week, dayId: dayFull.id, title: i18t("Make-up: ") + dayFull.name, items: list.map(x => ({ id: x.id, name: x.name, left: x.left })), created: Date.now(), done: false, doneAt: '' };
    setSt(p => ({ ...p, makeups: [...(Array.isArray(p.makeups) ? p.makeups : []), m] }));
    setFin(null); setSummary(true);
    notify(i18t("Make-up moved to ") + longDate(date));
  };
  const openMk = m => setSt(p => ({ ...p, cycle: m.c, week: m.w, day: m.dayId, mkActive: m.id }));
  const removeMk = id => { setSt(p => ({ ...p, makeups: (p.makeups || []).filter(m => m.id !== id), mkActive: p.mkActive === id ? null : p.mkActive })); undoable(i18t("Make-up deleted")); };
  const pendingMk = (Array.isArray(st.makeups) ? st.makeups : []).filter(m => !m.done && st.program.some(d => d.id === m.dayId)).sort((a, b) => a.date.localeCompare(b.date));
  const ckKey = mk ? 'mk:' + mk.id : st.cycle + '|' + st.week + '|' + day.id;
  const ci = (st.checkins && st.checkins[ckKey]) || null;
  const saveCheckin = (vals, skipped) => {
    setSt(p => {
      const nx = { ...p, checkins: { ...(p.checkins || {}), [ckKey]: { waterIntake: vals.waterIntake, workoutRating: vals.workoutRating, wellbeing: vals.wellbeing, skipped: !!skipped, date: today(), savedAt: Date.now() } } };
      if (mk) { nx.makeups = (p.makeups || []).map(m => m.id === mk.id ? { ...m, done: true, doneAt: today() } : m); nx.mkActive = null; }
      return nx;
    });
    setSummary(false);
    stopRest();
    notify(skipped ? i18t("Workout saved without survey") : i18t("Workout saved"));
    if (!mk) { const nx = nextPos(st); if (nx) { setSt(p => advanceTo(p, nx)); setNextInfo(nx); try { window.scrollTo(0, 0); } catch (e) {} } }
  };
  const buildSummary = () => {
    let ton = 0, t0 = Infinity, t1 = 0;
    const prs = [];
    day.exercises.forEach(ex => {
      const k = lk(st.cycle, st.week, ex.id), ent = st.logs[k] || {}, ss = (ent.sets || []).filter(x => x.done);
      ss.forEach(x => { ton += num(x.w) * num(x.r); if (x.t) { t0 = Math.min(t0, x.t); t1 = Math.max(t1, x.t); } });
      const curBest = Math.max(0, ...ss.filter(x => !x.wu && num(x.w) > 0 && num(x.r) > 0).map(x => e1rm(num(x.w), num(x.r))));
      if (ent.sub || curBest <= 0) return;
      let hist = 0;
      Object.keys(st.logs).forEach(k2 => { if (k2 === k) return; if (k2.split('|')[2] !== ex.id) return; const e2 = st.logs[k2]; if (!e2 || e2.sub) return; (e2.sets || []).forEach(x => { if (x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0) hist = Math.max(hist, e1rm(num(x.w), num(x.r))); }); });
      if (hist > 0 && curBest > hist) prs.push({ name: ex.name, e1: Math.round(curBest * 10) / 10, prev: Math.round(hist * 10) / 10 });
    });
    let prevTon = 0, prevCycle = 0;
    for (let pc = st.cycle - 1; pc >= 1 && !prevTon; pc--) {
      let tt = 0;
      day.exercises.forEach(ex => (((st.logs[lk(pc, st.week, ex.id)] || {}).sets) || []).forEach(x => { if (x.done) tt += num(x.w) * num(x.r); }));
      if (tt > 0) { prevTon = tt; prevCycle = pc; }
    }
    const mins = t1 > t0 ? Math.round((t1 - t0) / 60000) : 0;
    return { name: day.name, ton, prevTon, prevCycle, delta: !mk && prevTon > 0 ? ton - prevTon : null, mins, prs };
  };
  const copySummary = d => {
    const L = [RQ('Итог тренировки: ', 'Workout summary: ') + d.name + RQ(' (цикл ' + st.cycle + ', неделя ' + st.week + ')', ' (cycle ' + st.cycle + ', week ' + st.week + ')')];
    L.push(RQ('Длительность: ', 'Duration: ') + (d.mins > 0 ? d.mins + RQ(' мин', ' min') : RQ('нет данных', 'no data')) + RQ(' · тоннаж: ', ' · volume: ') + fmtKg(d.ton) + ' ' + wLab() + '');
    L.push(d.delta == null ? RQ('Сравнение: первая запись такой тренировки', 'Comparison: first record of this workout') : RQ('К циклу ', 'Vs cycle ') + d.prevCycle + ': ' + (d.delta >= 0 ? '+' : '−') + fmtKg(Math.abs(d.delta)) + ' ' + wLab() + '');
    day.exercises.forEach(ex => {
      const ent = st.logs[lk(st.cycle, st.week, ex.id)] || {};
      const ss = (ent.sets || []).filter(x => x.done && !x.wu);
      if (ss.length) L.push('- ' + (ent.sub ? ent.sub.name + RQ(' (замена вместо ', ' (swap for ') + ex.name + ')' : ex.name) + ': ' + ss.map(x => fW(num(x.w)) + '×' + fmtN(num(x.r)) + (typeof x.rir === 'number' ? ' (RIR ' + x.rir + ')' : '')).join(', '));
    });
    if (ci && !ci.skipped) {
      const parts = [];
      if (ci.waterIntake) parts.push(RQ('вода: ', 'water: ') + fmtWater(ci.waterIntake));
      if (ci.workoutRating) parts.push(RQ('оценка тренировки: ', 'workout rating: ') + ci.workoutRating + '/5');
      if (ci.wellbeing) parts.push(RQ('самочувствие: ', 'well-being: ') + ci.wellbeing + '/5 (' + WELL[ci.wellbeing - 1] + ')');
      if (parts.length) L.push(RQ('Опрос после тренировки: ', 'Post-workout survey: ') + parts.join(', '));
    }
    L.push(d.prs.length ? RQ('Новые рекорды e1RM: ', 'New e1RM records: ') + d.prs.map(r => r.name + ' ' + fW(r.e1) + ' ' + wLab() + RQ(' (было ', ' (was ') + fW(r.prev) + ')').join('; ') : RQ('Новых рекордов e1RM нет', 'No new e1RM records'));
    const text = L.join('\n');
    try { navigator.clipboard.writeText(text).then(() => notify(i18t("Summary copied")), () => notify(i18t("Couldn't copy the summary"))); } catch (err) { notify(i18t("Couldn't copy the summary")); }
  };
  let activeId = null;
  const ctxOf = e => {
        const sets = getSets(st.logs, st.cycle, st.week, e.id);
        const ent = st.logs[lk(st.cycle, st.week, e.id)];
        const sub = ent && ent.sub && ent.sub.name ? ent.sub : null;
        const dispName = sub ? sub.name : e.name;
        const sug = sub ? null : sugFor(st, e);
        const wIdx = i => sets.slice(0, i).filter(x => !x.wu).length;
        const wuIdx = i => sets.slice(0, i).filter(x => x.wu).length;
        const phWkg0 = (s, i) => { if (s.wu) { const rc = warmRec(sets, sug, i, e.step, lastWorkW(st.logs, e.id)); return rc.w > 0 ? rc.w : 0; } const adj = lowRepAdjust(sets, i, e.step, wk.lo, wUnit()); if (adj != null) return adj; if (!sug) { const pw = sets.slice(0, i).reverse().find(x => !x.wu && num(x.w) > 0); const lw = pw ? num(pw.w) : dlW(st, e, lastWorkW(st.logs, e.id)); return lw > 0 ? lw : 0; } return sug.next > 0 ? sug.next : 0; };
        const phWkg = (s, i) => { const v = phWkg0(s, i); return ent && ent.light === 'w' && v > 0 ? Math.max(e.step || 2.5, roundStep(v * 0.9, e.step)) : v; };
        const phW = (s, i) => { const k = phWkg(s, i); return k > 0 ? fW(k) : '—'; };
        const phR = (s, i) => { if (s.wu) return String(warmRec(sets, sug, i, e.step, lastWorkW(st.logs, e.id)).r); if (!sug) return String(wk.hi); return String(sug.reps); };
        const curIdx = sets.findIndex(x => !x.done);
        const curW = sets.findIndex(x => !x.wu && !x.done);
        const fld = (s, i) => (s.wu ? 'bg-transparent t-mut border ' : 'bg-[var(--bg-control)] t-pri border ') + (e.id === activeId && i === curIdx && !s.done ? 'cur-f' : 'border-transparent');
        const wk4 = sets.filter(x => !x.wu);
        const allDone = wk4.length > 0 && wk4.every(x => x.done);
        return { sets, sug, wIdx, wuIdx, phW, phWkg, phR, curIdx, curW, fld, allDone, sub, dispName };
  };

  let total = 0, done = 0;
  day.exercises.forEach(e => { const s = getSets(st.logs, st.cycle, st.week, e.id); const wsets = s.filter(x => !x.wu); total += wsets.length; done += wsets.filter(x => x.done).length; });
  const pctDone = total ? Math.round(done / total * 100) : 0;
  const dateLabel = new Date().toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' });
  const closeMenu = () => { setMenu(false); setConfirmNew(false); };
  useEffect(() => {
    if (!menu) return;
    const k = ev => { if (ev.key === 'Escape') { setMenu(false); setConfirmNew(false); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [menu]);
  const dragOthers = drag ? day.exercises.filter(x => x.id !== drag.id) : [];

  const focusEx = focus ? day.exercises.find(x => x.id === focus) : null;
  if (focusEx) {
    const fi = day.exercises.indexOf(focusEx), n = day.exercises.length;
    const { sets, sug, curIdx, phW, phWkg, phR, fld, wIdx, wuIdx, dispName } = ctxOf(focusEx);
    const cs = curIdx >= 0 ? sets[curIdx] : null;
    const adjW = dir => { if (!cs) return; const b = num(cs.w) || phWkg(cs, curIdx); if (wUnit() === 'lbs') { const nl = Math.max(0, Math.round(b * KG_LBS * 2) / 2 + dir * lbsStep(focusEx.step)); setField(focusEx.id, curIdx, { w: nl > 0 ? kgStr(nl / KG_LBS) : '' }); return; } setField(focusEx.id, curIdx, { w: String(Math.max(0, Math.round((b + dir * focusEx.step) * 100) / 100)).replace('.', ',') }); };
    const adjR = dir => { if (!cs) return; const b = num(cs.r) || num(phR(cs, curIdx)); setField(focusEx.id, curIdx, { r: String(Math.max(0, b + dir)) }); };
    const q = 'flex-1 h-12 rounded-[var(--radius-control)] bg-[var(--bg-card)] num text-[15px] font-semibold';
    const nav = 'flex-1 h-12 rounded-[var(--radius-control)] bg-[var(--bg-card)] border border-[color:var(--border-subtle)] text-[15px] font-semibold flex items-center justify-center gap-1.5';
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setFocus(null)} className="h-11 px-3.5 rounded-[var(--radius-control)] bg-[var(--bg-card)] border border-[color:var(--border-subtle)] flex items-center gap-1.5 text-[14px] font-semibold"><Icon n="x" size={17} />{i18t("Exit")}</button>
          <div className="flex-1 text-center text-[13px] t-sec num">{i18t("Exercise")}{' '}{fi + 1} {' '}{i18t("of")}{' '}{n}</div>
        </div>
        <section className={cardCls + " p-4"}>
          <h1 className="h1"><button role="button" aria-expanded={!!histOpen[focusEx.id]} aria-label={i18t("Exercise history: ") + dispName} onClick={() => toggleHist(focusEx.id)} className="w-full flex items-center gap-2" style={histBtnStyle}><span className="min-w-0">{dispName}</span><span style={{ color: 'var(--text-muted)', display: 'flex', flexShrink: 0 }}><Icon n="history" size={18} /></span></button></h1>
          <HistPanel items={histOpen[focusEx.id] !== undefined ? exHistory(st, focusEx, dispName, !!ctxOf(focusEx).sub) : []} open={!!histOpen[focusEx.id]} onClose={() => toggleHist(focusEx.id)} name={dispName} extra={histOpen[focusEx.id] ? <GoalSlot st={st} setSt={setSt} name={dispName} /> : null} />
          <GoalLine st={st} name={dispName} />
          <div className="mt-2 flex items-center gap-2"><DiscChip on={metaOf(focusEx.id).on} onToggle={() => toggleDisc(focusEx.id)} /></div>
          {metaOf(focusEx.id).on && <DiscField id={`fdisc-${focusEx.id}`} autoFocus={!metaOf(focusEx.id).text} text={metaOf(focusEx.id).text} onText={t => setMeta(focusEx.id, { sessionNote: t })} />}
          {sug && (
            <div className="mt-2">
              <button onClick={() => setPlanOpen(o => ({ ...o, [focusEx.id]: !o[focusEx.id] }))} aria-expanded={!!planOpen[focusEx.id]} className="num max-w-full truncate h-8 px-3 rounded-full text-[13px] font-semibold flex items-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                {i18t("Plan: ") + fW(sug.next) + ' ' + wLab() + ' × ' + sug.reps + (sug.kind === 'up' ? ' (+' + fW(focusEx.step) + ')' : sug.kind === 'rep' ? i18t(" (+1 rep)") : ' · ' + sug.label)}
              </button>
              {planOpen[focusEx.id] && <div className="text-[13px] t-sec mt-1.5 px-1" role="status">{sug.why}</div>}
            </div>
          )}
          <div className="grid gap-2 mt-4 items-center text-[13px] font-medium t-sec px-1" style={{ gridTemplateColumns: SET_COLS_F }}>
            <span>№</span><span className="text-center">{i18t("Weight, ") + wLab()}</span><span className="text-center">{i18t("Reps")}</span><span className="text-center">RIR</span><span />
          </div>
          <div className="space-y-2 mt-1.5">
            {sets.map((s, i) => (
              <React.Fragment key={i}>
                {!s.wu && i > 0 && sets[i - 1].wu && <div className="flex items-center gap-2 py-0.5"><div className="h-px flex-1 bg-[var(--border-subtle)]" /><span className="text-[12px] font-medium t-sec">{i18t("Working sets")}</span><div className="h-px flex-1 bg-[var(--border-subtle)]" /></div>}
                <div className={'grid gap-2 items-center' + (isFresh(focusEx.id, i) ? ' enter' : '')} style={{ gridTemplateColumns: SET_COLS_F, opacity: s.done ? 0.72 : 1 }}>
                  <span className="num text-[15px] font-bold text-center" style={{ color: s.wu ? 'var(--text-muted)' : 'var(--text-primary)' }}>{s.wu ? i18t("W") + (wuIdx(i) + 1) : wIdx(i) + 1}</span>
                  <WInput aria-label={i18t("Weight, set ") + (i + 1)} id={'fw-' + i} className={'rounded-[var(--radius-control)] h-14 w-full px-1 text-center font-semibold num ' + fld(s, i)} style={{ fontSize: SET_FS_F }} placeholder={phW(s, i)} kg={s.w} onKg={v => setField(focusEx.id, i, { w: v })} />
                  <input aria-label={i18t("Reps, set ") + (i + 1)} id={'fr-' + i} inputMode="numeric" className={'rounded-[var(--radius-control)] h-14 w-full px-1 text-center font-semibold num ' + fld(s, i)} style={{ fontSize: SET_FS_F }} placeholder={phR(s, i)} value={s.r} onFocus={selAll} onChange={ev => setField(focusEx.id, i, { r: ev.target.value.replace(/[^0-9]/g, '') })} />
                  {s.wu ? <span aria-label={i18t("RIR is not needed for warm-up")} className="h-14 flex items-center justify-center text-[20px] t-mut">—</span> : <input aria-label={i18t("RIR, set ") + (i + 1)} id={'frir-' + i} inputMode="numeric" maxLength={3} className={'rounded-[var(--radius-control)] h-14 w-full px-1 text-[22px] text-center font-semibold num ' + fld(s, i)} placeholder="—" value={rirText(s.rir)} onFocus={selAll} onChange={ev => setField(focusEx.id, i, { rir: parseRir(ev.target.value) })} />}
                  {(!s.done && i === curIdx) ? mainBtn(focusEx, i, 'h-14 w-14', true) : <button aria-label={i18t("Set done")} aria-pressed={s.done} onClick={() => toggleDone(focusEx, i)} className="h-14 w-14 rounded-full flex items-center justify-center border-2" style={{ background: s.done ? (s.wu ? 'var(--text-muted)' : ACCENT) : 'transparent', borderColor: s.done ? (s.wu ? 'var(--text-muted)' : ACCENT) : (i === sets.findIndex(x => !x.wu && !x.done) ? 'var(--border-accent)' : 'var(--border-subtle)'), color: 'var(--on-accent)' }}>
                    {s.done && <span className="pop flex"><Icon n="check" size={26} /></span>}
                  </button>}
                </div>
              </React.Fragment>
            ))}
          </div>
          <div className="mt-4 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[13px] t-sec text-center mb-1">{i18t("Weight")}{cs ? i18t(", set ") + (curIdx + 1) : ''}</div>
                <div className="flex gap-2"><button aria-label={i18t("Decrease weight by one step")} disabled={!cs} onClick={() => adjW(-1)} className={q}>−{stepDisp(focusEx.step)}</button><button aria-label={i18t("Increase weight by one step")} disabled={!cs} onClick={() => adjW(1)} className={q}>+{stepDisp(focusEx.step)}</button></div>
              </div>
              <div>
                <div className="text-[13px] t-sec text-center mb-1">{i18t("Repetitions")}</div>
                <div className="flex gap-2"><button aria-label={i18t("Minus one rep")} disabled={!cs} onClick={() => adjR(-1)} className={q}>−1</button><button aria-label={i18t("Plus one rep")} disabled={!cs} onClick={() => adjR(1)} className={q}>+1</button></div>
              </div>
            </div>
            {!cs && <div className="text-[13px] t-sec text-center mt-2">{i18t("All sets done")}</div>}
          </div>
        </section>
        <div className="flex gap-2">
          <button disabled={fi <= 0} onClick={() => setFocus(day.exercises[fi - 1].id)} className={nav}><Icon n="arrowl" size={18} />{i18t("Prev")}</button>
          <button disabled={fi >= n - 1} onClick={() => setFocus(day.exercises[fi + 1].id)} className={nav}>{i18t("Next")}<Icon n="arrowr" size={18} /></button>
        </div>
        {nextInfo && <NextSheet st={st} setSt={setSt} info={nextInfo} onClose={() => setNextInfo(null)} />}
        {summary && <SummarySheet d={buildSummary()} ci={ci} onClose={() => setSummary(false)} onCopy={() => copySummary(buildSummary())} onSave={v => saveCheckin(v, false)} onSkip={() => saveCheckin({ waterIntake: null, workoutRating: null, wellbeing: null }, true)} />}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Шапка: цикл и неделя в одной строке */}
      <div className="relative z-30">
        <button onClick={() => (menu ? closeMenu() : setMenu(true))} aria-haspopup="true" aria-expanded={menu} className="w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-card)] ps-3.5 pe-3 flex items-center gap-2.5 text-start">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: wk.color }} />
          <span className="min-w-0 truncate text-[16px] font-semibold">{i18t("Cycle")}{' '}{st.cycle} {' '}{i18t("· Week")}{' '}{st.week}</span>
          <span className="text-[14px] font-medium shrink-0" style={{ color: wk.color }}>{wk.name}</span>
          <span className="ml-auto t-sec shrink-0"><Icon n="chevd" size={18} /></span>
        </button>
        {menu && (
          <>
            <button aria-label={i18t("Close menu")} className="fixed inset-0 z-20 cursor-default" onClick={closeMenu} />
            <div className="absolute left-0 right-0 top-14 z-30 rounded-[var(--radius-card)] glass ring-1 ring-[color:var(--border-subtle)] p-2 shadow-[0_20px_50px_var(--shadow)]">
              <div className="flex items-center gap-2 p-1">
                <button aria-label={i18t("Previous cycle")} disabled={st.cycle <= 1} onClick={() => setSt(p => ({ ...p, cycle: p.cycle - 1 }))} className="w-11 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="left" size={20} /></button>
                <div className="flex-1 text-center leading-tight">
                  <div className="text-[11px] font-medium t-sec">{i18t("Cycle")}</div>
                  <div className="num text-[20px] font-bold">{st.cycle}<span className="t-mut text-[14px] font-medium"> / {st.maxCycle}</span></div>
                </div>
                <button aria-label={i18t("Next cycle")} disabled={st.cycle >= st.maxCycle} onClick={() => setSt(p => ({ ...p, cycle: p.cycle + 1 }))} className="w-11 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="right" size={20} /></button>
              </div>
              <div className="mt-1 space-y-1">
                {WEEKS.map(w => {
                  const on = w.n === st.week;
                  return (
                    <button key={w.n} onClick={() => { setSt(p => ({ ...p, week: w.n })); closeMenu(); }} className="w-full h-12 rounded-[var(--radius-control)] px-3 flex items-center gap-3 text-start" style={{ background: on ? 'var(--accent-soft)' : 'transparent' }}>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: w.color }} />
                      <span className="text-[15px] font-semibold flex-1 min-w-0 truncate">{i18t("Week")}{' '}{w.n} · {w.name}</span>
                      <span className="num text-[13px] t-sec shrink-0">{w.lo}–{w.hi} {' '}{i18t("reps")}</span>
                      <span className="w-5 shrink-0" style={{ color: w.color }}>{on && <Icon n="check" size={18} sw={3} />}</span>
                    </button>
                  );
                })}
              </div>
              <div className="h-px bg-[var(--border-subtle)] my-1.5" />
              <div className="px-3 pb-1 text-[12px] t-mut num">{(() => { const a = planStart(st, st.cycle, st.week); return i18t("Week plan: ") + shortDate(a) + ' – ' + shortDate(addDays(a, 6)); })()}</div>
              <button onClick={() => { setSt(p => shiftWeek(p)); notify(i18t("Week shifted by 7 days")); closeMenu(); }} className="w-full h-11 rounded-[var(--radius-control)] px-3 flex items-center gap-3 text-[14px] font-medium" style={{ color: 'var(--text-primary)', touchAction: 'manipulation' }}>
                <Icon n="cal" size={18} />{i18t("Shift week by +7 days")}
              </button>
              <button onClick={() => { if (!confirmNew) { setConfirmNew(true); return; } setSt(p => ({ ...p, cycle: p.maxCycle + 1, maxCycle: p.maxCycle + 1, week: 1 })); closeMenu(); }} className="w-full h-11 rounded-[var(--radius-control)] px-3 flex items-center gap-3 text-[14px] font-medium" style={{ color: confirmNew ? 'var(--accent)' : 'var(--text-primary)' }}>
                <Icon n="plus" size={18} />{confirmNew ? i18t("Tap again: start cycle ") + (st.maxCycle + 1) : i18t("Start a new cycle")}
              </button>
            </div>
          </>
        )}
      </div>

      {/* День */}
      <div className="seg p-1 flex gap-1">
        {(() => { const lab = daySplit(st.program.map(d => d.name)); return st.program.map((d, k) => (
          <button key={d.id} title={d.name} aria-label={d.name} aria-pressed={d.id === day.id} onClick={() => setSt(p => ({ ...p, day: d.id, mkActive: null }))} className={'flex-1 min-w-0 h-10 rounded-[var(--radius-control)] font-semibold px-1 flex flex-col items-center justify-center leading-tight ' + (d.id === day.id ? 'seg-on' : 'seg-off')}>
            {lab ? <><span className="block max-w-full truncate text-[10px] font-medium opacity-70">{lab.pre}</span><span className="block max-w-full truncate text-[14px]">{lab.suf[k]}</span></> : <span className="block max-w-full truncate text-[14px]">{d.name}</span>}
          </button>
        )); })()}
      </div>

      {mk && (
        <div className={cardCls + " px-4 py-3 flex items-center gap-3"} style={{ border: '1px solid var(--border-accent)' }}>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] t-sec">{i18t("Make-up · C")}{mk.c}{i18t("·W")}{mk.w}</div>
            <div className="text-[15px] font-semibold truncate">{dayFull.name}: {i18p("plural.exercises", mk.items.length)}</div>
          </div>
          <button onClick={() => setSt(p => ({ ...p, mkActive: null }))} className="shrink-0 h-9 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec text-[13px] font-semibold">{i18t("Exit")}</button>
        </div>
      )}
      {!mk && pendingMk.length > 0 && (
        <div className={cardCls + " px-4 py-3"}>
          <div className="text-[13px] font-semibold">{i18t("Make-ups")}</div>
          <div className="divide-y divide-[color:var(--border-subtle)]">
            {pendingMk.map(m => {
              const t0 = today(), when = m.date === t0 ? i18t("today") : m.date === addDays(t0, 1) ? i18t("tomorrow") : m.date < t0 ? i18t("since ") + longDate(m.date) : longDate(m.date);
              return (
                <div key={m.id} className="py-2.5 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium truncate">{m.title}</div>
                    <div className="text-[12px] t-sec truncate"><span className="num">{when}</span> · {m.items.map(it => it.name + ' ×' + it.left).join(', ')}</div>
                  </div>
                  <button onClick={() => openMk(m)} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>{i18t("Open")}</button>
                  <button aria-label={i18t("Delete make-up")} onClick={() => removeMk(m.id)} className="shrink-0 w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center t-mut"><Icon n="trash" size={16} sw={1.75} /></button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Компактный прогресс */}
      <div className={cardCls + " px-4 py-3"}>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] t-sec truncate">{dateLabel}</div>
            <div className="text-[13px] t-sec num truncate">{i18t("Goal")}{' '}{wk.lo}–{wk.hi} {' '}{i18t("reps")}{(() => { const pd = st.sched && st.sched[schedKey(st.cycle, st.week, st.day)]; if (!pd || mk || isSimple(st)) return null; return ' · ' + (pd === today() ? i18t("planned for today") : i18t("planned: {{d}}", { d: shortDate(pd) })); })()}</div>
            {(() => { const sk = weekStreak(st); return sk.n >= 2 ? <div className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold" style={{ color: 'var(--accent)' }}><Icon n="flame" size={14} />{i18t("{{n}} weeks in a row", { n: sk.n })}</div> : null; })()}
          </div>
          <div className="num shrink-0">
            <span className="text-[20px] font-bold">{done}</span><span className="t-mut text-[14px]"> / {total}</span>
            <span className="text-[13px] font-semibold ms-2" style={{ color: ACCENT }}>{pctDone}%</span>
          </div>
        </div>
        <div className="h-2 rounded-full bg-[var(--border-subtle)] mt-2 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={i18t("Working sets completed")}>
          <div className="h-full rounded-full" style={{ width: pctDone + '%', background: ACCENT, transition: 'width var(--t-data) var(--ease)' }} />
        </div>
        {total > 0 && done === total && <button onClick={() => setSummary(true)} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={{ ...tapStyle, background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}><Icon n="check" size={15} sw={2.6} />{ci ? i18t("Summary") : i18t("Finish")}</button>}
      </div>

      {(() => {
        const started = day.exercises.some(e => getSets(st.logs, st.cycle, st.week, e.id).some(x => x.done));
        const hints = todayHints(st, { mk, started, working: cyc.phase === 'work' });
        const cur = hints.length ? hints[hintI % hints.length] : null;
        const deloadNow = isDl(st, st.cycle, st.week);
        return (<>
          {!mk && lightOf(st) && <ReadinessCard st={st} setSt={setSt} started={started} />}
          {deloadNow && <DeloadBanner st={st} setSt={setSt} />}
          {cur === 'simple' && <SimpleIntro st={st} setSt={setSt} />}
          {cur === 'coach' && <FirstSetCoach st={st} setSt={setSt} working={cyc.phase === 'work'} />}
          {cur === 'ready' && <ReadinessCard st={st} setSt={setSt} started={started} />}
          {cur === 'deload' && <DeloadBanner st={st} setSt={setSt} />}
          {cur === 'safety' && <SafetyCard st={st} onChange={() => setHintTick(t => t + 1)} />}
          {hints.length > 1 && <button onClick={() => setHintI(i => i + 1)} className="-mt-1 self-start h-8 px-3 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 t-sec bg-[var(--bg-control)]" style={tapStyle} aria-label={i18t("Show the next tip")}><span className="min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-bold num inline-flex items-center justify-center" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{hints.length - 1}</span>{i18p("plural.moreTips", hints.length - 1)}<Icon n="right" size={13} /></button>}
        </>);
      })()}

      {/* Упражнения */}
      {day.exercises.length === 0 && <div className={cardCls + " p-6 text-center t-sec"}>{i18t("No exercises in this day yet. Add them in the \"Program\" tab.")}</div>}
      {(() => {
        const open = id => { const x = day.exercises.find(y => y.id === id); return !!x && ctxOf(x).curIdx >= 0; };
        activeId = (cyc.phase === 'work' && cyc.ex && open(cyc.ex)) ? cyc.ex : (last && open(last.id)) ? last.id : ((day.exercises.find(x => ctxOf(x).curIdx >= 0) || {}).id || null);
        return null;
      })()}
      {day.exercises.map(e => {
        const { sets, sug, wIdx, wuIdx, phW, phR, curIdx, curW, fld, allDone, sub, dispName } = ctxOf(e);
        const isCol = allDone && !!col[e.id];
        const ssRun = ssRunOf(day.exercises, e.id), ssPos = ssRun ? ssRun.findIndex(x => x.id === e.id) : -1, ssHasNext = day.exercises.findIndex(x => x.id === e.id) < day.exercises.length - 1;
        const isDrag = !!drag && drag.id === e.id;
        const tgt = drag && !isDrag ? dragOthers[drag.to] : null;
        const showTop = !!tgt && tgt.id === e.id;
        const showBottom = !!drag && !isDrag && drag.to === dragOthers.length && dragOthers.length > 0 && dragOthers[dragOthers.length - 1].id === e.id;
        return (
          <section key={e.id} data-sec={day.exercises[0] && day.exercises[0].id === e.id ? 'workout' : undefined} ref={el => { cardRefs.current[e.id] = el; }} className={cardCls + " p-4 relative"} style={isDrag ? { transform: `translateY(${drag.dy}px) scale(1.015)`, zIndex: 25, boxShadow: '0 18px 40px var(--shadow)', borderColor: ACCENT, transition: 'none' } : { ...(allDone ? { borderColor: 'var(--border-accent)', backgroundImage: 'linear-gradient(180deg, var(--accent-soft), transparent 140px)' } : {}), ...(ssRun ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : {}), transition: 'border-color var(--dur) var(--ease)' }}>
            {showTop && <div className="absolute -top-2 left-4 right-4 h-1 rounded-full pointer-events-none" style={{ background: ACCENT }} />}
            {showBottom && <div className="absolute -bottom-2 left-4 right-4 h-1 rounded-full pointer-events-none" style={{ background: ACCENT }} />}
            <div className="flex items-start gap-1">
              <button aria-label={i18t("Drag to reorder exercise")} onPointerDown={ev => startDrag(ev, e.id)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} className="w-8 h-10 -ms-2 flex items-center justify-center t-mut shrink-0" style={{ touchAction: 'none', cursor: 'grab', userSelect: 'none' }}><Icon n="grip" size={20} /></button>
              <div className="flex-1 min-w-0 pt-1.5">
                <h2 className="text-[17px] font-semibold leading-snug"><button role="button" aria-expanded={!!histOpen[e.id]} aria-label={i18t("Exercise history: ") + dispName} onClick={() => toggleHist(e.id)} className="w-full text-start" style={histBtnStyle}><span className="block" lang={LOC()} style={{ display: '-webkit-box', WebkitLineClamp: String(dispName).length > 26 ? 4 : 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'break-word', hyphens: 'auto', fontSize: String(dispName).length > 26 ? 15 : undefined }}>{dispName}</span></button></h2>
              </div>
              {!isCol && <button aria-label={i18t("Exercise options")} aria-haspopup="menu" aria-expanded={!!moreOpen[e.id]} onClick={() => setMoreOpen(o => ({ ...o, [e.id]: !o[e.id] }))} className="shrink-0 w-10 h-10 rounded-full t-sec flex items-center justify-center" style={{ background: moreOpen[e.id] ? 'var(--accent-soft)' : 'var(--bg-control)', color: moreOpen[e.id] ? 'var(--accent)' : undefined, touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="dots" size={19} sw={2.6} /></button>}
              {allDone && <button aria-label={isCol ? i18t("Expand exercise") : i18t("Collapse exercise")} aria-expanded={!isCol} onClick={() => setCol(c => ({ ...c, [e.id]: !c[e.id] }))} className="shrink-0 w-10 h-10 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><span style={{ display: 'flex', transform: isCol ? 'none' : 'rotate(180deg)' }}><Icon n="chevd" size={18} /></span></button>}
            </div>
            <div className="flex items-center gap-1.5 mt-2 ps-7 flex-wrap">
              {allDone && <span className="pop h-7 flex items-center gap-1.5 text-[13px] font-bold ps-1 pe-3 rounded-full" role="status" style={{ background: 'var(--accent)', color: 'var(--on-accent)', boxShadow: '0 4px 14px var(--glow-accent)' }}><span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,.18)' }}><Icon n="check" size={12} sw={3.2} /></span>{i18t("Completed")}</span>}
              <span className="h-7 flex items-center num text-[13px] font-semibold px-2.5 rounded-full bg-[var(--bg-control)] t-sec">+{fW(e.step)}<span className="u">{wLab()}</span></span>
              <button onClick={() => toggleHist(e.id)} aria-hidden="true" tabIndex={-1} className="h-7 flex items-center gap-1 text-[13px] font-semibold px-2.5 rounded-full t-sec" style={{ ...tapStyle, background: histOpen[e.id] ? 'var(--accent-soft)' : 'var(--bg-control)', color: histOpen[e.id] ? 'var(--accent)' : undefined }}><Icon n="history" size={13} />{i18t("History")}</button>
            </div>
            {isCol && (() => {
              const ws = sets.filter(x => !x.wu && x.done);
              const best = ws.reduce((b, x) => (num(x.w) * (1 + num(x.r) / 30) > (b ? num(b.w) * (1 + num(b.r) / 30) : -1) ? x : b), null);
              return <div className="num text-[14px] t-sec mt-2 ps-7">{i18t("{{d}}/{{t}} working sets", { d: ws.length, t: sets.filter(x => !x.wu).length })}{best && num(best.w) > 0 ? ' · ' + i18t("best") + ' ' + fW(num(best.w)) + ' ' + wLab() + ' × ' + fmtN(num(best.r)) : ''}</div>;
            })()}
            <HistPanel items={histOpen[e.id] !== undefined ? exHistory(st, e, dispName, !!sub) : []} open={!!histOpen[e.id]} onClose={() => toggleHist(e.id)} name={dispName} extra={histOpen[e.id] ? <GoalSlot st={st} setSt={setSt} name={dispName} /> : null} />
            <GoalLine st={st} name={dispName} />
            <Reveal open={!!(techOpen[e.id] && libFor(e))}>{libFor(e) && (() => { const lb = libFor(e); return (
              <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex gap-3">
                {POSE_OF[lb.name] && <div className="shrink-0 rounded-[12px] bg-[var(--bg-card)] p-1 self-start"><ExPose lib={lb} size={96} label={i18t("Diagram: {{n}}", { n: i18t(lb.name) })} /></div>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2"><div className="text-[14px] font-semibold">{i18t("How to perform")}</div><button aria-label={i18t("Close")} onClick={() => setTechOpen(o => ({ ...o, [e.id]: false }))} className="shrink-0 -mt-1 -me-1 w-8 h-8 rounded-full flex items-center justify-center t-sec" style={tapStyle}><Icon n="x" size={15} /></button></div>
                  <p className="text-[13px] t-sec leading-snug mt-1">{i18t(lb.d)}</p>
                  <p className="text-[13px] leading-snug mt-1.5"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(lb.t)}</p>
                </div>
              </div>
            ); })()}</Reveal>
            <Reveal open={!!moreOpen[e.id] && !isCol}>{(
              <div role="menu" aria-label={i18t("Exercise options")} onKeyDown={ev => { if (ev.key === 'Escape') setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="mt-3 overflow-hidden rounded-[var(--radius-control)] bg-[var(--bg-control)] divide-y divide-[color:var(--border-subtle)]">
                {libFor(e) && <button role="menuitem" onClick={() => { setTechOpen(o => ({ ...o, [e.id]: !o[e.id] })); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="eye" size={18} /></span>{i18t("How to perform")}</button>}
                <button role="menuitem" onClick={() => { setFocus(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="expand" size={18} /></span>{i18t("Single-exercise mode")}</button>
                {!sub && <button role="menuitem" onClick={() => { setSubOpen(o => o === e.id ? null : e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="swap" size={18} /></span>{i18t("Swap for today")}</button>}
                {!isSimple(st) && ssEditable && !ssRun && ssHasNext && <button role="menuitem" onClick={() => { ssLinkHere(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="link" size={18} /></span>{i18t("Superset with next")}</button>}
                {!(e.note || noteOpen[e.id]) && <button role="menuitem" onClick={() => { setNoteOpen(o => ({ ...o, [e.id]: true })); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="plus" size={18} sw={2.4} /></span>{i18t("Note / machine setup")}</button>}
                {!isSimple(st) && !metaOf(e.id).on && <button role="menuitem" onClick={() => { toggleDisc(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="warn" size={18} /></span>{i18t("Discomfort")}</button>}
              </div>
            )}</Reveal>
            <div className={'fold' + (!isCol ? ' open' : '')} aria-hidden={isCol}><div className="fold-in">
            {(sub || ssRun) && <div className="mt-1 flex items-center gap-2 flex-wrap">
              {sub ? (
                <>
                  <span className="text-[13px] font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i18t("Swapped for today")}</span>
                  <button onClick={() => restoreSub(e)} className="h-9 px-3 rounded-full text-[13px] font-semibold bg-[var(--bg-control)] t-sec min-w-0 max-w-full truncate">{i18t("Restore original:")}{' '}{e.name}</button>
                  {ssEditable && !normSubs(e.subs).some(s => s.name.toLowerCase() === String(sub.name).toLowerCase()) && <button onClick={() => saveSub(e, sub.name, sub.mus)} className="h-8 px-3 rounded-full text-[12px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="plus" size={13} />{i18t("Remember this swap")}</button>}
                </>
              ) : null}
              {ssEditable && (ssRun
                ? <button onClick={() => ssUnlinkHere(e.id)} aria-label={i18t("Remove from superset")} className="num h-8 px-3 rounded-full text-[12px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="link" size={13} />{i18t("Superset") + ' ' + (ssPos + 1) + '/' + ssRun.length}<Icon n="x" size={12} /></button>
                : null)}
              {!ssEditable && ssRun && <span className="num h-8 px-3 rounded-full text-[12px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="link" size={13} />{i18t("Superset") + ' ' + (ssPos + 1) + '/' + ssRun.length}</span>}
            </div>}
            {subOpen === e.id && !sub && <SubPanel ex={e} onPick={(n, m) => applySub(e, n, m)} onClose={() => setSubOpen(null)} onSave={ssEditable ? (n, m) => saveSub(e, n, m, true) : undefined} onForget={ssEditable ? n => forgetSub(e, n) : undefined} />}
            {sug && (
              <div className="mt-1">
                <button onClick={() => setPlanOpen(o => ({ ...o, [e.id]: !o[e.id] }))} aria-expanded={!!planOpen[e.id]} className="num max-w-full truncate h-8 px-3 rounded-full text-[13px] font-semibold flex items-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  {i18t("Plan: ") + fW(sug.next) + ' ' + wLab() + ' × ' + sug.reps + (sug.kind === 'up' ? ' (+' + fW(e.step) + ')' : sug.kind === 'rep' ? i18t(" (+1 rep)") : ' · ' + sug.label)}
                </button>
                {planOpen[e.id] && <div className="text-[13px] t-sec mt-1.5 px-1" role="status">{sug.why}</div>}
              </div>
            )}
            {(e.note || noteOpen[e.id] || metaOf(e.id).on) && <div className="mt-1.5 flex items-center gap-2">
            {(e.note || noteOpen[e.id]) ? (
              <input autoFocus={!e.note} aria-label={i18t("Machine setup note")} id={`note-${e.id}`} className="flex-1 min-w-0 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[13px] t-pri border border-transparent focus:border-[color:var(--border-subtle)]" placeholder={i18t("Add a setup note…")} value={e.note || ''} onChange={ev => editNote(e.id, ev.target.value)} onBlur={() => { if (!e.note) setNoteOpen(o => ({ ...o, [e.id]: false })); }} />
            ) : null}
            <span className="flex-1" style={{ display: (e.note || noteOpen[e.id]) ? 'none' : 'block' }} />
            {metaOf(e.id).on && <DiscChip on onToggle={() => toggleDisc(e.id)} />}
            </div>}
            {metaOf(e.id).on && <DiscField id={`disc-${e.id}`} autoFocus={!metaOf(e.id).text} text={metaOf(e.id).text} onText={t => setMeta(e.id, { sessionNote: t })} />}
            {!sug && !isCol && !sub && !startSkip[e.id] && !sets.some(x => num(x.w) > 0) && !lastWorkW(st.logs, e.id) && <StartWeight step={e.step} initial={impLastWork(st, dispName)} onFill={kg => fillStart(e, kg)} onSkip={() => setStartSkip(o => ({ ...o, [e.id]: true }))} />}
            {sug && sug.hit && (
              <div className="mt-2 rounded-[var(--radius-control)] p-3 flex gap-3" style={{ background: 'var(--accent-soft)' }}>
                <span style={{ color: ACCENT }} className="mt-0.5"><Icon n="trend" size={20} /></span>
                <div className="text-[14px] leading-snug">
                  <div className="font-semibold">{i18t("Last cycle's goal reached: recommend +")}{fW(e.step)}<span className="u">{wLab()}</span></div>
                  <div className="t-sec num">{i18t("Cycle")}{' '}{sug.cycle}: {fW(sug.base)}<span className="u">{wLab()}</span> {' '}{i18t("→ today")}{' '}{fW(sug.next)}<span className="u">{wLab()}</span></div>
                </div>
              </div>
            )}
            {sug && !sug.hit && sug.sets.length > 0 && (
              <div className="mt-2 rounded-[var(--radius-control)] p-3 bg-[var(--bg-control)] text-[13px] leading-snug t-sec">
                <span className="num">{i18t("Cycle")}{' '}{sug.cycle}: {sug.sets.map(s => fW(num(s.w)) + '×' + fmtN(num(s.r))).join(' · ')}</span>
                <div className="t-sec mt-0.5">{i18t("To add weight you need")}{' '}{sug.hi} {' '}{i18t("reps in all working sets.")}</div>
              </div>
            )}
            <div className="grid gap-2 mt-3 items-center text-[13px] font-medium t-sec px-1" style={{ gridTemplateColumns: SET_COLS }}>
              <span>№</span><span className="text-center">{i18t("Weight, ") + wLab()}</span><span className="text-center">{i18t("Reps")}</span><span className="text-center">RIR</span><span />
            </div>
            <div className="space-y-2 mt-1.5">
              {sets.map((s, i) => (
                <React.Fragment key={i}>
                  {!s.wu && i > 0 && sets[i - 1].wu && <div className="flex items-center gap-2 py-0.5"><div className="h-px flex-1 bg-[var(--border-subtle)]" /><span className="text-[12px] font-medium t-sec">{i18t("Working sets")}</span><div className="h-px flex-1 bg-[var(--border-subtle)]" /></div>}
                  {i === 0 && s.done && s.rest > 0 && <RestChip sec={s.rest} label={i18t("Rest before exercise")} />}
                  <div className={'grid gap-2 items-center' + (isFresh(e.id, i) ? ' enter' : '')} style={{ gridTemplateColumns: SET_COLS }}>
                    <span aria-label={s.wu ? i18t("Warm-up set ") + (wuIdx(i) + 1) : i18t("Working set ") + (wIdx(i) + 1)} className="num text-[14px] font-bold text-center" style={{ color: s.wu ? 'var(--text-muted)' : 'var(--text-primary)', opacity: s.done ? 0.72 : 1 }}>{s.wu ? i18t("W") + (wuIdx(i) + 1) : wIdx(i) + 1}</span>
                    <WInput aria-label={i18t("Weight, set {{n}}", { n: i + 1 })} id={`w-${e.id}-${i}`} className={'rounded-[var(--radius-control)] h-12 w-full px-1 text-center font-semibold num ' + fld(s, i)} style={{ opacity: s.done ? 0.72 : 1, fontSize: SET_FS }} placeholder={phW(s, i)} kg={s.w} onKg={v => setField(e.id, i, { w: v })} />
                    <input aria-label={i18t("Reps, set {{n}}", { n: i + 1 })} id={`r-${e.id}-${i}`} inputMode="numeric" className={'rounded-[var(--radius-control)] h-12 w-full px-1 text-center font-semibold num ' + fld(s, i)} style={{ opacity: s.done ? 0.72 : 1, fontSize: SET_FS }} placeholder={phR(s, i)} value={s.r} onFocus={selAll} onChange={ev => setField(e.id, i, { r: ev.target.value.replace(/[^0-9]/g, '') })} />
                    {s.wu ? <span aria-label={i18t("RIR is not needed for warm-up")} className="h-12 flex items-center justify-center text-[18px] t-mut">—</span> : <input aria-label={i18t("RIR, set {{n}}", { n: i + 1 })} id={`rir-${e.id}-${i}`} inputMode="numeric" maxLength={3} className={'rounded-[var(--radius-control)] h-12 w-full px-1 text-[18px] text-center font-semibold num ' + fld(s, i)} style={{ opacity: s.done ? 0.72 : 1 }} placeholder="—" value={rirText(s.rir)} onFocus={selAll} onChange={ev => setField(e.id, i, { rir: parseRir(ev.target.value) })} />}
                    {(!s.done && i === curIdx) ? mainBtn(e, i, 'h-12 w-12', false) : <button aria-label={i18t("Set done")} aria-pressed={s.done} onClick={() => toggleDone(e, i)} className="h-12 w-12 rounded-full flex items-center justify-center border-2" style={{ background: s.done ? (s.wu ? 'var(--text-muted)' : ACCENT) : 'transparent', borderColor: s.done ? (s.wu ? 'var(--text-muted)' : ACCENT) : (i === curW ? 'var(--border-accent)' : 'var(--border-subtle)'), color: 'var(--on-accent)' }}>
                      {s.done && <span className="pop flex"><Icon n="check" size={24} sw={3} /></span>}
                    </button>}
                  </div>
                  {(() => {
                    const nxt = sets[i + 1];
                    if (nxt && nxt.done && nxt.rest > 0) return <RestChip sec={nxt.rest} />;
                    if (last && last.id === e.id && last.i === i && s.done && cyc.phase === 'work' && cyc.restSoFar > 0 && !(nxt && nxt.done)) return <RestChip sec={cyc.restSoFar} label={cyc.ex && ssTrans(cyc.ex, cyc.i) ? i18t("Switch") : i < sets.length - 1 ? i18t("Rest") : i18t("Rest until next")} />;
                    if (last && last.id === e.id && last.i === i && s.done && cyc.phase !== 'work' && (sw.sec > 0 || sw.running) && !(nxt && nxt.done)) return <RestChip sec={sw.sec} live running={sw.running} color={ACCENT} label={cyc.trans ? i18t("Switch") : i < sets.length - 1 ? i18t("Rest") : i18t("Rest until next")} />;
                    return null;
                  })()}
                </React.Fragment>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => addSet(e.id)} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5"><Icon n="plus" size={17} />{i18t("Set")}</button>
              <button onClick={() => delSet(e.id)} disabled={sets.filter(x => !x.wu).length <= 1} aria-label={i18t("Remove last working set")} className="h-11 w-14 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="minus" size={18} /></button>
            </div>
            </div></div>
          </section>
        );
      })}
      {day.exercises.length > 0 && <button onClick={finishPress} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-card)]" style={{ border: '1px solid var(--border-accent)', color: 'var(--accent)' }}>{i18t("End workout")}</button>}
      {fin && <FinishDialog list={fin} busy={pendingMk.map(m => m.date)} onClose={() => setFin(null)} onNoTransfer={() => { setFin(null); setSummary(true); }} onPick={d => createMk(fin, d)} />}
      {nextInfo && <NextSheet st={st} setSt={setSt} info={nextInfo} onClose={() => setNextInfo(null)} />}
      {summary && <SummarySheet d={buildSummary()} ci={ci} onClose={() => setSummary(false)} onCopy={() => copySummary(buildSummary())} onSave={v => saveCheckin(v, false)} onSkip={() => saveCheckin({ waterIntake: null, workoutRating: null, wellbeing: null }, true)} />}
      {(() => {
        const ex = day.exercises.find(x => x.id === activeId);
        if (!ex) return null;
        const c = ctxOf(ex);
        const i = cyc.phase === 'work' && cyc.ex === ex.id ? cyc.i : c.curIdx;
        if (i < 0 || !c.sets[i]) return null;
        const sset = c.sets[i], working = cyc.phase === 'work' && cyc.ex === ex.id && cyc.i === i;
        const lab = sset.wu ? i18t("Warm-up {{n}}", { n: c.wuIdx(i) + 1 }) : i18t("Set {{n}} of {{t}}", { n: c.wIdx(i) + 1, t: c.sets.filter(x => !x.wu).length });
        const w = num(sset.w) || num(c.phWkg(sset, i)), r = num(sset.r) || num(c.phR(sset, i));
        const go = () => { try { const el = document.getElementById('main-' + ex.id + '-' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} };
        return (<>
          <div className="h-20" aria-hidden="true" />
          <div className="fixed left-0 right-0 z-30 gutter pointer-events-none" style={{ bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
            <div className="mx-auto max-w-md pointer-events-auto glass rounded-full flex items-center gap-3 ps-5 pe-1.5 py-1.5 shadow-[0_10px_34px_var(--shadow)]" style={{ border: '1px solid ' + (working ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
              <button onClick={go} className="flex-1 min-w-0 text-start" style={tapStyle} aria-label={i18t("Show current set")}>
                <span className="block text-[12px] font-semibold uppercase tracking-wide truncate" style={{ color: working ? 'var(--accent)' : 'var(--text-secondary)' }}>{working ? i18t("Set in progress") : lab}</span>
                <span className="block text-[15px] font-semibold truncate">{c.dispName}{w > 0 ? <span className="num t-sec font-medium">{' · ' + fW(w) + ' ' + wLab() + (r > 0 ? ' × ' + fmtN(r) : '')}</span> : null}</span>
              </button>
              <button onClick={() => mainAction(ex, i)} aria-label={working ? i18t("Finish set") : i18t("Start set")} className="shrink-0 h-12 ps-4 pe-5 rounded-full flex items-center gap-2 text-[15px] font-bold" style={{ ...tapStyle, ...btnPri, boxShadow: '0 6px 18px var(--glow-accent)' }}>
                {working ? <><Icon n="check" size={18} sw={3} /><span className="num">{fmtTime(cyc.workSec)}</span></> : <><Icon n="play" size={16} />{i18t("Start")}</>}
              </button>
            </div>
          </div>
        </>);
      })()}
      <h1 className="sr-only">{i18t("Workout diary")}</h1>
    </div>
  );
}

/* ---------- Вкладка «Программа» ---------- */
function ProgramEditor({ st, setSt, onCatalog, onBuild, onMode, onPlan, pid, onBack, onActivate }) {
  const curId = st.progId || 'main';
  const tid = pid || curId;
  const isAct = tid === curId;
  const prog = progOf(st, tid);
  const tpl = PROG_TPL.find(x => x.id === tid);
  const upd = fn => setSt(p => editProgState(p, tid, fn));
  const [confirm, setConfirm] = useState(false);
  const [edOpen, setEdOpen] = useState({});
  const [dayOpen, setDayOpen] = useState({});
  const [libDay, setLibDay] = useState(null);
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(false), 4000); return () => clearTimeout(t); }, [confirm]);
  const editEx = (dayId, id, patch) => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.map(e => e.id === id ? { ...e, ...patch } : e) }));
  const ssSet = (dayId, fn) => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: fn(d.exercises) }));
  const ssToggle = (dayId, exs, id) => {
    if (ssRunOf(exs, id)) { ssSet(dayId, a => ssUnlink(a, id)); notify(i18t("Superset removed")); return; }
    const r = ssLinkNext(exs, id);
    if (!r.ok) { notify(r.why === 'max' ? i18t("A superset holds up to 3 exercises") : i18t("Nothing to link with")); return; }
    ssSet(dayId, () => r.exs); notify(i18t("Superset created: sets alternate"));
  };
  const delEx = (dayId, id) => undoable(i18t("Exercise deleted")) || upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.filter(e => e.id !== id) }));
  const moveEx = (dayId, id, dir) => upd(pr => pr.map(d => { if (d.id !== dayId) return d; const a = [...d.exercises]; const i = a.findIndex(e => e.id === id), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j], a[i]]; return { ...d, exercises: a }; }));
  const addDay = () => { const nid = 'd' + uid(); upd(pr => pr.length >= 7 ? pr : [...pr, { id: nid, name: i18t("Day {{n}}", { n: pr.length + 1 }), exercises: [] }]); setDayOpen(o => ({ ...o, [nid]: true })); };
  const delDay = dayId => { if (prog.length <= 1) return; undoable(RQ('День удалён', 'Day deleted')); upd(pr => pr.length <= 1 ? pr : pr.filter(d => d.id !== dayId)); };
  const moveDay = (dayId, dir) => upd(pr => { const a = [...pr]; const i = a.findIndex(d => d.id === dayId), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return pr; [a[i], a[j]] = [a[j], a[i]]; return a; });
  const addEx = dayId => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: [...d.exercises, ex('x' + uid(), i18t("New exercise"), 2.5)] }));
  const removeLib = (dayId, lib) => upd(pr => pr.map(d => { if (d.id !== dayId) return d; const i = d.exercises.map(x => libFor(x)).lastIndexOf(lib); return i < 0 ? d : { ...d, exercises: d.exercises.filter((_, k) => k !== i) }; }));
  const addLib = (dayId, lib) => { const nx = { id: 'x' + uid(), name: i18t(lib.name), step: lib.step, note: '', lib: lib.id }; registerLib([{ exercises: [nx] }]); upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: [...d.exercises, nx] })); };
  const editDay = (dayId, name) => upd(pr => pr.map(d => d.id === dayId ? { ...d, name } : d));
  return (
    <div className="space-y-3" data-arr="1">
      <div className="pt-2">
        {!isAct && onBack && <BackLink onClick={onBack} label={i18t("Back")} />}
        <div className="text-[13px] t-sec">{i18t("{{n}}-day split", { n: prog.length })}</div>
        <h1 className="h1">{isAct ? i18t("Program") : progInfo(tid, st).name}</h1>
      </div>
      {!isAct && (
        <section className={cardCls + " p-4"}>
          <p className="text-[14px] leading-snug">{RQ('Изменения сохраняются в этой программе. Твоя активная программа не меняется, пока ты не переключишься.', 'Changes are saved to this program. Your active program stays the same until you switch.')}</p>
          {onActivate && <button onClick={onActivate} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Choose this program")}</button>}
        </section>
      )}
      {isAct && (() => {
        const ai = progInfo(st.progId || 'main', st);
        return (
          <section className={cardCls + " p-4"} style={{ border: '1px solid var(--border-accent)' }}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-medium t-sec">{i18t("Active program")}</div>
                <div className="text-[17px] font-semibold mt-0.5" style={{ overflowWrap: 'anywhere' }}>{ai.custom && st.progName ? st.progName : ai.name}</div>
                <div className="text-[12px] t-mut mt-0.5 num">{i18t("{{d}} d/wk", { d: ai.days })} · {i18t("~{{m}} min", { m: ai.mins })}</div>
              </div>
              {ai.custom && <CatBadge on>{i18t("Custom")}</CatBadge>}
            </div>
            {ai.custom && <input id="prog-name" aria-label={i18t("Program name")} maxLength={60} value={st.progName || ''} placeholder={i18t("My program")} onChange={e => setSt(p => ({ ...p, progName: e.target.value }))} className="mt-3 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[15px] font-semibold t-pri" />}
            <button onClick={onCatalog} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnSoft}>{i18t("Program catalog")}</button>
            <button onClick={onBuild} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-pri flex items-center justify-center gap-2" style={btnBack}><Icon n="plus" size={16} />{i18t("Build your own program")}</button>
            {(st.progId || 'main') !== 'main' && <button onClick={() => { setSt(p => switchProgram(p, 'main')); notify(i18t("Active program: {{name}}", { name: i18t("From the author (for the lazy)") })); }} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-pri" style={btnBack}>{i18t("Back to «{{name}}»", { name: i18t("From the author (for the lazy)") })}</button>}
          </section>
        );
      })()}
      {isAct && onPlan && !isSimple(st) && <PlanSummary st={st} onOpen={onPlan} />}
      {isAct && !isSimple(st) && <PeriodCard st={st} setSt={setSt} />}
      <p className="text-[13px] t-sec px-1">{RQ('Открой тренировку, чтобы добавить, убрать или переставить упражнения.', 'Open a workout to add, remove or reorder exercises.')}</p>
      {prog.map(d => (
        <section key={d.id} data-wid={d.id} className={cardCls + " overflow-hidden"}>
          <h2><button onClick={() => setDayOpen(o => ({ ...o, [d.id]: !o[d.id] }))} aria-expanded={!!dayOpen[d.id]} aria-controls={`day-${d.id}`} className="w-full px-4 py-3.5 flex items-center gap-3 text-start" style={tapStyle}>
            <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center num text-[15px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{prog.indexOf(d) + 1}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[17px] font-semibold truncate">{d.name || i18t("Workout")}</span>
              <span className="block text-[13px] t-sec truncate num">{d.exercises.length ? i18t("Exercises: {{n}}", { n: d.exercises.length }) + ' · ' + d.exercises.map(x => x.name).join(', ') : i18t("No exercises yet")}</span>
            </span>
            <span className="shrink-0 flex t-mut" style={{ transform: dayOpen[d.id] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
          </button></h2>
          <div id={`day-${d.id}`} className={'fold' + (dayOpen[d.id] ? ' open' : '')} aria-hidden={!dayOpen[d.id]}><div className="fold-in"><div className="px-4 pb-4 pt-1 space-y-3">
          <label className="block"><span className="text-[13px] font-medium t-sec">{i18t("Day name")}</span>
          <input aria-label={i18t("Day name")} id={`dn-${d.id}`} className="mt-1 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[15px] font-semibold" value={d.name} onChange={e => editDay(d.id, e.target.value)} /></label>
          {d.exercises.map(e => (
            <div key={e.id} className="bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3">
              {(() => {
                const op = !!edOpen[e.id];
                const run = ssRunOf(d.exercises, e.id), nSubs = normSubs(e.subs).length;
                return (<>
              <div className="flex items-start gap-2">
                <textarea rows={1} aria-label={i18t("Exercise name")} id={`en-${e.id}`} className="bg-transparent flex-1 min-w-0 text-[16px] font-semibold leading-snug resize-none pt-1.5" style={{ fieldSizing: 'content' }} value={e.name} onChange={ev => editEx(d.id, e.id, { name: ev.target.value.replace(/\n/g, ' ') })} />
                <button aria-label={i18t("Exercise settings")} aria-expanded={op} onClick={() => setEdOpen(o => ({ ...o, [e.id]: !o[e.id] }))} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center t-sec" style={{ ...tapStyle, background: op ? 'var(--accent-soft)' : 'var(--bg-card)', color: op ? 'var(--accent)' : undefined }}><Icon n="sliders" size={16} /></button>
                <button aria-label={i18t("Delete exercise")} onClick={() => delEx(d.id, e.id)} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ ...tapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="x" size={15} /></button>
              </div>
              <div className="mt-0.5"><ExHint lib={libFor(e)} /></div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[13px] font-medium t-sec me-auto">{i18t("Progression step")}</span>
                <button aria-label={i18t("Decrease step")} onClick={() => editEx(d.id, e.id, { step: stepAdj(e.step, -1) })} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center" style={tapStyle}><Icon n="minus" size={16} /></button>
                <span className="num min-w-[64px] text-center text-[16px] font-semibold">+{fW(e.step)}<span className="u">{wLab()}</span></span>
                <button aria-label={i18t("Increase step")} onClick={() => editEx(d.id, e.id, { step: stepAdj(e.step, 1) })} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center" style={tapStyle}><Icon n="plus" size={16} /></button>
              </div>
              {!op && (e.note || run || nSubs > 0) && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {e.note && <span className="h-7 max-w-full min-w-0 px-2.5 rounded-full inline-flex items-center text-[13px] t-sec bg-[var(--bg-card)]"><span className="truncate">{e.note}</span></span>}
                  {run && <span className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="link" size={13} />{i18t("Superset")}</span>}
                  {nSubs > 0 && <span className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[13px] t-sec bg-[var(--bg-card)] num"><Icon n="swap" size={13} />{i18t("Swaps: {{n}}", { n: nSubs })}</span>}
                </div>
              )}
              <div className={'fold' + (op ? ' open' : '')} aria-hidden={!op}><div className="fold-in space-y-2.5 pt-3">
                {d.exercises.length > 1 && (() => { const ix = d.exercises.findIndex(x => x.id === e.id), last = d.exercises.length - 1; return (
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium t-sec me-auto">{RQ('Порядок', 'Order')}</span>
                    <button aria-label={i18t("Move up")} disabled={ix === 0} onClick={() => moveEx(d.id, e.id, -1)} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec" style={{ ...tapStyle, opacity: ix === 0 ? 0.35 : 1 }}><Icon n="chevu" size={16} /></button>
                    <button aria-label={i18t("Move down")} disabled={ix === last} onClick={() => moveEx(d.id, e.id, 1)} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec" style={{ ...tapStyle, opacity: ix === last ? 0.35 : 1 }}><Icon n="chevd" size={16} /></button>
                  </div>
                ); })()}
                <input aria-label={i18t("Machine setup note")} id={`pn-${e.id}`} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 text-[14px] t-pri" placeholder={i18t("Add a setup note…")} value={e.note || ''} onChange={ev => editEx(d.id, e.id, { note: ev.target.value })} />
                {(() => {
                  const run = ssRunOf(d.exercises, e.id), has = d.exercises.findIndex(x => x.id === e.id) < d.exercises.length - 1;
                  if (!run && !has) return null;
                  return (
                    <div>
                      <button onClick={() => ssToggle(d.id, d.exercises, e.id)} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] text-[14px] font-semibold flex items-center justify-center gap-2" style={{ color: run ? 'var(--accent)' : 'var(--text-secondary)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="link" size={15} />{run ? i18t("Superset") + ' ' + (run.findIndex(x => x.id === e.id) + 1) + '/' + run.length + ' · ' + i18t("Remove from superset") : i18t("Superset with next")}</button>
                      {run && <div className="text-[12px] t-mut mt-1.5 px-1">{i18t("Sets alternate between the exercises; rest is timed after each round.")}</div>}
                    </div>
                  );
                })()}
                <SubsEditor ex={e} onChange={arr => ssSet(d.id, exs => exs.map(x => { if (x.id !== e.id) return x; const { subs: _s, ...r } = x; return arr.length ? { ...r, subs: arr } : r; }))} />
                <button aria-label={i18t("Delete exercise")} onClick={() => delEx(d.id, e.id)} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--danger-soft)] flex items-center justify-center gap-2 text-[14px] font-semibold text-[color:var(--danger)]" style={tapStyle}><Icon n="trash" size={16} />{i18t("Delete exercise")}</button>
              </div></div>
                </>);
              })()}
            </div>
          ))}
          <button onClick={() => addEx(d.id)} className="w-full h-12 rounded-[var(--radius-control)] border border-dashed border-[color:var(--border-subtle)] text-[15px] font-semibold t-pri flex items-center justify-center gap-2"><Icon n="plus" size={18} />{i18t("Add exercise")}</button>
          <button onClick={() => setLibDay(d.id)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="list" size={18} />{i18t("Add from library")}</button>
          {prog.length > 1 && (() => { const di = prog.indexOf(d); return (
            <div className="flex items-center gap-2 pt-1">
              <button aria-label={RQ('Переместить день выше', 'Move day up')} disabled={di === 0} onClick={() => moveDay(d.id, -1)} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={{ ...tapStyle, opacity: di === 0 ? 0.35 : 1 }}><Icon n="chevu" size={16} /></button>
              <button aria-label={RQ('Переместить день ниже', 'Move day down')} disabled={di === prog.length - 1} onClick={() => moveDay(d.id, 1)} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={{ ...tapStyle, opacity: di === prog.length - 1 ? 0.35 : 1 }}><Icon n="chevd" size={16} /></button>
              <button onClick={() => delDay(d.id)} className="ms-auto h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center gap-1.5" style={{ ...tapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={15} />{RQ('Удалить день', 'Delete day')}</button>
            </div>
          ); })()}
          </div></div></div>
        </section>
      ))}
      <div className="grid gap-2">
        {prog.length < 7 && <button onClick={addDay} className="w-full h-12 rounded-[var(--radius-control)] border border-dashed border-[color:var(--border-subtle)] text-[15px] font-semibold t-pri flex items-center justify-center gap-2"><Icon n="plus" size={18} />{RQ('Добавить тренировочный день', 'Add a workout day')}</button>}
        {tpl && tplEdited(st, tid) && <button onClick={() => { undoable(RQ('Программа восстановлена', 'Program restored')); upd(() => buildTplProgram(tpl)); }} className="w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={btnBack}>{RQ('Вернуть исходные упражнения', 'Restore the original exercises')}</button>}
      </div>
      {isAct && <section className={cardCls + " p-4"}>
        <div className="text-[15px] font-semibold">{i18t("Data")}</div>
        <p className="text-[13px] t-sec mt-1">{i18t("Everything is stored in this browser. Reset will delete workouts, notes and settings with no way back.")}</p>
        <button onClick={() => { if (!confirm) { setConfirm(true); return; } setSt(defaultState()); setConfirm(false); notify(i18t("Data reset")); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold" style={confirm ? { background: 'var(--danger)', color: 'var(--on-accent)', transition: 'background-color var(--dur) var(--ease), color var(--dur) var(--ease)' } : { background: 'var(--danger-soft)', color: 'var(--danger)', transition: 'background-color var(--dur) var(--ease), color var(--dur) var(--ease)' }}>{confirm ? i18t("Tap again: delete everything") : i18t("Reset all data")}</button>
        {confirm && <button onClick={() => setConfirm(false)} className="mt-2 w-full h-10 text-[14px] font-medium t-sec">{i18t("Cancel")}</button>}
      </section>}
      {libDay && <LibPanel onClose={() => setLibDay(null)} onAdd={lib => addLib(libDay, lib)} onRemove={lib => removeLib(libDay, lib)} has={l => { const dd = prog.find(x => x.id === libDay); return dd ? dd.exercises.filter(x => libFor(x) === l).length : 0; }} />}
    </div>
  );
}


const CatBadge = ({ on, children }) => <span className="shrink-0 h-6 px-2 rounded-full inline-flex items-center text-[11px] font-semibold" style={on ? { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' } : { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' }}>{children}</span>;
const CatChip = ({ children }) => <span className="h-7 px-2.5 rounded-full inline-flex items-center text-[12px] t-sec num" style={{ background: 'var(--bg-control)' }}>{children}</span>;
const RecDots = ({ r }) => <span className="inline-flex items-center gap-1" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: 4, background: i >= r[0] && i <= r[1] ? 'var(--accent)' : 'var(--bg-control)', border: '1px solid ' + (i >= r[0] && i <= r[1] ? 'var(--accent)' : 'var(--border-subtle)') }} />)}</span>;
const btnPri = { background: 'var(--accent)', color: 'var(--on-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
const btnSoft = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
const btnBack = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };

function CatalogView({ st, setSt, view, setView, sel, setSel }) {
  const [ask, setAsk] = useState(false);
  const [del, setDel] = useState(false);
  useEffect(() => { setAsk(false); setDel(false); }, [view, sel]);
  useEffect(() => { if (!del) return; const t = setTimeout(() => setDel(false), 4000); return () => clearTimeout(t); }, [del]);
  const infos = [...PROG_TPL.map(t => t.id), ...customIds(st), 'main'].map(id => progInfo(id, st));
  const cs = cycleState(st);
  const curId = st.progId || 'main';
  const go = (v, id) => { if (id) setSel(id); setView(v); try { window.scrollTo(0, 0); } catch (e) {} };
  const choose = info => {
    if (!info.main && cs.unfinished && !ask) { setAsk(true); return; }
    setSt(p => switchProgram(p, info.id));
    notify(i18t("Active program: {{name}}", { name: info.name }));
    setAsk(false); go('edit');
  };
  const badges = info => <>{info.custom && <CatBadge on>{i18t("Custom")}</CatBadge>}{info.edited && <CatBadge on>{RQ('Изменена', 'Edited')}</CatBadge>}{info.id === curId && <CatBadge>{i18t("Active")}</CatBadge>}</>;
  const BackBtn = ({ to, label }) => <button onClick={() => go(to)} className="h-9 -ms-1 px-1 inline-flex items-center gap-1 text-[14px] font-medium" style={{ ...btnBack, color: 'var(--accent)' }}><Icon n="arrowl" size={16} />{label}</button>;

  if (view === 'compare') {
    const rows = [
      [i18t("Days per week"), i => i.days],
      [i18t("Workout length"), i => i18t("~{{m}} min", { m: i.mins })],
      [i18t("Level"), i => rngTxt(i.lvl, LVL_KEYS)],
      [i18t("Main focus"), i => listTxt(i.focus, FOCUS_KEYS)],
      [i18t("Recovery demand"), i => <span className="inline-flex flex-col gap-1"><RecDots r={i.rec} /><span>{rngTxt(i.rec, REC_KEYS)}</span></span>],
      [i18t("Goal"), i => listTxt(i.goals, GOAL_KEYS)],
    ];
    const cell = { padding: '12px 10px', verticalAlign: 'top', borderTop: '1px solid var(--border-subtle)', minWidth: 124 };
    return (
      <div className="space-y-3">
        <div className="pt-2">
          <BackBtn to="catalog" label={i18t("Program catalog")} />
          <h1 className="h1">{i18t("Compare programs")}</h1>
        </div>
        <section className={cardCls} style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table className="text-[13px] t-pri" style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%' }}>
              <thead>
                <tr>
                  <th scope="col" style={{ position: 'sticky', insetInlineStart: 0, background: 'var(--bg-card)', minWidth: 96, padding: '12px 10px', zIndex: 1 }}><span className="sr-only">{i18t("Parameter")}</span></th>
                  {infos.map(i => <th key={i.id} scope="col" style={{ ...cell, borderTop: 'none', textAlign: 'start', background: i.id === curId ? 'var(--accent-soft)' : 'transparent' }}>
                    <button onClick={() => go('detail', i.id)} className="text-start text-[14px] font-semibold" style={{ ...btnBack, color: i.id === curId ? 'var(--accent)' : 'var(--text-primary)' }}>{i.name}</button>
                    <div className="mt-1 flex flex-wrap gap-1">{badges(i)}</div>
                  </th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, f]) => <tr key={label}>
                  <th scope="row" className="text-[12px] font-medium t-sec" style={{ ...cell, minWidth: 96, textAlign: 'start', position: 'sticky', insetInlineStart: 0, background: 'var(--bg-card)', zIndex: 1 }}>{label}</th>
                  {infos.map(i => <td key={i.id} className="num" style={{ ...cell, background: i.id === curId ? 'var(--accent-soft)' : 'transparent' }}>{f(i)}</td>)}
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>
        <p className="text-[12px] t-mut">{i18t("Swipe the table sideways. Tap a program name to open its card.")}</p>
        <p className="text-[12px] t-mut">{i18t("Workout length is estimated from the number of exercises. For your own program, level and focus are approximate.")}</p>
      </div>
    );
  }

  if (view === 'detail') {
    const info = infos.find(x => x.id === sel) || infos[0];
    const active = info.id === curId;
    const Row = ({ label, children }) => <div className="flex items-start justify-between gap-3 py-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}><span className="text-[13px] t-sec shrink-0">{label}</span><span className="text-[14px] font-medium text-end min-w-0 num" style={{ overflowWrap: 'anywhere' }}>{children}</span></div>;
    return (
      <div className="space-y-3">
        <div className="pt-2">
          <BackBtn to="catalog" label={i18t("Program catalog")} />
          <h1 className="h1">{info.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">{badges(info)}</div>
        </div>
        <section className={cardCls + " p-4"}>
          <p className="text-[15px] leading-relaxed">{info.about}</p>
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-1">{i18t("Who it suits")}</h2>
          <Row label={i18t("Level")}>{rngTxt(info.lvl, LVL_KEYS)}</Row>
          <Row label={i18t("Days per week")}>{info.days}</Row>
          <Row label={i18t("Workout length")}>{i18t("~{{m}} min", { m: info.mins })}</Row>
          <Row label={i18t("Goal")}>{listTxt(info.goals, GOAL_KEYS)}</Row>
          <Row label={i18t("Main focus")}>{listTxt(info.focus, FOCUS_KEYS)}</Row>
          <Row label={i18t("Recovery demand")}><span className="inline-flex items-center gap-2"><RecDots r={info.rec} />{rngTxt(info.rec, REC_KEYS)}</span></Row>
          {info.approx && <p className="text-[12px] t-mut mt-1">{info.main ? i18t("Level and focus are approximate.") : i18t("Your own program: level and focus are approximate.")}</p>}
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Main benefits")}</h2>
          <ul className="space-y-2">{info.pros.map((p, i) => <li key={i} className="flex items-start gap-2.5 text-[14px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}><Icon n="check" size={16} /></span><span className="min-w-0">{p}</span></li>)}</ul>
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Drawbacks and limits")}</h2>
          <ul className="space-y-2">{info.cons.map((p, i) => <li key={i} className="flex items-start gap-2.5 text-[14px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }}><Icon n="minus" size={16} /></span><span className="min-w-0">{p}</span></li>)}</ul>
          {(info.main || info.custom) && <p className="text-[12px] t-mut mt-3">{i18t("The benefits and drawbacks above are generated from your current exercises and update when you edit the program.")}</p>}
          {info.edited && <p className="text-[12px] t-mut mt-3">{RQ('Ты изменил упражнения этой программы: плюсы и минусы описывают её исходную версию.', 'You changed this program\'s exercises: the benefits and drawbacks describe its original version.')}</p>}
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Split")}</h2>
          <div className="space-y-3">{info.split.map((d, di) => <div key={di} className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
            <div className="flex items-baseline justify-between gap-2"><span className="text-[15px] font-semibold min-w-0" style={{ overflowWrap: 'anywhere' }}>{d.name}</span><span className="text-[12px] t-mut shrink-0 num">{i18p("plural.exercises", d.ex.length)}</span></div>
            <ul className="mt-1.5 space-y-0.5">{d.ex.map((n, ni) => <li key={ni} className="text-[13px] t-sec" style={{ overflowWrap: 'anywhere' }}>{n}</li>)}</ul>
          </div>)}</div>
          {!info.main && <p className="text-[12px] t-mut mt-3">{i18t("Rep ranges come from the program's periodization: a weekly wave by default, changeable in Program → Periodization. The program starts at cycle 1, week 1. Weights and history of your other programs are kept.")}</p>}
        </section>
        <button onClick={() => go(active ? 'edit' : 'editp', info.id)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="sliders" size={17} />{RQ('Изменить упражнения', 'Edit exercises')}</button>
        <section className={cardCls + " p-4"}>
          {ask ? (
            <>
              <div className="text-[14px]" role="alert">{i18t("Cycle {{c}} of the current program isn't finished. Its progress stays saved, and you can come back to it any time.", { c: st.cycle })}</div>
              <button onClick={() => choose(info)} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Switch anyway")}</button>
              <button onClick={() => setAsk(false)} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-pri" style={btnBack}>{i18t("Cancel")}</button>
            </>
          ) : active ? (
            <button disabled className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--bg-control)', color: 'var(--text-muted)' }}>{i18t("Active now")}</button>
          ) : (
            <button onClick={() => choose(info)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{info.main ? i18t("Back to «{{name}}»", { name: i18t("From the author (for the lazy)") }) : i18t("Choose this program")}</button>
          )}
          {info.custom && !active && !ask && <>
            <button onClick={() => { if (!del) { setDel(true); return; } setSt(p => { const pr = { ...(p.programs || {}) }; delete pr[info.id]; return { ...p, programs: pr }; }); setDel(false); notify(i18t("Program deleted")); go('catalog'); }} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...btnBack, background: del ? 'var(--danger)' : 'var(--danger-soft)', color: del ? 'var(--on-accent)' : 'var(--danger)' }}>{del ? i18t("Tap again: delete program") : i18t("Delete program")}</button>
            {del && <p className="mt-2 text-[12px] t-mut">{i18t("The program will be deleted. Its workouts stay in the history.")}</p>}
          </>}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="pt-2">
        <BackBtn to="edit" label={i18t("Program")} />
        <h1 className="h1">{i18t("Program catalog")}</h1>
      </div>
      <button onClick={() => go('build')} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Build your own program")}</button>
      <button onClick={() => go('compare')} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnSoft}>{i18t("Compare programs")}</button>
      {infos.map(i => (
        <button key={i.id} onClick={() => go('detail', i.id)} className={cardCls + " p-4 w-full text-start block"} style={{ ...btnBack, border: '1px solid ' + (i.id === curId ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-[17px] font-semibold" style={{ overflowWrap: 'anywhere' }}>{i.name}</div>
              <div className="text-[13px] t-sec mt-0.5">{i.tag}</div>
            </div>
            <span className="mt-1 shrink-0 t-mut"><Icon n="arrowr" size={16} /></span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
            {badges(i)}
            <CatChip>{i18t("{{d}} d/wk", { d: i.days })}</CatChip>
            <CatChip>{i18t("~{{m}} min", { m: i.mins })}</CatChip>
            <CatChip>{rngTxt(i.lvl, LVL_KEYS)}</CatChip>
            <CatChip>{listTxt(i.focus, FOCUS_KEYS)}</CatChip>
          </div>
        </button>
      ))}
    </div>
  );
}
/* ---------- План цикла: даты тренировок (необязательные), календарь и разбор расписания ---------- */
/* st.sched = { 'цикл|неделя|деньId': 'YYYY-MM-DD' } */
const schedKey = (c, w, d) => c + '|' + w + '|' + d;
const weekdayIdx = ds => { const [y, m, d] = ds.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; };
const weekShort = w => i18t(WEEK_TYPE_SHORT[(WEEKS[w - 1] || {}).type] || "M");
function doneDateOf(state, c, w, d) {
  const day = state.program.find(x => x.id === d);
  if (!day) return '';
  let min = '', all = day.exercises.length > 0;
  day.exercises.forEach(e => {
    const ws = ((state.logs[lk(c, w, e.id)] || {}).sets || []).filter(x => x && !isWarmupSet(x));
    if (!ws.length || !ws.every(x => x.done)) all = false;
    ws.forEach(x => { if (x.done && x.d && (!min || x.d < min)) min = x.d; });
  });
  return min ? (all ? min : '~' + min) : '';
}
function cycleSessions(state, c) {
  const out = [];
  const days = state.program.filter(d => d.exercises.length);
  weekNums().forEach(w => days.forEach((d, i) => {
    const dd = doneDateOf(state, c, w, d.id);
    const planned = (state.sched && state.sched[schedKey(c, w, d.id)]) || '';
    const done = dd && dd[0] !== '~' ? dd : '';
    out.push({ key: schedKey(c, w, d.id), c, w, d: d.id, idx: i + 1, name: d.name, planned, done, started: !!dd, date: done || (dd ? dd.slice(1) : '') || planned });
  }));
  return out;
}
const sessMuscles = (state, dayId) => {
  const day = state.program.find(x => x.id === dayId); const m = {};
  (day ? day.exercises : []).forEach(e => { const w = exWeights(e.id, e.name) || {}; Object.keys(w).forEach(k => { m[k] = (m[k] || 0) + w[k]; }); });
  return m;
};
const overlapOf = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); let mn = 0, mx = 0; const both = []; ks.forEach(k => { const x = a[k] || 0, y = b[k] || 0; mn += Math.min(x, y); mx += Math.max(x, y); if (x >= 100 && y >= 100) both.push(k); }); return { r: mx ? mn / mx : 0, both }; };
function freeDateNear(taken, from, avoid) {
  for (let i = 1; i <= 4; i++) for (const sgn of [1, -1]) {
    const d = addDays(from, sgn * i);
    if (d < today()) continue;
    if (taken.has(d) || taken.has(addDays(d, -1)) || taken.has(addDays(d, 1))) continue;
    if (avoid && avoid(d)) continue;
    return d;
  }
  return null;
}
function planHints(state, c) {
  const ses = cycleSessions(state, c).filter(x => x.date);
  if (ses.length < 2) return [];
  const H = [];
  const byDate = {};
  ses.forEach(x => { (byDate[x.date] = byDate[x.date] || []).push(x); });
  const dates = Object.keys(byDate).sort();
  const taken = new Set(dates);
  const lab = x => x.name + ' · ' + i18t("W{{w}}", { w: x.w });
  // 1. две тренировки в один день
  dates.forEach(d => { if (byDate[d].length > 1) { const mv = byDate[d].filter(x => !x.done).pop(); const to = mv && freeDateNear(taken, d); H.push({ id: 'same' + d, lvl: 'warn', title: i18t("Two workouts on {{d}}", { d: shortDate(d) }), why: i18t("A second full session the same day mostly adds fatigue: the weights in it are usually 10–15% lower and technique gets worse."), alt: [i18t("Move one of them to another day."), i18t("If you really want two sessions, split them by at least 6 hours and keep the second one light.")], move: mv && to ? { key: mv.key, to, label: lab(mv) } : null }); } });
  // 2. три и больше дней подряд
  let run = [dates[0]];
  const flush = () => {
    if (run.length >= 3) {
      const last = byDate[run[run.length - 1]].filter(x => !x.done)[0] || null;
      const to = last ? freeDateNear(taken, run[run.length - 1]) : null;
      H.push({ id: 'run' + run[0], lvl: 'warn', title: i18t("{{n}} days in a row: {{a}} – {{b}}", { n: run.length, a: shortDate(run[0]), b: shortDate(run[run.length - 1]) }), why: i18t("The nervous system and joints need about 48 hours between hard sessions. By the third day in a row working weights usually drop 5–10% and form slips, so the last workout gives less than it costs."), alt: [i18t("Put a rest or light cardio day in between."), i18t("If the days train different muscles (upper/lower), back-to-back is acceptable: watch how you feel."), i18t("Or keep the plan and make the third workout lighter (−10% weight).")], move: last && to ? { key: last.key, to, label: lab(last) } : null });
    }
  };
  for (let i = 1; i < dates.length; i++) { if (dayDiff(dates[i - 1], dates[i]) === 1) run.push(dates[i]); else { flush(); run = [dates[i]]; } }
  flush();
  // 3. одни и те же мышцы два дня подряд
  for (let i = 1; i < dates.length; i++) {
    if (dayDiff(dates[i - 1], dates[i]) !== 1) continue;
    const a = byDate[dates[i - 1]][0], b = byDate[dates[i]][0];
    if (a.d === b.d) continue;
    const o = overlapOf(sessMuscles(state, a.d), sessMuscles(state, b.d));
    if (o.r >= 0.35 && o.both.length) {
      const to = !b.done ? freeDateNear(taken, dates[i]) : null;
      H.push({ id: 'mus' + dates[i], lvl: 'info', title: i18t("Same muscles two days in a row: {{m}}", { m: o.both.slice(0, 3).map(k => MUSCLES[k]).join(', ') }), why: i18t("{{a}} and {{b}} hit the same main muscles. Big muscle groups recover in 48–72 hours, so the second day starts tired.", { a: a.name, b: b.name }), alt: [i18t("Leave a day between them or put the other workout in the middle.")], move: to ? { key: b.key, to, label: lab(b) } : null });
    }
  }
  // 4. тяжёлая неделя с перерывом меньше 48 ч
  const hard = ses.filter(x => WEEKS[x.w - 1] && WEEKS[x.w - 1].type === 'hard').sort((p, q) => (p.date < q.date ? -1 : 1));
  for (let i = 1; i < hard.length; i++) if (dayDiff(hard[i - 1].date, hard[i].date) < 2 && hard[i - 1].date !== hard[i].date) { H.push({ id: 'hard', lvl: 'info', title: i18t("Hard week with little rest"), why: i18t("In the hard week (4–6 reps) heavy sets tax the nervous system the most. 48 hours between sessions keeps the weights up."), alt: [i18t("Spread the hard-week workouts every other day if your schedule allows.")], move: null }); break; }
  // 5. длинный перерыв
  for (let i = 1; i < dates.length; i++) { const g = dayDiff(dates[i - 1], dates[i]); if (g >= 5) H.push({ id: 'gap' + dates[i], lvl: 'info', title: i18t("{{n}} days without training: {{a}} – {{b}}", { n: g - 1, a: shortDate(addDays(dates[i - 1], 1)), b: shortDate(addDays(dates[i], -1)) }), why: i18t("You won't lose strength in that time, but progress per week slows down. If it's a holiday or a busy week, that's fine."), alt: [i18t("If you can, move one workout into the gap.")], move: null }); }
  // 6. порядок недель
  for (const x of ses) { const prev = ses.find(y => y.w === x.w - 1 && !y.done && y.date && y.date > x.date); if (prev && !x.done) { H.push({ id: 'order', lvl: 'info', title: i18t("Weeks overlap"), why: i18t("{{a}} is planned after {{b}}. Progression goes light → medium → hard, so the weights may feel off.", { a: prev.name + ' · ' + i18t("W{{w}}", { w: prev.w }), b: x.name + ' · ' + i18t("W{{w}}", { w: x.w }) }), alt: [i18t("Swap the dates or finish the previous week first.")], move: null }); break; } }
  if (!H.length && ses.length >= 3) H.push({ id: 'ok', lvl: 'ok', title: i18t("Looks well balanced"), why: i18t("There is at least one day between workouts and the weeks go in order. That's an even load for recovery."), alt: [], move: null });
  return H;
}
function buildPlanIcs(state, c) {
  const pad2 = n => String(n).padStart(2, '0');
  const r = normRem(state.rem);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GymOtrYAd//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  cycleSessions(state, c).filter(x => x.planned && !x.done).forEach(x => {
    const [y, m, d] = x.planned.split('-').map(Number), [h, mi] = r.time.split(':').map(Number);
    const a = new Date(y, m - 1, d, h, mi), b = new Date(a.getTime() + r.mins * 60000);
    const f = t => t.getFullYear() + pad2(t.getMonth() + 1) + pad2(t.getDate()) + 'T' + pad2(t.getHours()) + pad2(t.getMinutes()) + '00';
    L.push('BEGIN:VEVENT', 'UID:plan-' + x.key.replace(/\|/g, '-') + '@smart-training-diary', 'SEQUENCE:' + Math.floor(Date.now() / 60000), 'DTSTAMP:' + stamp, 'DTSTART:' + f(a), 'DTEND:' + f(b), 'SUMMARY:' + esc(x.name + ' · ' + i18t("Cycle {{c}}, week {{w}}", { c: x.c, w: x.w })), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(i18t("Time to train")), 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
function PlanSummary({ st, onOpen }) {
  const ses = cycleSessions(st, st.cycle);
  const planned = ses.filter(x => x.planned || x.done).length;
  const next = ses.filter(x => !x.done && x.planned && x.planned >= today()).sort((a, b) => (a.planned < b.planned ? -1 : 1))[0];
  const warn = planHints(st, st.cycle).filter(h => h.lvl === 'warn').length;
  return (
    <section className={cardCls}>
      <button onClick={onOpen} className="w-full p-4 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="cal" size={19} /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-[16px] font-semibold">{i18t("Cycle plan")}</span>
          <span className="block text-[13px] t-sec truncate num">{planned ? i18t("{{n}} of {{t}} workouts have a date", { n: planned, t: ses.length }) + (next ? ' · ' + i18t("next: {{d}}", { d: shortDate(next.planned) }) : '') : i18t("Optional: put workouts on the calendar")}</span>
        </span>
        {warn > 0 && <span className="shrink-0 h-6 px-2 rounded-full text-[12px] font-semibold num" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i18t("{{n}} tips", { n: warn })}</span>}
        <span className="shrink-0 flex t-mut"><Icon n="right" size={18} /></span>
      </button>
    </section>
  );
}
function PlannerView({ st, setSt, onBack }) {
  const [c, setC] = useState(st.cycle);
  const [pick, setPick] = useState(null);
  const [off, setOff] = useState(0);
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  const [wOpen, setWOpen] = useState({});
  const [qOpen, setQOpen] = useState(false);
  const [hOpen, setHOpen] = useState({});
  useEffect(() => { let o = false; try { getDownloads().then(d => { if (!o) setDl(d || null); }).catch(() => {}); } catch (e) {} return () => { o = true; }; }, []);
  const ses = cycleSessions(st, c);
  const hints = planHints(st, c);
  const T = today();
  const setDate = (key, d) => setSt(p => { const sc = { ...(p.sched || {}) }; if (d) sc[key] = d; else delete sc[key]; return { ...p, sched: sc }; });
  const base0 = mondayOf(planStart(st, c, 1)), tMon = mondayOf(T);
  const start = addDays(dayDiff(base0, tMon) > 14 ? addDays(tMon, -7) : base0, off * 7);
  const weeks = [0, 1, 2, 3].map(i => addDays(start, i * 7));
  const byDate = {};
  ses.forEach(x => { if (x.date) (byDate[x.date] = byDate[x.date] || []).push(x); });
  const fillPattern = offs => { undoable(i18t("Plan filled")); setSt(p => {
    const sc = { ...(p.sched || {}) };
    const all = cycleSessions(p, c);
    const busy = new Set(all.filter(x => x.started).map(x => x.date));
    let d = today();
    all.filter(x => !x.started).forEach(x => {
      let guard = 0;
      while (guard++ < 400 && (offs.indexOf(weekdayIdx(d)) < 0 || busy.has(d))) d = addDays(d, 1);
      sc[x.key] = d; busy.add(d); d = addDays(d, 1);
    });
    return { ...p, sched: sc };
  }); };
  const clearAll = () => { undoable(i18t("Plan cleared")); setSt(p => { const sc = { ...(p.sched || {}) }; Object.keys(sc).forEach(k => { if (k.indexOf(c + '|') === 0) delete sc[k]; }); return { ...p, sched: sc }; }); };
  const exportIcs = async () => {
    const text = buildPlanIcs(st, c);
    if (!/BEGIN:VEVENT/.test(text)) { setMsg(i18t("Put at least one upcoming workout on a date first")); return; }
    const name = 'training-plan-cycle-' + c + '.ics';
    if (dl) { try { await dl.save({ filename: name, data: text }); setMsg(i18t("Calendar file saved. Open it to add the workouts to your calendar.")); return; } catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); return; } } }
    try { const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); setMsg(i18t("Calendar file saved. Open it to add the workouts to your calendar.")); } catch (e) { setMsg(i18t("Couldn't save the file here")); }
  };
  const tapDay = d => {
    if (!pick) return;
    const s0 = ses.find(x => x.key === pick);
    if (s0 && s0.done) return;
    setDate(pick, d); setPick(null);
  };
  const pickSes = pick ? ses.find(x => x.key === pick) : null;
  return (
    <div className="space-y-3">
      <BackLink onClick={onBack} label={i18t("Program")} />
      <div className="flex items-end justify-between gap-3">
        <h1 className="h1">{i18t("Cycle plan")}</h1>
        <div className="seg p-0.5 flex gap-0.5" role="radiogroup" aria-label={i18t("Cycle")}>
          {[st.cycle, st.cycle + 1].map(k => <button key={k} role="radio" aria-checked={c === k} onClick={() => { setC(k); setPick(null); setOff(0); }} className={'h-8 px-3 rounded-[var(--radius-control)] text-[13px] font-semibold num ' + (c === k ? 'seg-on' : 't-sec')} style={tapStyle}>{i18t("Cycle {{c}}", { c: k })}</button>)}
        </div>
      </div>
      <p className="text-[13px] t-sec leading-snug">{i18t("Dates are optional: plan all, some or none. Tap a workout below, then a day in the calendar. Change it any time.")}</p>

      <section className={cardCls + " p-3"}>
        <div className="flex items-center justify-between mb-2">
          <button onClick={() => setOff(o => o - 1)} aria-label={i18t("Previous week")} className="w-9 h-9 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={tapStyle}><Icon n="left" size={16} /></button>
          <div className="text-[14px] font-semibold num">{shortDate(weeks[0])} – {shortDate(addDays(weeks[3], 6))}</div>
          <button onClick={() => setOff(o => o + 1)} aria-label={i18t("Next week")} className="w-9 h-9 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={tapStyle}><Icon n="right" size={16} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-1">{[0, 1, 2, 3, 4, 5, 6].map(i => <div key={i} className="text-center text-[11px] t-mut">{weekdayShort(i)}</div>)}</div>
        {weeks.map(ws => (
          <div key={ws} className="grid grid-cols-7 gap-1 mb-1">
            {[0, 1, 2, 3, 4, 5, 6].map(i => {
              const d = addDays(ws, i), list = byDate[d] || [], isT = d === T, past = d < T;
              const canDrop = !!pick && !past;
              return (
                <button key={d} onClick={() => tapDay(d)} disabled={!canDrop} aria-label={shortDate(d) + (list.length ? ': ' + list.map(x => x.name).join(', ') : '')} className="relative rounded-[10px] min-h-[52px] p-1 flex flex-col items-center gap-0.5" style={{ ...tapStyle, background: canDrop ? 'var(--accent-soft)' : 'var(--bg-control)', opacity: past && !list.length ? 0.45 : 1, outline: isT ? '2px solid var(--accent)' : 'none', outlineOffset: -2 }}>
                  <span className="text-[12px] num t-sec">{Number(d.slice(8))}</span>
                  {list.slice(0, 2).map(x => <span key={x.key} className="w-full rounded-[6px] text-[10px] font-bold num leading-[16px] text-center" style={x.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>{weekShort(x.w)}{x.idx}</span>)}
                  {list.length > 2 && <span className="text-[10px] t-sec">+{list.length - 2}</span>}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] t-sec mt-2"><span>{i18t("L — light, M — medium, H — hard, D — deload week; number — workout")}</span><span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent)' }} />{i18t("done")}</span></div>
      </section>

      {pickSes && <div className="sticky z-20 glass rounded-full px-4 py-2 text-[13px] font-semibold flex items-center justify-between gap-2" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)', border: '1px solid var(--border-accent)' }} role="status"><span className="truncate">{i18t("Choose a day for: {{n}}", { n: pickSes.name + ' · ' + weekShort(pickSes.w) + pickSes.idx })}</span><button onClick={() => setPick(null)} className="shrink-0 t-sec" style={tapStyle}>{i18t("Cancel")}</button></div>}

      {weekNums().map(w => {
        const list = ses.filter(x => x.w === w), open = !!wOpen[w];
        const dated = list.filter(x => x.date).map(x => x.date).sort();
        const doneN = list.filter(x => x.done).length;
        return (
        <section key={w} className={cardCls + " overflow-hidden"}>
          <h2><button onClick={() => setWOpen(o => ({ ...o, [w]: !o[w] }))} aria-expanded={open} aria-controls={'pw-' + w} className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
            <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{weekShort(w)}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] font-semibold truncate">{i18t("Week {{w}}", { w })} · {WEEKS[w - 1].name}</span>
              <span className="block text-[13px] t-sec truncate num">{WEEKS[w - 1].lo}–{WEEKS[w - 1].hi} {i18t("reps")} · {doneN === list.length && list.length ? i18t("all done") : dated.length ? (dated.length === 1 ? shortDate(dated[0]) : shortDate(dated[0]) + ' – ' + shortDate(dated[dated.length - 1])) + (dated.length < list.length ? ' · ' + i18t("{{n}} without a date", { n: list.length - dated.length }) : '') : i18t("no dates")}</span>
            </span>
            <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
          </button></h2>
          <div id={'pw-' + w} className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-3 pb-3 space-y-1">
            {list.map(x => (
              <div key={x.key} className="flex items-center gap-1.5">
                <button onClick={() => !x.done && setPick(p => (p === x.key ? null : x.key))} disabled={x.done} aria-pressed={pick === x.key} className="flex-1 min-w-0 h-10 px-2.5 rounded-[var(--radius-control)] flex items-center gap-2 text-start" style={{ ...tapStyle, background: pick === x.key ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (pick === x.key ? 'var(--border-accent)' : 'transparent') }}>
                  <span className="shrink-0 w-7 h-6 rounded-[6px] text-[11px] font-bold num flex items-center justify-center" style={x.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--accent-soft)', color: 'var(--accent)' }}>{weekShort(w)}{x.idx}</span>
                  <span className="flex-1 min-w-0 truncate text-[14px] font-medium">{x.name}</span>
                  <span className="shrink-0 text-[13px] num" style={{ color: x.done ? 'var(--accent)' : x.planned ? 'var(--text-primary)' : 'var(--text-muted)' }}>{x.done ? i18t("done {{d}}", { d: shortDate(x.done) }) : x.planned ? shortDate(x.planned) : i18t("no date")}</span>
                </button>
                {!x.done && <span className="relative shrink-0 w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec"><Icon n="cal" size={16} /><input type="date" id={'sd-' + x.key.replace(/\|/g, '-')} aria-label={i18t("Date for {{n}}", { n: x.name })} value={x.planned} onClick={ev => { try { ev.currentTarget.showPicker(); } catch (e) {} }} onChange={ev => setDate(x.key, ev.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" style={tapStyle} /></span>}
                {!x.done && <button onClick={() => setDate(x.key, '')} disabled={!x.planned} aria-label={i18t("Remove date")} className="shrink-0 w-8 h-10 flex items-center justify-center t-mut" style={{ ...tapStyle, visibility: x.planned ? 'visible' : 'hidden' }}><Icon n="x" size={15} /></button>}
              </div>
            ))}
          </div></div></div>
        </section>
        );
      })}

      <section className={cardCls + " p-4"}>
        <div className="flex items-center gap-2"><span className="flex" style={{ color: ACCENT }}><Icon n="activity" size={18} /></span><h2 className="text-[17px] font-semibold">{i18t("Schedule review")}</h2></div>
        {!hints.length && <p className="text-[13px] t-sec mt-1">{i18t("Put at least two workouts on dates and tips about the order and rest will appear here.")}</p>}
        <div className="mt-2 space-y-2.5">
          {hints.map(h => (
            <div key={h.id} className="rounded-[var(--radius-control)] overflow-hidden" style={{ background: 'var(--bg-control)', borderLeft: '3px solid ' + (h.lvl === 'warn' ? 'var(--accent)' : h.lvl === 'ok' ? 'var(--accent-mid)' : 'var(--border-subtle)') }}>
              <button onClick={() => setHOpen(o => ({ ...o, [h.id]: !o[h.id] }))} aria-expanded={!!hOpen[h.id]} className="w-full px-3 py-2.5 flex items-center gap-2 text-start" style={tapStyle}>
                <span className="flex-1 min-w-0 text-[14px] font-semibold leading-snug">{h.title}</span>
                <span className="shrink-0 flex t-mut" style={{ transform: hOpen[h.id] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>
              </button>
              <div className={'fold' + (hOpen[h.id] ? ' open' : '')} aria-hidden={!hOpen[h.id]}><div className="fold-in"><div className="px-3 pb-2.5">
                <p className="text-[13px] t-sec leading-snug">{h.why}</p>
                {h.alt.length > 0 && <ul className="mt-1.5 space-y-1">{h.alt.map((a, i) => <li key={i} className="text-[13px] leading-snug flex gap-2"><span className="t-mut">•</span><span>{a}</span></li>)}</ul>}
              </div></div></div>
              {h.move && <div className="px-3 pb-2.5"><button onClick={() => { undoable(i18t("Moved {{n}} to {{d}}", { n: h.move.label, d: shortDate(h.move.to) })); setDate(h.move.key, h.move.to); }} className="h-8 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Move {{n}} to {{d}}", { n: h.move.label, d: shortDate(h.move.to) })}</button></div>}
            </div>
          ))}
          {hints.some(h => h.lvl !== 'ok') && <p className="text-[12px] t-mut">{i18t("These are tips, not rules. If your plan works for you, keep it.")}</p>}
        </div>
      </section>

      <section className={cardCls + " overflow-hidden"}>
        <h2><button onClick={() => setQOpen(o => !o)} aria-expanded={qOpen} aria-controls="pq" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="list" size={17} /></span>
          <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold truncate">{i18t("Quick fill")}</span><span className="block text-[13px] t-sec truncate">{i18t("Mon Wed Fri")} · {i18t("Tue Thu Sat")} · {i18t("Mon Thu Sat")}</span></span>
          <span className="shrink-0 flex t-mut" style={{ transform: qOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
        </button></h2>
        <div id="pq" className={'fold' + (qOpen ? ' open' : '')} aria-hidden={!qOpen}><div className="fold-in"><div className="px-4 pb-4">
          <p className="text-[13px] t-sec">{i18t("Places all remaining workouts from today on the chosen weekdays. Done ones stay as they are.")}</p>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {[[[0, 2, 4], i18t("Mon Wed Fri")], [[1, 3, 5], i18t("Tue Thu Sat")], [[0, 3, 5], i18t("Mon Thu Sat")]].map(([o, l]) => <button key={l} onClick={() => fillPattern(o)} className="h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold" style={tapStyle}>{l}</button>)}
          </div>
          <button onClick={clearAll} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Clear plan")}</button>
        </div></div></div>
      </section>

      <button onClick={exportIcs} className="w-full h-12 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-2" style={btnPri}><Icon n="cal" size={17} />{i18t("Add to calendar")}</button>
      {msg && <div className="text-[13px] t-sec" role="status">{msg}</div>}
      <p className="text-[12px] t-mut leading-snug">{i18t("Time and duration come from Reminders in More. After changes, add the file again: most calendars update the same events.")}</p>
    </div>
  );
}

function ProgramTab({ st, setSt, onMode }) {
  const [view, setView] = useState('edit');
  const [sel, setSel] = useState('main');
  const top = () => { try { window.scrollTo(0, 0); } catch (e) {} };
  if (view === 'editp') {
    if (sel === (st.progId || 'main')) return <ProgramEditor st={st} setSt={setSt} onMode={onMode} onPlan={() => { setView('plan'); top(); }} onCatalog={() => { setView('catalog'); top(); }} onBuild={() => { setView('build'); top(); }} />;
    return <ProgramEditor st={st} setSt={setSt} pid={sel} onBack={() => { setView('detail'); top(); }} onActivate={() => { setSt(p => switchProgram(p, sel)); notify(i18t("Active program: {{name}}", { name: progInfo(sel, st).name })); setView('edit'); top(); }} />;
  }
  if (view === 'plan') return <PlannerView st={st} setSt={setSt} onBack={() => { setView('edit'); top(); }} />;
  if (view === 'edit') return <ProgramEditor st={st} setSt={setSt} onMode={onMode} onPlan={() => { setView('plan'); top(); }} onCatalog={() => { setView('catalog'); top(); }} onBuild={() => { setView('build'); top(); }} />;
  if (view === 'build') return <BuilderView st={st} setSt={setSt} onBack={() => { setView('catalog'); top(); }} onCreated={id => { setSel(id); setView('detail'); top(); }} />;
  return <CatalogView st={st} setSt={setSt} view={view} setView={setView} sel={sel} setSel={setSel} />;
}


function BackLink({ onClick, label }) {
  return <button onClick={onClick} className="h-9 -ms-1 px-1 inline-flex items-center gap-1 text-[14px] font-medium" style={{ ...btnBack, color: 'var(--accent)' }}><Icon n="arrowl" size={16} />{label}</button>;
}
/* ---------- Схемы упражнений: фигура в начальной (бледно) и конечной позиции ---------- */
/* Боковой вид: h голова, s плечо, e локоть, w кисть, p таз, k колено, a лодыжка, t носок; e2/w2/k2/a2/t2 дальние конечности.
   Фронтальный вид (f: true): h, sl/sr, el/er, wl/wr, pl/pr, kl/kr, al/ar. Поле 120×120, пол y = 112. */
const STAND = { h: [60, 14], s: [60, 27], e: [60, 45], w: [61, 62], p: [60, 63], k: [60, 87], a: [60, 110], t: [70, 110] };
const FSTAND = { h: [60, 13], sl: [48, 27], sr: [72, 27], el: [45, 45], er: [75, 45], wl: [44, 62], wr: [76, 62], pl: [53, 63], pr: [67, 63], kl: [52, 87], kr: [68, 87], al: [52, 110], ar: [68, 110] };
const PZ = (o, base) => ({ ...(base || STAND), ...o });
const POSE = {
  benchLie: { props: [['bench', 18, 70, 82, 6]], a: { h: [26, 61], s: [36, 64], p: [74, 64], k: [94, 74], a: [98, 110], t: [106, 110], e: [46, 76], w: [40, 56] }, b: { e: [38, 46], w: [38, 28] }, eq: 'w' },
  skull: { props: [['bench', 18, 70, 82, 6]], a: { h: [26, 61], s: [36, 64], p: [74, 64], k: [94, 74], a: [98, 110], t: [106, 110], e: [38, 44], w: [24, 54] }, b: { e: [38, 44], w: [38, 26] }, eq: 'w' },
  seatPress: { props: [['seat', 36, 74, 30, 6], ['back', 30, 30, 6, 50]], a: { h: [40, 20], s: [40, 33], p: [42, 72], k: [66, 74], a: [68, 108], t: [76, 110], e: [34, 52], w: [52, 42] }, b: { e: [58, 38], w: [78, 38] }, eq: 'w' },
  dips: { props: [['bar', 46, 54, 36, 3], ['post', 74, 54, 3, 58]], a: { h: [58, 30], s: [58, 43], e: [44, 52], w: [62, 55], p: [58, 78], k: [52, 98], a: [62, 106], t: [68, 104] }, b: { h: [60, 14], s: [60, 27], e: [61, 41], w: [62, 55], p: [60, 62], k: [54, 84], a: [64, 92], t: [70, 90] } },
  rowBent: { a: { h: [84, 38], s: [73, 43], p: [46, 57], k: [52, 84], a: [48, 110], t: [58, 110], e: [72, 62], w: [72, 80] }, b: { e: [56, 42], w: [62, 62] }, eq: 'w' },
  rowSeat: { props: [['seat', 26, 82, 32, 6], ['foot', 92, 74, 4, 26], ['pulley', 108, 56]], a: { h: [48, 34], s: [46, 46], p: [40, 80], k: [66, 74], a: [90, 86], t: [94, 80], e: [64, 54], w: [82, 56] }, b: { h: [40, 30], s: [38, 43], e: [24, 56], w: [44, 58] }, eq: 'cable', from: [108, 56] },
  hinge: { a: { h: [86, 46], s: [74, 51], p: [44, 62], k: [60, 86], a: [56, 110], t: [66, 110], e: [72, 71], w: [70, 92] }, b: { h: [60, 14], s: [60, 27], p: [60, 63], k: [60, 87], a: [60, 110], t: [70, 110], e: [61, 45], w: [63, 64] }, eq: 'w' },
  goodMorning: { a: { h: [88, 52], s: [76, 56], p: [48, 60], k: [52, 86], a: [52, 110], t: [62, 110], e: [70, 66], w: [74, 54] }, b: { e: [52, 40], w: [58, 26] }, eq: 'w' },
  backExt: { props: [['pad', 58, 62, 5], ['foot', 22, 98, 10, 4]], a: { h: [80, 96], s: [72, 84], p: [58, 60], k: [40, 80], a: [24, 96], t: [20, 104], e: [76, 78], w: [80, 86] }, b: { h: [96, 44], s: [84, 50], e: [84, 62], w: [92, 58] } },
  curl: { a: {}, b: { e: [60, 45], w: [72, 31] }, eq: 'w' },
  curlCable: { props: [['pulley', 84, 108]], a: {}, b: { e: [60, 45], w: [72, 31] }, eq: 'cable', from: [84, 108] },
  pushdown: { props: [['pulley', 80, 4]], a: { e: [60, 45], w: [73, 33] }, b: { e: [60, 45], w: [63, 63] }, eq: 'cable', from: [80, 4] },
  squat: { a: { h: [66, 42], s: [60, 54], p: [38, 80], k: [64, 82], a: [58, 110], t: [68, 110], e: [50, 62], w: [56, 50] }, b: { h: [60, 14], s: [60, 27], p: [60, 63], k: [60, 87], a: [60, 110], t: [70, 110], e: [52, 38], w: [57, 25] }, eq: 'w' },
  legPress: { props: [['back', 22, 54, 6, 34, -28], ['seat', 26, 84, 34, 6]], a: { h: [24, 52], s: [32, 60], p: [52, 84], k: [64, 58], a: [84, 62], t: [88, 56], e: [42, 78], w: [54, 88] }, b: { k: [76, 68], a: [98, 50], t: [102, 44] }, plate: 'feet' },
  lunge: { a: { h: [58, 32], s: [58, 45], p: [58, 78], k: [78, 88], a: [78, 110], t: [88, 110], k2: [46, 104], a2: [32, 104], t2: [28, 110], e: [58, 62], w: [58, 80] }, b: { h: [58, 14], s: [58, 27], p: [58, 62], k: [72, 86], a: [80, 110], t: [90, 110], k2: [48, 86], a2: [38, 108], t2: [32, 110], e: [58, 45], w: [58, 62] }, eq: 'w' },
  legExt: { props: [['seat', 30, 76, 36, 6], ['back', 26, 32, 6, 50]], a: { h: [36, 20], s: [36, 33], p: [40, 74], k: [66, 76], a: [70, 104], t: [78, 106], e: [42, 54], w: [52, 72] }, b: { a: [94, 70], t: [98, 62] }, roll: 'a' },
  legCurlSeat: { props: [['seat', 30, 76, 36, 6], ['back', 26, 32, 6, 50]], a: { h: [36, 20], s: [36, 33], p: [40, 74], k: [66, 76], a: [94, 70], t: [98, 62], e: [42, 54], w: [52, 72] }, b: { a: [70, 104], t: [78, 106] }, roll: 'a' },
  legCurlLie: { props: [['bench', 14, 76, 86, 6]], a: { h: [20, 64], s: [30, 68], p: [62, 70], k: [86, 72], a: [110, 72], t: [114, 80], e: [24, 80], w: [20, 70] }, b: { a: [98, 48], t: [104, 44] }, roll: 'a' },
  bridge: { props: [['bench', 6, 66, 28, 6]], a: { h: [18, 58], s: [28, 64], p: [54, 96], k: [76, 80], a: [82, 110], t: [92, 110], e: [42, 84], w: [52, 92] }, b: { p: [56, 72], e: [42, 72], w: [54, 70] }, eq: 'p' },
  calf: { props: [['step', 60, 104, 16, 8]], a: { h: [60, 16], s: [60, 29], e: [60, 47], w: [61, 64], p: [60, 65], k: [60, 89], a: [60, 106], t: [70, 104] }, b: { h: [60, 8], s: [60, 21], e: [60, 39], w: [61, 56], p: [60, 57], k: [60, 81], a: [62, 98], t: [70, 104] }, eq: 'w' },
  calfSeat: { props: [['seat', 30, 70, 30, 6], ['step', 62, 104, 16, 8], ['pad', 66, 62, 4]], a: { h: [38, 16], s: [38, 29], p: [42, 68], k: [66, 68], a: [66, 104], t: [76, 104], e: [46, 48], w: [58, 62] }, b: { k: [66, 62], a: [68, 96], t: [76, 104] } },
  crunch: { a: { h: [24, 100], s: [34, 103], p: [66, 104], k: [80, 86], a: [96, 108], t: [102, 110], e: [44, 96], w: [50, 100] }, b: { h: [38, 80], s: [46, 90], e: [56, 84], w: [62, 90] } },
  crunchCable: { props: [['pulley', 62, 4]], a: { h: [66, 32], s: [62, 44], p: [60, 80], k: [62, 106], a: [86, 108], t: [90, 110], e: [70, 42], w: [68, 30] }, b: { h: [86, 62], s: [78, 62], e: [86, 52], w: [86, 42] }, eq: 'cable', from: [62, 4] },
  legRaise: { props: [['bar', 40, 4, 40, 3]], a: { h: [54, 22], s: [60, 30], e: [60, 18], w: [60, 6], p: [60, 64], k: [60, 86], a: [60, 108], t: [66, 108] }, b: { k: [82, 62], a: [104, 62], t: [108, 56] } },
  plank: { a: { h: [22, 84], s: [30, 90], e: [30, 108], w: [42, 108], p: [70, 96], k: [90, 101], a: [108, 106], t: [112, 110] }, b: null },
  frontRaise: { a: {}, b: { e: [74, 33], w: [90, 30] }, eq: 'w' },
  facePull: { props: [['pulley', 110, 26]], a: { e: [76, 32], w: [94, 28] }, b: { e: [48, 28], w: [66, 22] }, eq: 'cable', from: [110, 26] },
  pushUp: { a: { h: [22, 64], s: [32, 70], e: [33, 89], w: [34, 108], p: [70, 84], k: [90, 94], a: [108, 103], t: [113, 110] }, b: { h: [20, 90], s: [32, 96], e: [46, 98], p: [70, 101], k: [90, 104], a: [108, 107] } },
  invRow: { props: [['bar', 22, 52, 36, 3], ['post', 24, 52, 3, 60]], a: { h: [26, 84], s: [38, 80], e: [38, 67], w: [39, 55], p: [72, 92], k: [90, 100], a: [104, 108], t: [106, 100] }, b: { h: [28, 60], s: [40, 64], e: [56, 68], w: [41, 55], p: [74, 82], k: [92, 94] } },
  shrug: { f: true, a: {}, b: { h: [60, 11], sl: [48, 22], sr: [72, 22], el: [45, 40], er: [75, 40], wl: [44, 57], wr: [76, 57] }, eq: 'w' },
  ohTri: { props: [['seat', 40, 80, 30, 6]], a: { h: [56, 34], s: [56, 47], p: [56, 80], k: [78, 81], a: [80, 108], t: [88, 110], e: [60, 26], w: [46, 36] }, b: { w: [63, 8] }, eq: 'w' },
  kickback: { a: { h: [84, 38], s: [73, 43], p: [46, 57], k: [52, 84], a: [48, 110], t: [58, 110], e: [57, 47], w: [58, 65] }, b: { w: [40, 50] }, eq: 'w' },
  nordic: { props: [['pad', 16, 102, 4]], a: { h: [44, 34], s: [44, 47], p: [44, 84], k: [44, 108], a: [18, 108], t: [12, 110], e: [52, 62], w: [58, 52] }, b: { h: [112, 82], s: [100, 88], p: [67, 100], e: [100, 99], w: [105, 109] } },
  hipAbd: { f: true, seated: true, props: [['seat', 40, 76, 40, 6], ['back', 46, 22, 28, 46]], a: { el: [44, 46], er: [76, 46], wl: [46, 62], wr: [74, 62], kl: [50, 84], kr: [70, 84], al: [50, 108], ar: [70, 108] }, b: { kl: [32, 82], kr: [88, 82], al: [38, 108], ar: [82, 108] } },
  kickLeg: { props: [['post', 96, 30, 3, 82], ['pulley', 12, 108]], a: { h: [74, 20], s: [68, 32], e: [80, 44], w: [94, 46], p: [58, 66], k: [62, 88], a: [58, 109], t: [67, 110], k2: [56, 88], a2: [54, 110], t2: [63, 110] }, b: { k: [40, 78], a: [22, 90], t: [17, 84] } },
  pallof: { props: [['pulley', 108, 36]], a: { e: [54, 44], w: [68, 40] }, b: { e: [78, 33], w: [94, 33] }, eq: 'cable', from: [108, 36] },
  deadBug: { a: { h: [18, 100], s: [30, 102], p: [64, 104], k: [66, 80], a: [88, 80], t: [94, 76], e: [30, 86], w: [31, 70], e2: [30, 86], w2: [31, 70], k2: [66, 80], a2: [88, 80], t2: [94, 76] }, b: { e: [16, 96], w: [4, 98], k: [86, 100], a: [108, 102], t: [113, 96] } },
  farmer: { a: { h: [60, 14], s: [60, 27], e: [60, 45], w: [61, 64], p: [60, 63], k: [66, 86], a: [72, 109], t: [82, 110], k2: [56, 88], a2: [50, 108], t2: [58, 110], e2: [58, 45], w2: [57, 64] }, b: null, eq: 'w' },
  /* фронтальный вид */
  ohp: { f: true, a: { el: [36, 40], er: [84, 40], wl: [38, 22], wr: [82, 22] }, b: { el: [42, 12], er: [78, 12], wl: [46, 2], wr: [74, 2] }, eq: 'w' },
  ohpSeat: { f: true, props: [['seat', 40, 76, 40, 6]], seated: true, a: { el: [36, 40], er: [84, 40], wl: [38, 22], wr: [82, 22] }, b: { el: [42, 12], er: [78, 12], wl: [46, 2], wr: [74, 2] }, eq: 'w' },
  lateral: { f: true, a: { el: [44, 44], er: [76, 44], wl: [43, 60], wr: [77, 60] }, b: { el: [32, 30], er: [88, 30], wl: [16, 32], wr: [104, 32] }, eq: 'w' },
  lateralCable: { f: true, props: [['pulley', 100, 108]], a: { el: [44, 44], er: [76, 44], wl: [43, 60], wr: [62, 62] }, b: { el: [32, 30], wl: [16, 32] }, eq: 'cable1', from: [100, 108] },
  upright: { f: true, a: { el: [48, 46], er: [72, 46], wl: [54, 62], wr: [66, 62] }, b: { el: [32, 26], er: [88, 26], wl: [52, 34], wr: [68, 34] }, eq: 'w' },
  fly: { f: true, seated: true, props: [['back', 46, 22, 28, 46]], a: { el: [30, 32], er: [90, 32], wl: [18, 38], wr: [102, 38] }, b: { el: [44, 38], er: [76, 38], wl: [56, 40], wr: [64, 40] } },
  revFly: { f: true, seated: true, props: [['back', 46, 22, 28, 46]], a: { el: [44, 38], er: [76, 38], wl: [56, 40], wr: [64, 40] }, b: { el: [30, 32], er: [90, 32], wl: [16, 34], wr: [104, 34] } },
  pullup: { f: true, props: [['bar', 22, 4, 76, 3]], a: { h: [60, 30], sl: [47, 42], sr: [73, 42], el: [40, 24], er: [80, 24], wl: [36, 6], wr: [84, 6], pl: [53, 76], pr: [67, 76], kl: [53, 96], kr: [67, 96], al: [54, 116], ar: [66, 116] }, b: { h: [60, 12], sl: [47, 26], sr: [73, 26], el: [32, 28], er: [88, 28], wl: [36, 6], wr: [84, 6], pl: [53, 60], pr: [67, 60], kl: [53, 82], kr: [67, 82], al: [54, 102], ar: [66, 102] } },
  pulldown: { f: true, seated: true, props: [['pulley', 60, 0]], a: { el: [40, 22], er: [80, 22], wl: [34, 6], wr: [86, 6] }, b: { el: [32, 44], er: [88, 44], wl: [36, 28], wr: [84, 28] }, eq: 'bar', from: [60, 0] },
};
const POSE_OF = {
  "Barbell bench press": 'benchLie', "Dumbbell bench press": 'benchLie', "Close-grip bench press": 'benchLie', "Skull crusher": 'skull',
  "Seated chest press machine": 'seatPress', "Dip machine press": 'seatPress', "Dips": 'dips', "Pec deck / chest fly": 'fly',
  "Pull-ups": 'pullup', "Lat pulldown": 'pulldown', "Barbell bent-over row": 'rowBent', "One-arm dumbbell row": 'rowBent', "Seated cable row": 'rowSeat', "Lever row machine": 'rowSeat',
  "Back extension": 'backExt', "Deadlift": 'hinge', "Romanian deadlift": 'hinge', "Dumbbell Romanian deadlift": 'hinge', "Good morning": 'goodMorning',
  "Overhead press": 'ohp', "Seated dumbbell press": 'ohpSeat', "Shoulder press machine": 'ohpSeat', "Dumbbell lateral raise": 'lateral', "Cable lateral raise": 'lateralCable', "Lateral raise machine": 'lateral',
  "Reverse pec deck": 'revFly', "Cable face pull": 'facePull', "Dumbbell front raise": 'frontRaise', "Barbell upright row": 'upright',
  "Barbell curl": 'curl', "Dumbbell curl": 'curl', "Hammer curl": 'curl', "Cable curl": 'curlCable', "Cable triceps extension": 'pushdown', "Reverse-grip extensions": 'pushdown',
  "Squat": 'squat', "Front squat": 'squat', "Hack squat": 'squat', "Leg press": 'legPress', "Dumbbell lunges": 'lunge', "Reverse lunges": 'lunge', "Leg extension": 'legExt',
  "Lying leg curl": 'legCurlLie', "Seated leg curl": 'legCurlSeat', "Glute bridge": 'bridge', "Standing calf raise": 'calf', "Seated calf raise": 'calfSeat', "Calf press on leg press": 'legPress', "Dumbbell calf raise": 'calf',
  "Crunches": 'crunch', "Hanging leg raise": 'legRaise', "Plank": 'plank', "Cable crunch": 'crunchCable',
  "Incline barbell bench press": 'benchLie', "Incline dumbbell press": 'benchLie', "Decline bench press": 'benchLie', "Smith machine bench press": 'benchLie', "Incline chest press machine": 'seatPress', "Dumbbell flyes": 'fly', "Low-to-high cable fly": 'fly', 
  "Push-ups": 'pushUp', "Inverted row": 'invRow', "Barbell shrug": 'shrug', "Dumbbell shrug": 'shrug', "Overhead dumbbell triceps extension": 'ohTri', "Overhead cable triceps extension": 'ohTri',
  "Triceps kickback": 'kickback', "Nordic hamstring curl": 'nordic', "Hip abduction machine": 'hipAbd', "Cable glute kickback": 'kickLeg', "Pallof press": 'pallof', "Dead bug": 'deadBug', "Farmer's walk": 'farmer',"Floor press": 'benchLie', "Chin-ups": 'pullup', "Neutral-grip pull-ups": 'pullup', "Assisted pull-up machine": 'pullup', "Close-grip lat pulldown": 'pulldown', "Straight-arm pulldown": 'pulldown', "T-bar row": 'rowBent', "Chest-supported dumbbell row": 'rowBent', "Pendlay row": 'rowBent', "Rack pull": 'hinge', "Machine lat pulldown": 'pulldown', "Single-arm cable row": 'rowSeat', "Arnold press": 'ohpSeat', "Push press": 'ohp', "Smith machine shoulder press": 'ohpSeat', "Landmine press": 'ohp', "Cable front raise": 'frontRaise', "Cable upright row": 'upright', "Seated rear delt raise": 'revFly', "Band pull-apart": 'revFly', "Lying lateral raise": 'lateral', "EZ-bar curl": 'curl', "Preacher curl": 'curl', "Incline dumbbell curl": 'curl', "Concentration curl": 'curl', "Machine curl": 'curl', "Reverse curl": 'curl', "Rope hammer curl": 'curlCable', "Rope pushdown": 'pushdown', "Dumbbell skull crusher": 'skull', "Bench dips": 'dips', "Triceps dip machine": 'seatPress', "Goblet squat": 'squat', "Bulgarian split squat": 'lunge', "Walking lunges": 'lunge', "Step-ups": 'lunge', "Smith machine squat": 'squat', "Box squat": 'squat', "Pendulum squat": 'squat', "Belt squat": 'squat', "Single-leg leg press": 'legPress', "Sumo deadlift": 'hinge', "Trap bar deadlift": 'hinge', "Hip thrust": 'bridge', "Cable pull-through": 'hinge', "Kettlebell swing": 'hinge', "Single-leg calf raise": 'calf', "Hanging knee raise": 'legRaise', "Captain's chair leg raise": 'legRaise', "Reverse crunch": 'crunch', "Decline crunch": 'crunch', "Bicycle crunch": 'crunch', "Ab wheel rollout": 'plank', "Side plank": 'plank', "Russian twist": 'crunch',
};
function ExPose({ lib, size = 120, label }) {
  const key = lib && POSE_OF[lib.name];
  const P = key && POSE[key];
  if (!P) return null;
  const eq = lib.eq;
  const fg = 'var(--text-primary)', mut = 'var(--text-muted)', acc = 'var(--accent)';
  const L = (a, b, w, c, o) => a && b ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} /> : null;
  const prop = (pr, i) => {
    const [t, x, y, w, h, rot] = pr;
    const st = { fill: 'none', stroke: mut, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
    if (t === 'pulley') return <g key={i}><circle cx={x} cy={y} r="3.5" {...st} /></g>;
    if (t === 'pad') return <circle key={i} cx={x} cy={y} r={w} {...st} />;
    if (t === 'bar') return <line key={i} x1={x} y1={y} x2={x + w} y2={y} stroke={mut} strokeWidth="3" strokeLinecap="round" />;
    if (t === 'post') return <line key={i} x1={x} y1={y} x2={x} y2={y + h} stroke={mut} strokeWidth="2" strokeLinecap="round" />;
    return <rect key={i} x={x} y={y} width={w} height={h} rx="2" {...st} transform={rot ? `rotate(${rot} ${x} ${y + h})` : undefined} />;
  };
  const gear = (q, o) => {
    if (!q) return null;
    const pts = P.f ? [q.wl, q.wr] : [P.eq === 'p' ? q.p : q.w];
    const out = [];
    if (P.eq === 'cable' || P.eq === 'cable1' || P.eq === 'bar') {
      const tgt = P.eq === 'bar' ? [(q.wl[0] + q.wr[0]) / 2, q.wl[1]] : P.f ? q.wr : q.w;
      out.push(<line key="c" x1={P.from[0]} y1={P.from[1]} x2={tgt[0]} y2={tgt[1]} stroke={mut} strokeWidth="1.5" strokeDasharray="3 3" opacity={o} />);
      if (P.eq === 'bar') out.push(<line key="b" x1={q.wl[0] - 6} y1={q.wl[1]} x2={q.wr[0] + 6} y2={q.wr[1]} stroke={acc} strokeWidth="3" strokeLinecap="round" opacity={o} />);
      return out;
    }
    if (P.eq !== 'w' && P.eq !== 'p') return null;
    if (P.f && eq === 'barbell') {
      out.push(<line key="bb" x1={q.wl[0] - 14} y1={q.wl[1]} x2={q.wr[0] + 14} y2={q.wr[1]} stroke={acc} strokeWidth="3" strokeLinecap="round" opacity={o} />);
      out.push(<rect key="pl" x={q.wl[0] - 18} y={q.wl[1] - 8} width="4" height="16" rx="1.5" fill={acc} opacity={o} />, <rect key="pr" x={q.wr[0] + 14} y={q.wr[1] - 8} width="4" height="16" rx="1.5" fill={acc} opacity={o} />);
      return out;
    }
    pts.forEach((pt, i) => {
      if (!pt) return;
      if (eq === 'barbell') out.push(<circle key={i} cx={pt[0]} cy={pt[1]} r="8" fill="none" stroke={acc} strokeWidth="3" opacity={o} />);
      else if (eq === 'dumbbell') out.push(<rect key={i} x={pt[0] - 5} y={pt[1] - 3} width="10" height="6" rx="2" fill={acc} opacity={o} />);
      else if (eq === 'machine' || eq === 'cable') out.push(<rect key={i} x={pt[0] - 3} y={pt[1] - 3} width="6" height="6" rx="1.5" fill="none" stroke={acc} strokeWidth="2" opacity={o} />);
    });
    return out;
  };
  const side = (q, o) => (
    <g opacity={o}>
      {L(q.s, q.e2 || null, 5, fg, 0.45)}{L(q.e2, q.w2, 5, fg, 0.45)}
      {L(q.p, q.k2 || null, 6, fg, 0.45)}{L(q.k2, q.a2, 6, fg, 0.45)}{L(q.a2, q.t2, 5, fg, 0.45)}
      <circle cx={q.h[0]} cy={q.h[1]} r="7" fill={fg} />
      {L(q.s, q.p, 10, fg)}{L(q.p, q.k, 7, fg)}{L(q.k, q.a, 6, fg)}{L(q.a, q.t, 5, fg)}
      {L(q.s, q.e, 5.5, fg)}{L(q.e, q.w, 5, fg)}
    </g>
  );
  const front = (q, o) => {
    const sm = [(q.sl[0] + q.sr[0]) / 2, (q.sl[1] + q.sr[1]) / 2], pm = [(q.pl[0] + q.pr[0]) / 2, (q.pl[1] + q.pr[1]) / 2];
    return (
      <g opacity={o}>
        <circle cx={q.h[0]} cy={q.h[1]} r="7" fill={fg} />
        <path d={`M${q.sl[0]} ${q.sl[1]} L${q.sr[0]} ${q.sr[1]} L${q.pr[0]} ${q.pr[1]} L${q.pl[0]} ${q.pl[1]} Z`} fill={fg} stroke={fg} strokeWidth="4" strokeLinejoin="round" />
        {L(q.sl, q.el, 5.5, fg)}{L(q.el, q.wl, 5, fg)}{L(q.sr, q.er, 5.5, fg)}{L(q.er, q.wr, 5, fg)}
        {L(q.pl, q.kl, 7, fg)}{L(q.kl, q.al, 6, fg)}{L(q.pr, q.kr, 7, fg)}{L(q.kr, q.ar, 6, fg)}
        {L(sm, q.h, 4, fg)}{pm && null}
      </g>
    );
  };
  const base = P.f ? (P.seated ? { ...FSTAND, pl: [52, 66], pr: [68, 66], kl: [48, 84], kr: [72, 84], al: [48, 108], ar: [72, 108] } : FSTAND) : STAND;
  const A = { ...base, ...P.a };
  const B = P.b ? { ...A, ...P.b } : null;
  const draw = P.f ? front : side;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label || i18t("Exercise diagram")} style={{ display: 'block' }}>
      <line x1="4" y1="113" x2="116" y2="113" stroke={mut} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      {(P.props || []).map(prop)}
      {B && draw(A, 0.28)}{B && gear(A, 0.28)}
      {draw(B || A, 1)}{gear(B || A, 1)}
      {P.roll && (B || A)[P.roll] && <circle cx={(B || A)[P.roll][0] + 2} cy={(B || A)[P.roll][1] - 2} r="4.5" fill="none" stroke={acc} strokeWidth="2" />}
    </svg>
  );
}

function ExHint({ lib }) {
  const [open, setOpen] = useState(false);
  if (!lib) return null;
  const mus = libMuscles(lib);
  return (
    <div>
      <button aria-expanded={open} onClick={() => setOpen(o => !o)} className="h-8 -ms-0.5 px-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold" style={{ ...btnBack, color: 'var(--accent)' }}>
        {i18t("How to perform")}
        <span style={{ display: 'flex', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span>
      </button>
      <Reveal open={open}>{(
        <div className="pt-1 pb-1">
          {POSE_OF[lib.name] && <div className="float-end ms-3 mb-1 rounded-[var(--radius-control)] bg-[var(--bg-card)] p-1"><ExPose lib={lib} size={104} label={i18t("Diagram: {{n}}", { n: i18t(lib.name) })} /></div>}
          <p className="text-[13px] leading-snug t-pri">{i18t(lib.d)}</p>
          <p className="mt-2 text-[13px] leading-snug rounded-[var(--radius-control)] px-3 py-2" style={{ background: 'var(--accent-soft)' }}><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(lib.t)}</p>
          {mus.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{mus.map(m => <CatChip key={m}>{m}</CatChip>)}</div>}
          <div style={{ clear: 'both' }} />
        </div>
      )}</Reveal>
    </div>
  );
}
function LibPanel({ onAdd, onRemove, onAddOwn, has, onClose }) {
  useDialogFocus(onClose);
  const [q, setQ] = useState('');
  const [g, setG] = useState('chest');
  const [own, setOwn] = useState('');
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const ql = q.trim().toLowerCase();
  const list = LIB.filter(l => (ql ? libMatch(l, ql) : l.g === g));
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={i18t("Exercise library")} className="enter w-full max-w-md flex flex-col" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', padding: 16, paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', height: '88vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[19px] font-semibold" style={{ letterSpacing: '-0.01em' }}>{i18t("Exercise library")}</h2>
          <button aria-label={i18t("Close")} onClick={onClose} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={18} /></button>
        </div>
        <input id="lib-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={i18t("Search exercises")} aria-label={i18t("Search exercises")} autoComplete="off" spellCheck={false} className="h-11 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[15px] t-pri mb-2" />
        <div className="flex gap-1.5 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {GROUPS.map(([id, key]) => <button key={id} aria-pressed={!ql && g === id} onClick={() => { setG(id); setQ(''); }} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...(!ql && g === id ? segOn : segOff), touchAction: 'manipulation' }}>{i18t(key)}</button>)}
        </div>
        <div className="overflow-y-auto flex-1 space-y-2 pt-1" style={{ minHeight: 0, overscrollBehavior: 'contain' }}>
          {list.length === 0 && <div className="py-6 text-center text-[14px] t-mut">{i18t("Nothing found")}</div>}
          {list.map(l => {
            const n = has(l);
            const mus = libMuscles(l);
            return (
              <div key={l.id} className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
                <div className="flex items-start gap-3">
                  {POSE_OF[l.name] && <div className="shrink-0 rounded-[12px] bg-[var(--bg-card)]" aria-hidden="true"><ExPose lib={l} size={56} /></div>}
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold leading-snug" style={{ overflowWrap: 'anywhere' }}>{i18t(l.name)}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className="h-6 px-2 rounded-full inline-flex items-center text-[11px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i18t(EQ_KEYS[l.eq])}</span>
                      {mus.slice(0, 2).map(m => <span key={m} className="h-6 px-2 rounded-full inline-flex items-center text-[11px] t-sec" style={{ background: 'var(--bg-card)' }}>{m}</span>)}
                    </div>
                  </div>
                  <button onClick={() => (n > 0 && onRemove ? onRemove(l) : onAdd(l))} aria-label={(n > 0 && onRemove ? i18t("Remove") : i18t("Add")) + ': ' + i18t(l.name)} className="shrink-0 h-9 min-w-[44px] px-3 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-1" style={n > 0 ? { ...btnSoft, touchAction: 'manipulation' } : btnPri}>
                    {n > 0 ? <><Icon n="check" size={14} />{n > 1 ? '×' + n : ''}</> : <><Icon n="plus" size={14} />{i18t("Add")}</>}
                  </button>
                </div>
                <p className="mt-2 text-[13px] leading-snug t-sec">{i18t(l.d)}</p>
                <p className="mt-1.5 text-[12px] leading-snug t-mut"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(l.t)}</p>
              </div>
            );
          })}
          {onAddOwn && <div className="rounded-[var(--radius-control)] p-3" style={{ border: '1px dashed var(--border-subtle)' }}>
            <div className="text-[13px] font-semibold">{i18t("Add your own exercise")}</div>
            <div className="mt-2 flex gap-2">
              <input id="lib-own" value={own} maxLength={80} onChange={e => setOwn(e.target.value)} placeholder={i18t("Exercise name")} aria-label={i18t("Exercise name")} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 text-[14px] t-pri" />
              <button disabled={!own.trim()} onClick={() => { onAddOwn(own.trim()); setOwn(''); }} className="shrink-0 h-10 px-4 rounded-full text-[13px] font-semibold" style={{ ...btnPri, opacity: own.trim() ? 1 : 0.4 }}>{i18t("Add")}</button>
            </div>
          </div>}
        </div>
        <button onClick={onClose} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Done")}</button>
      </div>
    </div>, document.body);
}
function BuilderView({ st, setSt, onBack, onCreated }) {
  const [draft, setDraftS] = useState(loadDraft);
  const [open, setOpen] = useState(false);
  const setDraft = f => setDraftS(p => { const n = typeof f === 'function' ? f(p) : f; try { localStorage.setItem(BK, JSON.stringify(n)); } catch (e) {} return n; });
  const day = draft.days[draft.sel] || draft.days[0];
  const editDay = (i, patch) => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === i ? { ...d, ...patch } : d) }));
  const addDay = () => setDraft(p => p.days.length >= 7 ? p : { ...p, days: [...p.days, { id: 'b' + uid(), name: '', ex: [] }], sel: p.days.length });
  const delDay = i => setDraft(p => p.days.length <= 1 ? p : { ...p, days: p.days.filter((_, j) => j !== i), sel: Math.max(0, Math.min(p.sel, p.days.length - 2)) });
  const addLib = lib => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === p.sel && d.ex.length < 20 ? { ...d, ex: [...d.ex, { k: uid(), lib: lib.id, name: '', step: lib.step }] } : d) }));
  const addOwn = nm => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === p.sel && d.ex.length < 20 ? { ...d, ex: [...d.ex, { k: uid(), lib: '', name: nm, step: 2.5 }] } : d) }));
  const moveEx = (i, dir) => { const a = day.ex.slice(); const j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; editDay(draft.sel, { ex: a }); };
  const removeLib = lib => setDraft(p => ({ ...p, days: p.days.map((d, j) => { if (j !== p.sel) return d; const i = d.ex.map(x => x.lib).lastIndexOf(lib.id); return i < 0 ? d : { ...d, ex: d.ex.filter((_, k) => k !== i) }; }) }));
  const removeEx = i => editDay(draft.sel, { ex: day.ex.filter((_, j) => j !== i) });
  const total = draft.days.reduce((t, d) => t + d.ex.length, 0);
  const prog = draftProgram(draft, 'dr', true);
  registerLib(prog);
  const live = total > 0 ? analyzeMain(prog, st, 1) : null;
  const generic = i18t("The split is yours alone and nobody checks it, so review it every few cycles");
  const customCount = customIds(st).length;
  const canCreate = total > 0 && customCount < 8;
  const create = () => {
    if (!canCreate) return;
    const id = 'my-' + uid();
    const program = draftProgram(draft, id, true);
    if (!program.length) return;
    registerLib(program);
    const name = draft.name.trim() || i18t("My program");
    setSt(p => ({ ...p, programs: { ...(p.programs || {}), [id]: { name, program, cycle: 1, maxCycle: 1, week: 1, day: program[0].id, plan: {} } } }));
    try { localStorage.removeItem(BK); } catch (e) {}
    notify(i18t("Program created: {{name}}", { name }));
    onCreated(id);
  };
  const dayLabel = (d, i) => d.name.trim() || i18t("Day {{n}}", { n: i + 1 });
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  const iconBtn = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <BackLink onClick={onBack} label={i18t("Program catalog")} />
        <h1 className="h1">{i18t("Program builder")}</h1>
        <div className="text-[13px] t-sec mt-1">{i18t("Pick exercises from the library, day by day.")}</div>
      </div>
      <section className={cardCls + " p-4"}>
        <label htmlFor="bld-name" className="text-[12px] font-medium t-sec">{i18t("Program name")}</label>
        <input id="bld-name" maxLength={60} value={draft.name} onChange={e => setDraft(p => ({ ...p, name: e.target.value }))} placeholder={i18t("My program")} className="mt-1.5 w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[17px] font-semibold t-pri" />
      </section>
      <section className={cardCls + " p-4"}>
        <div className="flex gap-1.5 overflow-x-auto pb-3" style={{ scrollbarWidth: 'none' }} role="tablist" aria-label={i18t("Days")}>
          {draft.days.map((d, i) => <button key={d.id} role="tab" aria-selected={i === draft.sel} onClick={() => setDraft(p => ({ ...p, sel: i }))} className="shrink-0 h-10 px-3.5 rounded-full text-[14px] font-semibold inline-flex items-center gap-2" style={{ ...(i === draft.sel ? segOn : segOff), ...iconBtn }}>{dayLabel(d, i)}<span className="num text-[12px] t-mut">{d.ex.length}</span></button>)}
          {draft.days.length < 7 && <button aria-label={i18t("Add day")} onClick={addDay} className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center" style={{ ...segOff, border: '1px dashed var(--border-subtle)', ...iconBtn }}><Icon n="plus" size={16} /></button>}
        </div>
        <div className="flex items-center gap-2">
          <input id="bld-day" aria-label={i18t("Day name")} maxLength={40} value={day.name} onChange={e => editDay(draft.sel, { name: e.target.value })} placeholder={i18t("Day {{n}}", { n: draft.sel + 1 })} className="flex-1 min-w-0 bg-transparent text-[20px] font-bold border-b border-[color:var(--border-subtle)] pb-2" />
          {draft.days.length > 1 && <button aria-label={i18t("Delete day")} onClick={() => delDay(draft.sel)} className="shrink-0 w-10 h-10 rounded-[var(--radius-control)] flex items-center justify-center t-mut" style={iconBtn}><Icon n="trash" size={17} /></button>}
        </div>
        <div className="mt-3 space-y-2">
          {day.ex.length === 0 && <div className="rounded-[var(--radius-control)] p-4 text-center text-[13px] t-mut" style={{ border: '1px dashed var(--border-subtle)' }}>{i18t("No exercises yet. Add the first one from the library.")}</div>}
          {day.ex.map((x, i) => {
            const lib = x.lib ? LIB_BY_ID[x.lib] : null;
            const mus = lib ? libMuscles(lib) : [];
            return (
              <div key={x.k} className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold leading-snug" style={{ overflowWrap: 'anywhere' }}>{lib ? i18t(lib.name) : x.name}</div>
                    {mus.length > 0 && <div className="mt-1 text-[12px] t-mut">{mus.join(' · ')}</div>}
                  </div>
                  <div className="shrink-0 flex items-center gap-1">
                    <button aria-label={i18t("Move up")} disabled={i === 0} onClick={() => moveEx(i, -1)} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec" style={{ ...iconBtn, opacity: i === 0 ? 0.35 : 1 }}><Icon n="chevu" size={16} /></button>
                    <button aria-label={i18t("Move down")} disabled={i === day.ex.length - 1} onClick={() => moveEx(i, 1)} className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec" style={{ ...iconBtn, opacity: i === day.ex.length - 1 ? 0.35 : 1 }}><Icon n="chevd" size={16} /></button>
                    <button aria-label={i18t("Remove")} onClick={() => removeEx(i)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ ...iconBtn, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="x" size={15} /></button>
                  </div>
                </div>
                <ExHint lib={lib} />
              </div>
            );
          })}
        </div>
        <button onClick={() => setOpen(true)} disabled={day.ex.length >= 20} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={{ ...btnSoft, opacity: day.ex.length >= 20 ? 0.4 : 1 }}><Icon n="plus" size={18} />{i18t("Add from library")}</button>
      </section>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Live check")}</h2>
        {live ? (
          <>
            <div className="text-[12px] t-mut mt-0.5 num">{i18t("{{n}}-day split", { n: prog.length })} · {i18p("plural.exercises", total)} · {i18t("~{{m}} min", { m: estMins(prog) })}</div>
            <ul className="mt-3 space-y-2">
              {live.pros.slice(0, 3).map((p, i) => <li key={'p' + i} className="flex items-start gap-2.5 text-[13px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}><Icon n="check" size={15} /></span><span className="min-w-0">{p}</span></li>)}
              {live.cons.filter(c => c !== generic).slice(0, 3).map((p, i) => <li key={'c' + i} className="flex items-start gap-2.5 text-[13px] t-sec"><span className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }}><Icon n="minus" size={15} /></span><span className="min-w-0">{p}</span></li>)}
            </ul>
          </>
        ) : <p className="text-[13px] t-mut mt-1">{i18t("Add at least one exercise to see the check.")}</p>}
      </section>
      <section className={cardCls + " p-4"}>
        <button disabled={!canCreate} onClick={create} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ ...btnPri, opacity: canCreate ? 1 : 0.4 }}>{i18t("Create program")}</button>
        {total === 0 && <p className="text-[12px] t-mut mt-2 text-center">{i18t("Add at least one exercise to create the program.")}</p>}
        {customCount >= 8 && <p className="text-[12px] t-mut mt-2 text-center">{i18t("You can keep up to 8 of your own programs. Delete one first.")}</p>}
      </section>
      {open && <LibPanel onClose={() => setOpen(false)} onAdd={addLib} onRemove={removeLib} onAddOwn={addOwn} has={l => day.ex.filter(x => x.lib === l.id).length} />}
    </div>
  );
}


/* ---------- Кардио: интерфейс ---------- */
const shortDay = s => { try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }); } catch (e) { return s; } };
const dayLbl = s => { const t = today(); if (s === t) return i18t("Today"); if (s === addDays(t, -1)) return i18t("Yesterday"); try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return s; } };
const tapStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };

function ModeSwitch({ cur, onSet }) {
  return (
    <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Mode")}>
      {[['strength', i18t("Strength")], ['cardio', i18t("Cardio")], ['both', i18t("Both")]].map(([k, a]) => (
        <button key={k} role="radio" aria-checked={cur === k} onClick={() => cur !== k && onSet(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (cur === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>
      ))}
    </div>
  );
}

function CardioForm({ st, setSt, onDone }) {
  const [type, setType] = useState('run');
  const [date, setDate] = useState(today());
  const [min, setMin] = useState('');
  const [km, setKm] = useState('');
  const [hr, setHr] = useState('');
  const [feel, setFeel] = useState(0);
  const [kc, setKc] = useState('');
  const [note, setNote] = useState('');
  const m = Math.round(num(min)), k = parseDist(km), d = isoDate(date) ? date : today();
  const kg = bodyKgAt(st, d);
  const est = m > 0 ? estKcal(type, m, k, kg) : 0;
  const withDist = ['walk', 'run', 'bike', 'swim', 'row', 'elliptical'].includes(type);
  const save = () => {
    if (!(m > 0 && m <= 1440)) { notify(i18t("Enter the duration in minutes")); return; }
    const manual = num(kc) > 0;
    const rec = { id: uid(), date: d, type, min: m, km: withDist ? k : 0, hr: clampN(Math.round(num(hr)), 0, 260), feel, kcal: manual ? clampN(Math.round(num(kc)), 0, 20000) : est, ko: manual, note: note.trim().slice(0, 200), kg, t: Date.now() };
    setSt(p => ({ ...p, cardio: [...(p.cardio || []), rec].slice(-2000) }));
    notify(i18t("Cardio saved"));
    setMin(''); setKm(''); setHr(''); setFeel(0); setKc(''); setNote('');
    onDone();
  };
  const lab = "text-[12px] font-medium t-sec";
  return (
    <section className={cardCls + " p-4 space-y-4 enter"}>
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-semibold">{i18t("New cardio session")}</h2>
        <button aria-label={i18t("Close")} onClick={onDone} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={18} /></button>
      </div>
      <div>
        <div className={lab + " mb-1.5"}>{i18t("Activity")}</div>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={i18t("Activity")}>
          {CT.map(x => <button key={x.id} role="radio" aria-checked={type === x.id} onClick={() => setType(x.id)} className={'h-10 px-3.5 rounded-full text-[14px] font-semibold ' + (type === x.id ? 'seg-on' : 'seg-off')} style={{ ...tapStyle, background: type === x.id ? undefined : 'var(--bg-control)' }}>{i18t(x.name)}</button>)}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className={lab}>{i18t("Duration, min")}</span><input id="cf-min" inputMode="numeric" value={min} onFocus={selAll} onChange={e => setMin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} placeholder="30" className={fieldCls + " mt-1 num"} /></label>
        <label className="block"><span className={lab}>{i18t("Distance, {{u}}", { u: dLab() })}</span><input id="cf-km" inputMode="decimal" disabled={!withDist} value={withDist ? km : ''} onFocus={selAll} onChange={e => setKm(cleanW(e.target.value).slice(0, 7))} placeholder={withDist ? '5' : '—'} className={fieldCls + " mt-1 num"} style={{ opacity: withDist ? 1 : 0.45 }} /></label>
        <label className="block"><span className={lab}>{i18t("Average heart rate")}</span><input id="cf-hr" inputMode="numeric" value={hr} onFocus={selAll} onChange={e => setHr(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} placeholder={i18t("bpm")} className={fieldCls + " mt-1 num"} /></label>
        <label className="block"><span className={lab}>{i18t("Date")}</span><input id="cf-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
      </div>
      <div>
        <div className={lab + " mb-1.5"}>{i18t("How did it feel?")}</div>
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={i18t("How did it feel?")}>
          {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={feel === n} onClick={() => setFeel(feel === n ? 0 : n)} className={'h-11 rounded-[var(--radius-control)] text-[16px] font-bold num ' + (feel === n ? 'seg-on' : 'seg-off')} style={{ ...tapStyle, background: feel === n ? undefined : 'var(--bg-control)' }}>{n}</button>)}
        </div>
        <div className="text-[12px] t-mut mt-1.5" style={{ minHeight: 16 }}>{feel > 0 ? i18t(FEEL_KEYS[feel - 1]) : i18t("1 is very easy, 5 is all-out")}</div>
      </div>
      <label className="block">
        <span className={lab}>{i18t("Calories, kcal")}</span>
        <input id="cf-kcal" inputMode="numeric" value={kc} onFocus={selAll} onChange={e => setKc(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))} placeholder={est > 0 ? '≈ ' + est : i18t("auto")} className={fieldCls + " mt-1 num"} />
        <span className="block text-[12px] t-mut mt-1.5">{est > 0 && !kc ? i18t("≈ {{n}} kcal by activity, time and weight {{w}} {{u}}. Enter your own number to replace it.", { n: fmtN(est), w: fW(kg), u: wLab() }) : i18t("Leave empty to use the automatic estimate (±20%).")}</span>
      </label>
      <label className="block"><span className={lab}>{i18t("Note")}</span><input id="cf-note" maxLength={200} value={note} onChange={e => setNote(e.target.value)} placeholder={i18t("Route, treadmill incline, how you felt")} className={fieldCls + " mt-1"} /></label>
      <button onClick={save} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save session")}</button>
    </section>
  );
}

function CardioLog({ st, setSt }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [delId, setDelId] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  const mon = mondayOf(today());
  const g = st.cGoals || normGoals(null);
  const wk = weekStats(st, mon);
  const streak = cardioStreak(st, mon);
  const list = [...(st.cardio || [])].sort((a, b) => a.date === b.date ? (b.t || 0) - (a.t || 0) : (a.date < b.date ? 1 : -1));
  const shown = all ? list : list.slice(0, 8);
  const rings = [
    [i18t("Minutes"), wk.min, g.min, fmtN(wk.min)],
    [i18t("Sessions"), wk.n, g.sessions, String(wk.n)],
    [i18t("Calories"), wk.kcal, g.kcal, fmtN(wk.kcal)],
  ];
  const anyGoal = g.min > 0 || g.sessions > 0 || g.kcal > 0;
  const del = id => { undoable(i18t("Session deleted")); setSt(p => ({ ...p, cardio: (p.cardio || []).filter(x => x.id !== id) })); setDelId(null); };
  let prevDate = '';
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Week")}{' '}{shortDay(mon)} – {shortDay(addDays(mon, 6))}</div>
        <h1 className="h1">{i18t("Cardio")}</h1>
      </div>
      <section className={cardCls + " p-4"}>
        <div className="grid grid-cols-3 gap-2">
          {rings.map(([label, val, goal, txt]) => (
            <div key={label} className="flex flex-col items-center text-center min-w-0">
              <Ring value={goal > 0 ? val / goal : 0} color="var(--accent)" size={86} stroke={9}><span className="num text-[19px] font-bold">{txt}</span></Ring>
              <div className="text-[12px] font-semibold mt-2">{label}</div>
              <div className="text-[11px] t-mut num">{goal > 0 ? i18t("of {{n}}", { n: fmtN(goal) }) : i18t("no goal")}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[13px] t-sec text-center" role="status">{!anyGoal ? i18t("Set weekly goals in the Goals tab.") : goalHit(g, wk) ? i18t("Weekly goal met. Nice work!") : streak > 0 ? i18t("Weeks with the goal met in a row: {{n}}", { n: streak }) : i18t("Every session counts toward this week's goal.")}</div>
      </section>
      {open ? <CardioForm st={st} setSt={setSt} onDone={() => setOpen(false)} /> : (
        <button onClick={() => setOpen(true)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Add cardio session")}</button>
      )}
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("History")}</h2>
        {list.length === 0 && <div className="py-4"><EmptyState ghost="list" title={i18t("No cardio yet")} text={i18t("Walks, runs and rides appear here with minutes, distance and calories.")} /></div>}
        <div className="mt-1">
          {shown.map(x => {
            const head = x.date !== prevDate; prevDate = x.date;
            const meta = [i18t("{{n}} min", { n: x.min }), x.km > 0 ? fDist(x.km) + ' ' + dLab() : '', x.hr > 0 ? x.hr + ' ' + i18t("bpm") : '', x.kcal > 0 ? (x.ko ? '' : '≈ ') + fmtN(x.kcal) + ' ' + i18t("kcal") : ''].filter(Boolean).join(' · ');
            const arm = delId === x.id;
            return (
              <div key={x.id}>
                {head && <div className="text-[12px] font-semibold t-sec pt-4 pb-1">{dayLbl(x.date)}</div>}
                <div className="flex items-center gap-3 py-2.5 border-t border-[color:var(--border-subtle)]">
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">{ctName(x.type)}{x.feel > 0 && <span className="ms-2 num text-[12px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{x.feel}/5</span>}</div>
                    <div className="text-[13px] t-sec num mt-0.5">{meta}</div>
                    {x.note && <div className="text-[12px] t-mut mt-0.5" style={{ overflowWrap: 'anywhere' }}>{x.note}</div>}
                  </div>
                  <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete session")} onClick={() => del(x.id)} className="shrink-0 h-10 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 40, padding: arm ? '0 12px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={16} />{arm && i18t("Delete")}</button>
                </div>
              </div>
            );
          })}
        </div>
        {list.length > 8 && <button onClick={() => setAll(a => !a)} className="mt-2 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{all ? i18t("Show less") : i18t("Show all ({{n}})", { n: list.length })}</button>}
        <p className="text-[12px] t-mut mt-3">{i18t("Calories are an estimate (±20%) from activity, time, speed and your latest weight.")}</p>
      </section>
    </div>
  );
}

function WeightChart({ pts, target }) {
  const W = 320, H = 176, L = 14, R = 14, T = 18, B = 26;
  const vals = pts.map(p => p.v).concat(target > 0 ? [target] : []);
  let mn = Math.min(...vals), mx = Math.max(...vals);
  const pd = (mx - mn || 2) * 0.25; mn -= pd; mx += pd;
  const d0 = dayNum(pts[0].date), span = Math.max(1, dayNum(pts[pts.length - 1].date) - d0);
  const X = p => L + (W - L - R) * (dayNum(p.date) - d0) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  let e = pts[0].v;
  const tr = pts.map((p, i) => { e = i === 0 ? p.v : e + 0.3 * (p.v - e); return { x: X(p), y: Y(e), v: e }; });
  const path = tr.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
  const last = tr[tr.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Weight trend chart")}>
      {[0, 1, 2].map(i => <line key={i} x1={L} x2={W - R} y1={T + (H - T - B) * i / 2} y2={T + (H - T - B) * i / 2} style={{ stroke: 'var(--border-subtle)' }} />)}
      {target > 0 && <g><line x1={L} x2={W - R} y1={Y(target)} y2={Y(target)} strokeDasharray="4 4" strokeWidth="1.5" style={{ stroke: 'var(--accent-mid)' }} /><text x={W - R} y={Y(target) - 5} textAnchor="end" fontSize="10" style={{ fill: 'var(--text-secondary)' }}>{i18t("Target")} {fmtN(Math.round(target * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10)}</text></g>}
      {pts.map((p, i) => <circle key={i} cx={X(p)} cy={Y(p.v)} r="3" style={{ fill: 'var(--accent-mid)' }} />)}
      <path d={path} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      <circle cx={last.x} cy={last.y} r="6" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <text x={Math.min(W - R - 14, Math.max(L + 14, last.x))} y={last.y - 12} textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{fmtN(Math.round(last.v * 10) / 10)}</text>
      <text x={L} y={H - 8} fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[pts.length - 1].date)}</text>
    </svg>
  );
}

/* ---------- Замеры тела: обхваты (см, хранятся в сантиметрах), процент жира, динамика рядом с весом ---------- */
const GIRTH = [['height', 100, 250], ['neck', 20, 80], ['shoulders', 60, 200], ['chest', 50, 200], ['waist', 40, 250], ['hips', 50, 250], ['arm', 15, 80], ['thigh', 25, 120], ['calf', 15, 70]];
const BODY_IDS = ['kg', 'height', 'neck', 'shoulders', 'chest', 'waist', 'hips', 'arm', 'thigh', 'calf', 'fat'];
const BODY_MAIN = ['kg', 'height'];
const GIRTH_RU = { kg: 'вес', height: 'рост', neck: 'шея', shoulders: 'плечи', chest: 'грудь', waist: 'талия', hips: 'бёдра', arm: 'бицепс', thigh: 'бедро', calf: 'икра', fat: 'жир' };
const gLabel = id => ({ kg: i18t("Weight"), height: i18t("Height"), neck: i18t("Neck"), shoulders: i18t("Shoulders"), chest: i18t("Chest"), waist: i18t("Waist"), hips: i18t("Hips"), arm: i18t("Biceps"), thigh: i18t("Thigh"), calf: i18t("Calf"), fat: i18t("Body fat, %") })[id] || id;
const imp = () => UNIT.sys === 'imperial';
const lenLab = () => imp() ? i18t("in") : i18t("cm");
const uLab = id => id === 'kg' ? wLab() : id === 'fat' ? '%' : lenLab();
const cvId = (id, v) => id === 'kg' ? v * (imp() ? KG_LBS : 1) : id === 'fat' ? v : v / (imp() ? 2.54 : 1);
const r1 = v => Math.round(v * 10) / 10;
function normGirth(a) {
  const m = {};
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object' || !isoDate(x.date)) return;
    const e = { date: x.date };
    GIRTH.forEach(([id, mn, mx]) => { const v = num(x[id]); if (v >= mn && v <= mx) e[id] = r1(v); });
    const f = num(x.fat); if (f >= 3 && f <= 60) e.fat = r1(f);
    if (Object.keys(e).length > 1) m[x.date] = { ...(m[x.date] || {}), ...e };
  });
  return Object.keys(m).sort().map(d => m[d]).slice(-1500);
}
const bodySeries = (st, id) => id === 'kg' ? (st.body || []).map(x => ({ date: x.date, raw: x.kg })) : (st.girth || []).filter(x => x[id] > 0).map(x => ({ date: x.date, raw: x[id] }));
function buildBodyCsv(state) {
  const nf = n => n > 0 ? csvDec(Math.round(n * 10) / 10) : '';
  const dates = {};
  (state.body || []).forEach(x => { dates[x.date] = dates[x.date] || {}; dates[x.date].kg = x.kg; });
  (state.girth || []).forEach(x => { dates[x.date] = { ...(dates[x.date] || {}), ...x }; });
  const head = RQ(['Дата', 'Вес, кг', 'Рост, см', 'Шея, см', 'Плечи, см', 'Грудь, см', 'Талия, см', 'Бёдра, см', 'Бицепс, см', 'Бедро, см', 'Икра, см', 'Жир, %'], ['Date', 'Weight, kg', 'Height, cm', 'Neck, cm', 'Shoulders, cm', 'Chest, cm', 'Waist, cm', 'Hips, cm', 'Biceps, cm', 'Thigh, cm', 'Calf, cm', 'Body fat, %']).join(csvSep());
  const rows = Object.keys(dates).sort().map(d => [d, ...BODY_IDS.map(id => nf(dates[d][id]))].join(csvSep()));
  return '﻿' + [head, ...rows].join('\r\n') + '\r\n';
}
/* ИМТ по последнему весу и последнему росту (ВОЗ) */
function bmiOf(state) {
  const k = bodySeries(state, 'kg'), h = bodySeries(state, 'height');
  if (!k.length || !h.length) return null;
  const kg = k[k.length - 1].raw, m = h[h.length - 1].raw / 100;
  if (!(kg > 0 && m > 0)) return null;
  const v = Math.round(kg / (m * m) * 10) / 10;
  const cat = v < 18.5 ? 'under' : v < 25 ? 'normal' : v < 30 ? 'over' : 'obese';
  return { v, cat, date: k[k.length - 1].date };
}
const BMI_RU = { under: 'недостаточный вес', normal: 'норма', over: 'избыточный вес', obese: 'ожирение' };
const bmiLab = c => ({ under: i18t("Underweight"), normal: i18t("Normal range"), over: i18t("Overweight"), obese: i18t("Obesity") })[c] || '';
const GIRTH_EN = { kg: 'weight', height: 'height', neck: 'neck', shoulders: 'shoulders', chest: 'chest', waist: 'waist', hips: 'hips', arm: 'biceps', thigh: 'thigh', calf: 'calf', fat: 'body fat' };
const BMI_EN = { under: 'underweight', normal: 'normal', over: 'overweight', obese: 'obesity' };
function girthReport(state) {
  const L = [];
  BODY_IDS.forEach(id => {
    const s = bodySeries(state, id);
    if (!s.length) return;
    const f = s[0], l = s[s.length - 1], u = id === 'kg' ? RQ('кг', 'kg') : id === 'fat' ? '%' : RQ('см', 'cm');
    const fm = v => csvDec(r1(v));
    const d = r1(l.raw - f.raw), days = dayNum(l.date) - dayNum(f.date);
    L.push('- ' + RQ(GIRTH_RU[id], GIRTH_EN[id]) + ': ' + fm(l.raw) + ' ' + u + ' (' + repDate(l.date) + ')' + (s.length > 1 ? RQ(', с ', ', since ') + repDate(f.date) + ' ' + (d > 0 ? '+' : '') + fm(d) + ' ' + u + RQ(' за ' + days + ' дн.', ' in ' + days + ' days') : ''));
  });
  const b = bmiOf(state);
  if (b) L.push('- ' + RQ('ИМТ', 'BMI') + ': ' + csvDec(b.v) + ' (' + RQ(BMI_RU[b.cat], BMI_EN[b.cat]) + ')');
  return L;
}

function TrendChart({ pts, label }) {
  const W = 320, H = 160, L = 14, R = 14, T = 18, B = 26;
  const vals = pts.map(p => p.v);
  let mn = Math.min(...vals), mx = Math.max(...vals);
  const pd = (mx - mn || 2) * 0.25; mn -= pd; mx += pd;
  const d0 = dayNum(pts[0].date), span = Math.max(1, dayNum(pts[pts.length - 1].date) - d0);
  const X = p => L + (W - L - R) * (dayNum(p.date) - d0) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label}>
      {[0, 1, 2].map(i => <line key={i} x1={L} x2={W - R} y1={T + (H - T - B) * i / 2} y2={T + (H - T - B) * i / 2} style={{ stroke: 'var(--border-subtle)' }} />)}
      <path d={path} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      {pts.map((p, i) => <circle key={i} cx={X(p)} cy={Y(p.v)} r="3" style={{ fill: 'var(--accent-mid)' }} />)}
      <circle cx={X(last)} cy={Y(last.v)} r="6" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <text x={Math.min(W - R - 14, Math.max(L + 14, X(last)))} y={Y(last.v) - 12} textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{fmtN(r1(last.v))}</text>
      <text x={L} y={H - 8} fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(last.date)}</text>
    </svg>
  );
}

/* Две кривые в процентах от первой записи периода: видно, уходит ли талия вместе с весом */
function CompareChart({ a, b, an, bn }) {
  const W = 320, H = 176, L = 14, R = 14, T = 30, B = 26;
  const pc = s => s.map(p => ({ date: p.date, v: (p.v / s[0].v - 1) * 100 }));
  const A = pc(a), Bp = pc(b), all = A.concat(Bp);
  let mn = Math.min(0, ...all.map(p => p.v)), mx = Math.max(0, ...all.map(p => p.v));
  const pd = (mx - mn || 2) * 0.2; mn -= pd; mx += pd;
  const dmin = Math.min(dayNum(A[0].date), dayNum(Bp[0].date)), dmax = Math.max(dayNum(A[A.length - 1].date), dayNum(Bp[Bp.length - 1].date)), span = Math.max(1, dmax - dmin);
  const X = p => L + (W - L - R) * (dayNum(p.date) - dmin) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  const line = s => s.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const sg = v => (v > 0 ? '+' : '') + fmtN(r1(v)) + '%';
  const la = A[A.length - 1], lb = Bp[Bp.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Weight vs {{name}}", { name: bn.toLowerCase() })}>
      <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} strokeDasharray="4 4" style={{ stroke: 'var(--border-subtle)' }} />
      <path d={line(A)} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      <path d={line(Bp)} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent-mid)' }} />
      <circle cx={X(la)} cy={Y(la.v)} r="5" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <circle cx={X(lb)} cy={Y(lb.v)} r="5" strokeWidth="2" style={{ fill: 'var(--accent-mid)', stroke: 'var(--bg-card)' }} />
      <circle cx={L + 4} cy="10" r="4" style={{ fill: 'var(--accent)' }} /><text x={L + 12} y="13.5" fontSize="10.5" style={{ fill: 'var(--text-primary)' }}>{an} {sg(la.v)}</text>
      <circle cx={W / 2 + 6} cy="10" r="4" style={{ fill: 'var(--accent-mid)' }} /><text x={W / 2 + 14} y="13.5" fontSize="10.5" style={{ fill: 'var(--text-primary)' }}>{bn} {sg(lb.v)}</text>
      <text x={L} y={H - 8} fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(A[0].date < Bp[0].date ? A[0].date : Bp[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(A[A.length - 1].date > Bp[Bp.length - 1].date ? A[A.length - 1].date : Bp[Bp.length - 1].date)}</text>
    </svg>
  );
}

function BodyMeasures({ st, setSt }) {
  const [open, setOpen] = useState(false);
  const [vals, setVals] = useState({});
  const [date, setDate] = useState(today());
  const [range, setRange] = useState('90');
  const [selId, setSelId] = useState('kg');
  const [moreF, setMoreF] = useState(false);
  const [moreR, setMoreR] = useState(false);
  const [delId, setDelId] = useState(null);
  const [all, setAll] = useState(false);
  const [dl, setDl] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) {}
    return () => { off = true; };
  }, []);
  const withData = BODY_IDS.filter(id => bodySeries(st, id).length > 0);
  const cur = withData.includes(selId) ? selId : (withData[0] || 'kg');
  const latestOf = id => { const s = bodySeries(st, id); return s.length ? s[s.length - 1] : null; };
  const lblOf = id => id === 'fat' ? gLabel(id) : gLabel(id) + ', ' + uLab(id);
  const fmtV = (id, raw) => fmtN(r1(cvId(id, raw)));
  const save = () => {
    const d = isoDate(date) ? date : today();
    const g = {}; let kg = 0, badId = null;
    BODY_IDS.forEach(id => {
      const t = String(vals[id] == null ? '' : vals[id]).trim();
      if (!t || badId) return;
      let v;
      if (id === 'kg') v = imp() ? parseWeightInput(t, 'lbs') : num(t);
      else if (id === 'fat') v = num(t);
      else v = imp() ? num(t) * 2.54 : num(t);
      const rng = id === 'kg' ? [20, 400] : id === 'fat' ? [3, 60] : GIRTH.find(x => x[0] === id).slice(1);
      if (!(v >= rng[0] && v <= rng[1])) { badId = id; return; }
      if (id === 'kg') kg = v; else g[id] = r1(v);
    });
    if (badId) { notify(i18t("Check the value: {{name}}", { name: gLabel(badId) })); return; }
    if (!kg && !Object.keys(g).length) { notify(i18t("Enter at least one measurement")); return; }
    setSt(p => {
      const prev = (p.girth || []).find(x => x.date === d) || {};
      const nx = { ...p, girth: Object.keys(g).length ? normGirth([...(p.girth || []).filter(x => x.date !== d), { ...prev, ...g, date: d }]) : (p.girth || []) };
      if (kg) nx.body = normBody([...(p.body || []).filter(x => x.date !== d), { date: d, kg }]);
      return nx;
    });
    setVals({}); setOpen(false); notify(i18t("Measurements saved"));
  };
  const cut = range === 'all' ? '' : addDays(today(), -Number(range));
  const winPts = id => bodySeries(st, id).filter(x => !cut || x.date >= cut).map(x => ({ date: x.date, v: cvId(id, x.raw) }));
  const pts = winPts(cur), wPts = winPts('kg');
  const delta = (id, s, from) => {
    if (!from) return '—';
    const d = r1(cvId(id, s[s.length - 1].raw) - cvId(id, from.raw));
    return (d > 0 ? '+' : '') + fmtN(d);
  };
  const rowFor = id => {
    const s = bodySeries(st, id), l = s[s.length - 1];
    const back = s.slice(0, -1).filter(x => dayNum(x.date) <= dayNum(l.date) - 30).pop();
    return { id, now: fmtV(id, l.raw), since: s.length > 1 ? delta(id, s, s[0]) : '—', m30: back ? delta(id, s, back) : '—' };
  };
  const hist = [...(st.girth || [])].reverse();
  const shown = all ? hist : hist.slice(0, 6);
  const exportCsv = async () => {
    const text = buildBodyCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No measurements to export yet")); return; }
    if (dl) {
      try { await dl.save({ filename: 'body-measurements-' + today() + '.csv', data: text }); notify(i18t("Measurements saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Couldn't copy")); }
  };
  const ph = id => { const l = latestOf(id); return l ? fmtV(id, l.raw) : ''; };
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] font-semibold">{i18t("Body measurements")}</h2>
        {withData.length > 0 && <button onClick={exportCsv} aria-label={i18t("Download measurements (CSV)")} className="h-9 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[12px] font-semibold t-sec" style={tapStyle}>CSV</button>}
      </div>
      {open ? (
        <div className="mt-3">
          <label className="block"><span className="text-[12px] font-medium t-sec">{i18t("Date")}</span><input id="bm-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
          {(() => {
            const fld = id => (
              <label key={id} className="block min-w-0"><span className="text-[13px] font-medium t-sec">{lblOf(id)}</span>
                <input id={'bm-' + id} inputMode="decimal" value={vals[id] || ''} onFocus={selAll} onChange={e => { const v = cleanW(e.target.value).slice(0, 6); setVals(o => ({ ...o, [id]: v })); }} placeholder={ph(id)} className={fieldCls + " mt-1 num"} />
              </label>
            );
            const extra = BODY_IDS.filter(id => !BODY_MAIN.includes(id));
            const filled = extra.filter(id => String(vals[id] || '').trim()).length;
            const opn = moreF || filled > 0;
            return (<>
              <div className="grid grid-cols-2 gap-3 mt-3">{BODY_MAIN.map(fld)}</div>
              <button onClick={() => setMoreF(o => !(o || filled > 0))} aria-expanded={opn} aria-controls="bm-more" className="mt-3 w-full h-11 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-between text-[14px] font-semibold" style={tapStyle}>
                <span>{i18t("Other measurements")}{filled > 0 && <span className="num t-sec font-medium">{' · ' + filled}</span>}</span>
                <span className="t-sec" style={{ display: 'inline-flex', transform: opn ? 'rotate(90deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="right" size={18} /></span>
              </button>
              <div id="bm-more" className={'fold' + (opn ? ' open' : '')} aria-hidden={!opn}><div className="fold-in">
                <div className="grid grid-cols-2 gap-3 mt-3">{extra.map(fld)}</div>
              </div></div>
            </>);
          })()}
          <p className="text-[12px] t-mut mt-3">{i18t("Measure at the same time of day, relaxed; keep the tape snug but not tight. Fill in only what you measured.")}</p>
          <div className="flex gap-2 mt-3">
            <button onClick={() => { setOpen(false); setVals({}); }} className="h-12 px-4 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[15px]" style={tapStyle}>{i18t("Cancel")}</button>
            <button onClick={save} className="flex-1 h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save measurements")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => { setDate(today()); setOpen(true); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Add measurements")}</button>
      )}
      {(() => {
        const b = bmiOf(st);
        if (b) {
          const pos = Math.max(0, Math.min(1, (b.v - 15) / 20));
          return (
            <div className="mt-3 p-3.5 rounded-[var(--radius-control)] bg-[var(--bg-control)]" role="group" aria-label={i18t("Body mass index")}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-semibold">{i18t("BMI")}</span>
                <span><span className="num text-[22px] font-bold">{fmtN(b.v)}</span><span className="text-[13px] t-sec font-medium">{' · ' + bmiLab(b.cat)}</span></span>
              </div>
              <div className="relative h-1.5 rounded-full mt-2.5" style={{ background: 'linear-gradient(90deg, var(--accent-low) 0%, var(--accent-low) 17.5%, var(--accent) 17.5%, var(--accent) 50%, var(--accent-mid) 50%, var(--accent-mid) 75%, var(--accent-low) 75%, var(--accent-low) 100%)' }} aria-hidden="true">
                <span className="absolute -top-1 w-3.5 h-3.5 rounded-full" style={{ left: 'calc(' + (pos * 100) + '% - 7px)', background: 'var(--text-primary)', border: '2px solid var(--bg-card)' }} />
              </div>
              <div className="num relative h-4 text-[11px] t-mut mt-1.5" aria-hidden="true">{[15, 18.5, 25, 30, 35].map((v, i, arr) => <span key={v} className="absolute" style={{ left: ((v - 15) / 20 * 100) + '%', transform: i === 0 ? 'none' : i === arr.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}>{fmtN(v)}</span>)}</div>
              <p className="text-[12px] t-mut mt-2 leading-snug">{i18t("From your latest weight and height. BMI doesn't account for muscle mass, so it reads high for people who lift a lot.")}</p>
            </div>
          );
        }
        if (bodySeries(st, 'kg').length && !bodySeries(st, 'height').length) return <div className="mt-3 text-[13px] t-sec">{i18t("Add your height to see your BMI.")}</div>;
        return null;
      })()}
      {withData.length === 0 ? <div className="text-[14px] t-sec py-5 text-center">{i18t("No measurements yet. Add the first ones above.")}</div> : (
        <>
          <div className="mt-4" role="group" aria-label={i18t("Pick a measurement to see its trend")}>
            <div className="grid items-center gap-2 text-[11px] t-mut pb-1" style={{ gridTemplateColumns: 'minmax(0,1fr) 64px 64px 64px' }}>
              <span />
              <span className="text-end">{i18t("Now")}</span><span className="text-end">{i18t("Since start")}</span><span className="text-end">{i18t("Last 30 days")}</span>
            </div>
            {withData.filter(id => moreR || BODY_MAIN.includes(id) || id === cur).map(id => {
              const r = rowFor(id), on = cur === id;
              return (
                <button key={id} onClick={() => setSelId(id)} aria-pressed={on} className="w-full grid items-center gap-2 py-2.5 px-2 -mx-2 rounded-[12px] text-start" style={{ gridTemplateColumns: 'minmax(0,1fr) 64px 64px 64px', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', background: on ? 'var(--accent-soft)' : 'transparent', width: 'calc(100% + 16px)' }}>
                  <span className="text-[14px] font-semibold truncate" style={{ color: on ? 'var(--accent)' : 'var(--text-primary)' }}>{gLabel(id)}<span className="t-mut font-normal"> · {uLab(id)}</span></span>
                  <span className="num text-[14px] font-semibold text-end">{r.now}</span>
                  <span className="num text-[13px] t-sec text-end">{r.since}</span>
                  <span className="num text-[13px] t-sec text-end">{r.m30}</span>
                </button>
              );
            })}
            {withData.some(id => !BODY_MAIN.includes(id)) && (
              <button onClick={() => setMoreR(o => !o)} aria-expanded={moreR} className="mt-1 h-10 px-1 flex items-center gap-1.5 text-[14px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>
                {moreR ? i18t("Hide other measurements") : i18t("Show other measurements ({{n}})", { n: withData.filter(id => !BODY_MAIN.includes(id)).length })}
                <span style={{ display: 'inline-flex', transform: moreR ? 'rotate(-90deg)' : 'rotate(90deg)', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="right" size={16} /></span>
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 mt-3">
            <div className="text-[15px] font-semibold min-w-0 truncate">{gLabel(cur)}</div>
            <div className="seg p-0.5 flex gap-0.5 shrink-0" role="radiogroup" aria-label={i18t("Period")}>
              {[['30', i18t("30 days")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={range === k} onClick={() => setRange(k)} className={'h-8 px-2.5 rounded-[12px] text-[12px] font-semibold ' + (range === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
            </div>
          </div>
          <div className="mt-2">{pts.length >= 2 ? <TrendChart pts={pts} label={gLabel(cur) + ', ' + uLab(cur)} /> : <div className="text-[14px] t-sec py-8 text-center">{i18t("Add at least two measurements to see the chart.")}</div>}</div>
          {cur !== 'kg' && pts.length >= 2 && wPts.length >= 2 && (
            <div className="mt-4">
              <div className="text-[15px] font-semibold">{i18t("Weight vs {{name}}", { name: gLabel(cur).toLowerCase() })}</div>
              <div className="text-[12px] t-mut mb-1">{i18t("Change since the first entry in the period, %")}</div>
              <CompareChart a={wPts} b={pts} an={gLabel('kg')} bn={gLabel(cur)} />
            </div>
          )}
        </>
      )}
      {hist.length > 0 && (
        <div className="mt-4">
          <div className="text-[15px] font-semibold">{i18t("History")}</div>
          {shown.map(x => {
            const arm = delId === x.date;
            const txt = BODY_IDS.filter(id => id !== 'kg' && x[id] > 0).map(id => gLabel(id).replace(/, %$/, '') + ' ' + fmtV(id, x[id]) + (id === 'fat' ? '%' : '')).join(' · ');
            return (
              <div key={x.date} className="flex items-center gap-3 py-2.5 border-t border-[color:var(--border-subtle)] mt-1">
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold t-sec">{dayLbl(x.date)}</div>
                  <div className="text-[13px] num mt-0.5" style={{ overflowWrap: 'anywhere' }}>{txt}</div>
                </div>
                <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete measurement")} onClick={() => { undoable(i18t("Measurement deleted")); setSt(p => ({ ...p, girth: (p.girth || []).filter(y => y.date !== x.date) })); setDelId(null); }} className="shrink-0 h-10 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 40, padding: arm ? '0 12px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={16} />{arm && i18t("Tap again to delete")}</button>
              </div>
            );
          })}
          {hist.length > 6 && <button onClick={() => setAll(a => !a)} className="mt-2 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{all ? i18t("Show less") : i18t("Show all ({{n}})", { n: hist.length })}</button>}
        </div>
      )}
    </section>
  );
}

function WeightTab({ st, setSt }) {
  const [val, setVal] = useState('');
  const [date, setDate] = useState(today());
  const [range, setRange] = useState('30');
  const [tg, setTg] = useState('');
  const [delId, setDelId] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  const body = st.body || [];
  const g = st.cGoals || normGoals(null);
  const cv = kg => kg * (UNIT.sys === 'imperial' ? KG_LBS : 1);
  const disp = kg => fmtN(Math.round(cv(kg) * 10) / 10);
  const save = () => {
    const kg = UNIT.sys === 'imperial' ? parseWeightInput(val, 'lbs') : num(val);
    if (!(kg >= 20 && kg <= 400)) { notify(i18t("Enter a realistic weight")); return; }
    const d = isoDate(date) ? date : today();
    setSt(p => ({ ...p, body: normBody([...(p.body || []).filter(x => x.date !== d), { date: d, kg }]) }));
    setVal(''); notify(i18t("Weight saved"));
  };
  const saveTarget = () => {
    const kg = UNIT.sys === 'imperial' ? parseWeightInput(tg, 'lbs') : num(tg);
    if (!(kg >= 20 && kg <= 400)) { notify(i18t("Enter a realistic weight")); return; }
    setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), target: kg } })); setTg(''); notify(i18t("Target saved"));
  };
  const first = body[0], latest = body[body.length - 1];
  const weekAgo = latest ? [...body].reverse().find(x => dayNum(x.date) <= dayNum(latest.date) - 7) : null;
  const chg = (a, b) => { const d = Math.round(cv(a - b) * 10) / 10; return (d > 0 ? '+' : '') + fmtN(d); };
  const cut = range === 'all' ? '' : addDays(today(), -Number(range));
  const pts = body.filter(x => !cut || x.date >= cut).map(x => ({ date: x.date, v: cv(x.kg) }));
  const target = g.target;
  let prog = null;
  if (target > 0 && first && latest) { const tot = first.kg - target; prog = Math.abs(tot) < 0.05 ? 1 : clampN((first.kg - latest.kg) / tot, 0, 1); }
  const reached = target > 0 && latest && first && (first.kg >= target ? latest.kg <= target : latest.kg >= target);
  const stat = (label, v, sub) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}</div>{sub && <div className="text-[11px] t-mut num">{sub}</div>}</div>;
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Body weight")}</div>
        <h1 className="h1">{i18t("Weight")}</h1>
      </div>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Weigh-in")}</h2>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <label className="block"><span className="text-[12px] font-medium t-sec">{i18t("Weight, {{u}}", { u: wLab() })}</span><input id="w-val" inputMode="decimal" value={val} onFocus={selAll} onChange={e => setVal(cleanW(e.target.value).slice(0, 6))} placeholder={latest ? disp(latest.kg) : '70'} className={fieldCls + " mt-1 num"} /></label>
          <label className="block"><span className="text-[12px] font-medium t-sec">{i18t("Date")}</span><input id="w-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
        </div>
        <button onClick={save} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save weight")}</button>
      </section>
      <section className={cardCls + " p-4"}>
        {latest ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {stat(i18t("Now"), <>{disp(latest.kg)}<span className="u">{wLab()}</span></>, shortDay(latest.date))}
              {stat(i18t("Since start"), first === latest ? '—' : chg(latest.kg, first.kg), first === latest ? '' : i18t("from {{w}}", { w: disp(first.kg) }))}
              {stat(i18t("Last 7 days"), weekAgo ? chg(latest.kg, weekAgo.kg) : '—', weekAgo ? '' : i18t("need more data"))}
            </div>
            {target > 0 && prog != null && (
              <div className="mt-3">
                <div className="flex justify-between text-[13px]"><span className="font-semibold">{reached ? i18t("Target reached") : i18t("To go: {{n}} {{u}}", { n: fmtN(Math.round(Math.abs(cv(latest.kg - target)) * 10) / 10), u: wLab() })}</span><span className="t-sec num">{i18t("Target")} {disp(target)}</span></div>
                <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(prog * 100)}><div style={{ width: Math.round(prog * 100) + '%', height: '100%', background: 'var(--accent)', borderRadius: 999, transition: 'width var(--t-data) var(--ease)' }} /></div>
              </div>
            )}
          </>
        ) : <div className="py-3"><EmptyState ghost="trend" title={i18t("Your weight trend starts here")} text={i18t("Weigh in at the same time of day. After two entries you will see a smoothed trend.")} /></div>}
      </section>
      {(st.body || []).length > 0 && <section className={cardCls + " p-4"}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold">{i18t("Trend")}</h2>
          <div className="seg p-0.5 flex gap-0.5" role="radiogroup" aria-label={i18t("Period")}>
            {[['30', i18t("30 days")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={range === k} onClick={() => setRange(k)} className={'h-8 px-2.5 rounded-[12px] text-[12px] font-semibold ' + (range === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
          </div>
        </div>
        <div className="mt-2">{pts.length >= 2 ? <WeightChart pts={pts} target={cv(target)} /> : <div className="text-[14px] t-sec py-8 text-center">{i18t("Add at least two weigh-ins to see the chart.")}</div>}</div>
        {pts.length >= 2 && <div className="text-[12px] t-mut">{i18t("The line is a smoothed trend; dots are single weigh-ins.")}</div>}
      </section>}
      <BodyMeasures st={st} setSt={setSt} />
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Target weight")}</h2>
        <div className="flex gap-2 mt-3">
          <input id="w-target" aria-label={i18t("Target weight")} inputMode="decimal" value={tg} onFocus={selAll} onChange={e => setTg(cleanW(e.target.value).slice(0, 6))} placeholder={target > 0 ? disp(target) + ' ' + wLab() : wLab()} className={fieldCls + " num flex-1 min-w-0"} />
          <button onClick={saveTarget} className="shrink-0 h-12 px-5 rounded-[var(--radius-control)] font-semibold" style={btnPri}>{i18t("Set target")}</button>
        </div>
        {target > 0 && <button onClick={() => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), target: 0 } }))} className="mt-2 text-[13px] font-semibold" style={{ color: 'var(--text-secondary)', ...tapStyle }}>{i18t("Clear target")}</button>}
      </section>
      {body.length > 0 && (
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold">{i18t("Weigh-ins")}</h2>
          <div className="mt-2">
            {[...body].reverse().slice(0, 10).map(x => {
              const arm = delId === x.date;
              return (
                <div key={x.date} className="flex items-center justify-between gap-3 py-2 border-t border-[color:var(--border-subtle)] first:border-t-0">
                  <span className="text-[14px] t-sec">{dayLbl(x.date)}</span>
                  <span className="flex items-center gap-3"><b className="num text-[16px]">{disp(x.kg)}<span className="u">{wLab()}</span></b>
                    <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete weigh-in")} onClick={() => { undoable(i18t("Weigh-in deleted")); setSt(p => ({ ...p, body: (p.body || []).filter(y => y.date !== x.date) })); setDelId(null); }} className="h-9 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 36, padding: arm ? '0 10px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={15} />{arm && i18t("Delete")}</button></span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function Stepper({ label, sub, value, step, max, fmt, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0"><div className="text-[15px] font-semibold">{label}</div>{sub && <div className="text-[12px] t-mut mt-0.5">{sub}</div>}</div>
      <div className="shrink-0 flex items-center gap-2">
        <button aria-label={i18t("Decrease")} onClick={() => onChange(Math.max(0, value - step))} disabled={value <= 0} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center" style={{ ...tapStyle, opacity: value <= 0 ? 0.35 : 1 }}><Icon n="minus" size={16} /></button>
        <div className="num w-[68px] text-center text-[17px] font-bold">{value > 0 ? fmt(value) : i18t("Off")}</div>
        <button aria-label={i18t("Increase")} onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center" style={{ ...tapStyle, opacity: value >= max ? 0.35 : 1 }}><Icon n="plus" size={16} /></button>
      </div>
    </div>
  );
}

function WeeksChart({ weeks, goal }) {
  const W = 320, H = 150, base = 120, top = 18, n = weeks.length, gw = W / n;
  const mx = Math.max(1, goal, ...weeks.map(w => w.min));
  const Y = v => base - (base - top) * v / mx;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Minutes per week, last 8 weeks")}>
      <line x1="0" x2={W} y1={base} y2={base} style={{ stroke: 'var(--border-subtle)' }} />
      {goal > 0 && <line x1="0" x2={W} y1={Y(goal)} y2={Y(goal)} strokeDasharray="4 4" strokeWidth="1.5" style={{ stroke: 'var(--accent-mid)' }} />}
      {weeks.map((w, i) => {
        const cx = gw * i + gw / 2, h = base - Y(w.min);
        return (
          <g key={w.mon}>
            <rect x={cx - 13} y={base - Math.max(h, w.min > 0 ? 3 : 0)} width="26" height={Math.max(h, w.min > 0 ? 3 : 0)} rx="6" style={{ fill: w.hit ? 'var(--accent)' : 'var(--accent-mid)', opacity: i === n - 1 ? 1 : 0.85 }} />
            {w.min > 0 && <text x={cx} y={Y(w.min) - 5} textAnchor="middle" fontSize="10" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{w.min}</text>}
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{shortDay(w.mon)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function GoalsTab({ st, setSt, onMode }) {
  const g = st.cGoals || normGoals(null);
  const set = patch => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), ...patch } }));
  const mon = mondayOf(today());
  const wk = weekStats(st, mon);
  const weeks = [];
  for (let i = 7; i >= 0; i--) { const m = addDays(mon, -7 * i); const s = weekStats(st, m); weeks.push({ mon: m, min: s.min, hit: goalHit(g, s) }); }
  const streak = cardioStreak(st, mon);
  const dow = (new Date().getDay() + 6) % 7;
  const left = Math.max(0, g.min - wk.min), daysLeft = 7 - dow;
  const hits = weeks.filter(w => w.hit).length;
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Week")}{' '}{shortDay(mon)} – {shortDay(addDays(mon, 6))}</div>
        <h1 className="h1">{i18t("Program")}</h1>
      </div>
      <section className={cardCls + " px-4 pt-4 pb-1"}>
        <h2 className="text-[17px] font-semibold">{i18t("Weekly goals")}</h2>
        <div className="divide-y divide-[color:var(--border-subtle)]">
          <Stepper label={i18t("Minutes per week")} sub={i18t("WHO suggests 150 or more")} value={g.min} step={10} max={3000} fmt={v => String(v)} onChange={v => set({ min: v })} />
          <Stepper label={i18t("Sessions per week")} value={g.sessions} step={1} max={14} fmt={v => String(v)} onChange={v => set({ sessions: v })} />
          <Stepper label={i18t("Calories per week")} sub={i18t("Optional, from estimates")} value={g.kcal} step={100} max={20000} fmt={v => fmtN(v)} onChange={v => set({ kcal: v })} />
        </div>
        <p className="text-[12px] t-mut py-3">{i18t("A week counts when every goal that is on is reached.")}</p>
      </section>
      <section className={cardCls + " p-4"}>
        <div className="flex items-baseline justify-between"><h2 className="text-[17px] font-semibold">{i18t("This week")}</h2><span className="num text-[13px] t-sec">{fmtN(wk.min)} {i18t("min")} · {wk.n} · {fmtN(wk.kcal)} {i18t("kcal")}</span></div>
        <div className="mt-2 text-[14px]" role="status">{goalHit(g, wk) ? i18t("Weekly goal met. Nice work!") : g.min > 0 && left > 0 ? i18t("Left this week: {{n}} min. About {{d}} min a day.", { n: left, d: Math.ceil(left / daysLeft) }) : i18t("Keep going to reach the other goals.")}</div>
      </section>
      <section className={cardCls + " p-4"}>
        <div className="flex items-baseline justify-between"><h2 className="text-[17px] font-semibold">{i18t("Last 8 weeks")}</h2><span className="num text-[13px] t-sec">{i18t("Goal met: {{n}} of 8", { n: hits })}</span></div>
        <div className="mt-2"><WeeksChart weeks={weeks} goal={g.min} /></div>
        <div className="text-[12px] t-mut mt-1">{i18t("Bright bars are weeks with the goal met. The dashed line is your minutes goal.")}{streak > 1 ? ' ' + i18t("Weeks in a row: {{n}}", { n: streak }) : ''}</div>
      </section>
    </div>
  );
}

/* Настройка периодизации активной программы: схема, свои недели и оценка */
function PeriodCard({ st, setSt }) {
  const p = normPer(st.per);
  const [why, setWhy] = useState({});
  const set = np => setSt(s0 => { const n = normPer(np).w.length; return { ...s0, per: np, week: Math.min(s0.week, n) }; });
  const commit = w => { const same = PER_PRESETS.find(x => x.w.length === w.length && x.w.every((r, k) => r[0] === w[k][0] && r[1] === w[k][1] && r[2] === w[k][2])); set(same ? { preset: same.id } : { preset: 'custom', w }); };
  const edit = (i, j, d) => { const w = cloneW(p.w); w[i][j] = Math.min(30, Math.max(1, w[i][j] + d)); if (j === 0 && w[i][0] > w[i][1]) w[i][1] = w[i][0]; if (j === 1 && w[i][1] < w[i][0]) w[i][0] = w[i][1]; commit(w); };
  const setType = (i, t) => { const w = cloneW(p.w); if (w[i][2] === t) return; const d = WEEK_TYPE_RANGE[t]; w[i] = [d[0], d[1], t]; commit(w); notify(i18t("Week {{w}}: {{t}}, {{lo}}–{{hi}} reps. You can change the range below.", { w: i + 1, t: weekTypeName(t), lo: d[0], hi: d[1] })); };
  const addWeek = () => { if (p.w.length >= PER_MAXW) return; const w = cloneW(p.w); const t = w[w.length - 1][2] === 'deload' ? 'medium' : w[w.length - 1][2]; const d = WEEK_TYPE_RANGE[t]; w.push([d[0], d[1], t]); commit(w); };
  const delWeek = i => { if (p.w.length <= 1) return; const w = cloneW(p.w); w.splice(i, 1); commit(w); };
  const cur = PER_PRESETS.find(x => x.id === p.preset);
  const rv = perReview(p);
  const typeName = t => weekTypeName(t);
  const stepBtn = (lab, on, dis, ic) => <button onClick={on} disabled={dis} aria-label={lab} className="w-8 h-8 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec disabled:opacity-40" style={tapStyle}><Icon n={ic} size={14} /></button>;
  const badge = sc => <span className="shrink-0 h-6 min-w-[30px] px-1.5 rounded-full text-[12px] font-bold num inline-flex items-center justify-center" style={sc >= 7 ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>{sc}/10</span>;
  return (
    <FoldCard id="per-body" icon="trend" title={i18t("Periodization")} sub={perName(p) + ' · ' + i18p("plural.weeks", p.w.length) + ' · ' + rv.score + '/10'}>
      <p className="text-[13px] t-sec leading-snug">{i18t("Rep ranges for each week of a cycle. Weight suggestions and progression use them. Saved for this program only.")}</p>
      <p className="text-[12px] t-mut leading-snug mt-1">{i18t("Picking a week type fills in a typical range: light 10–12, medium 7–9, hard 4–6, deload 10–12 with lighter weights.")}</p>
      <div className="grid grid-cols-2 gap-2 mt-3" role="radiogroup" aria-label={i18t("Periodization")}>
        {PER_PRESETS.map(x => <button key={x.id} role="radio" aria-checked={p.preset === x.id} onClick={() => set({ preset: x.id })} className={'min-h-[56px] px-3 py-2 rounded-[var(--radius-control)] text-start ' + (p.preset === x.id ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>
          <span className="flex items-start justify-between gap-1"><span className="text-[14px] font-semibold leading-tight">{i18t(x.name)}</span>{badge(perReview({ preset: x.id }).score)}</span>
          <span className="block text-[12px] t-sec num mt-0.5">{x.w.map(r => r[0] + '–' + r[1]).join(' / ')}</span>
        </button>)}
      </div>
      {cur && <p className="text-[13px] t-sec leading-snug mt-2">{i18t(cur.about)}</p>}
      <div className="mt-3 flex items-center justify-between"><h3 className="text-[14px] font-semibold">{i18t("Your cycle")} <span className="t-sec font-medium num">· {i18p("plural.weeks", p.w.length)}</span></h3></div>
      <div className="mt-1.5 space-y-1.5">
        {p.w.map((r, i) => (
          <div key={i} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold num">{i18t("Week {{w}}", { w: i + 1 })}</span>
              <button onClick={() => delWeek(i)} disabled={p.w.length <= 1} aria-label={i18t("Remove week {{w}}", { w: i + 1 })} className="shrink-0 w-7 h-7 -me-1 flex items-center justify-center t-mut disabled:opacity-30" style={tapStyle}><Icon n="x" size={14} /></button>
            </div>
            <div className="mt-1 grid gap-1" style={{ gridTemplateColumns: '1fr 1fr 1fr 1.25fr' }} role="radiogroup" aria-label={i18t("Week type")}>
              {PER_TYPES.map(t => <button key={t} role="radio" aria-checked={r[2] === t} onClick={() => setType(i, t)} className={'h-8 rounded-full text-[11px] font-semibold truncate px-0.5 tracking-[-0.01em] ' + (r[2] === t ? 'seg-on' : 'bg-[var(--bg-card)] t-sec')} style={tapStyle}>{typeName(t)}</button>)}
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5"><span className="text-[12px] t-mut w-5">{i18t("from")}</span>{stepBtn('− ' + i18t("from"), () => edit(i, 0, -1), r[0] <= 1, 'minus')}<span className="w-7 text-center num text-[16px] font-semibold">{r[0]}</span>{stepBtn('+ ' + i18t("from"), () => edit(i, 0, 1), r[0] >= 30, 'plus')}</div>
              <div className="flex items-center gap-1.5"><span className="text-[12px] t-mut w-5">{i18t("to")}</span>{stepBtn('− ' + i18t("to"), () => edit(i, 1, -1), r[1] <= r[0], 'minus')}<span className="w-7 text-center num text-[16px] font-semibold">{r[1]}</span>{stepBtn('+ ' + i18t("to"), () => edit(i, 1, 1), r[1] >= 30, 'plus')}</div>
            </div>
          </div>
        ))}
      </div>
      {p.w.length < PER_MAXW && <button onClick={addWeek} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnSoft}><Icon n="plus" size={15} />{i18t("Add week")}</button>}
      <div className="mt-3 rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
        <div className="flex items-center justify-between gap-2"><span className="text-[14px] font-semibold">{i18t("Cycle review")}</span><span className="flex items-center gap-2"><span className="text-[13px] t-sec">{rv.verdict}</span>{badge(rv.score)}</span></div>
        <div className="mt-2 space-y-1.5">
          {rv.hints.map((h, k) => (
            <div key={k} className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg-card)', borderLeft: '3px solid ' + (h.lvl === 'warn' ? 'var(--accent)' : h.lvl === 'ok' ? 'var(--accent-mid)' : 'var(--border-subtle)') }}>
              <button onClick={() => setWhy(o => ({ ...o, [k]: !o[k] }))} aria-expanded={!!why[k]} className="w-full px-3 py-2 flex items-center gap-2 text-start" style={tapStyle}><span className="flex-1 min-w-0 text-[13px] font-semibold leading-snug">{h.title}</span><span className="shrink-0 flex t-mut" style={{ transform: why[k] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
              <div className={'fold' + (why[k] ? ' open' : '')} aria-hidden={!why[k]}><div className="fold-in"><div className="px-3 pb-2">
                <p className="text-[13px] t-sec leading-snug">{h.why}</p>
                {h.alt.length > 0 && <ul className="mt-1 space-y-0.5">{h.alt.map((a, j) => <li key={j} className="text-[13px] leading-snug flex gap-2"><span className="t-mut">•</span><span>{a}</span></li>)}</ul>}
              </div></div></div>
            </div>
          ))}
        </div>
        <p className="text-[12px] t-mut leading-snug mt-2">{i18t("This is an assessment, not a rule. If the cycle works for you, keep it.")}</p>
      </div>
      <p className="text-[12px] t-mut leading-snug mt-2">{i18t("Changes apply to suggestions from now on. Your history stays as it is.")}</p>
    </FoldCard>
  );
}

/* Сворачиваемая карточка в едином стиле: строка-заголовок с иконкой и сводкой, содержимое выезжает */
const reduceMotion = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
/* Плавное изменение высоты блока от прежней к новой (та же длительность и кривая, что у раскрывающихся карточек) */
function animateHeight(el, from) {
  try {
    const to = el.scrollHeight;
    if (!from || Math.abs(to - from) < 2) return;
    el.style.height = from + 'px'; el.style.overflow = 'hidden'; el.style.transition = 'none';
    void el.offsetHeight;
    el.style.transition = 'height var(--t-open) var(--ease)';
    el.style.height = to + 'px';
    let done = false;
    const end = () => { if (done) return; done = true; el.style.height = ''; el.style.overflow = ''; el.style.transition = ''; el.removeEventListener('transitionend', onEnd); };
    const onEnd = ev => { if (ev.target === el && ev.propertyName === 'height') end(); };
    el.addEventListener('transitionend', onEnd);
    setTimeout(end, 400);
  } catch (e) {}
}
/* Исчезновение окон, меню и уведомлений. React убирает их из DOM сразу, поэтому на миг ставим на их место
   неинтерактивную копию, она проигрывает анимацию ухода и удаляется. Встроенные в поток элементы не трогаем */
function installExitGhosts() {
  const MO = typeof window !== "undefined" && window.MutationObserver;
  if (!MO || window.__exitGhosts || !document.body) return;
  window.__exitGhosts = true;
  const want = n => {
    if (!n || n.nodeType !== 1 || n.classList.contains('leaving')) return false;
    if (n.matches('[role=dialog],[role=menu],[data-exit]')) return true;
    if (n.matches('.fixed') && n.querySelector(':scope > [role=dialog], :scope > div > [role=dialog]')) return true;
    return false;
  };
  const mo = new MO(list => {
    if (reduceMotion()) return;
    list.forEach(m => {
      const parent = m.target;
      if (!parent || !parent.isConnected) return;
      m.removedNodes.forEach(n => {
        if (!want(n)) return;
        let g;
        try {
          g = n.cloneNode(true);
          g.classList.add('leaving'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', '');
          g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
          const ref = m.nextSibling && m.nextSibling.parentNode === parent ? m.nextSibling : null;
          parent.insertBefore(g, ref);
        } catch (e) { return; }
        const pos = window.getComputedStyle(g).position;
        if (pos !== 'fixed' && pos !== 'absolute') {
          const alone = n.matches('[data-exit]') && ![...parent.children].some(c => c !== g && !c.classList.contains('leaving'));
          if (!alone) { g.remove(); return; }
        }
        let gone = false;
        const kill = () => { if (!gone) { gone = true; try { g.remove(); } catch (e) {} } };
        g.addEventListener('animationend', ev => { if (ev.target === g) kill(); });
        setTimeout(kill, 450);
      });
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
/* Только что добавленный подход появляется с той же анимацией, что и остальные элементы */
const FRESH = { k: '', t: 0 };
const isFresh = (id, i) => FRESH.k === id + ':' + i && Date.now() - FRESH.t < 900;
/* Переключатели-сегменты: подсветка выбранного варианта плавно переезжает к новому, а не перекрашивается на месте */
function installSegGlide() {
  const MO = typeof window !== 'undefined' && window.MutationObserver;
  if (!MO || window.__segGlide || !document.body) return;
  window.__segGlide = true;
  const RO = window.ResizeObserver;
  const ro = RO ? new RO(es => es.forEach(e => place(e.target, false))) : null;
  const kids = seg => [...seg.children].filter(c => c.classList && !c.classList.contains('seg-ind') && (c.tagName === 'BUTTON' || /^(radio|tab|option)$/.test(c.getAttribute('role') || '')));
  function place(seg, animate) {
    const ind = seg.__ind; if (!ind) return;
    const on = kids(seg).find(c => c.classList.contains('seg-on'));
    if (!on) { ind.style.opacity = '0'; return; }
    const cs = window.getComputedStyle(on);
    ind.style.transition = animate && !reduceMotion() ? 'transform var(--t-open) var(--ease), width var(--t-open) var(--ease), height var(--t-open) var(--ease), opacity var(--dur) var(--ease)' : 'none';
    ind.style.width = on.offsetWidth + 'px'; ind.style.height = on.offsetHeight + 'px';
    ind.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
    ind.style.borderRadius = cs.borderTopLeftRadius;
    ind.style.opacity = '1';
  }
  function setup(seg) {
    if (seg.__ind || !seg.isConnected) return;
    const ks = kids(seg);
    if (ks.length < 2 || ks.some(c => c.style && (c.style.background || c.style.backgroundColor))) return;
    const ind = document.createElement('span');
    ind.className = 'seg-ind'; ind.setAttribute('aria-hidden', 'true');
    seg.__ind = ind; seg.classList.add('glide'); seg.insertBefore(ind, seg.firstChild);
    place(seg, false);
    if (ro) ro.observe(seg);
  }
  const scan = root => { if (root.nodeType !== 1) return; if (root.classList.contains('seg')) setup(root); root.querySelectorAll && root.querySelectorAll('.seg').forEach(setup); };
  scan(document.body);
  const mo = new MO(list => list.forEach(m => {
    if (m.type === 'childList') { m.addedNodes.forEach(scan); const p = m.target; if (p.classList && p.classList.contains('seg')) { if (p.__ind && !p.contains(p.__ind)) { p.__ind = null; p.classList.remove('glide'); } setup(p); place(p, true); } return; }
    const seg = m.target.parentElement;
    if (seg && seg.__ind) place(seg, true);
  }));
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
/* Встроенная панель, которая раскрывается и сворачивается одинаково (как карточки): высота + прозрачность, затем размонтирование */
function Reveal({ open, children }) {
  const [shown, setShown] = useState(!!open);
  const [on, setOn] = useState(!!open);
  useEffect(() => {
    if (open) {
      setShown(true);
      let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setOn(true)); });
      return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
    }
    setOn(false);
    const t = setTimeout(() => setShown(false), 280);
    return () => clearTimeout(t);
  }, [open]);
  if (!open && !shown) return null;
  const vis = open ? on : false;
  return <div className={'fold' + (vis ? ' open' : '')} aria-hidden={vis ? undefined : true}><div className="fold-in">{children}</div></div>;
}

/* Общее правило для всех раскрывающихся окон: нажатие на само окно (текст, пустое место) сворачивает его,
   нажатия на кнопки, поля и другие элементы управления внутри — нет */
function tapClose(ev, close) {
  try {
    if (window.getSelection && String(window.getSelection()).length) return;
    const root = ev.currentTarget;
    if (!root || !root.contains(ev.target)) return; /* клик из всплывающего окна (портал) не сворачивает */
    if (ev.target.closest && ev.target.closest('[role=dialog]') && !root.closest('[role=dialog]')) return;
    for (let el = ev.target; el && el !== root; el = el.parentElement) {
      const tag = el.tagName;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|OPTION|DETAILS|CANVAS)$/.test(tag)) return;
      const role = el.getAttribute && el.getAttribute('role');
      if (role && /^(button|radio|tab|slider|switch|checkbox|link|menuitem|option|dialog|textbox|listbox|combobox)$/.test(role)) return;
      if (el.isContentEditable) return;
      if (el.hasAttribute && el.hasAttribute('tabindex') && el.tabIndex >= 0) return;
      if (window.getComputedStyle && window.getComputedStyle(el).cursor === 'pointer') return;
    }
    ev.stopPropagation(); /* вложенное окно сворачивается само, внешнее остаётся */
    close();
  } catch (e) {}
}

function FoldCard({ id, icon, title, sub, accent, defaultOpen, children }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <section className={cardCls + " overflow-hidden"} style={accent && !open ? { borderColor: 'var(--border-accent)' } : undefined}>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={id} className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold truncate">{title}</span>{sub && <span className="block text-[13px] truncate num" style={{ color: accent ? 'var(--accent)' : 'var(--text-secondary)' }}>{sub}</span>}</span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
      </button></h2>
      <div id={id} className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4" onClick={open ? (ev => tapClose(ev, () => setOpen(false))) : undefined}>{children}</div></div></div>
    </section>
  );
}

function CardioData({ st, setSt }) {
  const [bk, setBk] = useState(readBk);
  const [dl, setDl] = useState(null);
  const [bkText, setBkText] = useState('');
  const [pending, setPending] = useState(null);
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  const fileRef = useRef(null);
  useEffect(() => {
    const f = () => setCanInstall(!!installBus.ev);
    installBus.subs.push(f); f();
    return () => { installBus.subs = installBus.subs.filter(x => x !== f); };
  }, []);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) {}
    return () => { off = true; };
  }, []);
  const doInstall = async () => { const ev = installBus.ev; if (!ev) return; try { await ev.prompt(); await ev.userChoice; } catch (e) {} installBus.ev = null; setCanInstall(false); };
  const total = () => (st.cardio || []).length + (st.body || []).length + (st.girth || []).length + countWorkouts(st);
  const markBackup = () => { const at = Date.now(), count = total(); setBk({ at, count }); try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) {} };
  const n = total();
  const days = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const due = bk ? (days >= 14 || n - bk.count >= 5) : n >= 5;
  const line = !bk ? i18t("No backup saved yet") : i18t("Last backup: {{d}} · {{ago}}", { d: new Date(bk.at).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }), ago: days === 0 ? i18t("today") : i18p("plural.daysAgo", days) });
  const hint = !due ? '' : !bk ? i18t("{{n}} entries saved and no backup yet.", { n }) : days >= 14 ? i18t("More than two weeks have passed: update your backup.") : i18t("New entries since the last backup: {{n}}.", { n: n - bk.count });
  const exportBackup = async () => {
    const text = JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
    setBkText('');
    if (dl) {
      try { const r = await dl.save({ filename: 'training-diary-' + today() + '.json', data: text }); notify(r.status === 'saved' ? i18t("Backup saved") : i18t("Backup shared")); markBackup(); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); markBackup(); notify(i18t("Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .json file")); }
  };
  const exportCsv = async () => {
    const text = buildCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No completed sets to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'training-history-' + today() + '.csv', data: text }); notify(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const exportCardioCsv = async () => {
    const text = buildCardioCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No cardio or weight entries to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'cardio-history-' + today() + '.csv', data: text }); notify(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const parse = text => {
    try {
      const j = JSON.parse(text), d = j && j.data ? j.data : j;
      if (!d || !Array.isArray(d.program) || !d.program.length || !d.logs || typeof d.logs !== 'object') throw new Error('bad');
      const merged = migrate({ ...defaultState(), ...d, v: d.v || 1 });
      merged.maxCycle = Math.max(merged.maxCycle || 1, merged.cycle || 1);
      if (!merged.program.some(x => x.id === merged.day)) merged.day = merged.program[0].id;
      if (!Array.isArray(merged.notes)) merged.notes = [];
      setPending(sane(merged));
    } catch (e) { setPending(null); notify(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
  };
  const onFile = ev => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return; const rd = new FileReader(); rd.onload = () => parse(String(rd.result)); rd.onerror = () => notify(i18t("Couldn't open the file")); rd.readAsText(f); };
  const btn = "h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[15px] flex items-center justify-center gap-2";
  return (
    <FoldCard id="bk-body" icon="download" title={i18t("Backup")} sub={line} accent={due} defaultOpen={false}>
      <p className="text-[13px] t-sec">{i18t("Move data between phone and computer: save the file on one device and load it on another.")}</p>
      {(STORE.mirror || STORE.persisted) && <div className="mt-2 flex items-center gap-1.5 text-[13px] t-sec"><span className="flex" style={{ color: 'var(--accent)' }}><Icon n="check" size={14} sw={2.6} /></span>{STORE.persisted ? i18t("Storage is protected from automatic browser cleanup") : i18t("A spare copy is kept in the browser's second storage")}</div>}
      <div className="num text-[13px] mt-3 px-3 py-2.5 leading-snug" role="status" style={{ borderRadius: 'var(--radius-control)', border: '1px solid ' + (due ? 'var(--border-accent)' : 'transparent'), background: due ? 'var(--accent-soft)' : 'var(--bg-control)', color: due ? 'var(--accent)' : 'var(--text-secondary)' }}>{line}{hint && <div style={{ marginTop: 2 }}>{hint}</div>}</div>
      <div className="grid grid-cols-1 gap-2 mt-2">
        <button onClick={exportBackup} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download backup (JSON)")}</button>
        <button onClick={exportCsv} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download history (CSV)")}</button>
        <button onClick={exportCardioCsv} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download cardio and weight (CSV)")}</button>
        <button onClick={() => fileRef.current && fileRef.current.click()} className={btn} style={tapStyle}><Icon n="upload" size={18} />{i18t("Load from file")}</button>
      </div>
      <AutoBackup st={st} setSt={setSt} />
      {canInstall && <button onClick={doInstall} className="mt-2 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2 t-pri" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-accent)', ...tapStyle }}><Icon n="download" size={18} />{i18t("Install to Home Screen")}</button>}
      <input ref={fileRef} id="cardio-backup-file" type="file" accept=".json,application/json" className="hidden" onChange={onFile} />
      {bkText && <textarea id="cardio-backup-text" readOnly aria-label={i18t("Backup text")} className="mt-2 w-full h-40 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 text-[11px] t-sec resize-none" value={bkText} onFocus={e => e.target.select()} />}
      {pending && (
        <div className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
          <div className="text-[14px] font-semibold">{i18t("Replace current data?")}</div>
          <div className="text-[13px] t-sec mt-1 num">{i18t("In backup: cardio {{c}}, weigh-ins {{w}}, workouts {{s}}.", { c: (pending.cardio || []).length, w: (pending.body || []).length, s: countWorkouts(pending) })}{' '}{i18t("Data on this device will be replaced.")}</div>
          <div className="flex gap-2 mt-3">
            <button onClick={() => setPending(null)} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] font-semibold" style={tapStyle}>{i18t("Cancel")}</button>
            <button onClick={() => { setSt(pending); setPending(null); notify(i18t("Data loaded")); }} className="flex-1 h-11 rounded-[var(--radius-control)] font-semibold" style={{ color: 'var(--danger)', background: 'var(--danger-soft)', ...tapStyle }}>{i18t("Replace")}</button>
          </div>
        </div>
      )}
    </FoldCard>
  );
}

function CardioAnalytics({ st, range, compact }) {
  const T = today();
  const cardio = st.cardio || [], body = st.body || [];
  if (compact && !cardio.length && !body.length) return null;
  const g = st.cGoals || normGoals(null);
  const list = cardio.filter(x => x.date >= range[0] && x.date <= range[1]);
  const inB = body.filter(x => x.date >= range[0] && x.date <= range[1]);
  const tot = list.reduce((a, x) => ({ min: a.min + x.min, km: a.km + x.km, kcal: a.kcal + x.kcal }), { min: 0, km: 0, kcal: 0 });
  const byType = {};
  list.forEach(x => { const o = byType[x.type] = byType[x.type] || { min: 0, n: 0 }; o.min += x.min; o.n += 1; });
  const types = Object.keys(byType).sort((a, b) => byType[b].min - byType[a].min);
  const maxMin = Math.max(1, ...types.map(k => byType[k].min));
  const mon = mondayOf(T), weeks = [];
  for (let i = 7; i >= 0; i--) { const m = addDays(mon, -7 * i), s = weekStats(st, m); weeks.push({ mon: m, min: s.min, hit: goalHit(g, s) }); }
  const longest = cardio.reduce((b, x) => (!b || x.min > b.min) ? x : b, null);
  const farthest = cardio.reduce((b, x) => (x.km > 0 && (!b || x.km > b.km)) ? x : b, null);
  const cv = kg => kg * (UNIT.sys === 'imperial' ? KG_LBS : 1);
  const dn = v => fmtN(Math.round(v * 10) / 10);
  const first = inB[0], last = inB[inB.length - 1];
  const tile = (label, v, u) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{label}</div><div className="num text-[22px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div></div>;
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Cardio and weight")}</h2>
      {!cardio.length && !body.length && <div className="text-[14px] t-sec py-6 text-center">{i18t("No cardio or weigh-ins yet.")}</div>}
      {(cardio.length > 0 || body.length > 0) && (
        <>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {tile(i18t("Sessions"), list.length)}
            {tile(i18t("Minutes"), fmtN(tot.min), '')}
            {tile(i18t("Distance"), fDist(tot.km), dLab())}
            {tile(i18t("Calories"), (tot.kcal > 0 ? '≈ ' : '') + fmtN(tot.kcal), i18t("kcal"))}
          </div>
          {!list.length && <div className="text-[13px] t-mut mt-3">{i18t("No cardio in this period.")}</div>}
          {types.length > 0 && (
            <div className="mt-4">
              <div className="text-[13px] font-semibold mb-2">{i18t("By activity")}</div>
              {types.map(k => (
                <div key={k} className="mb-2">
                  <div className="flex justify-between text-[13px]"><span>{ctName(k)}</span><span className="num t-sec">{i18t("{{n}} min", { n: fmtN(byType[k].min) })} · {byType[k].n}</span></div>
                  <div className="mt-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }}><div style={{ width: Math.max(4, Math.round(byType[k].min / maxMin * 100)) + '%', height: '100%', background: 'var(--accent)', borderRadius: 999 }} /></div>
                </div>
              ))}
            </div>
          )}
          {cardio.length > 0 && (
            <div className="mt-4">
              <div className="text-[13px] font-semibold">{i18t("Minutes per week")}</div>
              <WeeksChart weeks={weeks} goal={g.min} />
            </div>
          )}
          {inB.length > 0 && (
            <div className="mt-4">
              <div className="flex items-baseline justify-between"><div className="text-[13px] font-semibold">{i18t("Weight")}</div>
                {inB.length > 1 && <span className="num text-[13px] t-sec">{dn(cv(first.kg))} → {dn(cv(last.kg))} {wLab()} · <b style={{ color: 'var(--text-primary)' }}>{(last.kg - first.kg > 0 ? '+' : '') + dn(cv(last.kg - first.kg))}</b></span>}
                {inB.length === 1 && <span className="num text-[13px] t-sec">{dn(cv(last.kg))} {wLab()}</span>}
              </div>
              {inB.length > 1 && <WeightChart pts={inB.map(x => ({ date: x.date, v: cv(x.kg) }))} target={g.target > 0 ? cv(g.target) : 0} />}
            </div>
          )}
          {(longest || farthest) && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {longest && <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{i18t("Longest session")}</div><div className="num text-[17px] font-bold">{i18t("{{n}} min", { n: longest.min })}</div><div className="text-[11px] t-mut">{ctName(longest.type)} · {shortDay(longest.date)}</div></div>}
              {farthest && <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{i18t("Farthest")}</div><div className="num text-[17px] font-bold">{fDist(farthest.km)}<span className="u">{dLab()}</span></div><div className="text-[11px] t-mut">{ctName(farthest.type)} · {shortDay(farthest.date)}</div></div>}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function StrengthBrief({ st, range }) {
  const ws = completedWorkouts(st).filter(w => w.date && w.date >= range[0] && w.date <= range[1]);
  const ton = ws.reduce((a, w) => a + w.ton, 0), sets = ws.reduce((a, w) => a + w.sets, 0);
  const tile = (label, v, u) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div></div>;
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Strength training")}</h2>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {tile(i18t("Workouts"), ws.length)}
        {tile(i18t("Sets"), sets)}
        {tile(i18t("Volume"), fmtKg(ton), wLab())}
      </div>
      <p className="text-[12px] t-mut mt-3">{i18t("Full strength analytics: switch to Strength mode in the Program tab.")}</p>
    </section>
  );
}

function CardioStats({ st, setSt }) {
  const [per, setPer] = useState('month');
  const T = today();
  const range = per === 'week' ? [addDays(T, -6), T] : per === 'month' ? [addDays(T, -29), T] : per === '90' ? [addDays(T, -89), T] : ['0000-01-01', '9999-12-31'];
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Cardio, weight and workouts")}</div>
        <h1 className="h1">{i18t("Analytics")}</h1>
      </div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Period")}>
        {[['week', i18t("Week")], ['month', i18t("Month")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={per === k} onClick={() => setPer(k)} className={'flex-1 h-10 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (per === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
      </div>
      <WeeklyReview st={st} />
      <CardioAnalytics st={st} range={range} />
      <StrengthBrief st={st} range={range} />
    </div>
  );
}


function ColorRow({ label, value, onChange, withAlpha }) {
  const c = parseCol(value);
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex-1 min-w-0 text-[14px]">{label}</div>
      {withAlpha && <input type="range" min="0" max="100" value={Math.round(c.a * 100)} aria-label={label + ' ' + i18t("opacity")} onChange={e => onChange(fmtCol(c.hex, e.target.value / 100))} style={{ width: 84, accentColor: 'var(--accent)' }} />}
      <input type="color" aria-label={label} value={c.hex} onChange={e => onChange(fmtCol(e.target.value, c.a))} style={{ width: 40, height: 32, padding: 0, border: '1px solid var(--border-subtle)', borderRadius: 8, background: 'transparent', flex: 'none' }} />
    </div>
  );
}

function ThemeTile({ name, base, on, onPick }) {
  return (
    <button role="radio" aria-checked={on} onClick={onPick} className="rounded-[var(--radius-control)] p-2 text-start" style={{ ...tapStyle, background: 'var(--bg-control)', border: '1.5px solid ' + (on ? 'var(--accent)' : 'transparent') }}>
      <div style={{ background: base.bg, borderRadius: 10, padding: 8, border: '1px solid ' + rgbaOf(base.text, 0.12) }}>
        <div style={{ background: base.card, borderRadius: 6, height: 26, display: 'flex', alignItems: 'center', gap: 5, padding: '0 6px' }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: base.accent, flex: 'none' }} />
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: rgbaOf(base.text, 0.35) }} />
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 5 }}>{[base.accent, base.accent2, base.control, base.danger].map((c, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: c }} />)}</div>
      </div>
      <div className="mt-2 text-[13px] font-semibold flex items-center justify-between gap-1">{name}{on && <Icon n="check" size={14} />}</div>
    </button>
  );
}

function ThemeEditor({ ui, setUi }) {
  const [more, setMore] = useState(false);
  const [share, setShare] = useState(false);
  const [txt, setTxt] = useState('');
  const vars = themeVars(ui) || deriveTokens(ui.custom.base);
  const exportJson = () => JSON.stringify({ app: 'smart-training-diary-theme', base: ui.custom.base, over: ui.custom.over, radius: ui.radius, zoom: ui.zoom });
  const setBase = (k, v) => setUi(u => { const over = { ...u.custom.over }; BASE_DEPS[k].forEach(t => { delete over[t]; }); return { ...u, theme: 'custom', custom: { base: { ...u.custom.base, [k]: v }, over } }; });
  const setOver = (t, v) => setUi(u => ({ ...u, theme: 'custom', custom: { ...u.custom, over: { ...u.custom.over, [t]: v } } }));
  const from = id => setUi(u => ({ ...u, theme: 'custom', custom: { base: { ...THEME_BASES[id] }, over: {} } }));
  const apply = () => {
    try {
      const j = JSON.parse(txt);
      if (!j || typeof j !== 'object' || !j.base) throw new Error('bad');
      setUi(u => ({ ...u, theme: 'custom', custom: { base: j.base, over: j.over || {} }, radius: j.radius || u.radius, zoom: j.zoom || u.zoom }));
      setTxt(''); notify(i18t("Theme applied"));
    } catch (e) { notify(i18t("Couldn't read the theme text")); }
  };
  const copy = async () => { const t = exportJson(); setTxt(t); try { await navigator.clipboard.writeText(t); notify(i18t("Theme copied")); } catch (e) { notify(i18t("Copy the text below")); } };
  return (
    <div className="mt-4 pt-4 border-t border-[color:var(--border-subtle)]">
      <div className="text-[13px] font-semibold">{i18t("Start from")}</div>
      <div className="flex gap-1.5 mt-2 flex-wrap">
        {[['main', i18t("Main theme")], ['dark', i18t("Dark theme")], ['light', i18t("Light theme")]].map(([id, nm]) => <button key={id} onClick={() => from(id)} className="h-9 px-3.5 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, background: 'var(--bg-control)' }}>{nm}</button>)}
      </div>
      <div className="mt-4 text-[13px] font-semibold">{i18t("Main colors")}</div>
      <div className="divide-y divide-[color:var(--border-subtle)]">
        {BASE_ROWS.map(r => <ColorRow key={r[0]} label={i18t(r[1])} value={ui.custom.base[r[0]]} onChange={v => setBase(r[0], parseCol(v).hex)} />)}
      </div>
      <div className="mt-3 text-[12px] t-sec mb-2">{i18t("Quick accent")}</div>
      <div className="flex gap-2 flex-wrap">
        {ACCENT_SWATCHES.map(c => <button key={c} aria-label={c} onClick={() => setBase('accent', c)} className="rounded-full" style={{ ...tapStyle, width: 32, height: 32, background: c, border: ui.custom.base.accent === c ? '2px solid var(--text-primary)' : '2px solid transparent', boxShadow: '0 0 0 1px var(--border-subtle)' }} />)}
      </div>
      <button onClick={() => setMore(m => !m)} aria-expanded={more} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between px-3" style={tapStyle}>{i18t("Every color in detail")}<span style={{ display: 'flex', transform: more ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
      <Reveal open={more}>{(
        <div className="mt-2">
          <div className="text-[12px] t-mut">{i18t("Changing a main color resets the fine settings that depend on it.")}</div>
          <div className="divide-y divide-[color:var(--border-subtle)]">
            {TOKEN_ROWS.map(r => <ColorRow key={r[0]} withAlpha label={i18t(r[1])} value={vars[r[0]]} onChange={v => setOver(r[0], v)} />)}
          </div>
          {Object.keys(ui.custom.over).length > 0 && <button onClick={() => setUi(u => ({ ...u, custom: { ...u.custom, over: {} } }))} className="mt-2 text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{i18t("Reset fine settings")}</button>}
        </div>
      )}</Reveal>
      <button onClick={() => setShare(s => !s)} className="mt-3 text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{share ? i18t("Hide theme text") : i18t("Share or import theme text")}</button>
      {share && (
        <div className="mt-2 space-y-2">
          <textarea id="theme-text" aria-label={i18t("Theme text")} value={txt} onChange={e => setTxt(e.target.value)} placeholder={i18t("Paste theme text here")} className="w-full h-24 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 text-[11px] resize-none" />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={copy} className="h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{i18t("Copy my theme")}</button>
            <button onClick={apply} disabled={!txt.trim()} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={btnPri}>{i18t("Apply text")}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Напоминания: календарный файл .ics ---------- */
const ICS_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
function normRem(r) {
  const o = r && typeof r === 'object' ? r : {};
  const tm = v => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
  const days = Array.isArray(o.days) ? o.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : [0, 2, 4];
  return { days: [...new Set(days)].sort(), time: tm(o.time) || '18:30', mins: [30, 45, 60, 75, 90, 120].includes(o.mins) ? o.mins : 60, weigh: o.weigh !== false, wDay: Number.isInteger(o.wDay) && o.wDay >= 0 && o.wDay <= 6 ? o.wDay : 0, wTime: tm(o.wTime) || '07:30' };
}
function buildIcs(rem, title, weighTitle, alarmText, fromDate) {
  const r = normRem(rem);
  const pad2 = n => String(n).padStart(2, '0');
  const [y, mo, d] = fromDate.split('-').map(Number);
  const start0 = new Date(y, mo - 1, d);
  const firstOn = wd => { const t = new Date(start0); const cur = (t.getDay() + 6) % 7; t.setDate(t.getDate() + ((wd - cur + 7) % 7)); return t; };
  const dt = (date, hm, addMin) => { const [h, m] = hm.split(':').map(Number); const t = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m + (addMin || 0)); return t.getFullYear() + pad2(t.getMonth() + 1) + pad2(t.getDate()) + 'T' + pad2(t.getHours()) + pad2(t.getMinutes()) + '00'; };
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GymOtrYAd//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const ev = (uid, date, hm, mins, rule, sum) => {
    L.push('BEGIN:VEVENT', 'UID:' + uid + '@smart-training-diary', 'DTSTAMP:' + stamp, 'DTSTART:' + dt(date, hm), 'DTEND:' + dt(date, hm, mins), 'RRULE:' + rule, 'SUMMARY:' + esc(sum),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(alarmText), 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT');
  };
  if (r.days.length) {
    const first = r.days.map(firstOn).sort((a, b) => a - b)[0];
    ev('workout-' + r.days.join(''), first, r.time, r.mins, 'FREQ=WEEKLY;BYDAY=' + r.days.map(i => ICS_DAYS[i]).join(','), title);
  }
  if (r.weigh) ev('weigh-' + r.wDay, firstOn(r.wDay), r.wTime, 5, 'FREQ=WEEKLY;BYDAY=' + ICS_DAYS[r.wDay], weighTitle);
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
/* ---------- Импорт истории из Strong и Hevy (CSV) ---------- */
const IMP_ALIAS = {
  'bench press (barbell)': 'Barbell bench press', 'bench press (dumbbell)': 'Dumbbell bench press', 'chest press (machine)': 'Seated chest press machine', 'chest dip': 'Dips', 'triceps dip': 'Dips', 'chest fly (machine)': 'Pec deck / chest fly', 'butterfly (pec deck)': 'Pec deck / chest fly',
  'pull up': 'Pull-ups', 'pull up (assisted)': 'Pull-ups', 'lat pulldown (cable)': 'Lat pulldown', 'lat pulldown': 'Lat pulldown', 'bent over row (barbell)': 'Barbell bent-over row', 'seated cable row - v grip (cable)': 'Seated cable row', 'seated row (cable)': 'Seated cable row', 'dumbbell row': 'One-arm dumbbell row', 'single arm dumbbell row': 'One-arm dumbbell row', 'back extension': 'Back extension', 'deadlift (barbell)': 'Deadlift',
  'overhead press (barbell)': 'Overhead press', 'shoulder press (dumbbell)': 'Seated dumbbell press', 'seated overhead press (dumbbell)': 'Seated dumbbell press', 'shoulder press (machine)': 'Shoulder press machine', 'lateral raise (dumbbell)': 'Dumbbell lateral raise', 'lateral raise (cable)': 'Cable lateral raise', 'lateral raise (machine)': 'Lateral raise machine', 'reverse fly (machine)': 'Reverse pec deck', 'rear delt reverse fly (machine)': 'Reverse pec deck', 'face pull (cable)': 'Cable face pull', 'face pull': 'Cable face pull', 'front raise (dumbbell)': 'Dumbbell front raise', 'upright row (barbell)': 'Barbell upright row',
  'bicep curl (barbell)': 'Barbell curl', 'bicep curl (dumbbell)': 'Dumbbell curl', 'hammer curl (dumbbell)': 'Hammer curl', 'bicep curl (cable)': 'Cable curl', 'skullcrusher (barbell)': 'Skull crusher', 'triceps pushdown (cable - straight bar)': 'Cable triceps extension', 'triceps pushdown': 'Cable triceps extension', 'triceps rope pushdown': 'Cable triceps extension', 'bench press - close grip (barbell)': 'Close-grip bench press',
  'squat (barbell)': 'Squat', 'front squat (barbell)': 'Front squat', 'hack squat': 'Hack squat', 'hack squat (machine)': 'Hack squat', 'leg press': 'Leg press', 'leg press (machine)': 'Leg press', 'lunge (dumbbell)': 'Dumbbell lunges', 'reverse lunge (dumbbell)': 'Reverse lunges', 'leg extension (machine)': 'Leg extension', 'romanian deadlift (barbell)': 'Romanian deadlift', 'romanian deadlift (dumbbell)': 'Dumbbell Romanian deadlift', 'lying leg curl (machine)': 'Lying leg curl', 'seated leg curl (machine)': 'Seated leg curl', 'hip thrust (barbell)': 'Glute bridge', 'glute bridge': 'Glute bridge', 'standing calf raise (machine)': 'Standing calf raise', 'seated calf raise (machine)': 'Seated calf raise', 'calf press on leg press': 'Calf press on leg press', 'standing calf raise (dumbbell)': 'Dumbbell calf raise',
  'crunch': 'Crunches', 'hanging leg raise': 'Hanging leg raise', 'plank': 'Plank', 'cable crunch': 'Cable crunch', 'good morning (barbell)': 'Good morning',
};
const exKey = name => { const n = String(name || '').trim(); const lo = n.toLowerCase(); return (IMP_ALIAS[lo] || ru2en()[n] || n).toLowerCase(); };
const impDisplay = name => { const a = IMP_ALIAS[String(name || '').trim().toLowerCase()]; return a ? i18t(a) : String(name || ''); };
function parseCsvText(text) {
  const t = String(text || '').replace(/^﻿/, '');
  const first = t.split(/\r?\n/, 1)[0] || '';
  const delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === delim) { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some(x => x !== '')) rows.push(row);
  return rows;
}
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function impDate(v) {
  const s0 = String(v || '').trim();
  let m = s0.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = s0.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/);
  if (m && MON[m[2].toLowerCase()]) return m[3] + '-' + String(MON[m[2].toLowerCase()]).padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s0.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  const d = Date.parse(s0);
  if (!isNaN(d)) { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  return null;
}
/* lbsHint: единицы, если в файле они не указаны явно */
function parseWorkoutCsv(text, unitHint) {
  const rows = parseCsvText(text);
  if (rows.length < 2) throw new Error('empty');
  const H = rows[0].map(h => h.trim().toLowerCase());
  const col = (...names) => { for (const n of names) { const i = H.indexOf(n); if (i >= 0) return i; } return -1; };
  let src, iDate, iTitle, iEx, iW, iR, iType, iOrder, unit;
  if (col('exercise_title') >= 0) {
    src = 'Hevy'; iDate = col('start_time'); iTitle = col('title'); iEx = col('exercise_title'); iR = col('reps'); iType = col('set_type'); iOrder = col('set_index');
    iW = col('weight_kg'); unit = 'kg'; if (iW < 0) { iW = col('weight_lbs'); unit = 'lbs'; }
  } else if (col('exercise name') >= 0) {
    src = 'Strong'; iDate = col('date'); iTitle = col('workout name'); iEx = col('exercise name'); iR = col('reps'); iOrder = col('set order'); iType = -1;
    iW = col('weight (kg)'); unit = 'kg';
    if (iW < 0) { iW = col('weight (lbs)'); unit = 'lbs'; }
    if (iW < 0) { iW = col('weight'); unit = unitHint === 'lbs' ? 'lbs' : 'kg'; }
  } else throw new Error('format');
  if (iDate < 0 || iEx < 0 || iR < 0) throw new Error('format');
  const toKg = v => { const n = num(String(v || '').replace(',', '.')); return n > 0 ? (unit === 'lbs' ? r3(n / KG_LBS) : n) : 0; };
  const byS = {};
  let nSets = 0;
  rows.slice(1).forEach(r => {
    const date = impDate(r[iDate]); const name = String(r[iEx] || '').trim();
    if (!date || !name) return;
    const reps = Math.round(num(r[iR])); if (!(reps > 0)) return;
    const type = iType >= 0 ? String(r[iType] || '').toLowerCase() : '';
    const ord = iOrder >= 0 ? String(r[iOrder] || '').trim().toUpperCase() : '';
    const wu = type === 'warmup' || ord === 'W';
    const key = date + '|' + (iTitle >= 0 ? String(r[iTitle] || '') : '');
    const ses = byS[key] || (byS[key] = { date, title: iTitle >= 0 ? String(r[iTitle] || '').slice(0, 80) : '', ex: [] });
    let ex = ses.ex.find(x => x.name === name);
    if (!ex) { ex = { name: name.slice(0, 80), sets: [] }; ses.ex.push(ex); }
    ex.sets.push({ w: toKg(r[iW]), r: reps, wu });
    nSets++;
  });
  const sessions = Object.values(byS).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!sessions.length) throw new Error('empty');
  return { source: src, unit, sessions, nSets };
}
function normImported(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sessions)) return null;
  const sessions = o.sessions.filter(x => x && isoDate(x.date) && Array.isArray(x.ex)).slice(-3000).map(x => ({ date: x.date, title: String(x.title || '').slice(0, 80), ex: x.ex.filter(e => e && e.name && Array.isArray(e.sets)).map(e => ({ name: String(e.name).slice(0, 80), sets: e.sets.filter(z => z && num(z.r) > 0).slice(0, 40).map(z => ({ w: Math.max(0, num(z.w)), r: Math.round(num(z.r)), wu: !!z.wu })) })) }));
  return sessions.length ? { source: String(o.source || '').slice(0, 20), at: typeof o.at === 'string' ? o.at.slice(0, 24) : '', sessions } : null;
}
/* архив: лучшие e1RM, последняя рабочая масса и история по названию упражнения */
const impSessionsFor = (st, name) => {
  const imp = normImported(st.imported);
  if (!imp) return [];
  const k = exKey(name), out = [];
  imp.sessions.forEach(ses => ses.ex.forEach(e => { if (exKey(e.name) === k) out.push({ date: ses.date, sets: e.sets }); }));
  return out;
};
const impBestE1 = (st, name) => impSessionsFor(st, name).reduce((b, x) => x.sets.reduce((bb, z) => (!z.wu && z.w > 0 && z.r > 0 ? Math.max(bb, e1rm(z.w, z.r)) : bb), b), 0);
const impLastWork = (st, name) => { const l = impSessionsFor(st, name).filter(x => x.sets.some(z => !z.wu && z.w > 0)).pop(); if (!l) return 0; return l.sets.filter(z => !z.wu && z.w > 0).reduce((m, z) => Math.max(m, z.w), 0); };

function ImportCard({ st, setSt }) {
  const imp = normImported(st.imported);
  const [unitHint, setUnitHint] = useState(wUnit());
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const res = parseWorkoutCsv(String(rd.result), unitHint);
        undoable(i18t("Imported {{w}} workouts from {{s}}", { w: res.sessions.length, s: res.source }));
        setSt(p => {
          const old = normImported(p.imported);
          const seen = new Set((old ? old.sessions : []).map(x => x.date + '|' + x.title));
          const merged = [...(old ? old.sessions : []), ...res.sessions.filter(x => !seen.has(x.date + '|' + x.title))].sort((a, b) => (a.date < b.date ? -1 : 1));
          return { ...p, imported: { source: res.source, at: new Date().toISOString(), sessions: merged } };
        });
        setMsg('');
      } catch (e) { setMsg(e && e.message === 'format' ? i18t("This doesn't look like a Strong or Hevy export. Export a CSV in the app settings and try again.") : i18t("Couldn't read the file")); }
    };
    rd.onerror = () => setMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const top = useMemo(() => {
    if (!imp) return [];
    const best = {};
    imp.sessions.forEach(ses => ses.ex.forEach(e => e.sets.forEach(z => { if (!z.wu && z.w > 0 && z.r > 0) { const v = e1rm(z.w, z.r); if (!best[e.name] || v > best[e.name]) best[e.name] = v; } })));
    return Object.keys(best).map(n => ({ n, v: best[n] })).sort((a, b) => b.v - a.v).slice(0, 5);
  }, [st.imported]);
  return (
    <section className={cardCls + " overflow-hidden"}>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="imp-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="download" size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold truncate">{i18t("Move from another app")}</span><span className="block text-[13px] t-sec truncate num">{imp ? i18t("{{w}} workouts imported from {{s}}", { w: imp.sessions.length, s: imp.source || 'CSV' }) : i18t("Strong or Hevy, CSV file")}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
      </button></h2>
      <div id="imp-body" className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4">
      <p className="text-[13px] t-sec leading-snug">{i18t("Bring your history from Strong or Hevy: export a CSV there and load it here. Records, exercise history and suggested weights will take it into account.")}</p>
      {imp && (
        <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
          <div className="text-[14px] font-semibold num">{i18t("{{w}} workouts imported from {{s}}", { w: imp.sessions.length, s: imp.source || 'CSV' })}</div>
          <div className="text-[12px] t-sec num">{fmtD(imp.sessions[0].date)} – {fmtD(imp.sessions[imp.sessions.length - 1].date)}</div>
          {top.length > 0 && <div className="mt-2 space-y-1">{top.map(x => <div key={x.n} className="flex items-baseline justify-between gap-3 text-[13px]"><span className="min-w-0 truncate">{impDisplay(x.n)}</span><span className="num t-sec shrink-0">e1RM {fW(x.v)} {wLab()}</span></div>)}</div>}
        </div>
      )}
      <div className="mt-3">
        <div className="text-[13px] t-sec mb-1.5">{i18t("If the file has no units, the weights are in")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Units in the file")}>
          {[['kg', i18t("kg")], ['lbs', 'lbs']].map(([k, l]) => <button key={k} role="radio" aria-checked={unitHint === k} onClick={() => setUnitHint(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (unitHint === k ? 'seg-on' : 't-sec')} style={tapStyle}>{l}</button>)}
        </div>
      </div>
      <button onClick={() => { setMsg(''); try { fileRef.current && fileRef.current.click(); } catch (e) {} }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="upload" size={17} />{i18t("Load CSV from Strong or Hevy")}</button>
      <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={onFile} aria-hidden="true" tabIndex={-1} />
      {imp && <button onClick={() => { undoable(i18t("Imported history removed")); setSt(p => ({ ...p, imported: null })); }} className="mt-2 w-full h-10 text-[14px] font-semibold t-sec" style={tapStyle}>{i18t("Remove imported history")}</button>}
      {msg && <div className="text-[13px] mt-2" role="alert" style={{ color: 'var(--text-secondary)' }}>{msg}</div>}
      </div></div></div>
    </section>
  );
}

function RemindersCard({ st, setSt }) {
  const r = normRem(st.rem);
  const set = patch => setSt(p => ({ ...p, rem: normRem({ ...normRem(p.rem), ...patch }) }));
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) {}
    return () => { off = true; };
  }, []);
  const save = async () => {
    if (!r.days.length && !r.weigh) { setMsg(i18t("Pick at least one workout day or turn on the weigh-in reminder")); return; }
    const text = buildIcs(r, i18t("Workout · GymOtrYAd"), i18t("Weigh-in · GymOtrYAd"), i18t("Time to train"), today());
    const name = 'training-reminders.ics';
    if (dl) {
      try { await dl.save({ filename: name, data: text }); setMsg(i18t("Calendar file saved. Open it to add the reminders to your calendar.")); return; }
      catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); return; } }
    }
    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg(i18t("Calendar file saved. Open it to add the reminders to your calendar."));
    } catch (e) { setMsg(i18t("Couldn't save the file here")); }
  };
  const [open, setOpen] = useState(false);
  const timeFix = { WebkitAppearance: 'none', appearance: 'none', display: 'block', width: '100%', minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' };
  const daysTxt = r.days.length ? [...r.days].sort((x, y) => x - y).map(d => weekdayShort(d)).join(' ') + ' · ' + r.time : i18t("no workout days");
  const summary = daysTxt + (r.weigh ? ' · ' + i18t("weigh-in {{d}} {{t}}", { d: weekdayShort(r.wDay), t: r.wTime }) : '');
  const dayBtn = (on, label, onClick, key) => <button key={key} role="checkbox" aria-checked={on} onClick={onClick} className={'h-10 rounded-full text-[13px] font-semibold ' + (on ? 'seg-on' : 'bg-[var(--bg-control)] t-sec')} style={tapStyle}>{label}</button>;
  return (
    <section className={cardCls + " overflow-hidden"}>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="rem-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="cal" size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold truncate">{i18t("Reminders")}</span><span className="block text-[13px] t-sec truncate num">{summary}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
      </button></h2>
      <div id="rem-body" className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4">
      <p className="text-[13px] t-sec">{i18t("Reminders go to your phone's calendar: it notifies you even when the app is closed.")}</p>
      <div className="grid grid-cols-7 gap-1.5 mt-3" role="group" aria-label={i18t("Workout days")}>
        {[0, 1, 2, 3, 4, 5, 6].map(d => dayBtn(r.days.includes(d), weekdayShort(d), () => set({ days: r.days.includes(d) ? r.days.filter(x => x !== d) : [...r.days, d] }), d))}
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <label className="block min-w-0"><span className="text-[12px] font-medium t-sec">{i18t("Time")}</span><input id="rem-time" type="time" value={r.time} onChange={e => set({ time: e.target.value })} className={fieldCls + " mt-0.5 num min-w-0"} style={{ ...timeFix, fontSize: NARROW_FS }} /></label>
        <label className="block min-w-0"><span className="text-[12px] font-medium t-sec">{i18t("Duration, min")}</span>
          <select id="rem-mins" value={r.mins} onChange={e => set({ mins: Number(e.target.value) })} className={fieldCls + " mt-0.5 num min-w-0"}>{[30, 45, 60, 75, 90, 120].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
      </div>
      <button role="switch" aria-checked={r.weigh} onClick={() => set({ weigh: !r.weigh })} className="mt-3 w-full flex items-center justify-between gap-3 text-start" style={tapStyle}>
        <span className="min-w-0"><span className="block text-[14px] font-semibold">{i18t("Weekly weigh-in")}</span><span className="block text-[13px] t-sec">{i18t("Same day and time each week gives a cleaner trend")}</span></span>
        <span className="relative shrink-0 w-11 h-6 rounded-full" style={{ background: r.weigh ? 'var(--accent)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)' }} aria-hidden="true"><span className="absolute top-0.5 w-5 h-5 rounded-full" style={{ left: r.weigh ? 22 : 2, background: r.weigh ? 'var(--on-accent)' : 'var(--text-muted)', transition: 'left var(--dur) var(--ease)' }} /></span>
      </button>
      <div className={'fold' + (r.weigh ? ' open' : '')} aria-hidden={!r.weigh}><div className="fold-in">
        <div className="grid grid-cols-7 gap-1.5 mt-2" role="radiogroup" aria-label={i18t("Weigh-in day")}>
          {[0, 1, 2, 3, 4, 5, 6].map(d => <button key={d} role="radio" aria-checked={r.wDay === d} onClick={() => set({ wDay: d })} className={'h-10 rounded-full text-[13px] font-semibold ' + (r.wDay === d ? 'seg-on' : 'bg-[var(--bg-control)] t-sec')} style={tapStyle}>{weekdayShort(d)}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2"><label className="block min-w-0"><span className="text-[12px] font-medium t-sec">{i18t("Weigh-in time")}</span><input id="rem-wtime" type="time" value={r.wTime} onChange={e => set({ wTime: e.target.value })} className={fieldCls + " mt-0.5 num min-w-0"} style={{ ...timeFix, fontSize: NARROW_FS }} /></label></div>
      </div></div>
      <button onClick={save} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnPri}><Icon n="cal" size={18} />{i18t("Add to calendar")}</button>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
      <p className="text-[12px] t-mut mt-2 leading-snug">{i18t("The file repeats every week. If you change the days, add the new file and delete the old events in the calendar.")}</p>
      </div></div></div>
    </section>
  );
}

function OtherTab({ st, setSt, onMode, onArrange }) {
  const ui = st.ui || normUi(null);
  const setUi = f => setSt(p => ({ ...p, ui: normUi(f(normUi(p.ui))) }));
  const [resetAsk, setResetAsk] = useState(false);
  const [apOpen, setApOpen] = useState(false);
  const [adv, setAdv] = useState(() => ui.theme === 'custom' || Object.keys(ui.layout).length > 0);
  useEffect(() => { if (!resetAsk) return; const t = setTimeout(() => setResetAsk(false), 4000); return () => clearTimeout(t); }, [resetAsk]);
  const cardio = st.mode === 'cardio', both = st.mode === 'both';
  const screens = cardio
    ? [['c-log', i18t("Cardio")], ['c-weight', i18t("Weight")], ['c-prog', i18t("Program")], ['c-stats', i18t("Analytics")]]
    : both
      ? [['program', i18t("Program")], ['stats', i18t("Analytics")], ['c-weight', i18t("Weight")], ['c-prog', i18t("Cardio goals")], ['out', i18t("Off-gym")]]
      : [['program', i18t("Program")], ['out', i18t("Off-gym")], ['stats', i18t("Analytics")]];
  const customized = Object.keys(ui.layout).length > 0;
  const slider = (label, val, min, max, unit, onCh) => (
    <label className="block py-2"><span className="flex justify-between text-[14px]"><span>{label}</span><span className="num t-sec">{val}{unit}</span></span>
      <input type="range" min={min} max={max} value={val} onChange={e => onCh(Number(e.target.value))} className="w-full mt-1" style={{ accentColor: 'var(--accent)' }} /></label>
  );
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Settings, appearance and data")}</div>
        <h1 className="h1">{i18t("More")}</h1>
      </div>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("App mode")}</h2>
        <div className="text-[12px] t-sec mb-3">{i18t("Simple shows the essentials. Advanced adds planning, periodization, recovery and deep analytics.")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("App mode")}>
          {[['simple', RQ('Простой', 'Simple'), i18t("diary, program, records")], ['pro', RQ('Продвинутый', 'Advanced'), i18t("all features")]].map(([k, l, d]) => { const on = k === 'simple' ? isSimple(st) : !isSimple(st); return <button key={k} role="radio" aria-checked={on} onClick={() => { setSt(p => ({ ...p, level: k })); notify(k === 'simple' ? i18t("Simple mode on") : i18t("Advanced mode on")); }} className={'flex-1 h-14 rounded-[var(--radius-control)] ' + (on ? 'seg-on' : 'seg-off')} style={tapStyle}><span className="block text-[14px] font-semibold">{l}</span><span className="block text-[11px] t-sec">{d}</span></button>; })}
        </div>
      </section>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Language")}</h2>
        <div className="text-[12px] t-sec mb-3">{i18t("Interface language. Exports and the AI coach report follow it too.")}</div>
        <LangRow />
        {(() => {
          const target = CUR.res;
          const n = countUntranslated(st, target);
          if (!n) return null;
          return (
            <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
              <div className="text-[13px] t-sec leading-snug">{i18t("{{n}} workout and exercise names are still in another language.", { n })}</div>
              <button onClick={() => { undoable(i18t("Program names translated")); setSt(p => translateNames(p, target)); }} className="mt-2.5 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{i18t("Translate program names")}</button>
            </div>
          );
        })()}
      </section>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Measurement units")}</h2>
        <div className="text-[12px] t-sec mb-3">{i18t("Data is always stored in kg and ml; the switch only changes display and input.")}</div>
        <UnitsSwitch st={st} setSt={setSt} />
      </section>
      <section className={cardCls + " overflow-hidden"}>
        <h2><button onClick={() => setApOpen(o => !o)} aria-expanded={apOpen} aria-controls="ap-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)' }}><span className="w-4 h-4 rounded-full" style={{ background: 'var(--accent)' }} /></span>
          <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold truncate">{i18t("Appearance")}</span><span className="block text-[13px] t-sec truncate num">{(ui.theme === 'main' ? i18t("Main theme") : ui.theme === 'dark' ? i18t("Dark theme") : ui.theme === 'light' ? i18t("Light theme") : i18t("Custom theme")) + ' · ' + i18t("scale {{n}}%", { n: ui.zoom })}</span></span>
          <span className="shrink-0 flex t-mut" style={{ transform: apOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
        </button></h2>
        <div id="ap-body" className={'fold' + (apOpen ? ' open' : '')} aria-hidden={!apOpen}><div className="fold-in"><div className="px-4 pb-4">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={i18t("Theme")}>
          <ThemeTile name={i18t("Main theme")} base={baseOfUi({ ...ui, theme: 'main' })} on={ui.theme === 'main'} onPick={() => setUi(u => ({ ...u, theme: 'main' }))} />
          <ThemeTile name={i18t("Dark theme")} base={baseOfUi({ ...ui, theme: 'dark' })} on={ui.theme === 'dark'} onPick={() => setUi(u => ({ ...u, theme: 'dark' }))} />
          <ThemeTile name={i18t("Light theme")} base={baseOfUi({ ...ui, theme: 'light' })} on={ui.theme === 'light'} onPick={() => setUi(u => ({ ...u, theme: 'light' }))} />
        </div>
        {ui.theme !== 'custom' ? (
          <div className="mt-4">
            <div className="text-[13px] font-semibold mb-2">{i18t("Accent color")}</div>
            <div className="grid grid-cols-8 gap-2" role="radiogroup" aria-label={i18t("Accent color")}>
              {ACCENTS8.map(([c, nm]) => {
                const def = THEME_BASES[ui.theme].accent, on = (ui.accent || def) === c;
                return (
                  <button key={c} role="radio" aria-checked={on} aria-label={i18t(nm)} onClick={() => setUi(u => ({ ...u, accent: c === THEME_BASES[u.theme === 'custom' ? 'main' : u.theme].accent ? null : c }))} className="rounded-full flex items-center justify-center w-full aspect-square" style={{ ...tapStyle, maxWidth: 40, justifySelf: 'center', background: c, border: on ? '2px solid var(--text-primary)' : '2px solid transparent', color: lumOf(c) > 0.6 ? '#0e0b16' : '#ffffff' }}>
                    {on && <Icon n="check" size={16} sw={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : <div className="mt-3 text-[12px] t-sec">{i18t("A custom theme is active. Its colors are in Advanced.")}</div>}
        <div className="mt-3">
          {slider(i18t("Interface scale"), ui.zoom, 85, 150, '%', v => setUi(u => ({ ...u, zoom: v })))}
        </div>
        <button onClick={() => setUi(u => ({ ...u, theme: 'main', accent: null, radius: { card: 24, control: 14 }, zoom: 100 }))} className="text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{i18t("Reset appearance")}</button>
        <button onClick={() => setAdv(a => !a)} aria-expanded={adv} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between px-3" style={tapStyle}>{i18t("Advanced")}<span style={{ display: 'flex', transform: adv ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
        <Reveal open={adv}>{(
          <div className="mt-3">
            <div className="text-[12px] t-sec mb-3">{i18t("Your own palette, corner radius and the layout of the screens.")}</div>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={i18t("Custom theme")}>
              <ThemeTile name={i18t("Custom theme")} base={ui.custom.base} on={ui.theme === 'custom'} onPick={() => setUi(u => ({ ...u, theme: 'custom' }))} />
            </div>
            {ui.theme === 'custom' && <ThemeEditor ui={ui} setUi={setUi} />}
            <div className="mt-4 pt-3 border-t border-[color:var(--border-subtle)]">
              {slider(i18t("Card corner radius"), ui.radius.card, 6, 36, ' px', v => setUi(u => ({ ...u, radius: { ...u.radius, card: v } })))}
              {slider(i18t("Control corner radius"), ui.radius.control, 4, 24, ' px', v => setUi(u => ({ ...u, radius: { ...u.radius, control: v } })))}
            </div>
            <div className="mt-4 pt-3 border-t border-[color:var(--border-subtle)]">
              <h3 className="text-[15px] font-semibold">{i18t("Workspace")}</h3>
              <div className="text-[12px] t-sec mb-3">{i18t("Move blocks up and down, set their width and size, or hide them. Open a screen in layout mode:")}</div>
              <div className="grid grid-cols-2 gap-2">
                {screens.map(([id, nm]) => <button key={id} onClick={() => onArrange(id)} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px] flex items-center justify-center gap-2" style={tapStyle}><Icon n="grip" size={16} />{nm}</button>)}
              </div>
              <p className="text-[12px] t-mut mt-3">{i18t("The Diary and this screen keep a fixed layout. Block names are saved per language.")}</p>
              {customized && <button onClick={() => { if (!resetAsk) { setResetAsk(true); return; } setUi(u => ({ ...u, layout: {} })); setResetAsk(false); notify(i18t("Layouts reset")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...tapStyle, background: resetAsk ? 'var(--danger)' : 'var(--danger-soft)', color: resetAsk ? 'var(--on-accent)' : 'var(--danger)' }}>{resetAsk ? i18t("Tap again: reset all layouts") : i18t("Reset all layouts")}</button>}
            </div>
          </div>
        )}</Reveal>
        </div></div></div>
      </section>
      <RemindersCard st={st} setSt={setSt} />
      <ImportCard st={st} setSt={setSt} />
      <CardioData st={st} setSt={setSt} />
      <AboutCard />
    </div>
  );
}

function AboutCard() {
  const [msg, setMsg] = useState('');
  const pages = hostedPages();
  const lnk = 'h-11 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between';
  return (
    <FoldCard id="about-body" icon="dumbbell" title={i18t("About the app")} sub={"GymOtrYAd · " + i18t("version {{v}}", { v: APP.version }) + " · " + APP.dev}>
      <p className="text-[13px] t-sec leading-snug">{i18t("All data stays on this device. The app has no accounts, ads or tracking.")}</p>
      <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
        <div className="text-[13px] t-sec">{i18t("Questions and ideas")}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="flex-1 min-w-0 truncate text-[15px] font-semibold select-all">{APP.email}</span>
          <button onClick={async () => setMsg(await copyText(APP.email) ? i18t("Address copied") : i18t("Select the address and copy it"))} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Copy")}</button>
        </div>
        {msg && <div className="text-[12px] t-sec mt-1" role="status">{msg}</div>}
      </div>
      {pages && (
        <div className="mt-2 grid gap-2">
          <a href="/privacy.html" target="_blank" rel="noopener" className={lnk}>{i18t("Privacy policy")}<Icon n="right" size={16} /></a>
          <a href="/terms.html" target="_blank" rel="noopener" className={lnk}>{i18t("Terms of use")}<Icon n="right" size={16} /></a>
        </div>
      )}
      <p className="text-[12px] t-mut mt-3 leading-snug">{i18t("The app gives general training guidance and is not medical advice. If you have health conditions, pain or injuries, talk to a doctor before training.")}</p>
    </FoldCard>
  );
}

function ArrangeBar({ info, fm, onMove, onCfg }) {
  const i = fm.indexOf(info.key);
  const b = { ...tapStyle, width: 34, height: 34, borderRadius: 10, background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', color: 'var(--text-primary)' };
  const si = Math.max(0, ZOOMS.findIndex(z => Math.abs(z - info.s) < 0.011));
  return (
    <div role="toolbar" aria-label={i18t("Block layout")} onClick={e => e.stopPropagation()} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, padding: 6, borderRadius: 'var(--radius-control)', background: 'var(--accent-soft)', border: '1px dashed var(--border-accent)' }}>
      <button aria-label={i18t("Move up")} disabled={i <= 0} onClick={() => onMove(info.key, -1)} style={{ ...b, opacity: i <= 0 ? 0.35 : 1 }}><Icon n="chevu" size={16} /></button>
      <button aria-label={i18t("Move down")} disabled={i < 0 || i >= fm.length - 1} onClick={() => onMove(info.key, 1)} style={{ ...b, opacity: i >= fm.length - 1 ? 0.35 : 1 }}><Icon n="chevd" size={16} /></button>
      <div role="radiogroup" aria-label={i18t("Width")} style={{ display: 'flex', gap: 2, background: 'var(--bg-card)', borderRadius: 10, padding: 2 }}>
        {[['third', '⅓'], ['half', '½'], ['twothird', '⅔'], ['full', '1']].map(([w, lb]) => <button key={w} role="radio" aria-checked={info.w === w} onClick={() => onCfg(info.key, { w })} className="num" style={{ ...tapStyle, minWidth: 30, height: 30, borderRadius: 8, fontSize: 13, fontWeight: 700, background: info.w === w ? 'var(--accent)' : 'transparent', color: info.w === w ? 'var(--on-accent)' : 'var(--text-secondary)' }}>{lb}</button>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: 'var(--bg-card)', borderRadius: 10, padding: 2 }}>
        <button aria-label={i18t("Smaller")} disabled={si <= 0} onClick={() => onCfg(info.key, { s: ZOOMS[si - 1] })} style={{ ...tapStyle, width: 30, height: 30, borderRadius: 8, opacity: si <= 0 ? 0.35 : 1, fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>A−</button>
        <span className="num" style={{ fontSize: 12, minWidth: 34, textAlign: 'center', color: 'var(--text-secondary)' }}>{Math.round(info.s * 100)}%</span>
        <button aria-label={i18t("Larger")} disabled={si >= ZOOMS.length - 1} onClick={() => onCfg(info.key, { s: ZOOMS[si + 1] })} style={{ ...tapStyle, width: 30, height: 30, borderRadius: 8, opacity: si >= ZOOMS.length - 1 ? 0.35 : 1, fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>A+</button>
      </div>
      <button aria-label={info.h ? i18t("Show block") : i18t("Hide block")} aria-pressed={info.h} onClick={() => onCfg(info.key, { h: !info.h })} style={{ ...b, marginInlineStart: 'auto', color: info.h ? 'var(--danger)' : 'var(--text-primary)' }}><Icon n={info.h ? 'eyeoff' : 'eye'} size={16} /></button>
    </div>
  );
}


function GoalBar({ p }) {
  const v = Math.round(p * 100);
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} style={{ height: 6, borderRadius: 99, background: 'var(--bg-control)', overflow: 'hidden' }}>
      <div style={{ width: v + '%', height: '100%', borderRadius: 99, background: 'var(--accent)', transition: 'width var(--t-data) var(--ease)' }} />
    </div>
  );
}

function DelGoalBtn({ onDelete }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t); }, [ask]);
  return (
    <button onClick={() => { if (!ask) { setAsk(true); return; } setAsk(false); onDelete(); }} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={{ ...goalTapStyle, background: ask ? 'var(--danger)' : 'var(--danger-soft)', color: ask ? 'var(--on-accent)' : 'var(--danger)' }}>
      <Icon n="trash" size={16} />{ask ? i18t("Tap again: delete goal") : i18t("Delete goal")}
    </button>
  );
}

function GoalForm({ st, setSt, goal, fixedName, onDone }) {
  const list = goalExercises(st);
  const [name, setName] = useState(goal ? goal.name : (fixedName || list[0] || ''));
  const [kind, setKind] = useState(goal ? goal.kind : 'e1rm');
  const [tgt, setTgt] = useState(goal ? fW(goal.target) : '');
  const [due, setDue] = useState(goal ? goal.due : '');
  const [err, setErr] = useState('');
  const key = norm(name);
  const cur = name ? goalCur(st, key, kind) : 0;
  const sugKg = cur > 0 ? (UNIT.sys === 'imperial' ? parseWeightInput(Math.ceil(cur * KG_LBS * 1.05 / 5) * 5, 'lbs') : Math.ceil(cur * 1.05 / 2.5) * 2.5) : 0;
  const T = today();
  const chip = 'h-9 px-3.5 rounded-full text-[13px] font-semibold';
  const save = () => {
    const kg = parseWeightInput(tgt, wUnit());
    if (!(kg > 0)) { setErr(i18t("Enter a target weight")); return; }
    if (cur > 0 && kg <= cur + 1e-6) { setErr(i18t("The goal must be above your current result ({{v}} {{u}})", { v: fW(cur), u: wLab() })); return; }
    if (due && due <= T) { setErr(i18t("Pick a future date")); return; }
    const gl = st.sGoals || [];
    if (gl.some(x => !x.done && (!goal || x.id !== goal.id) && x.key === key && x.kind === kind)) { setErr(i18t("You already have this goal")); return; }
    if (!goal && gl.length >= GOAL_MAX) { setErr(i18t("Goal limit reached (24)")); return; }
    const keep = goal && goal.key === key && goal.kind === kind;
    const item = { id: goal ? goal.id : uid(), name, key, kind, target: rd1(kg), start: keep ? goal.start : cur, created: goal ? goal.created : T, due: due || '', done: false, doneAt: '' };
    setSt(p => { const a = (p.sGoals || []).slice(), i = a.findIndex(x => x.id === item.id); if (i >= 0) a[i] = item; else a.push(item); return { ...p, sGoals: normSGoals(a) }; });
    notify(i18t("Goal saved"));
    if (onDone) onDone();
  };
  return (
    <div className="enter mt-3 rounded-[var(--radius-control)] p-3 space-y-3" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>
      <div className="text-[14px] font-semibold">{goal ? i18t("Edit goal") : i18t("New goal")}</div>
      {!fixedName && !goal && (
        <label className="block">
          <span className="text-[12px] t-sec">{i18t("Exercise")}</span>
          <select id="goal-ex" value={name} onChange={e => { setName(e.target.value); setErr(''); }} className="mt-1 w-full h-11 rounded-[var(--radius-control)] px-3 text-[15px]" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
            {list.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
      {(fixedName || goal) && <div className="text-[15px] font-medium">{name}</div>}
      <div>
        <div className="text-[12px] t-sec mb-1">{i18t("Target type")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Target type")}>
          {[['e1rm', 'e1RM'], ['weight', i18t("Working weight")]].map(([k, lb]) => (
            <button key={k} role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setErr(''); }} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (kind === k ? 'seg-on' : 'seg-off')} style={goalTapStyle}>{lb}</button>
          ))}
        </div>
        <div className="text-[12px] t-mut mt-1.5">{kind === 'e1rm' ? i18t("e1RM is the estimated one-rep max from your working sets.") : i18t("The heaviest weight you lifted in a working set.")}</div>
      </div>
      <div>
        <label className="flex items-baseline justify-between"><span className="text-[12px] t-sec">{i18t("Target, {{u}}", { u: wLab() })}</span>
          <span className="num text-[12px] t-sec">{cur > 0 ? i18t("Now: {{v}} {{u}}", { v: fW(cur), u: wLab() }) : i18t("No data for this exercise yet")}</span></label>
        <input id="goal-target" inputMode="decimal" value={tgt} onFocus={selAll} onChange={e => { setTgt(cleanW(e.target.value)); setErr(''); }} placeholder={sugKg > 0 ? fW(sugKg) : ''} className="num mt-1 w-full h-11 rounded-[var(--radius-control)] px-3 text-[17px] font-semibold" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }} />
        {sugKg > 0 && !tgt && <button onClick={() => setTgt(fW(sugKg))} className="mt-1.5 text-[13px] font-semibold" style={{ ...goalTapStyle, color: 'var(--accent)' }}>{i18t("Use {{v}} {{u}}", { v: fW(sugKg), u: wLab() })}</button>}
      </div>
      <div>
        <label className="text-[12px] t-sec" htmlFor="goal-due">{i18t("Deadline (optional)")}</label>
        <input id="goal-due" type="date" value={due} min={addDays(T, 1)} onChange={e => { setDue(isoDate(e.target.value) ? e.target.value : ''); setErr(''); }} className="num mt-1 w-full h-11 rounded-[var(--radius-control)] px-3 text-[15px]" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }} />
        <div className="flex gap-1.5 mt-2 flex-wrap">
          <button onClick={() => setDue(addDays(T, 42))} className={chip} style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("In 6 weeks")}</button>
          <button onClick={() => setDue(addDays(T, 84))} className={chip} style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("In 12 weeks")}</button>
          <button onClick={() => setDue('')} className={chip} style={{ ...goalTapStyle, background: due ? 'var(--bg-card)' : 'var(--accent-soft)', color: due ? 'var(--text-primary)' : 'var(--accent)' }}>{i18t("No deadline")}</button>
        </div>
      </div>
      {err && <div role="alert" className="text-[13px] font-medium" style={{ color: 'var(--text-primary)', background: 'var(--accent-soft)', borderRadius: 'var(--radius-control)', padding: '8px 12px', border: '1px solid var(--border-accent)' }}>{err}</div>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => onDone && onDone()} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("Cancel")}</button>
        <button onClick={save} disabled={!name} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={btnPri}>{i18t("Save goal")}</button>
      </div>
    </div>
  );
}

function GoalRow({ st, setSt, g, c, onEdit }) {
  const [open, setOpen] = useState(false);
  const p = Math.round(c.progress * 100);
  const fc = c.forecast ? i18t("Forecast: {{d}}", { d: gDate(c.forecast) }) : c.far ? i18t("Forecast is more than 3 years away") : '';
  const del = () => { undoable(i18t("Goal deleted")); setSt(prev => ({ ...prev, sGoals: (prev.sGoals || []).filter(x => x.id !== g.id) })); };
  return (
    <div className="py-3 border-t border-[color:var(--border-subtle)] first:border-t-0">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={g.name} className="w-full text-start" style={{ ...goalTapStyle, background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-medium truncate">{g.name}</div>
            <div className="num text-[12px] t-sec">{kindLab(g.kind)}{' · '}{g.due ? i18t("until {{d}}", { d: gDate(g.due) }) : i18t("no deadline")}</div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0"><Spark v={c.hist} />
            <div className="text-end"><div className="num text-[20px] font-bold leading-none">{fW(c.cur)}</div><div className="num text-[11px] t-sec mt-1">{i18t("of {{v}} {{u}}", { v: fW(g.target), u: wLab() })}</div></div>
          </div>
        </div>
        <div className="mt-2.5"><GoalBar p={c.progress} /></div>
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full" style={statusStyle(c.status)}>{statusLab(c.status)}</span>
          <span className="num text-[12px] t-sec">{p}%{fc ? ' · ' + fc : ''}</span>
          <span className="ms-auto flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
        </div>
      </button>
      <div className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in">
        <div className="mt-3 rounded-[var(--radius-control)] p-3 space-y-1.5" style={{ background: 'var(--bg-control)' }}>
          <div className="num text-[13px] t-sec">{c.hasPace ? i18t("Pace: +{{v}} {{u}}/wk", { v: paceStr(c.slopeWk), u: wLab() }) : i18t("At least 3 sessions over 3 weeks are needed for a forecast")}</div>
          {c.needWk != null && <div className="num text-[13px] t-sec">{i18t("Needs +{{v}} {{u}}/wk to make the deadline", { v: paceStr(c.needWk), u: wLab() })}</div>}
          {c.daysLeft != null && c.daysLeft > 0 && <div className="num text-[13px] t-sec">{i18t("{{n}} d left", { n: c.daysLeft })}</div>}
          <div className="num text-[12px] t-mut">{i18t("Started at {{v}} {{u}}", { v: fW(c.base), u: wLab() })}{' · '}{i18t("created {{d}}", { d: gDate(g.created) })}</div>
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={onEdit} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold" style={goalTapStyle}>{i18t("Edit goal")}</button>
          <DelGoalBtn onDelete={del} />
        </div>
      </div></div>
    </div>
  );
}

function GoalsCard({ st, setSt }) {
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showDone, setShowDone] = useState(false);
  const T = today();
  const all = st.sGoals || [];
  const act = all.filter(g => !g.done), dn = all.filter(g => g.done);
  const calc = g => goalCalc(st, g, T);
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }}><Icon n="trend" size={20} /></span><h2 className="text-[17px] font-semibold">{i18t("Goals")}</h2></div>
        <button onClick={() => { setEditId(null); setAdding(a => !a); }} aria-expanded={adding} className="shrink-0 h-9 px-3.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={{ ...goalTapStyle, background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={adding ? 'x' : 'plus'} size={15} />{adding ? i18t("Close") : i18t("Add goal")}</button>
      </div>
      <div className="text-[12px] t-sec mt-0.5">{i18t("Strength targets with a forecast from your pace")}</div>
      {adding && <GoalForm st={st} setSt={setSt} onDone={() => setAdding(false)} />}
      {act.length === 0 && !adding && (
        <div className="mt-3 rounded-[var(--radius-control)] p-4" style={{ background: 'var(--bg-control)' }}>
          <div className="text-[15px] font-semibold">{i18t("No goals yet")}</div>
          <div className="text-[13px] t-sec mt-1">{i18t("Pick an exercise, set a target for e1RM or working weight and a date. The app tracks progress and forecasts when you will get there.")}</div>
        </div>
      )}
      {act.length > 0 && (
        <div className="mt-2">
          {act.map(g => editId === g.id
            ? <GoalForm key={g.id} st={st} setSt={setSt} goal={g} onDone={() => setEditId(null)} />
            : <GoalRow key={g.id} st={st} setSt={setSt} g={g} c={calc(g)} onEdit={() => { setAdding(false); setEditId(g.id); }} />)}
        </div>
      )}
      {dn.length > 0 && (
        <>
          <button onClick={() => setShowDone(s => !s)} aria-expanded={showDone} className="w-full h-11 mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold t-sec flex items-center justify-center gap-1.5" style={goalTapStyle}>
            {i18t("Reached goals: {{n}}", { n: dn.length })}
            <span style={{ display: 'flex', transform: showDone ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
          </button>
          <div className={'fold' + (showDone ? ' open' : '')} aria-hidden={!showDone}><div className="fold-in">
            {dn.map(g => (
              <div key={g.id} className="py-3 flex items-center justify-between gap-3 border-t border-[color:var(--border-subtle)] first:border-t-0">
                <div className="min-w-0">
                  <div className="text-[15px] font-medium truncate">{g.name}</div>
                  <div className="num text-[12px] t-sec">{kindLab(g.kind)}{' · '}{g.doneAt ? i18t("Reached {{d}}", { d: gDate(g.doneAt) }) : i18t("Reached")}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="num text-[17px] font-bold" style={{ color: 'var(--accent)' }}>{fW(g.target)}<span className="u">{wLab()}</span></div>
                  <button aria-label={i18t("Delete goal")} onClick={() => { undoable(i18t("Goal deleted")); setSt(p => ({ ...p, sGoals: (p.sGoals || []).filter(x => x.id !== g.id) })); }} className="w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center" style={{ ...goalTapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div></div>
        </>
      )}
    </section>
  );
}

/* Компактная строка цели в карточке упражнения («Дневник» и режим одного упражнения) */
function GoalLine({ st, name }) {
  const key = norm(name);
  const gs = (st.sGoals || []).filter(g => !g.done && g.key === key);
  if (!gs.length) return null;
  const T = today();
  return (
    <div className="mt-2 space-y-1.5">
      {gs.map(g => {
        const c = goalCalc(st, g, T);
        return (
          <div key={g.id} className="rounded-[var(--radius-control)] px-3 py-2" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <span className="num text-[12px] t-sec flex items-center gap-1.5 min-w-0"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="trend" size={13} /></span><span className="truncate">{i18t("Goal: {{k}} {{v}} / {{t}} {{u}}", { k: kindLab(g.kind), v: fW(c.cur), t: fW(g.target), u: wLab() })}</span></span>
              <span className="num text-[12px] font-semibold shrink-0" style={{ color: 'var(--accent)' }}>{Math.round(c.progress * 100)}%</span>
            </div>
            <div className="mt-1.5"><GoalBar p={c.progress} /></div>
            <div className="num text-[11px] t-mut mt-1">{statusLab(c.status)}{c.forecast ? ' · ' + i18t("Forecast: {{d}}", { d: gDate(c.forecast) }) : ''}</div>
          </div>
        );
      })}
    </div>
  );
}

/* Внутри раскрывающейся истории: быстро поставить цель по этому упражнению */
function GoalSlot({ st, setSt, name }) {
  const [form, setForm] = useState(false);
  const has = (st.sGoals || []).some(g => !g.done && g.key === norm(name));
  return (
    <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
      {!form && <button onClick={() => setForm(true)} className="h-10 text-[13px] font-semibold flex items-center gap-1.5" style={{ ...goalTapStyle, color: 'var(--accent)', background: 'none', border: 0, padding: 0 }}><Icon n="plus" size={15} />{has ? i18t("Add another goal") : i18t("Set a goal")}</button>}
      {form && <GoalForm st={st} setSt={setSt} fixedName={name} onDone={() => setForm(false)} />}
    </div>
  );
}


function DeloadBanner({ st, setSt }) {
  const chk = deloadCheck(st, today());
  const box = { background: 'var(--accent-soft)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-card)' };
  if (chk.current) {
    return (
      <div className="enter p-4" style={box} role="status">
        <div className="flex items-center gap-2"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="moon" size={18} /></span><span className="text-[15px] font-semibold">{i18t("Deload week")}</span></div>
        <div className="text-[13px] t-sec mt-1.5">{i18t("Weights about 15% lower, 2 working sets per exercise. Keep 3–4 reps in reserve.")}</div>
        <button onClick={() => { setSt(p => cancelDeload(p)); notify(i18t("Normal week restored")); }} className="mt-3 h-10 px-4 rounded-full text-[13px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Back to a normal week")}</button>
      </div>
    );
  }
  if (!(chk.level === 'suggest' || chk.level === 'high') || chk.suppress || chk.skipped) return null;
  const top = chk.signals.slice().sort((a, b) => b.pts - a.pts).slice(0, 2);
  return (
    <div className="enter p-4" style={box} role="region" aria-label={i18t("Deload")}>
      <div className="flex items-center gap-2"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="moon" size={18} /></span><span className="text-[15px] font-semibold">{chk.level === 'high' ? i18t("Your body needs a lighter week") : i18t("Time to think about a deload")}</span></div>
      <ul className="mt-2 space-y-1">{top.map(s => <li key={s.id} className="text-[13px] t-sec">{sigText(s)}</li>)}</ul>
      {WEEKS[st.week - 1] && WEEKS[st.week - 1].type === 'light' && <div className="text-[12px] t-mut mt-2">{i18t("This week is already light in your plan: add no weight and keep 3–4 reps in reserve.")}</div>}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={() => { setSt(p => applyDeload(p)); notify(i18t("Deload week on: 2 working sets, weights −15%")); }} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Make this a deload week")}</button>
        <button onClick={() => setSt(p => ({ ...p, dlSkip: dlWeekKey(p) }))} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Not now")}</button>
      </div>
    </div>
  );
}

function RecoveryCard({ st, setSt }) {
  const [info, setInfo] = useState(false);
  const chk = deloadCheck(st, today());
  const mine = (st.deloads || []).filter(x => x.p === st.progId).slice(-5).reverse();
  const chip = chk.level === 'ok' || !chk.enough && chk.level === 'ok' ? { background: 'var(--border-subtle)', color: 'var(--text-secondary)' } : { background: 'var(--accent-soft)', color: 'var(--accent)' };
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }}><Icon n="moon" size={20} /></span><h2 className="text-[17px] font-semibold">{i18t("Recovery")}</h2></div>
        <span className="shrink-0 text-[12px] font-semibold px-2.5 py-1 rounded-full" style={chip}>{chk.level === 'ok' && !chk.enough ? i18t("Not enough data") : levelLab(chk.level)}</span>
      </div>
      <div className="text-[12px] t-sec mt-0.5">{i18t("Fatigue signals from your recent training")}</div>
      {chk.signals.length === 0 && (
        <div className="mt-3 text-[13px] t-sec rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
          {chk.enough ? i18t("No signs of overload. Strength and reps in reserve look normal.") : i18t("At least 3 workout days in the last 5 weeks and 2 in the last 10 days are needed for an assessment.")}
        </div>
      )}
      {chk.signals.length > 0 && (
        <ul className="mt-3 space-y-2">
          {chk.signals.map(s => (
            <li key={s.id} className="flex items-start gap-2.5 rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
              <span className="mt-1.5 shrink-0" style={{ width: 8, height: 8, borderRadius: 99, background: s.lvl === 'strong' ? 'var(--accent)' : 'var(--accent-mid)' }} />
              <span className="text-[13px]">{sigText(s)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="num text-[12px] t-sec mt-3">{i18t("Weeks in a row without a deload: {{n}}", { n: chk.streak })}{' · '}{chk.lastAt ? i18t("Last deload: {{d}}", { d: gDate(chk.lastAt) }) : i18t("No deloads yet")}</div>
      {chk.recent && !chk.current && <div className="text-[12px] t-mut mt-1">{i18t("A deload was done recently, so no new suggestions for now.")}</div>}
      {chk.current
        ? <button onClick={() => { setSt(p => cancelDeload(p)); notify(i18t("Normal week restored")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Back to a normal week")}</button>
        : <button onClick={() => { setSt(p => applyDeload(p)); notify(i18t("Deload week on: 2 working sets, weights −15%")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={(chk.level === 'suggest' || chk.level === 'high') ? btnPri : { ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Make this a deload week")}</button>}
      {mine.length > 0 && (
        <div className="mt-3">
          <div className="text-[12px] t-sec mb-1">{i18t("Deload weeks")}</div>
          {mine.map(x => { const q = x.k.split('|'); return <div key={x.k} className="num text-[13px] flex justify-between py-1 border-t border-[color:var(--border-subtle)] first:border-t-0"><span>{i18t("Cycle {{c}} · week {{w}}", { c: q[0], w: q[1] })}</span><span className="t-sec">{x.at ? gDate(x.at) : ''}</span></div>; })}
        </div>
      )}
      <button onClick={() => setInfo(o => !o)} aria-expanded={info} className="mt-3 text-[13px] font-semibold flex items-center gap-1" style={{ ...goalTapStyle, color: 'var(--accent)', background: 'none', border: 0, padding: 0 }}>{i18t("How it works")}<span style={{ display: 'flex', transform: info ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span></button>
      <div className={'fold' + (info ? ' open' : '')} aria-hidden={!info}><div className="fold-in"><p className="text-[12px] t-sec mt-2">{i18t("The app compares your last 10 days with the previous 4 weeks: e1RM, reps in reserve, missed reps, discomfort marks, wellbeing and how many weeks in a row you have trained. A deload week keeps the exercises but cuts working sets to 2 and weights by about 15%. Deload weeks are skipped when the next cycle's weights are planned and in these comparisons.")}</p></div></div>
    </section>
  );
}

/* ---------- Вкладка «Вне зала» ---------- */
function OutTab({ st, setSt }) {
  const [tag, setTag] = useState('sauna');
  const [date, setDate] = useState(today());
  const [amount, setAmount] = useState('');
  const [text, setText] = useState('');
  const t = TAGS.find(x => x.id === tag);
  const add = () => {
    if (!amount.trim() && !text.trim()) return;
    setSt(p => ({ ...p, notes: [{ id: uid(), tag, date: date || today(), amount: amount.trim(), text: text.trim() }, ...p.notes] }));
    setAmount(''); setText('');
  };
  const sorted = [...st.notes].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Recovery and daily life")}</div>
        <h1 className="h1">{i18t("Off-gym")}</h1>
      </div>
      <section className={cardCls + " p-4 space-y-3"}>
        <div className="flex flex-wrap gap-2">
          {TAGS.map(x => {
            const on = x.id === tag;
            return (
              <button key={x.id} onClick={() => setTag(x.id)} className="h-11 px-3.5 rounded-full flex items-center gap-2 text-[14px] font-semibold border" style={{ background: on ? 'var(--accent-soft)' : 'var(--bg-control)', borderColor: on ? 'var(--border-accent)' : 'transparent', color: on ? 'var(--accent)' : 'var(--text-secondary)' }}>
                <Icon n={x.icon} size={17} />{x.name}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input aria-label={i18t("Date")} id="note-date" type="date" className={fieldCls + " num min-w-0 !px-2"} style={{ fontSize: NARROW_FS }} value={date} onChange={e => setDate(e.target.value)} />
          <input aria-label={i18t("Duration or volume")} id="note-amount" className={fieldCls + " min-w-0 !px-2"} style={{ fontSize: NARROW_FS }} placeholder={t.ph} value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <textarea aria-label={i18t("Comment")} id="note-text" rows={3} className="bg-[var(--bg-control)] rounded-[var(--radius-control)] w-full p-3 text-[16px] resize-none border border-transparent focus:border-[color:var(--border-subtle)]" placeholder={i18t("Comment: how it went, how you feel")} value={text} onChange={e => setText(e.target.value)} />
        <button onClick={add} className="w-full h-13 py-3.5 rounded-[var(--radius-control)] font-semibold text-[16px] t-pri bg-[var(--bg-control)] ring-1 ring-[color:var(--border-accent)] flex items-center justify-center gap-2"><span style={{ color: ACCENT }} className="flex"><Icon n="plus" size={19} sw={2.6} /></span>{i18t("Add note")}</button>
      </section>
      {sorted.length === 0 && <EmptyState card icon="moon" title={i18t("Recovery counts too")} text={i18t("No notes yet. Log a sauna, sleep or home pull-up bar, and they will go into the AI coach report.")} />}
      <div className="space-y-2">
        {sorted.map(n => {
          const tg = TAGS.find(x => x.id === n.tag) || TAGS[0];
          return (
            <div key={n.id} className={cardCls + " p-4 flex gap-3"}>
              <span className="w-11 h-11 rounded-[var(--radius-control)] flex items-center justify-center shrink-0" style={{ background: 'var(--accent-soft)', color: tg.color }}><Icon n={tg.icon} size={21} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[16px]">{tg.name}</span>
                  <span className="num text-[12px] t-sec shrink-0">{fmtD(n.date)}</span>
                </div>
                {n.amount && <div className="text-[15px] font-medium" style={{ color: tg.color }}>{n.amount}</div>}
                {n.text && <div className="text-[14px] t-sec mt-0.5 break-words">{n.text}</div>}
              </div>
              <button aria-label={i18t("Delete note")} onClick={() => { undoable(i18t("Note deleted")); setSt(p => ({ ...p, notes: p.notes.filter(x => x.id !== n.id) })); }} className="self-start w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center t-mut shrink-0"><Icon n="trash" size={16} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Вкладка «Аналитика» ---------- */
const PERIODS = [L10('day', "Day"), L10('week', "Week"), L10('month', "Month"), L10('cycle', "Cycle")];
const shortK = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(n));

function BarsChart({ cur, prev, hasPrev }) {
  const max = Math.max(1, ...cur, ...(hasPrev ? prev : [0]));
  const H = 96, base = 116, gw = 320 / 3;
  return (
    <svg viewBox="0 0 320 140" className="w-full" role="img" aria-label={i18t("Weekly volume: current and previous cycle")}>
      <line x1="0" y1={base} x2="320" y2={base} strokeWidth="1" style={{ stroke: 'var(--border-subtle)' }} />
      {WEEKS.map((w, i) => {
        const cx = gw * i + gw / 2;
        const hc = cur[i] / max * H, hp = prev[i] / max * H;
        return (
          <g key={i}>
            {hasPrev && <rect x={cx - 38} y={base - hp} width="34" height={Math.max(hp, 0)} rx="6" style={{ fill: 'var(--accent-low)' }} />}
            <rect x={hasPrev ? cx + 4 : cx - 17} y={base - hc} width="34" height={Math.max(hc, 0)} rx="6" style={{ fill: 'var(--accent)' }} />
            {hasPrev && prev[i] > 0 && <text x={cx - 21} y={base - hp - 5} textAnchor="middle" fontSize="10" style={{ fill: 'var(--text-secondary)' }}>{shortK(prev[i])}</text>}
            {cur[i] > 0 && <text x={hasPrev ? cx + 21 : cx} y={base - hc - 5} textAnchor="middle" fontSize="10" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{shortK(cur[i])}</text>}
            <text x={cx} y="134" textAnchor="middle" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{i18t("Week")}{' '}{w.n}</text>
          </g>
        );
      })}
    </svg>
  );
}

function LineChart({ pts }) {
  if (!pts.length) return <div className="text-center text-[14px] t-sec py-8">{i18t("No completed sets for this exercise yet.")}</div>;
  const W = 320, H = 150, L = 20, R = 20, T = 24, B = 34;
  const vals = pts.map(p => p.v), mn = Math.min(...vals), mx = Math.max(...vals);
  const lo = mn - (mx - mn || 5) * 0.3, hi = mx + (mx - mn || 5) * 0.3;
  const X = i => pts.length === 1 ? W / 2 : L + (W - L - R) * i / (pts.length - 1);
  const Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const showAll = pts.length <= 8;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("e1RM trend")}>
      {[0, 1, 2].map(i => <line key={i} x1={L} x2={W - R} y1={T + (H - T - B) * i / 2} y2={T + (H - T - B) * i / 2} style={{ stroke: 'var(--border-subtle)' }} />)}
      {pts.length > 1 && <path d={path} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={X(i)} cy={Y(p.v)} r={i === pts.length - 1 ? 6 : 4.5} strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
          {(showAll || i === pts.length - 1) && <text x={X(i)} y={Y(p.v) - 11} textAnchor="middle" fontSize="10.5" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{Math.round(p.v * 10) / 10}</text>}
          {(showAll || i === 0 || i === pts.length - 1) && <text x={X(i)} y={H - 10} textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--text-secondary)' }}>{i18t("C")}{p.c}{i18t("·W")}{p.w}</text>}
        </g>
      ))}
    </svg>
  );
}

/* ---------- Карта мышц ---------- */
const MUSCLES = new Proxy({ chest: "Chest", fdelt: "Front delts", sdelt: "Side delts", rdelt: "Rear delts", biceps: "Biceps", triceps: "Triceps", lats: "Lats", upback: "Upper back", lback: "Lower back", abs: "Abs", quads: "Quads", hams: "Hamstrings", glutes: "Glutes", calves: "Calves" }, { get: (t, k) => typeof t[k] === 'string' ? i18t(t[k]) : t[k] });
const EX_MUSCLES = {
  e1: { lats: 100, upback: 100, rdelt: 50, biceps: 50 },
  e2: { calves: 100 },
  e3: { triceps: 100 },
  e4: { chest: 100, triceps: 60, fdelt: 40 },
  e5: { rdelt: 100, upback: 50 },
  e6: { calves: 100 },
  e7: { chest: 100, fdelt: 30 },
  e8: { quads: 100, glutes: 50 },
  e9: { sdelt: 100 },
  e10: { hams: 100, glutes: 60, lback: 40 },
};
const KW = [
  [/румын|становая|deadlift/, { hams: 100, glutes: 60, lback: 40 }],
  [/присед|squat|выпад|жим ног|разгибан[а-яё]* ног|гакк/, { quads: 100, glutes: 50 }],
  [/икр|носк|calf/, { calves: 100 }],
  [/ягодичн|мост/, { glutes: 100, hams: 40 }],
  [/сгибан[а-яё]* ног|бицепс бедра|hamstring/, { hams: 100, glutes: 30 }],
  [/брусья|отжиман/, { chest: 100, triceps: 60, fdelt: 40 }],
  [/жим[а-яё]* [а-яё ]*(плеч|над головой|сидя)|армейск|арнольд/, { fdelt: 100, sdelt: 50, triceps: 40 }],
  [/обратн[а-яё]* (бабочк|разводк)|задн[а-яё]* дельт|реверс|face ?pull|тяга к лицу/, { rdelt: 100, upback: 50 }],
  [/бабочк|сведен|разводк|кроссовер|пек[- ]?дек|pec/, { chest: 100, fdelt: 30 }],
  [/жим/, { chest: 100, triceps: 50, fdelt: 40 }],
  [/трицепс|французск|разгибан[а-яё]* (рук|обратн|на блоке)|triceps/, { triceps: 100 }],
  [/бицепс|сгибан[а-яё]* рук|молот|biceps|curl/, { biceps: 100 }],
  [/подтягив|верхн[а-яё]* блок|тяга сверху/, { lats: 100, biceps: 50, upback: 40 }],
  [/тяг|гребл|row/, { lats: 100, upback: 100, rdelt: 50, biceps: 50 }],
  [/мах|разведен[а-яё]* в сторон|средн[а-яё]* дельт|lateral/, { sdelt: 100 }],
  [/пресс|скрутив|планк|подъ[её]м ног|crunch/, { abs: 100 }],
  [/гиперэкст|поясниц/, { lback: 100, glutes: 40, hams: 30 }],
];
const subMus = {};
const ALTS = {
  chest: [["Barbell bench press", { chest: 100, triceps: 50, fdelt: 40 }], ["Dumbbell bench press", { chest: 100, triceps: 50, fdelt: 40 }], ["Seated chest press machine", { chest: 100, triceps: 50, fdelt: 30 }], ["Dips", { chest: 100, triceps: 60, fdelt: 40 }], ["Cable crossover", { chest: 100, fdelt: 30 }]],
  lats: [["Lat pulldown", { lats: 100, biceps: 50, upback: 40 }], ["Pull-ups", { lats: 100, biceps: 50, upback: 40 }], ["Seated cable row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["One-arm dumbbell row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Lever row machine", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }]],
  upback: [["Seated cable row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["One-arm dumbbell row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Lever row machine", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Barbell bent-over row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }]],
  rdelt: [["Reverse pec deck", { rdelt: 100, upback: 50 }], ["Cable face pull", { rdelt: 100, upback: 50 }], ["Bent-over dumbbell flyes", { rdelt: 100, upback: 50 }], ["Cable rear delt flyes", { rdelt: 100, upback: 50 }]],
  fdelt: [["Seated dumbbell press", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Shoulder press machine", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Overhead press", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Dumbbell front raise", { fdelt: 100 }]],
  sdelt: [["Dumbbell lateral raise", { sdelt: 100 }], ["Lateral raise machine", { sdelt: 100 }], ["Cable lateral raise", { sdelt: 100 }], ["Barbell upright row", { sdelt: 100, upback: 40 }]],
  biceps: [["Barbell curl", { biceps: 100 }], ["Dumbbell curl", { biceps: 100 }], ["Hammer curl", { biceps: 100 }], ["Cable curl", { biceps: 100 }]],
  triceps: [["Skull crusher", { triceps: 100 }], ["Cable triceps extension", { triceps: 100 }], ["Reverse-grip extensions", { triceps: 100 }], ["Close-grip bench press", { triceps: 100, chest: 50, fdelt: 30 }]],
  quads: [["Leg press", { quads: 100, glutes: 50 }], ["Hack squat", { quads: 100, glutes: 50 }], ["Dumbbell lunges", { quads: 100, glutes: 50 }], ["Front squat", { quads: 100, glutes: 50 }], ["Leg extension", { quads: 100 }]],
  hams: [["Dumbbell Romanian deadlift", { hams: 100, glutes: 60, lback: 40 }], ["Lying leg curl", { hams: 100, glutes: 30 }], ["Seated leg curl", { hams: 100, glutes: 30 }], ["Back extension", { lback: 100, glutes: 40, hams: 30 }]],
  glutes: [["Glute bridge", { glutes: 100, hams: 40 }], ["Reverse lunges", { glutes: 100, quads: 60 }], ["High-foot leg press", { glutes: 100, quads: 60 }], ["Dumbbell Romanian deadlift", { hams: 100, glutes: 60, lback: 40 }]],
  calves: [["Seated calf raise", { calves: 100 }], ["Standing calf raise", { calves: 100 }], ["Calf press on leg press", { calves: 100 }], ["Dumbbell calf raise", { calves: 100 }]],
  abs: [["Crunches", { abs: 100 }], ["Hanging leg raise", { abs: 100 }], ["Plank", { abs: 100 }], ["Cable crunch", { abs: 100 }]],
  lback: [["Back extension", { lback: 100, glutes: 40, hams: 30 }], ["Deadlift", { hams: 100, glutes: 60, lback: 40 }], ["Good morning", { lback: 100, glutes: 40, hams: 30 }]],
};
const exWeights = (id, name) => {
  if (id && subMus[id]) return subMus[id];
  if (id && TPL_MUS[id]) return TPL_MUS[id];
  if (id && LIB_MUS[id]) return LIB_MUS[id];
  const n = String(name || '').toLowerCase();
  for (const [re, w] of KW) if (re.test(n)) return w;
  return EX_MUSCLES[id] || null;
};

/* ---------- Каталог программ ---------- */
const i18k = s => s;
const X = (name, step, rest) => [name, step, rest || 0];
const ALT_W = {};
Object.keys(ALTS).forEach(g => ALTS[g].forEach(([n, w]) => { if (!ALT_W[n]) ALT_W[n] = w; }));
const W_FALL = { "Squat": { quads: 100, glutes: 50 }, "Romanian deadlift": { hams: 100, glutes: 60, lback: 40 }, "Pec deck / chest fly": { chest: 100, fdelt: 30 }, "Dip machine press": { chest: 100, triceps: 60, fdelt: 40 } };
Object.assign(W_FALL, {"Incline barbell bench press": {chest: 100, fdelt: 60, triceps: 50}, "Incline dumbbell press": {chest: 100, fdelt: 60, triceps: 40}, "Decline bench press": {chest: 100, triceps: 50, fdelt: 30}, "Smith machine bench press": {chest: 100, triceps: 50, fdelt: 40}, "Incline chest press machine": {chest: 100, fdelt: 60, triceps: 40}, "Dumbbell flyes": {chest: 100, fdelt: 30}, "Low-to-high cable fly": {chest: 100, fdelt: 40}, "Push-ups": {chest: 100, triceps: 60, fdelt: 40, abs: 30}, "Floor press": {chest: 100, triceps: 70, fdelt: 40}, "Chin-ups": {lats: 100, biceps: 70, upback: 40}, "Neutral-grip pull-ups": {lats: 100, biceps: 60, upback: 40}, "Assisted pull-up machine": {lats: 100, biceps: 50, upback: 40}, "Close-grip lat pulldown": {lats: 100, biceps: 60, upback: 40}, "Straight-arm pulldown": {lats: 100, upback: 30}, "T-bar row": {lats: 100, upback: 100, rdelt: 50, biceps: 50}, "Chest-supported dumbbell row": {upback: 100, lats: 80, rdelt: 60, biceps: 40}, "Pendlay row": {lats: 100, upback: 100, rdelt: 50, biceps: 40, lback: 40}, "Inverted row": {upback: 100, lats: 80, rdelt: 50, biceps: 50}, "Rack pull": {lback: 100, upback: 80, glutes: 60, hams: 40}, "Barbell shrug": {upback: 100}, "Dumbbell shrug": {upback: 100}, "Machine lat pulldown": {lats: 100, biceps: 50, upback: 40}, "Single-arm cable row": {lats: 100, upback: 70, rdelt: 40, biceps: 40}, "Arnold press": {fdelt: 100, sdelt: 60, triceps: 40}, "Push press": {fdelt: 100, triceps: 60, sdelt: 50, quads: 30}, "Smith machine shoulder press": {fdelt: 100, sdelt: 50, triceps: 40}, "Landmine press": {fdelt: 100, chest: 50, triceps: 40}, "Cable front raise": {fdelt: 100}, "Cable upright row": {sdelt: 100, upback: 60}, "Seated rear delt raise": {rdelt: 100, upback: 50}, "Band pull-apart": {rdelt: 100, upback: 60}, "Lying lateral raise": {sdelt: 100}, "EZ-bar curl": {biceps: 100}, "Preacher curl": {biceps: 100}, "Incline dumbbell curl": {biceps: 100}, "Concentration curl": {biceps: 100}, "Machine curl": {biceps: 100}, "Reverse curl": {biceps: 100}, "Rope hammer curl": {biceps: 100}, "Rope pushdown": {triceps: 100}, "Overhead dumbbell triceps extension": {triceps: 100}, "Overhead cable triceps extension": {triceps: 100}, "Dumbbell skull crusher": {triceps: 100}, "Triceps kickback": {triceps: 100}, "Bench dips": {triceps: 100, chest: 40, fdelt: 40}, "Triceps dip machine": {triceps: 100, chest: 30}, "Goblet squat": {quads: 100, glutes: 60, abs: 30}, "Bulgarian split squat": {quads: 100, glutes: 80}, "Walking lunges": {quads: 100, glutes: 80}, "Step-ups": {quads: 100, glutes: 70}, "Smith machine squat": {quads: 100, glutes: 50}, "Box squat": {quads: 100, glutes: 70, hams: 30}, "Pendulum squat": {quads: 100, glutes: 40}, "Belt squat": {quads: 100, glutes: 60}, "Single-leg leg press": {quads: 100, glutes: 60}, "Sumo deadlift": {glutes: 100, quads: 60, hams: 60, lback: 50, upback: 40}, "Trap bar deadlift": {quads: 80, glutes: 100, hams: 50, lback: 50, upback: 50}, "Hip thrust": {glutes: 100, hams: 40}, "Cable pull-through": {glutes: 100, hams: 60}, "Kettlebell swing": {glutes: 100, hams: 70, lback: 40}, "Nordic hamstring curl": {hams: 100}, "Hip abduction machine": {glutes: 100}, "Cable glute kickback": {glutes: 100}, "Single-leg calf raise": {calves: 100}, "Hanging knee raise": {abs: 100}, "Captain's chair leg raise": {abs: 100}, "Reverse crunch": {abs: 100}, "Decline crunch": {abs: 100}, "Bicycle crunch": {abs: 100}, "Ab wheel rollout": {abs: 100, lats: 30}, "Side plank": {abs: 100, glutes: 30}, "Russian twist": {abs: 100}, "Pallof press": {abs: 100}, "Dead bug": {abs: 100}, "Farmer's walk": {upback: 100, abs: 60}});
const PROG_TPL = [
  { id: "fullbody", name: i18k("Full Body"), tag: i18k("Whole body three times a week"), about: i18k("Every session trains all the major muscle groups with a few big compound lifts. Three days a week with rest days in between hit each muscle about every 48 hours."), days: "3", lvl: [0, 1], goals: ["mass", "strength", "fat"], focus: ["strength", "hypertrophy"], rec: [1, 1],
    pros: [i18k("Each muscle works three times a week, so the main lifts progress quickly"), i18k("Only three days a week: easy to fit around work and life"), i18k("A missed session is easy to move without breaking the plan"), i18k("Good for learning technique: the same lifts come around often")],
    cons: [i18k("Little volume per muscle in one session, so experienced lifters stall sooner"), i18k("Sessions feel long because the whole body works every time"), i18k("Little room for extra arm, shoulder and calf work")],
    split: [
      { name: i18k("Full Body A"), ex: [X(i18k("Squat"), 2.5), X(i18k("Barbell bench press"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Cable crunch"), 2.5)] },
      { name: i18k("Full Body B"), ex: [X(i18k("Romanian deadlift"), 2.5), X(i18k("Overhead press"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Dumbbell curl"), 1.5), X(i18k("Cable triceps extension"), 1.5)] },
      { name: i18k("Full Body C"), ex: [X(i18k("Leg press"), 2.5), X(i18k("Dumbbell bench press"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Standing calf raise"), 2.5), X(i18k("Hammer curl"), 1.5)] }
    ] },
  { id: "upperlower", name: i18k("Upper / Lower"), tag: i18k("Upper and lower body on alternate days"), about: i18k("Four days a week: two upper-body sessions and two lower-body sessions. Each muscle group works twice a week, which balances volume and recovery well."), days: "4", lvl: [1, 1], goals: ["mass", "strength"], focus: ["hypertrophy", "strength"], rec: [1, 1],
    pros: [i18k("Each muscle twice a week: a proven frequency for growth"), i18k("Enough volume per session without marathon workouts"), i18k("Upper and lower days alternate, so one half of the body rests while the other works"), i18k("Suits beginners moving on and experienced lifters alike")],
    cons: [i18k("Four fixed days a week: a missed session shifts the whole schedule"), i18k("Upper days are long: chest, back, shoulders and arms in one session"), i18k("Legs get only two sessions a week, and both are hard")],
    split: [
      { name: i18k("Upper A"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Overhead press"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Cable triceps extension"), 1.5), X(i18k("Dumbbell curl"), 1.5)] },
      { name: i18k("Lower A"), ex: [X(i18k("Squat"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] },
      { name: i18k("Upper B"), ex: [X(i18k("Dumbbell bench press"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Seated dumbbell press"), 2.5), X(i18k("Pull-ups"), 2.5), X(i18k("Skull crusher"), 1.5), X(i18k("Hammer curl"), 1.5)] },
      { name: i18k("Lower B"), ex: [X(i18k("Deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Seated leg curl"), 2.5), X(i18k("Glute bridge"), 2.5), X(i18k("Seated calf raise"), 2.5)] }
    ] },
  { id: "ppl", name: i18k("Push / Pull / Legs"), tag: i18k("Pushing, pulling and legs on separate days"), about: i18k("Muscles are grouped by movement: Push trains chest, shoulders and triceps, Pull trains back and biceps, Legs trains the lower body. Run it as 3 days a week, or repeat the three sessions twice for a 6-day week."), days: "3–6", lvl: [1, 2], goals: ["mass"], focus: ["hypertrophy"], rec: [1, 2],
    pros: [i18k("Muscles that work together train together, so sessions don't overlap"), i18k("More exercises and sets per muscle than in a full-body session"), i18k("Scales from 3 to 6 days as your schedule and recovery allow"), i18k("Clear structure: easy to remember what comes next")],
    cons: [i18k("On the 3-day plan each muscle trains only once a week"), i18k("The 6-day plan leaves almost no days off and demands good recovery"), i18k("A missed day leaves a muscle group without a session that week")],
    split: [
      { name: i18k("Push day"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Seated dumbbell press"), 2.5), X(i18k("Dips"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Cable triceps extension"), 1.5)] },
      { name: i18k("Pull day"), ex: [X(i18k("Barbell bent-over row"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Cable face pull"), 1.5), X(i18k("Barbell curl"), 1.5)] },
      { name: i18k("Legs day"), ex: [X(i18k("Squat"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] }
    ] },
  { id: "phul", name: i18k("PHUL"), tag: i18k("Two strength days and two hypertrophy days"), about: i18k("Power Hypertrophy Upper Lower. Two heavy days build strength on the big lifts, two higher-volume days build muscle size. Upper and lower body each train twice a week."), days: "4", lvl: [1, 2], goals: ["strength", "mass"], focus: ["strength", "hypertrophy"], rec: [1, 2],
    pros: [i18k("Strength and muscle size are trained in one plan"), i18k("Heavy days use long rests, volume days use shorter ones"), i18k("Each muscle twice a week with a different stimulus"), i18k("A clear way to get stronger in bench, squat and deadlift")],
    cons: [i18k("Needs four training days and good recovery"), i18k("Heavy compound lifts are demanding for beginners"), i18k("Rep ranges come from the program's periodization, so power and volume days differ by exercise choice and rest time")],
    split: [
      { name: i18k("Upper Power"), ex: [X(i18k("Barbell bench press"), 2.5, 180), X(i18k("Barbell bent-over row"), 2.5, 180), X(i18k("Overhead press"), 2.5, 150), X(i18k("Lat pulldown"), 2.5, 120), X(i18k("Barbell curl"), 1.5, 90), X(i18k("Skull crusher"), 1.5, 90)] },
      { name: i18k("Lower Power"), ex: [X(i18k("Squat"), 2.5, 180), X(i18k("Deadlift"), 2.5, 180), X(i18k("Leg press"), 2.5, 120), X(i18k("Lying leg curl"), 2.5, 90), X(i18k("Standing calf raise"), 2.5, 90)] },
      { name: i18k("Upper Hypertrophy"), ex: [X(i18k("Dumbbell bench press"), 2.5, 90), X(i18k("Seated cable row"), 2.5, 90), X(i18k("Seated dumbbell press"), 2.5, 90), X(i18k("Dumbbell lateral raise"), 1.5, 60), X(i18k("Cable curl"), 1.5, 60), X(i18k("Cable triceps extension"), 1.5, 60)] },
      { name: i18k("Lower Hypertrophy"), ex: [X(i18k("Hack squat"), 2.5, 90), X(i18k("Romanian deadlift"), 2.5, 90), X(i18k("Leg extension"), 2.5, 60), X(i18k("Seated leg curl"), 2.5, 60), X(i18k("Seated calf raise"), 2.5, 60)] }
    ] },
  { id: "bro", name: i18k("Bro split"), tag: i18k("One muscle group a day, five days a week"), about: i18k("The classic bodybuilding split: chest, back, legs, shoulders and arms each get their own day. Every muscle group is hit hard once a week and then rests for six days."), days: "5", lvl: [1, 2], goals: ["mass"], focus: ["hypertrophy"], rec: [0, 1],
    pros: [i18k("Lots of volume and exercise variety for one muscle group in a session"), i18k("A full week of recovery for each muscle"), i18k("Focused sessions: all your energy goes to one muscle group"), i18k("Easy to add extra work for a lagging muscle group")],
    cons: [i18k("Each muscle trains only once a week, less often than most programs for growth"), i18k("Five days a week: a missed day leaves a muscle untrained for two weeks"), i18k("Less suited to beginners, who progress faster with higher frequency")],
    split: [
      { name: i18k("Chest day"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Dumbbell bench press"), 2.5), X(i18k("Dips"), 2.5), X(i18k("Pec deck / chest fly"), 1.5)] },
      { name: i18k("Back day"), ex: [X(i18k("Pull-ups"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Back extension"), 2.5)] },
      { name: i18k("Legs day"), ex: [X(i18k("Squat"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg extension"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] },
      { name: i18k("Shoulders day"), ex: [X(i18k("Overhead press"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Reverse pec deck"), 1.5), X(i18k("Cable face pull"), 1.5)] },
      { name: i18k("Arms day"), ex: [X(i18k("Barbell curl"), 1.5), X(i18k("Skull crusher"), 1.5), X(i18k("Hammer curl"), 1.5), X(i18k("Cable triceps extension"), 1.5)] }
    ] }
];


/* ---------- Кардио, вес тела, недельные цели ---------- */
const CT = [
  { id: 'walk', name: i18k("Walking") }, { id: 'run', name: i18k("Running") }, { id: 'bike', name: i18k("Cycling") },
  { id: 'elliptical', name: i18k("Elliptical") }, { id: 'swim', name: i18k("Swimming") }, { id: 'row', name: i18k("Rowing") },
  { id: 'stairs', name: i18k("Stair climber") }, { id: 'hiit', name: i18k("Intervals") }, { id: 'other', name: i18k("Other") },
];
const CT_IDS = CT.map(x => x.id);
const FEEL_KEYS = [i18k("Very easy"), i18k("Easy"), i18k("Moderate"), i18k("Tough"), i18k("All-out")];
const ctName = id => i18t((CT.find(x => x.id === id) || CT[CT.length - 1]).name);
const KM_MI = 0.621371;
const dLab = () => UNIT.sys === 'imperial' ? i18t("mi") : i18t("km");
const fDist = km => fmtN(Math.round(km * (UNIT.sys === 'imperial' ? KM_MI : 1) * 10) / 10);
const parseDist = v => { const n = num(v); return n > 0 ? Math.round((UNIT.sys === 'imperial' ? n / KM_MI : n) * 1000) / 1000 : 0; };
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const isoDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
/* оценка расхода: MET × вес × время; для ходьбы, бега и велосипеда MET уточняется по скорости, если указана дистанция */
const cardioMet = (type, min, km) => {
  const sp = km > 0 && min > 0 ? km / (min / 60) : 0;
  switch (type) {
    case 'walk': return sp ? (sp < 3.2 ? 2.5 : sp < 4.5 ? 3 : sp < 5.6 ? 3.8 : sp < 6.5 ? 5 : 6.5) : 3.5;
    case 'run': return sp ? clampN(1.02 * sp, 6, 18) : 9;
    case 'bike': return sp ? (sp < 16 ? 4 : sp < 19 ? 6 : sp < 22 ? 8 : sp < 25 ? 10 : 12) : 7;
    case 'elliptical': return 5;
    case 'swim': return 6;
    case 'row': return 7;
    case 'stairs': return 8.8;
    case 'hiit': return 8;
    default: return 5;
  }
};
const estKcal = (type, min, km, kg) => Math.round(cardioMet(type, min, km) * kg * (min / 60));
const bodyKgAt = (state, date) => { const b = (state.body || []); let v = 0; b.forEach(x => { if (x.date <= date) v = x.kg; }); if (!v && b.length) v = b[0].kg; return v || 70; };
function normCardio(a) {
  return (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && isoDate(x.date)).map(x => ({
    id: String(x.id || uid()).slice(0, 20), date: x.date, type: CT_IDS.includes(x.type) ? x.type : 'other',
    min: clampN(Math.round(num(x.min)), 0, 1440), km: clampN(num(x.km), 0, 1000), hr: clampN(Math.round(num(x.hr)), 0, 260),
    feel: [1, 2, 3, 4, 5].includes(Number(x.feel)) ? Number(x.feel) : 0, kcal: clampN(Math.round(num(x.kcal)), 0, 20000), ko: !!x.ko,
    note: String(x.note || '').slice(0, 200), kg: clampN(num(x.kg), 0, 400), t: isFinite(Number(x.t)) ? Number(x.t) : 0,
  })).filter(x => x.min > 0).slice(-2000);
}
function normBody(a) {
  const m = {};
  (Array.isArray(a) ? a : []).forEach(x => { if (x && typeof x === 'object' && isoDate(x.date)) { const kg = num(x.kg); if (kg >= 20 && kg <= 400) m[x.date] = kg; } });
  return Object.keys(m).sort().map(d => ({ date: d, kg: m[d] })).slice(-3650);
}
function normGoals(g) {
  const o = g && typeof g === 'object' ? g : {};
  const has = k => o[k] != null && o[k] !== '';
  const t = num(o.target);
  return { min: has('min') ? clampN(Math.round(num(o.min)), 0, 3000) : 150, sessions: has('sessions') ? clampN(Math.round(num(o.sessions)), 0, 14) : 3, kcal: has('kcal') ? clampN(Math.round(num(o.kcal)), 0, 20000) : 0, target: t >= 20 && t <= 400 ? t : 0 };
}
const weekStats = (state, mon) => {
  const end = addDays(mon, 6), r = { min: 0, n: 0, kcal: 0, km: 0 };
  (state.cardio || []).forEach(x => { if (x.date >= mon && x.date <= end) { r.min += x.min; r.n += 1; r.kcal += x.kcal; r.km += x.km; } });
  return r;
};
const goalHit = (g, w) => { const on = []; if (g.min > 0) on.push(w.min >= g.min); if (g.sessions > 0) on.push(w.n >= g.sessions); if (g.kcal > 0) on.push(w.kcal >= g.kcal); return on.length > 0 && on.every(Boolean); };
const cardioStreak = (state, mon) => {
  const g = state.cGoals || normGoals(null);
  let n = goalHit(g, weekStats(state, mon)) ? 1 : 0, m = addDays(mon, -7);
  for (let i = 0; i < 260; i++) { if (goalHit(g, weekStats(state, m))) { n += 1; m = addDays(m, -7); } else break; }
  return n;
};
function buildCardioCsv(state) {
  const esc = v => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[;,"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const nf = n => n > 0 ? csvDec(Math.round(n * 100) / 100) : '';
  const rows = [];
  (state.cardio || []).forEach(x => rows.push({ d: x.date, t: x.t || 0, line: [x.date, esc(ctName(x.type)), x.min, nf(x.km), x.hr > 0 ? x.hr : '', x.kcal > 0 ? x.kcal : '', x.feel > 0 ? x.feel : '', nf(x.kg), esc(x.note)].join(csvSep()) }));
  (state.body || []).forEach(x => rows.push({ d: x.date, t: 0, line: [x.date, RQ('Взвешивание', 'Weigh-in'), '', '', '', '', '', nf(x.kg), ''].join(csvSep()) }));
  rows.sort((a, b) => a.d === b.d ? a.t - b.t : (a.d < b.d ? -1 : 1));
  const head = RQ(['Дата', 'Вид', 'Минуты', 'Дистанция, км', 'Пульс', 'Ккал', 'Ощущение (1-5)', 'Вес, кг', 'Заметка'], ['Date', 'Type', 'Minutes', 'Distance, km', 'Heart rate', 'kcal', 'Feeling (1-5)', 'Weight, kg', 'Note']).join(csvSep());
  return '﻿' + [head, ...rows.map(r => r.line)].join('\r\n') + '\r\n';
}


/* ---------- Оформление и расположение ---------- */
const TOKEN_ROWS = [
  ['--bg-app', i18k("App background")], ['--bg-card', i18k("Cards")], ['--bg-control', i18k("Fields and controls")], ['--bg-glass', i18k("Tab bar glass")],
  ['--text-primary', i18k("Text")], ['--text-secondary', i18k("Secondary text")], ['--text-muted', i18k("Muted text")],
  ['--border-subtle', i18k("Borders")], ['--border-accent', i18k("Accent border")],
  ['--accent', i18k("Accent")], ['--accent-soft', i18k("Accent tint")], ['--accent-mid', i18k("Second tone")], ['--accent-low', i18k("Low intensity")], ['--accent-peak', i18k("Peak intensity")], ['--on-accent', i18k("Text on accent")],
  ['--danger', i18k("Danger")], ['--danger-soft', i18k("Danger tint")], ['--glow-accent', i18k("Glow")],
  ['--sil-fill', i18k("Body map fill")], ['--sil-line', i18k("Body map outline")], ['--shadow', i18k("Shadow")],
];
const BASE_ROWS = [['bg', i18k("App background")], ['card', i18k("Cards")], ['control', i18k("Fields and controls")], ['text', i18k("Text")], ['accent', i18k("Accent")], ['accent2', i18k("Second tone")], ['danger', i18k("Danger")]];
const BASE_KEYS = BASE_ROWS.map(r => r[0]);
const BASE_DEPS = { bg: ['--bg-app'], card: ['--bg-card', '--bg-glass', '--accent-low'], control: ['--bg-control'], text: ['--text-primary', '--text-secondary', '--text-muted', '--border-subtle', '--sil-fill', '--sil-line'], accent: ['--accent', '--accent-soft', '--border-accent', '--accent-low', '--accent-peak', '--on-accent', '--glow-accent'], accent2: ['--accent-mid'], danger: ['--danger', '--danger-soft'] };
const THEME_BASES = {
  main: { bg: '#09090b', card: '#131217', control: '#1d1b24', text: '#f5f3fa', accent: '#b69df8', accent2: '#7c6a9e', danger: '#f27d72' },
  dark: { bg: '#000000', card: '#111113', control: '#1c1c1f', text: '#f2f2f7', accent: '#7aa7ff', accent2: '#4a6fb5', danger: '#ff6b60' },
  light: { bg: '#f2f2f7', card: '#ffffff', control: '#ececf1', text: '#1c1c1e', accent: '#6b4fd8', accent2: '#9b87e0', danger: '#d9382b' },
};
const THEME_IDS = ['main', 'dark', 'light', 'custom'];
const ACCENTS8 = [['#b69df8', i18k('Lilac')], ['#7aa7ff', i18k('Blue')], ['#5ac8fa', i18k('Cyan')], ['#30d158', i18k('Green')], ['#ffd60a', i18k('Yellow')], ['#ff9f0a', i18k('Orange')], ['#ff7ab8', i18k('Pink')], ['#a8e6cf', i18k('Mint')]];
const ACCENT_SWATCHES = ['#b69df8', '#7aa7ff', '#5ac8fa', '#30d158', '#ffd60a', '#ff9f0a', '#ff6b60', '#ff7ab8', '#a8e6cf', '#e9e0ff'];
const hexOk = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const colOk = v => typeof v === 'string' && (/^#[0-9a-fA-F]{6}$/.test(v) || /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\)$/.test(v));
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbaOf = (h, a) => { const c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
const mixHex = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return '#' + [0, 1, 2].map(i => Math.round(x[i] * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join(''); };
const lumOf = h => { const c = hexRgb(h); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; };
const parseCol = v => {
  const s = String(v || '').trim();
  let m = /^#([0-9a-fA-F]{6})$/.exec(s);
  if (m) return { hex: '#' + m[1].toLowerCase(), a: 1 };
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
  if (m) return { hex: '#' + [m[1], m[2], m[3]].map(x => clampN(+x, 0, 255).toString(16).padStart(2, '0')).join(''), a: m[4] != null ? clampN(parseFloat(m[4]) || 0, 0, 1) : 1 };
  return { hex: '#000000', a: 1 };
};
const fmtCol = (hex, a) => a >= 0.995 ? hex : rgbaOf(hex, Math.round(a * 100) / 100);
function deriveTokens(b) {
  const dark = lumOf(b.bg) < 0.5;
  return {
    '--bg-app': b.bg, '--bg-card': b.card, '--bg-control': b.control, '--bg-glass': rgbaOf(b.card, 0.78),
    '--text-primary': b.text, '--text-secondary': rgbaOf(b.text, dark ? 0.72 : 0.78), '--text-muted': rgbaOf(b.text, dark ? 0.56 : 0.66),
    '--border-subtle': rgbaOf(b.text, 0.08), '--border-accent': rgbaOf(b.accent, 0.3),
    '--accent': b.accent, '--accent-soft': rgbaOf(b.accent, 0.14), '--accent-mid': b.accent2,
    '--accent-low': mixHex(b.card, b.accent, 0.16), '--accent-peak': mixHex(b.accent, dark ? '#ffffff' : '#000000', 0.6),
    '--on-accent': lumOf(b.accent) > 0.6 ? '#0e0b16' : '#ffffff',
    '--danger': b.danger, '--danger-soft': rgbaOf(b.danger, 0.12), '--glow-accent': rgbaOf(b.accent, 0.35),
    '--sil-fill': rgbaOf(b.text, 0.08), '--sil-line': rgbaOf(b.text, 0.16), '--shadow': dark ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.15)',
  };
}
const LAYOUT_W = ['third', 'half', 'twothird', 'full'];
function normUi(u) {
  const o = u && typeof u === 'object' ? u : {};
  const cu = o.custom && typeof o.custom === 'object' ? o.custom : {};
  const cb = cu.base && typeof cu.base === 'object' ? cu.base : {};
  const base = {};
  BASE_KEYS.forEach(k => { base[k] = hexOk(cb[k]) ? cb[k].toLowerCase() : THEME_BASES.main[k]; });
  const over = {}, co = cu.over && typeof cu.over === 'object' ? cu.over : {};
  TOKEN_ROWS.forEach(r => { if (colOk(co[r[0]])) over[r[0]] = co[r[0]]; });
  const layout = {};
  if (o.layout && typeof o.layout === 'object' && !Array.isArray(o.layout)) Object.keys(o.layout).slice(0, 20).forEach(tab => {
    const l = o.layout[tab];
    if (!l || typeof l !== 'object') return;
    const order = (Array.isArray(l.order) ? l.order : []).filter(x => typeof x === 'string' && x.length > 0 && x.length <= 60).slice(0, 60);
    const cfg = {};
    if (l.cfg && typeof l.cfg === 'object') Object.keys(l.cfg).slice(0, 60).forEach(k => {
      const c = l.cfg[k];
      if (!c || typeof c !== 'object') return;
      const e = {};
      if (LAYOUT_W.includes(c.w) && c.w !== 'full') e.w = c.w;
      const s = Number(c.s);
      if (s >= 0.8 && s <= 1.3 && Math.abs(s - 1) > 0.001) e.s = Math.round(s * 100) / 100;
      if (c.h === true) e.h = true;
      if (Object.keys(e).length) cfg[k.slice(0, 60)] = e;
    });
    if (order.length || Object.keys(cfg).length) layout[String(tab).slice(0, 20)] = { order, cfg };
  });
  const rc = o.radius && typeof o.radius === 'object' ? o.radius : {};
  return {
    theme: THEME_IDS.includes(o.theme) ? o.theme : 'main', custom: { base, over },
    radius: { card: clampN(Math.round(num(rc.card)) || 24, 6, 36), control: clampN(Math.round(num(rc.control)) || 14, 4, 24) },
    zoom: clampN(Math.round(num(o.zoom)) || 100, 85, 150), layout, accent: hexOk(o.accent) ? o.accent.toLowerCase() : null,
  };
}
const contrastOf = (a, b) => { const l = h => { const c = hexRgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }; const x = l(a), y = l(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fitAccent = (acc, base) => { const to = lumOf(base.bg) < 0.5 ? '#ffffff' : '#000000'; let c = acc; for (let i = 0; i <= 20; i++) { c = mixHex(acc, to, i * 0.05); if (contrastOf(c, base.card) >= 4.5 && contrastOf(c, base.control) >= 4.5) return c; } return c; };
const baseOfUi = ui => {
  if (ui.theme === 'custom') return ui.custom.base;
  const b = ui.theme === 'light' ? THEME_BASES.light : ui.theme === 'dark' ? THEME_BASES.dark : THEME_BASES.main;
  if (!ui.accent) return b;
  const acc = fitAccent(ui.accent, b);
  return { ...b, accent: acc, accent2: mixHex(acc, b.bg, lumOf(b.bg) < 0.5 ? 0.35 : 0.3) };
};
const themeVars = ui => {
  if (ui.theme === 'main' && !ui.accent) return null;
  const t = deriveTokens(baseOfUi(ui));
  if (ui.theme === 'custom') Object.keys(ui.custom.over).forEach(k => { t[k] = ui.custom.over[k]; });
  return t;
};
const appliedVars = { keys: [] };
function applyTheme(ui) {
  try {
    const root = document.documentElement, vars = themeVars(ui);
    appliedVars.keys.forEach(k => root.style.removeProperty(k));
    appliedVars.keys = [];
    if (vars) Object.keys(vars).forEach(k => { root.style.setProperty(k, vars[k]); appliedVars.keys.push(k); });
    root.style.setProperty('--radius-card', ui.radius.card + 'px'); root.style.setProperty('--radius-control', ui.radius.control + 'px');
    appliedVars.keys.push('--radius-card', '--radius-control');
    const dark = lumOf(baseOfUi(ui).bg) < 0.5;
    root.style.colorScheme = vars ? (dark ? 'dark' : 'light') : 'dark';
    let el = document.getElementById('app-theme');
    if (!el) { el = document.createElement('style'); el.id = 'app-theme'; document.head.appendChild(el); }
    const css = 'input[type=date]{color-scheme:' + (vars ? (dark ? 'dark' : 'light') : 'dark') + '}' + (ui.zoom !== 100 ? '#root{zoom:' + (ui.zoom / 100) + '}' : '');
    if (el.textContent !== css) el.textContent = css;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', vars ? vars['--bg-app'] : '#09090b');
  } catch (e) {}
}
try {
  const s = document.createElement('style');
  s.id = 'app-arrange';
  s.textContent = '.arr{display:flex!important;flex-wrap:wrap;gap:12px;align-items:stretch}.arr>*{margin:0!important;min-width:0;box-sizing:border-box}.arr-host{display:block;margin-bottom:10px;flex:none}';
  document.head.appendChild(s);
} catch (e) {}

/* Расположение блоков: порядок, ширина, масштаб и скрытие применяются к DOM экрана; ключ блока — его заголовок */
const FLEX_W = { third: 'calc(33.333% - 8px)', half: 'calc(50% - 6px)', twothird: 'calc(66.666% - 4px)', full: '100%' };
const ZOOMS = [0.85, 0.92, 1, 1.1, 1.2];
const ARR_TABS = ['program', 'out', 'stats', 'c-log', 'c-weight', 'c-prog', 'c-stats'];
const arrangeKey = (el, i) => {
  const w = el.getAttribute && el.getAttribute('data-wid');
  if (w) return String(w).slice(0, 40);
  const h = el.querySelector && el.querySelector('h2,h1');
  const t = h ? String(h.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) : '';
  return t || '#' + i;
};
function clearArrange(cont) {
  Array.from(cont.children).forEach(el => { const s = el.style; s.order = ''; s.flex = ''; s.maxWidth = ''; s.zoom = ''; s.display = ''; s.opacity = ''; s.position = ''; Array.from(el.children).forEach(c => { if (c.classList && c.classList.contains('arr-host')) c.remove(); }); });
  cont.classList.remove('arr');
}
function applyArrange(root, tabId, lay, edit) {
  const cont = root && root.firstElementChild;
  const out = [];
  out.fm = [];
  if (!cont) return out;
  const gated = tabId === 'program' && cont.getAttribute('data-arr') !== '1';
  const has = lay && ((lay.order && lay.order.length) || Object.keys(lay.cfg || {}).length);
  if (gated || !(edit || has)) { if (cont.classList.contains('arr') || cont.querySelector('.arr-host')) clearArrange(cont); return out; }
  cont.classList.add('arr');
  const all = Array.from(cont.children);
  const kids = [];
  all.forEach(el => { if (kids.length === 0 && el.querySelector && el.querySelector('h1')) { el.style.order = '-1'; el.style.flex = '0 0 100%'; } else kids.push(el); });
  const seen = {};
  kids.forEach((el, i) => {
    let k = arrangeKey(el, i);
    if (seen[k]) { seen[k] += 1; k += '~' + seen[k]; } else seen[k] = 1;
    const movable = el.tagName === 'SECTION' || (el.tagName === 'DIV' && !el.classList.contains('seg') && !el.getAttribute('role'));
    out.push({ el, key: k, movable });
  });
  const dom = out.filter(o => o.movable).map(o => o.key);
  const ord = (lay && lay.order) || [];
  const fm = ord.filter(k => dom.includes(k)).concat(dom.filter(k => !ord.includes(k)));
  const slots = out.map((o, i) => o.movable ? i : -1).filter(i => i >= 0);
  const pos = {};
  fm.forEach((k, j) => { pos[k] = slots[j]; });
  out.forEach((o, i) => {
    const c = (lay && lay.cfg && lay.cfg[o.key]) || {};
    o.w = c.w || 'full'; o.s = c.s || 1; o.h = !!c.h;
    o.rank = o.movable ? pos[o.key] : i;
    const s = o.el.style;
    s.order = String(o.rank * 10); s.flex = '0 0 ' + FLEX_W[o.w]; s.maxWidth = '100%';
    s.zoom = o.s === 1 ? '' : String(o.s);
    s.display = o.h && !edit ? 'none' : ''; s.opacity = o.h && edit ? '0.45' : '';
    s.position = edit && o.movable ? 'relative' : '';
    let host = null;
    Array.from(o.el.children).forEach(ch => { if (ch.classList && ch.classList.contains('arr-host')) host = ch; });
    if (edit && o.movable) { if (!host) { host = document.createElement('div'); host.className = 'arr-host'; o.el.insertBefore(host, o.el.firstChild); } o.host = host; }
    else if (host) host.remove();
  });
  out.fm = fm;
  return out;
}


/* ---------- Цели по силовым ---------- */
const GOAL_MAX = 24;
const rd1 = v => Math.round(v * 10) / 10;
const dayDiff = (a, b) => { const p = s => { const q = s.split('-').map(Number); return Date.UTC(q[0], q[1] - 1, q[2]); }; return Math.round((p(b) - p(a)) / 86400000); };
function normSGoals(a) {
  const out = [], seen = {};
  (Array.isArray(a) ? a : []).slice(0, 60).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const name = String(x.name || '').trim().slice(0, 60);
    const target = num(x.target);
    if (!name || !(target > 0) || target > 1000) return;
    let id = typeof x.id === 'string' && x.id && x.id.length <= 24 ? x.id : uid();
    if (seen[id]) id = uid();
    seen[id] = 1;
    out.push({
      id, name, key: norm(name), kind: x.kind === 'weight' ? 'weight' : 'e1rm', target: rd1(target),
      start: clampN(rd1(num(x.start)), 0, 1000), created: isoDate(x.created) ? x.created : today(), due: isoDate(x.due) ? x.due : '',
      done: x.done === true, doneAt: isoDate(x.doneAt) ? x.doneAt : '',
    });
  });
  return out.slice(0, GOAL_MAX);
}
/* Рабочие подходы упражнения по имени (учитывает разовые замены): точки по датам и лучшие значения за всё время */
function goalPoints(st, key) {
  const names = {};
  allDays(st).forEach(d => d.exercises.forEach(e => { names[e.id] = e.name; }));
  const byDate = {}, best = { e1: 0, wt: 0 };
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), id = p[2], lg = st.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : names[id];
    if (!nm || norm(nm) !== key) return;
    const ws = lg.sets.filter(x => x && x.done && !isWarmupSet(x));
    const sameW = Math.max(0, ...ws.filter(x => num(x.w) > 0).map(x => num(x.w)));
    ws.forEach(s => {
      const wt = num(s.w) || sameW || lastWorkW(st.logs, id), r = num(s.r) || (WEEKS[+p[1] - 1] ? WEEKS[+p[1] - 1].hi : 0);
      if (!(wt > 0 && r > 0)) return;
      const e1 = e1rm(wt, r);
      best.e1 = Math.max(best.e1, e1); best.wt = Math.max(best.wt, wt);
      if (s.d) { const o = byDate[s.d] || { d: s.d, e1: 0, wt: 0 }; o.e1 = Math.max(o.e1, e1); o.wt = Math.max(o.wt, wt); byDate[s.d] = o; }
    });
  });
  return { pts: Object.keys(byDate).sort().map(d => byDate[d]), best };
}
function goalCalc(st, g, T) {
  const f = g.kind === 'weight' ? 'wt' : 'e1';
  const gp = goalPoints(st, g.key);
  let run = 0;
  const rp = gp.pts.map(p => { run = Math.max(run, p[f]); return { d: p.d, v: run, raw: p[f] }; });
  const cur = rd1(Math.max(gp.best[f], run));
  const base = Math.min(g.start || 0, cur);
  const reached = cur >= g.target - 1e-6 && cur > 0;
  const hit = rp.find(p => p.v >= g.target - 1e-6);
  const progress = reached ? 1 : g.target > base ? clampN((cur - base) / (g.target - base), 0, 1) : 0;
  const winStart = addDays(T, -120);
  const inW = rp.filter(p => p.d >= winStart && p.d <= T);
  let slope = 0, hasPace = false;
  if (inW.length >= 3) {
    const first = inW[0], last = inW[inW.length - 1];
    if (dayDiff(first.d, last.d) >= 21) {
      const before = rp.filter(p => p.d < winStart);
      const baseV = before.length ? before[before.length - 1].v : first.v;
      const baseD = before.length ? winStart : first.d;
      slope = Math.max(0, (last.v - baseV) / Math.max(21, dayDiff(baseD, last.d)));
      hasPace = true;
    }
  }
  const slopeWk = slope * 7, remaining = Math.max(0, g.target - cur);
  let forecast = null, far = false;
  if (!reached && hasPace && slope > 1e-9) {
    const days = Math.ceil(remaining / slope);
    if (days <= 1095) forecast = addDays(T, Math.max(1, days)); else far = true;
  }
  const daysLeft = g.due ? dayDiff(T, g.due) : null;
  const needWk = g.due && daysLeft > 0 && !reached ? remaining / daysLeft * 7 : null;
  let status;
  if (reached) status = 'done';
  else if (g.due && g.due < T) status = 'overdue';
  else if (!hasPace) status = 'nodata';
  else if (slope <= 1e-9) status = 'stalled';
  else if (!g.due) status = 'pace';
  else if (forecast && forecast <= g.due) status = 'ontrack';
  else if (needWk != null && slopeWk >= 0.7 * needWk) status = 'close';
  else status = 'behind';
  return { cur, base, progress, reached, reachedAt: hit ? hit.d : '', hasPace, slopeWk, forecast, far, daysLeft, needWk, status, hist: rp.slice(-12).map(p => rd1(p.raw)), sessions: gp.pts.length };
}
const goalCur = (st, key, kind) => rd1(goalPoints(st, key).best[kind === 'weight' ? 'wt' : 'e1']);
function goalExercises(st) {
  const seen = {}, out = [];
  const add = n => { const k = norm(n); if (n && !seen[k]) { seen[k] = 1; out.push(n); } };
  st.program.forEach(d => d.exercises.forEach(e => add(e.name)));
  allDays(st).forEach(d => d.exercises.forEach(e => add(e.name)));
  Object.keys(st.logs).forEach(k => { const lg = st.logs[k]; if (lg && lg.sub && lg.sub.name) add(lg.sub.name); });
  return out;
}
const gDate = s => { if (!s) return ''; try { const [y, m, d] = s.split('-').map(Number); const o = { day: 'numeric', month: 'short' }; if (y !== new Date().getFullYear()) o.year = 'numeric'; return new Date(y, m - 1, d).toLocaleDateString(LOC(), o); } catch (e) { return s; } };
const paceStr = kgWk => fmtN(Math.round((UNIT.sys === 'imperial' ? kgWk * KG_LBS : kgWk) * 10) / 10);
const kindLab = k => k === 'weight' ? i18t("Working weight") : 'e1RM';
function statusLab(s) {
  return s === 'done' ? i18t("Reached") : s === 'ontrack' ? i18t("On track") : s === 'close' ? i18t("Almost on pace") : s === 'behind' ? i18t("Needs a faster pace")
    : s === 'stalled' ? i18t("Progress has stalled") : s === 'overdue' ? i18t("Deadline passed") : s === 'pace' ? i18t("Forecast ready") : i18t("Not enough data");
}
const statusStyle = s => (s === 'done' || s === 'ontrack' || s === 'pace') ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--border-subtle)', color: 'var(--text-secondary)' };
const goalTapStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };


/* ---------- Авто-разгрузка ---------- */
const DL_PCT = 0.85, DL_SETS = 2, DL_MAX = 40;
const DLX = { set: null, ids: null };
function normDeloads(a) {
  const out = [], seen = {};
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const p = typeof x.p === 'string' ? x.p.slice(0, 40) : '', k = typeof x.k === 'string' ? x.k : '';
    if (!p || !/^\d{1,3}\|[1-3]$/.test(k) || seen[p + '|' + k]) return;
    seen[p + '|' + k] = 1;
    out.push({ p, k, at: isoDate(x.at) ? x.at : '' });
  });
  return out.slice(-DL_MAX);
}
const dlKeys = st => { const s = new Set(); (st.deloads || []).forEach(x => { if (x.p === st.progId) s.add(x.k); }); return s; };
const isDl = (st, c, w) => (st.deloads || []).some(x => x.p === st.progId && x.k === c + '|' + w);
const dlW = (st, e, v) => v > 0 && isDl(st, st.cycle, st.week) ? roundStep(v * DL_PCT, e.step) : v;
function sugFor(st, e) {
  if (WEEKS[st.week - 1] && WEEKS[st.week - 1].type === 'deload' && !isDl(st, st.cycle, st.week)) {
    const base = lastWorkW(st.logs, e.id);
    if (!(base > 0)) return null;
    return { cycle: st.cycle, sets: [], hit: false, base, next: roundStep(base * DL_PCT, e.step), reps: WEEKS[st.week - 1].lo, hi: WEEKS[st.week - 1].hi, kind: 'deload', label: i18t("Deload"), why: i18t("Planned deload week: about 15% lighter than your last working weight.") };
  }
  const s = suggestion(st.logs, st.cycle, st.week, e, dlKeys(st));
  if (!s || !isDl(st, st.cycle, st.week)) return s;
  return { ...s, next: roundStep(s.next * DL_PCT, e.step), kind: 'deload', hit: false, label: i18t("Deload"), why: i18t("Deload: about 15% lighter than usual.") };
}
const dlWeekKey = st => st.progId + '|' + st.cycle + '|' + st.week;
function applyDeload(st) {
  const c = st.cycle, w = st.week;
  if (isDl(st, c, w)) return st;
  const logs = { ...st.logs };
  st.program.forEach(d => d.exercises.forEach(e => {
    const key = lk(c, w, e.id), ent = logs[key];
    const sets = ent && Array.isArray(ent.sets) ? ent.sets : defaultSets();
    const doneWork = sets.filter(x => !isWarmupSet(x) && x.done).length;
    let room = Math.max(0, DL_SETS - doneWork);
    const out = [];
    sets.forEach(x => {
      if (isWarmupSet(x) || x.done) out.push(x);
      else if (room > 0) { room -= 1; out.push({ ...x, rir: 3 }); }
    });
    logs[key] = { ...(ent || {}), sets: out };
  }));
  return { ...st, logs, deloads: normDeloads([...(st.deloads || []), { p: st.progId, k: c + '|' + w, at: today() }]), dlSkip: '' };
}
function cancelDeload(st) {
  const c = st.cycle, w = st.week;
  if (!isDl(st, c, w)) return st;
  const logs = { ...st.logs };
  st.program.forEach(d => d.exercises.forEach(e => {
    const key = lk(c, w, e.id), ent = logs[key];
    if (!ent || !Array.isArray(ent.sets)) return;
    const out = ent.sets.map(x => !isWarmupSet(x) && !x.done && x.rir === 3 ? { ...x, rir: 2 } : x);
    while (out.filter(x => !isWarmupSet(x)).length < 4) out.push({ w: '', r: '', rir: 2, done: false, d: null, wu: false });
    logs[key] = { ...ent, sets: out };
  }));
  return { ...st, logs, deloads: (st.deloads || []).filter(x => !(x.p === st.progId && x.k === c + '|' + w)) };
}
/* Сигналы усталости: последние 10 дней против предыдущих 4 недель. Недели разгрузки в сравнения не входят. */
/* Кэш: в одном рендере deloadCheck зовут несколько мест; пересчёт только при изменении данных */
const _dcMemo = { st: null, key: '', val: null };
function deloadCheck(st, T) {
  const key = [T, st.cycle, st.week, st.progId, st.dlSkip, JSON.stringify(PER.w)].join('|');
  const m = _dcMemo;
  if (m.val && m.key === key && m.st && m.st.logs === st.logs && m.st.deloads === st.deloads && m.st.checkins === st.checkins && m.st.notes === st.notes && m.st.programs === st.programs && m.st.program === st.program) return m.val;
  const v = deloadCheck0(st, T);
  m.st = st; m.key = key; m.val = v;
  return v;
}
function deloadCheck0(st, T) {
  const exProg = {}, names = {};
  const reg = (pid, prog) => (prog || []).forEach(d => ((d && d.exercises) || []).forEach(e => { if (!(e.id in exProg)) { exProg[e.id] = pid; names[e.id] = e.name; } }));
  reg(st.progId, st.program);
  Object.keys(st.programs || {}).forEach(pid => reg(pid, st.programs[pid] && st.programs[pid].program));
  const dls = st.deloads || [];
  const recFrom = addDays(T, -9), baseFrom = addDays(T, -37);
  const recSets = [], baseSets = [], trainWk = {}, dlWk = {}, recDays = {}, baseDays = {}, discDays = {};
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = st.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const pid = exProg[id] || st.progId, isD = dls.some(x => x.p === pid && x.k === c + '|' + w) || (pid === st.progId && WEEKS[w - 1] && WEEKS[w - 1].type === 'deload');
    const nm = lg.sub && lg.sub.name ? lg.sub.name : names[id];
    const ws = lg.sets.filter(s => s && s.done && s.d && !isWarmupSet(s));
    if (!ws.length) return;
    const sameW = Math.max(0, ...ws.filter(x => num(x.w) > 0).map(x => num(x.w)));
    let dmax = '';
    ws.forEach(s => {
      if (s.d > dmax) dmax = s.d;
      const mon = mondayOf(s.d);
      if (isD) { dlWk[mon] = 1; return; }
      trainWk[mon] = 1;
      const wt = num(s.w) || sameW || lastWorkW(st.logs, id), rr = num(s.r) || (WEEKS[w - 1] ? WEEKS[w - 1].hi : 0);
      const o = { key: nm ? norm(nm) : id, name: nm || id, e1: wt > 0 && rr > 0 ? e1rm(wt, rr) : 0, rir: typeof s.rir === 'number' ? s.rir : null, rawR: num(s.r), lo: WEEKS[w - 1] ? WEEKS[w - 1].lo : 0, wk: w, d: s.d };
      if (s.d >= recFrom && s.d <= T) { recSets.push(o); recDays[s.d] = 1; }
      else if (s.d >= baseFrom && s.d < recFrom) { baseSets.push(o); baseDays[s.d] = 1; }
    });
    if (lg.discomfort === true && !isD && dmax >= addDays(T, -13) && dmax <= T) discDays[dmax] = 1;
  });
  const enough = Object.keys(baseDays).length >= 3 && Object.keys(recDays).length >= 2;
  const sig = [];
  // 1. e1RM
  const ex = {};
  recSets.forEach(s => { const o = ex[s.key] || (ex[s.key] = { name: s.name, r: 0, b: 0, onlyLight: true }); o.r = Math.max(o.r, s.e1); if (s.wk !== 1) o.onlyLight = false; });
  baseSets.forEach(s => { const o = ex[s.key]; if (o) o.b = Math.max(o.b, s.e1); });
  const cmp = Object.keys(ex).map(k => ex[k]).filter(o => o.r > 0 && o.b > 0 && !o.onlyLight);
  const drops = cmp.filter(o => (o.b - o.r) / o.b >= 0.04).sort((a, b) => (b.b - b.r) / b.b - (a.b - a.r) / a.b);
  if (enough && cmp.length >= 2 && drops.length >= 1) {
    const share = drops.length / cmp.length;
    const lvl = drops.length >= 2 && share >= 0.4 ? 'strong' : share >= 0.25 ? 'watch' : '';
    if (lvl) sig.push({ id: 'e1', lvl, pts: lvl === 'strong' ? 2 : 1, n: drops.length, m: cmp.length, p: Math.round((drops[0].b - drops[0].r) / drops[0].b * 100), names: drops.slice(0, 2).map(o => o.name).join(', ') });
  }
  // 2. запас повторений
  const rirOf = a => { const v = a.filter(s => s.rir != null); return { n: v.length, avg: v.length ? v.reduce((t, s) => t + s.rir, 0) / v.length : 0 }; };
  const rr = rirOf(recSets), rb = rirOf(baseSets);
  if (enough && rr.n >= 6 && rb.n >= 6) {
    const dd = rb.avg - rr.avg;
    const lvl = rr.avg <= 0.7 && dd >= 0.8 ? 'strong' : rr.avg <= 1 && dd >= 0.5 ? 'watch' : '';
    if (lvl) sig.push({ id: 'rir', lvl, pts: lvl === 'strong' ? 2 : 1, a: rd1(rr.avg), b: rd1(rb.avg) });
  }
  // 3. недобор повторений
  const withR = recSets.filter(s => s.rawR > 0 && s.lo > 0);
  if (enough && withR.length >= 8) {
    const share = withR.filter(s => s.rawR < s.lo).length / withR.length;
    const lvl = share >= 0.4 ? 'strong' : share >= 0.25 ? 'watch' : '';
    if (lvl) sig.push({ id: 'miss', lvl, pts: lvl === 'strong' ? 2 : 1, p: Math.round(share * 100) });
  }
  // 4. дискомфорт
  const dn = Object.keys(discDays).length;
  if (dn >= 2) sig.push({ id: 'disc', lvl: dn >= 3 ? 'strong' : 'watch', pts: dn >= 3 ? 3 : 1, n: dn });
  // 5. самочувствие
  const wb = Object.keys(st.checkins || {}).map(k => st.checkins[k]).filter(x => x && x.wellbeing && x.date && x.date >= addDays(T, -13) && x.date <= T).map(x => x.wellbeing);
  if (wb.length >= 2) {
    const avg = wb.reduce((t, x) => t + x, 0) / wb.length;
    const lvl = avg <= 2 ? 'strong' : avg <= 2.5 ? 'watch' : '';
    if (lvl) sig.push({ id: 'well', lvl, pts: lvl === 'strong' ? 2 : 1, a: rd1(avg) });
  }
  // 6. недель подряд
  const mon0 = mondayOf(T);
  let streak = 0, m = mon0;
  for (let i = 0; i < 30; i++) {
    if (dlWk[m]) break;
    if (trainWk[m]) streak += 1;
    else if (m !== mon0) break;
    m = addDays(m, -7);
  }
  if (streak >= 6) sig.push({ id: 'streak', lvl: streak >= 8 ? 'strong' : 'watch', pts: streak >= 8 ? 2 : 1, n: streak });
  const score = sig.reduce((t, s) => t + s.pts, 0);
  const level = score >= 5 ? 'high' : score >= 3 ? 'suggest' : score >= 1 ? 'watch' : 'ok';
  const mine = dls.filter(x => x.p === st.progId);
  const lastAt = mine.map(x => x.at).filter(Boolean).sort().pop() || Object.keys(dlWk).sort().pop() || '';
  const current = isDl(st, st.cycle, st.week);
  const recent = !!lastAt && dayDiff(lastAt, T) < 14 && dayDiff(lastAt, T) >= 0;
  return { level, score, signals: sig, enough, streak, current, lastAt, recent, suppress: current || recent, skipped: st.dlSkip === dlWeekKey(st) };
}
function sigText(s) {
  return s.id === 'e1' ? i18t("e1RM is down in {{n}} of {{m}} exercises (up to −{{p}}%): {{names}}", { n: s.n, m: s.m, p: s.p, names: s.names })
    : s.id === 'rir' ? i18t("Reps in reserve fell: RIR {{a}} vs {{b}} before", { a: fmtN(s.a), b: fmtN(s.b) })
    : s.id === 'miss' ? i18t("{{p}}% of working sets fell short of the target reps", { p: s.p })
    : s.id === 'disc' ? i18t("Discomfort marked on training days in the last 2 weeks: {{n}}", { n: s.n })
    : s.id === 'well' ? i18t("Wellbeing after workouts averages {{a}} out of 5", { a: fmtN(s.a) })
    : i18t("Weeks in a row without a deload: {{n}}", { n: s.n });
}
const levelLab = l => l === 'high' ? i18t("Deload recommended") : l === 'suggest' ? i18t("Consider a deload") : l === 'watch' ? i18t("Keep an eye on it") : i18t("All good");

/* ---------- Библиотека упражнений: описания и подсказки, сборка своих программ ---------- */
const slugOf = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const L = (name, g, eq, step, d, t) => ({ id: slugOf(name), name, g, eq, step, d, t, w: ALT_W[name] || W_FALL[name] || null });
const LIB = [
  L(i18k("Barbell bench press"), "chest", "barbell", 2.5, i18k("The main chest press: chest, front delts and triceps work together."), i18k("Pull the shoulder blades together, keep the feet planted and lower the bar to mid-chest.")),
  L(i18k("Dumbbell bench press"), "chest", "dumbbell", 2.5, i18k("Chest press with a longer range of motion where each arm works on its own."), i18k("Lower until the elbows sit just below the bench, then press up and slightly together.")),
  L(i18k("Seated chest press machine"), "chest", "machine", 2.5, i18k("A stable chest press for safe, hard sets close to failure."), i18k("Set the handles at mid-chest height and don't let the shoulders roll forward.")),
  L(i18k("Dip machine press"), "chest", "machine", 2.5, i18k("Machine press that copies the dip: chest, triceps and front delts."), i18k("Lean slightly forward and press through the palms.")),
  L(i18k("Dips"), "chest", "body", 2.5, i18k("Bodyweight press that loads the lower chest and triceps."), i18k("Lean forward for more chest, stay upright for more triceps.")),
  L(i18k("Pec deck / chest fly"), "chest", "machine", 1.5, i18k("Chest isolation with constant tension."), i18k("Keep a soft bend in the elbows and squeeze for a second at the centre.")),
  L(i18k("Pull-ups"), "back", "body", 2.5, i18k("Vertical pull for lats and biceps; add weight when bodyweight gets easy."), i18k("Start by pulling the shoulders down, then bring the chest to the bar.")),
  L(i18k("Lat pulldown"), "back", "cable", 2.5, i18k("Cable version of the pull-up: lats, upper back and biceps."), i18k("Pull the bar to the upper chest with the elbows down and slightly forward.")),
  L(i18k("Barbell bent-over row"), "back", "barbell", 2.5, i18k("Heavy horizontal pull for the whole back."), i18k("Hinge at the hips, keep the back flat and pull to the lower ribs.")),
  L(i18k("Seated cable row"), "back", "cable", 2.5, i18k("Controlled row for mid-back thickness."), i18k("Don't swing: pull the elbows back and squeeze the shoulder blades.")),
  L(i18k("One-arm dumbbell row"), "back", "dumbbell", 2.5, i18k("One-sided row that evens out strength between the left and right."), i18k("Keep the torso still and pull the dumbbell toward the hip, not the shoulder.")),
  L(i18k("Lever row machine"), "back", "machine", 2.5, i18k("A supported row that loads the back without tiring the lower back."), i18k("Press the chest into the pad and finish every rep with the shoulder blades together.")),
  L(i18k("Back extension"), "back", "body", 2.5, i18k("Strengthens the lower back and glutes."), i18k("Move from the hips and stop in a straight line; don't hyperextend.")),
  L(i18k("Deadlift"), "back", "barbell", 2.5, i18k("The heaviest full-body pull: hamstrings, glutes and back."), i18k("Keep the bar over the mid-foot and push the floor away.")),
  L(i18k("Overhead press"), "shoulders", "barbell", 2.5, i18k("Standing barbell press: shoulders and triceps with a braced core."), i18k("Squeeze the glutes, keep the ribs down and move the head through at the top.")),
  L(i18k("Seated dumbbell press"), "shoulders", "dumbbell", 2.5, i18k("Shoulder press with free arms and back support."), i18k("Press slightly inward and don't let the lower back arch.")),
  L(i18k("Shoulder press machine"), "shoulders", "machine", 2.5, i18k("A guided press that lets you push the shoulders hard and safely."), i18k("Adjust the seat so the handles start at ear level.")),
  L(i18k("Dumbbell lateral raise"), "shoulders", "dumbbell", 1.5, i18k("The main side-delt isolation for wider-looking shoulders."), i18k("Lead with the elbows to shoulder height and don't swing the weight.")),
  L(i18k("Cable lateral raise"), "shoulders", "cable", 1.5, i18k("Side delts with constant tension across the whole range."), i18k("Stand sideways to the stack and keep the wrist below the elbow.")),
  L(i18k("Lateral raise machine"), "shoulders", "machine", 1.5, i18k("Guided side raise that is easy to take to failure."), i18k("Press with the elbows against the pads, not with the hands.")),
  L(i18k("Reverse pec deck"), "shoulders", "machine", 1.5, i18k("Rear delts and upper back, often neglected."), i18k("Use light weight and slow reps; think of spreading the arms apart.")),
  L(i18k("Cable face pull"), "shoulders", "cable", 1.5, i18k("Rear delts and upper back, good for healthy shoulders."), i18k("Pull the rope toward the face and rotate the hands outward.")),
  L(i18k("Dumbbell front raise"), "shoulders", "dumbbell", 1.5, i18k("Isolates the front delts."), i18k("Raise to eye level without leaning back.")),
  L(i18k("Barbell upright row"), "shoulders", "barbell", 2.5, i18k("Side delts and traps in one pull."), i18k("Use a wide grip and stop at chest height to spare the shoulders.")),
  L(i18k("Barbell curl"), "arms", "barbell", 1.5, i18k("The classic mass builder for the biceps."), i18k("Keep the elbows by the sides and lower slowly.")),
  L(i18k("Dumbbell curl"), "arms", "dumbbell", 1.5, i18k("Biceps curl with a free wrist path."), i18k("Rotate the palm up as you curl and avoid swinging.")),
  L(i18k("Hammer curl"), "arms", "dumbbell", 1.5, i18k("Works the biceps and forearms for thicker arms."), i18k("Keep the thumbs up and the elbows still.")),
  L(i18k("Cable curl"), "arms", "cable", 1.5, i18k("Biceps with constant cable tension."), i18k("Stand a step back so the cable pulls even at the bottom.")),
  L(i18k("Skull crusher"), "arms", "barbell", 1.5, i18k("Triceps isolation lying on a bench."), i18k("Keep the upper arms still and lower to the forehead or just behind it.")),
  L(i18k("Cable triceps extension"), "arms", "cable", 1.5, i18k("Triceps pushdown with an easy-to-adjust load."), i18k("Pin the elbows to the ribs and fully straighten the arms.")),
  L(i18k("Reverse-grip extensions"), "arms", "cable", 1.5, i18k("Triceps pushdown with an underhand grip."), i18k("Keep the wrists neutral and stop if the elbows complain.")),
  L(i18k("Close-grip bench press"), "arms", "barbell", 2.5, i18k("Triceps-focused press that still loads the chest."), i18k("Hands about shoulder-width apart, elbows tucked.")),
  L(i18k("Squat"), "legs", "barbell", 2.5, i18k("The king of leg exercises: quads, glutes and the core."), i18k("Knees track over the toes; go deeper only if the back stays neutral.")),
  L(i18k("Front squat"), "legs", "barbell", 2.5, i18k("Upright squat that emphasises the quads."), i18k("Keep the elbows high so the bar doesn't roll forward.")),
  L(i18k("Hack squat"), "legs", "machine", 2.5, i18k("Machine squat with back support that loads the quads."), i18k("Feet lower on the platform for more quads, higher for more glutes.")),
  L(i18k("Leg press"), "legs", "machine", 2.5, i18k("Heavy leg work without loading the spine."), i18k("Don't lock the knees at the top and keep the hips on the seat.")),
  L(i18k("Dumbbell lunges"), "legs", "dumbbell", 2.5, i18k("One-leg work for quads and glutes that also trains balance."), i18k("Take a long step and lower the back knee straight down.")),
  L(i18k("Reverse lunges"), "legs", "dumbbell", 2.5, i18k("A lunge that is kinder to the knees and loads the glutes."), i18k("Step back and keep most of the weight on the front foot.")),
  L(i18k("Leg extension"), "legs", "machine", 2.5, i18k("Quad isolation that is easy to take to failure."), i18k("Pause for a second at the top and control the way down.")),
  L(i18k("Romanian deadlift"), "legs", "barbell", 2.5, i18k("Hip hinge for the hamstrings and glutes."), i18k("Push the hips back, keep the bar close and feel the stretch behind the thighs.")),
  L(i18k("Dumbbell Romanian deadlift"), "legs", "dumbbell", 2.5, i18k("The same hinge with dumbbells, easier to learn."), i18k("Slide the dumbbells along the thighs and keep the back flat.")),
  L(i18k("Lying leg curl"), "legs", "machine", 2.5, i18k("Hamstring isolation on the machine."), i18k("Keep the hips pressed to the pad and don't jerk the weight.")),
  L(i18k("Seated leg curl"), "legs", "machine", 2.5, i18k("Hamstrings worked in a stretched position, good for growth."), i18k("Set the pad just above the heels and pull smoothly.")),
  L(i18k("Glute bridge"), "legs", "barbell", 2.5, i18k("Direct glute work with a short, safe range of motion."), i18k("Tuck the ribs down and squeeze the glutes at the top.")),
  L(i18k("Standing calf raise"), "legs", "machine", 2.5, i18k("The main calf builder with straight legs."), i18k("Use the full range and pause in the bottom stretch.")),
  L(i18k("Seated calf raise"), "legs", "machine", 2.5, i18k("Targets the deeper soleus muscle of the calf."), i18k("Slow reps with a pause at the bottom.")),
  L(i18k("Calf press on leg press"), "legs", "machine", 2.5, i18k("Calf raise on the leg press for heavy loads."), i18k("Keep the knees almost straight and push through the balls of the feet.")),
  L(i18k("Dumbbell calf raise"), "legs", "dumbbell", 2.5, i18k("A calf raise you can do at home or on a step."), i18k("Hold a dumbbell and rise high, pausing at the top.")),
  L(i18k("Crunches"), "core", "body", 2.5, i18k("The basic abs exercise."), i18k("Lift only the shoulder blades and keep the lower back on the floor.")),
  L(i18k("Hanging leg raise"), "core", "body", 2.5, i18k("A hard exercise for the abs and hip flexors."), i18k("Curl the pelvis up instead of swinging the legs.")),
  L(i18k("Plank"), "core", "body", 2.5, i18k("A static hold for the whole core."), i18k("Squeeze the glutes and keep the body in one line.")),
  L(i18k("Cable crunch"), "core", "cable", 2.5, i18k("Weighted abs exercise you can progress."), i18k("Round the spine and bring the elbows toward the knees.")),
  L(i18k("Good morning"), "core", "barbell", 2.5, i18k("A hip hinge for the lower back and hamstrings."), i18k("Use a light weight and keep the back flat.")),
  L(i18k("Incline barbell bench press"), "chest", "barbell", 2.5, i18k("Press on a 30° bench that shifts the work to the upper chest."), i18k("Keep the angle low, about 30°: higher turns it into a shoulder press.")),
  L(i18k("Incline dumbbell press"), "chest", "dumbbell", 2.5, i18k("Upper chest press with a free path for each arm."), i18k("Lower the dumbbells to the sides of the upper chest, elbows about 45° from the body.")),
  L(i18k("Decline bench press"), "chest", "barbell", 2.5, i18k("Press with the head lower than the hips: more lower chest, less shoulder."), i18k("Hook the legs securely and lower the bar to the lower chest.")),
  L(i18k("Smith machine bench press"), "chest", "machine", 2.5, i18k("Bench press on a fixed track: easy to set up and safe without a spotter."), i18k("Place the bench so the bar touches mid-chest.")),
  L(i18k("Incline chest press machine"), "chest", "machine", 2.5, i18k("Stable upper chest press for safe hard sets."), i18k("Keep the shoulder blades on the pad and press up and slightly together.")),
  L(i18k("Dumbbell flyes"), "chest", "dumbbell", 1.5, i18k("Chest isolation with a deep stretch at the bottom."), i18k("Keep a slight bend in the elbows and stop when you feel a stretch, not pain.")),
  L(i18k("Low-to-high cable fly"), "chest", "cable", 1.5, i18k("Cable fly from low pulleys that targets the upper chest."), i18k("Bring the hands up to chin height and squeeze at the top.")),
  L(i18k("Push-ups"), "chest", "body", 2.5, i18k("The classic bodyweight press: works anywhere, add a backpack for load."), i18k("Keep the body in one line and lower the chest close to the floor.")),
  L(i18k("Floor press"), "chest", "barbell", 2.5, i18k("Partial bench press from the floor: strong lockout, kind to the shoulders."), i18k("Let the upper arms touch the floor for a moment, then press.")),
  L(i18k("Chin-ups"), "back", "body", 2.5, i18k("Underhand pull-up with more biceps work."), i18k("Hands shoulder-width apart, pull the chest to the bar.")),
  L(i18k("Neutral-grip pull-ups"), "back", "body", 2.5, i18k("Palms-facing pull-up, the easiest grip on the elbows and shoulders."), i18k("Pull the elbows down to the ribs and avoid swinging.")),
  L(i18k("Assisted pull-up machine"), "back", "machine", 2.5, i18k("Pull-ups with a counterweight: a way to learn them and add reps."), i18k("Less counterweight means more work: reduce it step by step.")),
  L(i18k("Close-grip lat pulldown"), "back", "cable", 2.5, i18k("Pulldown with a V-handle for a longer pull through the lats."), i18k("Lean back slightly and pull the handle to the upper chest.")),
  L(i18k("Straight-arm pulldown"), "back", "cable", 1.5, i18k("Lat isolation without the biceps."), i18k("Keep the arms almost straight and push the bar down to the hips.")),
  L(i18k("T-bar row"), "back", "barbell", 2.5, i18k("Heavy row with a landmine or T-bar for back thickness."), i18k("Keep the back flat and pull the handles to the lower chest.")),
  L(i18k("Chest-supported dumbbell row"), "back", "dumbbell", 2.5, i18k("Row with the chest on an incline bench: no lower back strain, no cheating."), i18k("Let the dumbbells hang, then pull the elbows back and up.")),
  L(i18k("Pendlay row"), "back", "barbell", 2.5, i18k("Explosive row from the floor with the torso parallel to it."), i18k("Return the bar to the floor every rep and reset the back.")),
  L(i18k("Inverted row"), "back", "body", 2.5, i18k("Horizontal bodyweight row under a bar or rings."), i18k("The lower the body, the harder it is: keep it in one straight line.")),
  L(i18k("Rack pull"), "back", "barbell", 2.5, i18k("Partial deadlift from knee height for the upper back and lockout."), i18k("Keep the bar close to the legs and finish with the glutes.")),
  L(i18k("Barbell shrug"), "back", "barbell", 2.5, i18k("Lifts the shoulders straight up for the upper traps."), i18k("Shrug straight up, hold for a second and don't roll the shoulders.")),
  L(i18k("Dumbbell shrug"), "back", "dumbbell", 2.5, i18k("Trap shrugs with dumbbells at the sides for a natural path."), i18k("Let the arms hang loose; the movement is only in the shoulders.")),
  L(i18k("Machine lat pulldown"), "back", "machine", 2.5, i18k("Plate-loaded pulldown with independent arms."), i18k("Start each rep by pulling the shoulders down.")),
  L(i18k("Single-arm cable row"), "back", "cable", 2.5, i18k("One-arm row that lets the lat stretch further."), i18k("Let the shoulder go forward, then pull the elbow past the torso.")),
  L(i18k("Arnold press"), "shoulders", "dumbbell", 2.5, i18k("Dumbbell press with a turn of the palms for a longer range."), i18k("Start palms facing you and turn them out as you press.")),
  L(i18k("Push press"), "shoulders", "barbell", 2.5, i18k("Overhead press helped by a short leg drive: more weight overhead."), i18k("Dip a few centimetres, drive up and press the bar overhead.")),
  L(i18k("Smith machine shoulder press"), "shoulders", "machine", 2.5, i18k("Seated overhead press on a fixed track."), i18k("Set the bench so the bar passes just in front of the face.")),
  L(i18k("Landmine press"), "shoulders", "barbell", 2.5, i18k("Angled press that is easy on the shoulders."), i18k("Press up and forward, keep the ribs down.")),
  L(i18k("Cable front raise"), "shoulders", "cable", 1.5, i18k("Front delt raise with constant cable tension."), i18k("Lift to eye level without swinging.")),
  L(i18k("Cable upright row"), "shoulders", "cable", 1.5, i18k("Upright row on a cable for side delts and traps."), i18k("Lead with the elbows and stop at chest height.")),
  L(i18k("Seated rear delt raise"), "shoulders", "dumbbell", 1.5, i18k("Rear delt raise while seated and bent forward."), i18k("Lead with the elbows and keep the weight light.")),
  L(i18k("Band pull-apart"), "shoulders", "body", 1.5, i18k("Light rear delt and upper back work, good as a warm-up."), i18k("Keep the arms straight and pull the band to the chest.")),
  L(i18k("Lying lateral raise"), "shoulders", "dumbbell", 1.5, i18k("Side delt raise lying on a bench: loads the bottom of the range."), i18k("Raise the dumbbell to just above horizontal.")),
  L(i18k("EZ-bar curl"), "arms", "barbell", 2.5, i18k("Barbell curl with an angled grip that is easier on the wrists."), i18k("Keep the elbows at the sides and don't swing.")),
  L(i18k("Preacher curl"), "arms", "barbell", 1.5, i18k("Strict curl with the arms on a pad."), i18k("Lower almost to straight arms, but stay under control.")),
  L(i18k("Incline dumbbell curl"), "arms", "dumbbell", 1.5, i18k("Curl with the arms behind the body for a deep biceps stretch."), i18k("Let the arms hang straight down at the start.")),
  L(i18k("Concentration curl"), "arms", "dumbbell", 1.5, i18k("One-arm curl with the elbow braced on the thigh."), i18k("Squeeze at the top and lower slowly.")),
  L(i18k("Machine curl"), "arms", "machine", 1.5, i18k("Biceps curl on a machine for safe hard sets."), i18k("Line the elbows up with the machine's pivot.")),
  L(i18k("Reverse curl"), "arms", "barbell", 1.5, i18k("Overhand curl for the brachialis and forearms."), i18k("Keep the wrists straight throughout.")),
  L(i18k("Rope hammer curl"), "arms", "cable", 1.5, i18k("Hammer curl with a rope for constant tension."), i18k("Keep the palms facing each other and the elbows still.")),
  L(i18k("Rope pushdown"), "arms", "cable", 1.5, i18k("Triceps pushdown with a rope; spread the ends at the bottom."), i18k("Pin the elbows to your sides and spread the rope at the bottom.")),
  L(i18k("Overhead dumbbell triceps extension"), "arms", "dumbbell", 1.5, i18k("Overhead extension that stretches the long head of the triceps."), i18k("Keep the elbows pointing up and lower behind the head.")),
  L(i18k("Overhead cable triceps extension"), "arms", "cable", 1.5, i18k("Cable extension facing away from the stack."), i18k("Lean forward slightly and extend the arms fully.")),
  L(i18k("Dumbbell skull crusher"), "arms", "dumbbell", 1.5, i18k("Lying triceps extension with dumbbells for a free path."), i18k("Lower the dumbbells beside the head, elbows still.")),
  L(i18k("Triceps kickback"), "arms", "dumbbell", 1.5, i18k("Light triceps isolation in a bent-over position."), i18k("Keep the upper arm parallel to the floor and straighten fully.")),
  L(i18k("Bench dips"), "arms", "body", 2.5, i18k("Bodyweight triceps exercise with the hands on a bench."), i18k("Keep the back close to the bench and don't go too deep.")),
  L(i18k("Triceps dip machine"), "arms", "machine", 2.5, i18k("Machine dip focused on the triceps."), i18k("Sit upright and press until the arms are straight.")),
  L(i18k("Goblet squat"), "legs", "dumbbell", 2.5, i18k("Squat holding a dumbbell at the chest: easy to learn, good depth."), i18k("Sit between the heels and keep the chest up.")),
  L(i18k("Bulgarian split squat"), "legs", "dumbbell", 2.5, i18k("Single-leg squat with the rear foot on a bench."), i18k("Most weight goes on the front leg; lower straight down.")),
  L(i18k("Walking lunges"), "legs", "dumbbell", 2.5, i18k("Lunges travelling forward for legs and balance."), i18k("Take long steps and lower the back knee close to the floor.")),
  L(i18k("Step-ups"), "legs", "dumbbell", 2.5, i18k("Step up onto a box: one leg at a time."), i18k("Push through the heel of the top leg; don't bounce off the bottom one.")),
  L(i18k("Smith machine squat"), "legs", "machine", 2.5, i18k("Squat on a fixed track with the feet a little forward."), i18k("Place the feet so the knees and toes stay in line.")),
  L(i18k("Box squat"), "legs", "barbell", 2.5, i18k("Squat to a box for consistent depth and hip drive."), i18k("Sit back to the box, pause briefly and stand up without rocking.")),
  L(i18k("Pendulum squat"), "legs", "machine", 2.5, i18k("Machine squat that loads the quads deeply."), i18k("Go as deep as you can with the heels flat.")),
  L(i18k("Belt squat"), "legs", "machine", 2.5, i18k("Squat with the load on a hip belt: no spine loading."), i18k("Keep the torso upright and squat straight down.")),
  L(i18k("Single-leg leg press"), "legs", "machine", 2.5, i18k("Leg press one side at a time to fix imbalances."), i18k("Use about half of your two-leg weight to start.")),
  L(i18k("Sumo deadlift"), "legs", "barbell", 2.5, i18k("Wide-stance deadlift with more hips and quads."), i18k("Push the knees out and keep the chest up.")),
  L(i18k("Trap bar deadlift"), "legs", "barbell", 2.5, i18k("Deadlift with a hex bar: easier to learn, kinder to the back."), i18k("Stand in the centre and push the floor away.")),
  L(i18k("Hip thrust"), "legs", "barbell", 2.5, i18k("The main glute exercise with the shoulders on a bench."), i18k("Tuck the chin and finish with the hips fully locked out.")),
  L(i18k("Cable pull-through"), "legs", "cable", 2.5, i18k("Hip hinge on a cable for glutes and hamstrings."), i18k("Push the hips back, then squeeze the glutes to stand.")),
  L(i18k("Kettlebell swing"), "legs", "dumbbell", 2.5, i18k("Explosive hinge for the hips and conditioning."), i18k("Snap the hips forward; the arms only guide the bell.")),
  L(i18k("Nordic hamstring curl"), "legs", "body", 2.5, i18k("Bodyweight hamstring eccentric that is very effective and hard."), i18k("Lower as slowly as you can and catch yourself with the hands.")),
  L(i18k("Hip abduction machine"), "legs", "machine", 2.5, i18k("Isolation for the side glutes."), i18k("Lean forward slightly to hit the glutes more.")),
  L(i18k("Cable glute kickback"), "legs", "cable", 1.5, i18k("Glute isolation one leg at a time."), i18k("Kick back without arching the lower back.")),
  L(i18k("Single-leg calf raise"), "legs", "dumbbell", 2.5, i18k("Calf raise on one leg for a full range."), i18k("Pause at the bottom stretch and at the top.")),
  L(i18k("Hanging knee raise"), "core", "body", 2.5, i18k("An easier version of the hanging leg raise."), i18k("Curl the pelvis up at the top instead of just lifting the knees.")),
  L(i18k("Captain's chair leg raise"), "core", "body", 2.5, i18k("Leg raise with the forearms on pads."), i18k("Press the back into the pad and lift without swinging.")),
  L(i18k("Reverse crunch"), "core", "body", 2.5, i18k("Crunch that lifts the hips toward the chest."), i18k("Lift the hips off the floor, don't just swing the legs.")),
  L(i18k("Decline crunch"), "core", "body", 2.5, i18k("Crunch on a decline bench; hold a plate to add load."), i18k("Round the spine and don't pull on the neck.")),
  L(i18k("Bicycle crunch"), "core", "body", 2.5, i18k("Twisting crunch for the abs and obliques."), i18k("Move slowly and rotate the shoulder, not just the elbow.")),
  L(i18k("Ab wheel rollout"), "core", "body", 2.5, i18k("Rollout with an ab wheel: a hard core exercise."), i18k("Keep the hips tucked and stop before the lower back sags.")),
  L(i18k("Side plank"), "core", "body", 2.5, i18k("Static hold for the obliques and side of the core."), i18k("Keep the hips high and the body in one line.")),
  L(i18k("Russian twist"), "core", "body", 2.5, i18k("Seated twists for the obliques."), i18k("Turn the shoulders, not just the arms.")),
  L(i18k("Pallof press"), "core", "cable", 1.5, i18k("Anti-rotation press on a cable for core stability."), i18k("Stand side-on to the cable and don't let it turn you.")),
  L(i18k("Dead bug"), "core", "body", 2.5, i18k("Lying core exercise that teaches you to keep the back flat."), i18k("Press the lower back into the floor while extending opposite arm and leg.")),
  L(i18k("Farmer's walk"), "core", "dumbbell", 2.5, i18k("Walking with heavy weights for grip, traps and core."), i18k("Stand tall and take short, steady steps."))
];
const LIB_BY_ID = {};
LIB.forEach(l => { LIB_BY_ID[l.id] = l; });
/* Поиск по библиотеке: русские и английские названия, синонимы и сленг; «ё» = «е» */
const LIB_SYN = {"Barbell bench press": "bench press жим лежа жим лёжа штанга", "Dumbbell bench press": "db bench жим гантелей", "Seated chest press machine": "chest press жим в тренажере", "Dip machine press": "брусья тренажер", "Dips": "брусья отжимания на брусьях", "Pec deck / chest fly": "бабочка butterfly сведения", "Pull-ups": "pullup турник подтягивания", "Lat pulldown": "верхний блок вертикальная тяга pulldown", "Barbell bent-over row": "тяга в наклоне bent over row", "Seated cable row": "горизонтальная тяга нижний блок", "One-arm dumbbell row": "тяга гантели одной рукой db row", "Lever row machine": "рычажная тяга", "Back extension": "гиперэкстензия hyperextension", "Deadlift": "становая dl становая тяга", "Overhead press": "ohp жим стоя армейский military", "Seated dumbbell press": "жим гантелей сидя", "Shoulder press machine": "жим на плечи", "Dumbbell lateral raise": "махи в стороны lateral", "Cable lateral raise": "махи на блоке", "Lateral raise machine": "махи тренажер", "Reverse pec deck": "обратная бабочка задняя дельта rear delt", "Cable face pull": "face pull тяга к лицу", "Dumbbell front raise": "махи перед собой", "Barbell upright row": "тяга к подбородку", "Barbell curl": "бицепс штанга curl", "Dumbbell curl": "бицепс гантели", "Hammer curl": "молотки молот hammer", "Cable curl": "бицепс блок", "Skull crusher": "французский жим skullcrusher", "Cable triceps extension": "трицепс блок pushdown разгибания", "Reverse-grip extensions": "обратный хват трицепс", "Close-grip bench press": "узкий хват cgbp", "Squat": "присед приседания back squat", "Front squat": "фронтальный", "Hack squat": "гакк гак hack", "Leg press": "жим ногами платформа", "Dumbbell lunges": "выпады lunges", "Reverse lunges": "выпады назад", "Leg extension": "разгибания ног квадрицепс", "Romanian deadlift": "rdl румынка румынская", "Dumbbell Romanian deadlift": "rdl гантели румынка", "Lying leg curl": "сгибания ног лежа бицепс бедра", "Seated leg curl": "сгибания ног сидя", "Glute bridge": "ягодичный мост мостик", "Standing calf raise": "икры стоя calf", "Seated calf raise": "икры сидя", "Calf press on leg press": "икры платформа", "Dumbbell calf raise": "икры гантели", "Crunches": "пресс скручивания", "Hanging leg raise": "подъем ног в висе", "Plank": "планка", "Cable crunch": "молитва скручивания на блоке", "Good morning": "гуд морнинг наклоны", "Incline barbell bench press": "Жим штанги на наклонной скамье incline bench верх груди наклонный", "Incline dumbbell press": "Жим гантелей на наклонной скамье incline db наклонный гантели", "Decline bench press": "Жим штанги на скамье с наклоном вниз decline отрицательный наклон низ груди", "Smith machine bench press": "Жим лёжа в Смите smith смит", "Incline chest press machine": "Жим в тренажёре на верх груди incline machine тренажер наклонный", "Dumbbell flyes": "Разведения гантелей лёжа flyes разводка разведения", "Low-to-high cable fly": "Сведения в кроссовере снизу вверх cable fly кроссовер снизу", "Push-ups": "Отжимания от пола pushups push up отжимания", "Floor press": "Жим лёжа с пола floor press пол", "Chin-ups": "Подтягивания обратным хватом chinups подтягивания обратный хват", "Neutral-grip pull-ups": "Подтягивания параллельным хватом neutral grip параллельный хват", "Assisted pull-up machine": "Подтягивания в гравитроне gravitron гравитрон assisted", "Close-grip lat pulldown": "Тяга верхнего блока узким хватом v-bar узкий хват блок", "Straight-arm pulldown": "Пуловер на блоке стоя pullover пуловер прямые руки", "T-bar row": "Тяга Т-грифа t bar т-гриф тбар", "Chest-supported dumbbell row": "Тяга гантелей лёжа на наклонной скамье chest supported seal row лежа", "Pendlay row": "Тяга Пендлея pendlay пендлей", "Inverted row": "Австралийские подтягивания australian австралийские inverted", "Rack pull": "Тяга с плинтов rack pull плинты частичная становая", "Barbell shrug": "Шраги со штангой shrugs шраги трапеция", "Dumbbell shrug": "Шраги с гантелями shrugs шраги трапеция гантели", "Machine lat pulldown": "Тяга сверху в рычажном тренажёре hammer strength рычажный тяга сверху", "Single-arm cable row": "Тяга блока одной рукой one arm cable row одной рукой", "Arnold press": "Жим Арнольда arnold арнольд", "Push press": "Швунг жимовой push press швунг", "Smith machine shoulder press": "Жим сидя в Смите smith shoulder смит жим сидя", "Landmine press": "Жим штанги одной рукой (landmine) landmine лендмайн", "Cable front raise": "Подъём перед собой на блоке front raise перед собой блок", "Cable upright row": "Тяга к подбородку на блоке upright row тяга к подбородку блок", "Seated rear delt raise": "Махи в наклоне сидя rear delt задняя дельта махи в наклоне", "Band pull-apart": "Разведение резины перед собой band pull apart резина", "Lying lateral raise": "Махи лёжа на боку lateral лежа на боку махи", "EZ-bar curl": "Сгибания с EZ-грифом ez curl изогнутый гриф", "Preacher curl": "Сгибания на скамье Скотта preacher скотт scott", "Incline dumbbell curl": "Сгибания гантелей сидя на наклонной скамье incline curl наклонная скамья", "Concentration curl": "Концентрированные сгибания concentration концентрированные", "Machine curl": "Сгибания в тренажёре machine curl тренажер бицепс", "Reverse curl": "Сгибания обратным хватом reverse curl обратный хват", "Rope hammer curl": "Молотковые сгибания на блоке с канатом rope hammer канат молот", "Rope pushdown": "Разгибания на блоке с канатом rope pushdown канат трицепс", "Overhead dumbbell triceps extension": "Французский жим гантели из-за головы overhead extension французский из за головы", "Overhead cable triceps extension": "Разгибания на блоке из-за головы overhead cable из за головы блок", "Dumbbell skull crusher": "Французский жим с гантелями лёжа skull crusher гантели французский", "Triceps kickback": "Разгибание гантели в наклоне kickback разгибание в наклоне", "Bench dips": "Обратные отжимания от скамьи bench dips обратные отжимания", "Triceps dip machine": "Разгибания в тренажёре на трицепс triceps machine тренажер трицепс", "Goblet squat": "Гоблет-присед goblet гоблет", "Bulgarian split squat": "Болгарские выпады bulgarian болгарские сплит", "Walking lunges": "Выпады в ходьбе walking lunges выпады шагами", "Step-ups": "Зашагивания на тумбу step up тумба зашагивания", "Smith machine squat": "Присед в Смите smith squat смит присед", "Box squat": "Присед на ящик box squat ящик", "Pendulum squat": "Присед в маятниковом тренажёре pendulum маятник", "Belt squat": "Присед с поясом belt squat пояс", "Single-leg leg press": "Жим одной ногой single leg press одной ногой", "Sumo deadlift": "Становая тяга сумо sumo сумо", "Trap bar deadlift": "Становая тяга с трэп-грифом trap bar hex трэп гриф", "Hip thrust": "Ягодичный мост со штангой от скамьи hip thrust ягодичный мост скамья", "Cable pull-through": "Протяжка на блоке pull through протяжка", "Kettlebell swing": "Махи гирей kettlebell swing гиря махи", "Nordic hamstring curl": "Нордические сгибания nordic нордические", "Hip abduction machine": "Разведение ног в тренажёре abduction разведение ног", "Cable glute kickback": "Отведение ноги назад на блоке kickback отведение ноги", "Single-leg calf raise": "Подъём на носок на одной ноге single calf одна нога икры", "Hanging knee raise": "Подъём коленей в висе knee raise колени в висе", "Captain's chair leg raise": "Подъём ног на брусьях captain chair брусья ноги", "Reverse crunch": "Обратные скручивания reverse crunch обратные скручивания", "Decline crunch": "Скручивания на наклонной скамье decline crunch наклонная скамья", "Bicycle crunch": "Велосипед bicycle велосипед", "Ab wheel rollout": "Ролик для пресса ab wheel ролик", "Side plank": "Боковая планка side plank боковая планка", "Russian twist": "Русские скручивания russian twist русские скручивания", "Pallof press": "Жим Паллофа pallof паллоф", "Dead bug": "Мёртвый жук dead bug мертвый жук", "Farmer's walk": "Прогулка фермера farmer walk фермер"};
const normQ = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const libHay = l => normQ(i18t(l.name) + ' ' + l.name + ' ' + (LIB_SYN[l.name] || ''));
const libMatch = (l, q) => { const words = normQ(q).split(' ').filter(Boolean); if (!words.length) return true; const h = libHay(l); return words.every(w => h.includes(w)); };
const LIB_MUS = {};
const registerLib = program => { try { (program || []).forEach(d => d.exercises.forEach(e => { const l = e.lib && LIB_BY_ID[e.lib]; if (l && l.w) LIB_MUS[e.id] = l.w; })); } catch (e) {} };
const GROUPS = [['chest', i18k("Chest")], ['back', i18k("Back & lats")], ['shoulders', i18k("Shoulders")], ['arms', i18k("Arms")], ['legs', i18k("Legs & glutes")], ['core', i18k("Core & abs")]];
const EQ_KEYS = { barbell: i18k("Barbell"), dumbbell: i18k("Dumbbells"), machine: i18k("Machine"), cable: i18k("Cable"), body: i18k("Bodyweight") };
const DEF_LIB = { e1: 'barbell-bent-over-row', e2: 'seated-calf-raise', e3: 'reverse-grip-extensions', e4: 'dip-machine-press', e5: 'reverse-pec-deck', e6: 'standing-calf-raise', e7: 'pec-deck-chest-fly', e8: 'squat', e9: 'lateral-raise-machine', e10: 'romanian-deadlift' };
const libFor = e => {
  if (!e) return null;
  if (e.lib && LIB_BY_ID[e.lib]) return LIB_BY_ID[e.lib];
  const nm = String(e.name || '').trim().toLowerCase();
  const hit = nm && LIB.find(l => l.name.toLowerCase() === nm || i18t(l.name).toLowerCase() === nm);
  if (hit) return hit;
  return DEF_LIB[e.id] ? (LIB_BY_ID[DEF_LIB[e.id]] || null) : null;
};
const libMuscles = l => { const w = l.w || {}; return Object.keys(w).filter(m => w[m] >= 60).sort((a, b) => w[b] - w[a]).slice(0, 3).map(m => MUSCLES[m]); };
const customIds = state => { const ids = Object.keys(state.programs || {}).filter(k => k.indexOf('my-') === 0); if (state.progId && String(state.progId).indexOf('my-') === 0 && !ids.includes(state.progId)) ids.push(state.progId); return ids; };
const BK = 'smart-training-diary-builder';
const newDraft = () => ({ name: '', days: [{ id: 'b' + uid(), name: '', ex: [] }], sel: 0 });
const loadDraft = () => {
  try {
    const d = JSON.parse(localStorage.getItem(BK));
    if (d && Array.isArray(d.days) && d.days.length) {
      const days = d.days.slice(0, 7).map(x => ({ id: String((x && x.id) || 'b' + uid()), name: String((x && x.name) || '').slice(0, 40), ex: (Array.isArray(x && x.ex) ? x.ex : []).slice(0, 20).filter(y => y && typeof y === 'object').map(y => ({ k: String(y.k || uid()), lib: LIB_BY_ID[y.lib] ? y.lib : '', name: String(y.name || '').slice(0, 80), step: parseFloat(y.step) > 0 ? parseFloat(y.step) : 2.5 })) }));
      return { name: String(d.name || '').slice(0, 60), days, sel: Math.min(Math.max(0, d.sel | 0), days.length - 1) };
    }
  } catch (e) {}
  return newDraft();
};
const draftProgram = (draft, tag, skipEmpty) => draft.days.filter(d => !skipEmpty || d.ex.length).map((d, di) => ({
  id: tag + '-d' + (di + 1), name: d.name.trim() || i18t("Day {{n}}", { n: di + 1 }),
  exercises: d.ex.map(x => ({ id: tag + '-x' + x.k, name: x.lib ? i18t(LIB_BY_ID[x.lib].name) : (x.name || i18t("New exercise")), step: x.step, note: '', ...(x.lib ? { lib: x.lib } : {}) })),
}));

const tplDayId = (t, di) => t.id + '-d' + (di + 1);
const tplExId = (t, di, i) => t.id + '-e' + (di + 1) + 'x' + (i + 1);
const TPL_MUS = {};
PROG_TPL.forEach(t => t.split.forEach((d, di) => d.ex.forEach((x, i) => { TPL_MUS[tplExId(t, di, i)] = ALT_W[x[0]] || W_FALL[x[0]] || null; })));
const buildTplProgram = t => t.split.map((d, di) => ({ id: tplDayId(t, di), name: i18t(d.name), exercises: d.ex.map((x, i) => { const e = { id: tplExId(t, di, i), name: i18t(x[0]), step: x[1], note: '' }; if (x[2] > 0) e.restSec = x[2]; return e; }) }));
const estMins = program => { const d = (program || []).filter(x => x && x.exercises && x.exercises.length); if (!d.length) return 0; const avg = d.reduce((t, x) => t + x.exercises.length, 0) / d.length; return Math.max(15, Math.round((avg * 12 + 5) / 5) * 5); };
const LVL_KEYS = [i18k("Beginner"), i18k("Intermediate"), i18k("Advanced")];
const GOAL_KEYS = { strength: i18k("Strength"), mass: i18k("Muscle mass"), fat: i18k("Fat loss"), maint: i18k("Maintenance") };
const FOCUS_KEYS = { strength: i18k("Strength"), hypertrophy: i18k("Hypertrophy"), endurance: i18k("Endurance") };
const REC_KEYS = [i18k("Low load"), i18k("Moderate load"), i18k("High load")];
const rngTxt = (r, keys) => r[0] === r[1] ? i18t(keys[r[0]]) : i18t(keys[r[0]]) + ' – ' + i18t(keys[r[1]]);
const listTxt = (arr, map) => arr.map(k => i18t(map[k])).join(' · ');
/* Программы, сохранённые в состоянии: активная в st.program, остальные в st.programs[id] */
const programSets = state => {
  const out = [{ program: Array.isArray(state.program) ? state.program : [], maxCycle: state.maxCycle || state.cycle || 1 }];
  const ps = state.programs && typeof state.programs === 'object' ? state.programs : {};
  Object.keys(ps).forEach(k => { const p = ps[k]; if (p && Array.isArray(p.program)) out.push({ program: p.program, maxCycle: p.maxCycle || p.cycle || 1 }); });
  return out;
};
const allDays = state => { const seen = new Set(), out = []; programSets(state).forEach(ps => ps.program.forEach(d => { if (d && d.id != null && !seen.has(d.id)) { seen.add(d.id); out.push(d); } })); return out; };
function cycleState(state) {
  let any = false;
  try { (state.program || []).forEach(d => d.exercises.forEach(e => weekNums().forEach(w => { const lg = state.logs[lk(state.cycle, w, e.id)]; if (lg && Array.isArray(lg.sets) && lg.sets.some(x => x && x.done)) any = true; }))); } catch (e) {}
  const full = (state.program || []).length > 0 && weekNums().every(w => weekDone(state, state.cycle, w));
  return { started: any, unfinished: any && !full };
}
function switchProgram(state, tid) {
  const cur = state.progId || 'main';
  if (!tid || tid === cur) return state;
  const programs = { ...(state.programs || {}) };
  let nx = programs[tid];
  if (!nx) {
    const t = PROG_TPL.find(x => x.id === tid);
    if (!t) return state;
    const pr = buildTplProgram(t);
    nx = { program: pr, cycle: 1, maxCycle: 1, week: 1, day: pr[0].id, plan: {}, per: null };
  }
  delete programs[tid];
  programs[cur] = { name: state.progName || '', program: state.program, cycle: state.cycle, maxCycle: state.maxCycle, week: state.week, day: state.day, plan: state.plan && typeof state.plan === 'object' ? state.plan : {}, per: state.per || null };
  const day = nx.program.some(d => d.id === nx.day) ? nx.day : nx.program[0].id;
  return { ...state, progId: tid, progName: nx.name || '', programs, program: nx.program, cycle: nx.cycle, maxCycle: nx.maxCycle, week: nx.week, day, plan: nx.plan || {}, per: nx.per || null, mkActive: null };
}
/* Любую программу можно редактировать: активную (st.program) или сохранённую/шаблонную (st.programs[id]) */
function progOf(state, id) {
  const cur = state.progId || 'main';
  if (id === cur) return state.program;
  const sv = state.programs && state.programs[id];
  if (sv && sv.program) return sv.program;
  const t = PROG_TPL.find(x => x.id === id);
  if (t) return buildTplProgram(t);
  if (id === 'main') return defaultState().program;
  return state.program;
}
function editProgState(state, id, fn) {
  const cur = state.progId || 'main';
  if (id === cur) {
    const program = fn(state.program);
    if (!program || !program.length) return state;
    const day = program.some(d => d.id === state.day) ? state.day : program[0].id;
    return { ...state, program, day };
  }
  const programs = { ...(state.programs || {}) };
  const sv = programs[id];
  const base = sv || (() => { const pr = progOf(state, id); return { program: pr, cycle: 1, maxCycle: 1, week: 1, day: pr[0].id, plan: {}, per: null }; })();
  const program = fn(base.program);
  if (!program || !program.length) return state;
  registerLib([...program]);
  programs[id] = { ...base, program, day: program.some(d => d.id === base.day) ? base.day : program[0].id };
  return { ...state, programs };
}
/* Шаблон из каталога изменён пользователем? (сравнение по составу упражнений) */
function tplEdited(state, id) {
  const t = PROG_TPL.find(x => x.id === id);
  if (!t) return false;
  const cur = state.progId || 'main';
  if (id !== cur && !(state.programs && state.programs[id])) return false;
  const sig = pr => pr.map(d => d.name + ':' + d.exercises.map(e => e.id + '=' + e.name).join(',')).join('|');
  return sig(progOf(state, id)) !== sig(buildTplProgram(t));
}
/* Разбор собственной программы: из неё собираются «Преимущества» и «Минусы», поэтому они меняются вместе с программой */
const MAJOR_M = ['chest', 'lats', 'upback', 'fdelt', 'sdelt', 'biceps', 'triceps', 'quads', 'hams'];
const MINOR_M = ['rdelt', 'glutes', 'calves', 'abs', 'lback'];
const PUSH_M = ['chest', 'fdelt', 'sdelt', 'triceps'], PULL_M = ['lats', 'upback', 'rdelt', 'biceps'], LEG_M = ['quads', 'hams', 'glutes', 'calves'];
function analyzeMain(pr, state, mx, exp) {
  const days = pr.length;
  const total = pr.reduce((t, d) => t + d.exercises.length, 0);
  const freq = {}, unmapped = [];
  let push = 0, pull = 0, legs = 0;
  pr.forEach(d => {
    const seen = new Set();
    d.exercises.forEach(e => {
      const w = exWeights(e.id, e.name);
      if (!w) { unmapped.push(e.name); return; }
      Object.keys(w).forEach(m => { if (w[m] >= 60) seen.add(m); });
      const top = Object.keys(w).sort((x, y) => w[y] - w[x])[0];
      if (PUSH_M.includes(top)) push++; else if (PULL_M.includes(top)) pull++; else if (LEG_M.includes(top)) legs++;
    });
    seen.forEach(m => { freq[m] = (freq[m] || 0) + 1; });
  });
  const lim = (arr, n) => arr.length > n ? arr.slice(0, n).join(', ') + '…' : arr.join(', ');
  const nm = ms => lim(ms.map(m => MUSCLES[m]), 4);
  const mins = estMins(pr);
  const maxEx = Math.max(0, ...pr.map(d => d.exercises.length));
  const missing = [...MAJOR_M, ...MINOR_M].filter(m => !freq[m]);
  const missMajor = MAJOR_M.filter(m => !freq[m]);
  const once = MAJOR_M.filter(m => freq[m] === 1);
  const twice = MAJOR_M.filter(m => freq[m] >= 2);
  const emptyDay = pr.find(d => !d.exercises.length);
  const noted = pr.reduce((t, d) => t + d.exercises.filter(e => e.note && String(e.note).trim()).length, 0);
  const done = countWorkouts({ program: pr, maxCycle: mx, logs: state.logs || {} });
  const pros = [], cons = [];
  if (total >= 4 && missMajor.length === 0) pros.push(i18t("Every major muscle group gets direct work"));
  if (days >= 3 && twice.length >= 3) pros.push(i18t("Good frequency: {{list}} train on two or more days a week", { list: nm(twice) }));
  if (push >= 2 && pull >= 2 && Math.max(push, pull) <= Math.min(push, pull) * 1.5) pros.push(i18t("Pushing and pulling are balanced ({{push}} vs {{pull}} exercises)", { push, pull }));
  if (legs >= 3) pros.push(i18t("Legs get solid work: {{e}}", { e: i18p("plural.exercises", legs) }));
  if (days > 0 && days <= 3) pros.push(i18t("Few training days a week ({{n}}): easy to fit in and to recover from", { n: days }));
  else if (days > 0 && total / days <= 4.5) pros.push(i18t("Short sessions: about {{m}} min", { m: mins }));
  if (done > 0) pros.push(i18t("Your history is kept here: {{w}}", { w: i18p("plural.workouts", done) }));
  if (noted > 0) pros.push(i18t("Machine setup notes are saved for: {{e}}", { e: i18p("plural.exercises", noted) }));
  if (!exp) pros.push(i18t("You choose every exercise, so it fits your equipment and preferences"));
  pros.push(i18t("Days, exercises and steps can be edited at any time"));
  if (emptyDay) cons.push(i18t("Day “{{d}}” has no exercises", { d: emptyDay.name }));
  if (missing.length) cons.push(i18t("No direct work for: {{list}}", { list: nm(missing) }));
  if (days >= 3 && once.length >= 2) cons.push(i18t("{{list}} train only once a week", { list: nm(once) }));
  if (total >= 6 && legs / total < 0.25) cons.push(i18t("Legs are under-represented: {{n}} of {{t}} exercises", { n: legs, t: total }));
  if (push + pull >= 4 && push > pull * 1.5) cons.push(i18t("More pushing than pulling ({{push}} vs {{pull}}): add rows or pulldowns to balance the shoulders", { push, pull }));
  else if (push + pull >= 4 && pull > push * 1.5) cons.push(i18t("More pulling than pushing ({{pull}} vs {{push}}): add presses to balance the shoulders", { push, pull }));
  if (maxEx >= 7) cons.push(i18t("The longest day has {{n}} exercises, about {{m}} min", { n: maxEx, m: Math.round((maxEx * 12 + 5) / 5) * 5 }));
  if (days > 0 && days <= 2) cons.push(i18t("Few training days ({{n}}): weekly volume stays small", { n: days }));
  if (days >= 6) cons.push(i18t("Many training days ({{n}}) leave little time to recover", { n: days }));
  if (unmapped.length) cons.push(i18t("Not linked to muscles: {{list}}. The load map skips them.", { list: lim(unmapped, 3) }));
  if (!exp) cons.push(i18t("The split is yours alone and nobody checks it, so review it every few cycles"));
  const dn = lim(pr.map(d => d.name), 6);
  const sig = q => q.map(d => d.exercises.map(e => e.id).join(',')).join('|');
  if (exp && sig(pr) === sig(defaultState().program)) {
    // Авторская программа без правок: вместо автоматических «пробелов» — пояснение автора, почему так задумано
    pros.unshift(i18t("Back and biceps also get pull-ups at home on a doorway bar, which the author considers the best back exercise"));
    cons.length = 0;
    cons.push(i18t("Built around pull-ups at home: without them there is too little pulling and biceps work"));
    cons.push(i18t("Abs, biceps and front delts get no separate exercises on purpose: they work in squats, rows, presses and pull-ups"));
    cons.push(i18t("Minimum exercises by design: if you want more arm or ab work, add one exercise to a day"));
  }
  return {
    pros: pros.slice(0, 4), cons: cons.slice(0, 4),
    about: exp ? i18t("The author's {{n}}-day split with wave periodization: {{days}}. {{e}} in total, about {{m}} min per workout.", { n: days, days: dn, e: i18p("plural.exercises", total), m: mins }) + ' ' + i18t("The author considers pull-ups the best back exercise and does them at home on a doorway pull-up bar. He strongly recommends it to everyone.") : i18t("Your own {{n}}-day split: {{days}}. {{e}} in total, about {{m}} min per workout.", { n: days, days: dn, e: i18p("plural.exercises", total), m: mins }),
    tag: exp ? i18t("{{n}}-day split with wave periodization, {{e}}", { n: days, e: i18p("plural.exercises", total) }) : i18t("Your own {{n}}-day split, {{e}}", { n: days, e: i18p("plural.exercises", total) }),
    lvl: days >= 6 ? [1, 2] : (days <= 3 && total <= 12) ? [0, 1] : [1, 1],
    rec: days >= 6 ? [1, 2] : days >= 5 || maxEx >= 8 ? [1, 2] : days <= 3 ? [0, 1] : [1, 1],
  };
}
/* Единое описание программы для каталога, карточки и сравнения (тексты уже на языке интерфейса) */
function progInfo(id, state) {
  if (id === 'main') {
    const isAct = (state.progId || 'main') === 'main';
    const sv = state.programs && state.programs.main;
    const pr = isAct ? state.program : ((sv && sv.program) || defaultState().program);
    const mx = isAct ? (state.maxCycle || 1) : ((sv && sv.maxCycle) || 1);
    const a = analyzeMain(pr, state, mx, true);
    return { id, main: true, name: i18t("From the author (for the lazy)"), tag: a.tag, about: a.about, days: String(pr.length), mins: estMins(pr), lvl: a.lvl, goals: ['mass', 'strength'], focus: ['hypertrophy', 'strength'], rec: a.rec,
      pros: a.pros, cons: a.cons, split: pr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: true };
  }
  if (String(id).indexOf('my-') === 0) {
    const act = state.progId === id;
    const sv = state.programs && state.programs[id];
    const pr = act ? state.program : (sv && sv.program);
    if (pr) {
      const mx = act ? (state.maxCycle || 1) : ((sv && sv.maxCycle) || 1);
      const a = analyzeMain(pr, state, mx);
      return { id, main: false, custom: true, name: (act ? state.progName : (sv && sv.name)) || i18t("My program"), tag: a.tag, about: a.about, days: String(pr.length), mins: estMins(pr), lvl: a.lvl, goals: ['mass', 'strength'], focus: ['hypertrophy', 'strength'], rec: a.rec,
        pros: a.pros, cons: a.cons, split: pr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: true };
    }
    return progInfo('main', state);
  }
  const t = PROG_TPL.find(x => x.id === id);
  if (!t) return progInfo('main', state);
  const edited = tplEdited(state, id), epr = edited ? progOf(state, id) : null;
  if (edited) return { id, main: false, edited: true, name: i18t(t.name), tag: i18t(t.tag), about: i18t(t.about), days: String(epr.length), mins: estMins(epr), lvl: t.lvl, goals: t.goals, focus: t.focus, rec: t.rec,
    pros: t.pros.map(p => i18t(p)), cons: t.cons.map(p => i18t(p)), split: epr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: false };
  return { id, main: false, name: i18t(t.name), tag: i18t(t.tag), about: i18t(t.about), days: t.days, mins: estMins(buildTplProgram(t)), lvl: t.lvl, goals: t.goals, focus: t.focus, rec: t.rec,
    pros: t.pros.map(p => i18t(p)), cons: t.cons.map(p => i18t(p)), split: t.split.map(d => ({ name: i18t(d.name), ex: d.ex.map(x => i18t(x[0])) })), approx: false };
}

const muscleColor = v => v <= 0 ? 'var(--sil-fill)' : v < 5 ? 'var(--accent-low)' : v <= 12 ? 'var(--accent-mid)' : v <= 18 ? 'var(--accent)' : 'var(--accent-peak)';
const loadLabel = v => v <= 0 ? i18t("Not trained") : v < 5 ? i18t("Low volume, maintenance load") : v <= 12 ? i18t("Optimal volume for growth") : i18t("High load, overtraining risk");
const BODY = 'M100 44 L93 44 C93 50 92 54 91 58 C84 62 72 64 62 68 C52 71 45 78 43 90 C41 104 41 120 40 136 C39 152 36 176 33 196 C32 204 31 212 32 218 C34 224 41 224 42 217 C43 205 47 182 50 162 C52 150 55 138 57 128 C58 140 63 158 68 174 C71 184 72 194 70 204 C68 216 69 228 72 242 C74 262 73 284 74 302 C74 310 76 316 77 324 C77 342 73 356 75 372 C76 382 77 388 78 392 C78 397 74 398 74 398 L94 398 C95 394 95 388 95 384 C95 366 97 346 97 326 C99 304 100 270 100 240 Z';
const BODY_LINE = BODY.replace('M100 44 L93 44', 'M93 44').replace(' Z', '');
const SHAPES = {
  front: [
    ['chest', 'M63 80 C72 75 88 75 99 82 L99 111 C90 117 76 117 68 109 C62 101 60 89 63 80Z', true],
    ['fdelt', 'M57 68 C63 70 66 76 65 84 C64 94 63 102 62 109 L52 109 C52 94 53 80 57 68Z', true],
    ['sdelt', 'M57 68 C48 70 43 80 43 92 C43 101 45 106 48 109 L52 109 C52 94 53 80 57 68Z', true],
    ['biceps', 'M46 113 C50 111 56 111 59 115 C61 129 59 145 56 159 C53 162 46 162 43 158 C41 143 42 125 46 113Z', true],
    ['abs', 'M89 117 C95 115 105 115 111 117 L110 170 C106 183 94 183 90 170Z', false],
    ['quads', 'M75 232 C80 226 94 226 99 232 C100 262 98 290 94 312 C88 318 80 318 76 312 C72 290 72 262 75 232Z', true],
    ['calves', 'M78 332 C84 327 92 327 96 332 C97 352 94 372 91 386 L83 386 C79 372 77 352 78 332Z', true],
  ],
  back: [
    ['upback', 'M100 58 C90 62 80 66 70 72 C76 86 84 104 100 118 C116 104 124 86 130 72 C120 66 110 62 100 58Z', false],
    ['rdelt', 'M57 68 C48 70 43 80 43 92 C43 102 47 108 54 109 C60 103 64 90 62 76 C61 72 59 69 57 68Z', true],
    ['triceps', 'M46 113 C50 111 57 111 59 115 C61 129 59 145 56 161 C53 163 46 163 43 159 C41 143 42 125 46 113Z', true],
    ['lats', 'M66 96 C74 104 84 116 96 126 L96 160 C86 168 76 164 72 152 C68 134 66 114 66 96Z', true],
    ['lback', 'M90 161 C96 159 104 159 110 161 L112 197 C106 203 94 203 88 197Z', false],
    ['glutes', 'M72 205 C70 219 78 237 99 239 L99 203 C90 203 78 199 72 205Z', true],
    ['hams', 'M75 245 C80 241 94 241 99 245 C100 270 98 296 94 314 C88 320 80 320 76 314 C72 296 72 268 75 245Z', true],
    ['calves', 'M78 332 C84 326 92 326 96 332 C98 352 95 372 91 386 L83 386 C78 372 76 352 78 332Z', true],
  ],
};
const FLIP = 'translate(200 0) scale(-1 1)';
function BodyMap({ view, vols, sel, onSel }) {
  return (
    <svg viewBox="0 0 200 400" className="w-full max-w-[220px] mx-auto" role="group" aria-label={view === 'front' ? i18t("Front view") : i18t("Back view")}>
      <defs>
        <filter id="mglow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="bodyg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--bg-card)' }} />
          <stop offset="1" style={{ stopColor: 'var(--bg-app)' }} />
        </linearGradient>
      </defs>
      <g fill="url(#bodyg)">
        <ellipse cx="100" cy="27" rx="14.5" ry="17.5" />
        <path d={BODY} />
        <path d={BODY} transform={FLIP} />
      </g>
      <g fill="none" style={{ stroke: "var(--sil-line)" }} strokeWidth="1" strokeLinejoin="round">
        <ellipse cx="100" cy="27" rx="14.5" ry="17.5" />
        <path d={BODY_LINE} />
        <path d={BODY_LINE} transform={FLIP} />
      </g>
      {SHAPES[view].map(([id, d, mirror]) => {
        const v = vols[id] ? vols[id].v : 0;
        const p = { style: { fill: muscleColor(v), stroke: sel === id ? 'var(--accent-peak)' : (v > 0 ? 'var(--bg-app)' : 'var(--sil-line)') }, strokeWidth: sel === id ? 2.4 : 1, strokeLinejoin: 'round' };
        return (
          <g key={id} role="button" tabIndex={0} aria-label={MUSCLES[id] + ': ' + i18t("{{n}} sets", { n: fmtN(v) }) + (sel === id ? i18t(", selected") : '')} aria-pressed={sel === id} filter={(v > 0 || sel === id) ? 'url(#mglow)' : undefined} onClick={() => onSel(id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(id); } }} style={{ cursor: 'pointer', outline: 'none', opacity: sel && sel !== id ? 0.45 : 1, transition: 'opacity var(--dur) var(--ease)' }}>
            <path d={d} {...p} />
            {mirror && <path d={d} {...p} transform={FLIP} />}
          </g>
        );
      })}
      {view === 'front' && (
        <g style={{ stroke: "var(--bg-app)" }} strokeWidth="1" pointerEvents="none" fill="none">
          <path d="M100 117 L100 178" />
          <path d="M90 134 C96 136 104 136 110 134" />
          <path d="M90 150 C96 152 104 152 110 150" />
          <path d="M91 165 C96 167 104 167 109 165" />
        </g>
      )}
    </svg>
  );
}

const installBus = { ev: null, subs: [] };
try {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBus.ev = e; installBus.subs.forEach(f => f()); });
  window.addEventListener('appinstalled', () => { installBus.ev = null; installBus.subs.forEach(f => f()); });
} catch (e) {}

const BK_KEY = 'smart-training-diary-backup';
const readBk = () => { try { const p = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); if (p && typeof p === 'object') { const at = typeof p.lastBackupAt === 'string' || typeof p.lastBackupAt === 'number' ? new Date(p.lastBackupAt).getTime() : NaN; const c = Number(p.lastBackupWorkoutsCount); if (isFinite(at)) return { at, count: isFinite(c) && c >= 0 ? Math.floor(c) : 0 }; } } catch (e) {} return null; };
const _cwMemo = { logs: null, program: null, programs: null, progId: null, v: 0 };
const countWorkouts = state => {
  const m = _cwMemo;
  const nk = state && state.logs ? Object.keys(state.logs).length : 0;
  if (state && m.logs === state.logs && m.nk === nk && m.program === state.program && m.programs === state.programs && m.progId === state.progId) return m.v;
  const v = countWorkouts0(state);
  if (state) { m.logs = state.logs; m.nk = nk; m.program = state.program; m.programs = state.programs; m.progId = state.progId; m.v = v; }
  return v;
};
const countWorkouts0 = state => {
  let n = 0;
  try {
    programSets(state).forEach(ps => { for (let c = 1; c <= ps.maxCycle; c++) for (let w = 1; w <= PER_MAXW; w++) ps.program.forEach(d => {
      if (!d.exercises.length) return;
      const ok = d.exercises.every(e => { const lg = state.logs[lk(c, w, e.id)]; const ws = ((lg && lg.sets) || []).filter(x => !isWarmupSet(x)); return ws.length > 0 && ws.every(x => x.done); });
      if (ok) n += 1;
    }); });
  } catch (e) {}
  return n;
};

function collectSets(st) {
    const out = [];
    Object.keys(st.logs || {}).forEach(k => {
      if (!st.logs[k] || typeof st.logs[k] !== 'object') return;
      const [c, w, id0] = k.split('|');
      const sub = st.logs[k] && st.logs[k].sub && st.logs[k].sub.name ? st.logs[k].sub : null;
      const id = sub ? 'sub|' + sub.name : id0;
      if (sub) subMus[id] = sub.mus || null;
      const sameW = Math.max(0, ...(Array.isArray(st.logs[k].sets) ? st.logs[k].sets : []).filter(x => x && typeof x === 'object' && !isWarmupSet(x) && x.done && num(x.w) > 0).map(x => num(x.w)));
      let wuSeen = 0;
      (Array.isArray(st.logs[k].sets) ? st.logs[k].sets : []).forEach(s => {
        if (!s || typeof s !== 'object') return;
        const wuF = isWarmupSet(s);
        const wuK = wuF ? wuSeen++ : 0;
        const wt = num(s.w) || (!wuF && s.done ? (sameW || lastWorkW(st.logs, id0)) : (wuF && s.done && (sameW || lastWorkW(st.logs, id0)) ? Math.round((sameW || lastWorkW(st.logs, id0)) * (wuK === 0 ? 0.5 : 0.75) * 2) / 2 : 0)), r = num(s.r) || (!wuF && WEEKS[+w - 1] ? WEEKS[+w - 1].hi : 0);
        if (s.done && ((wt > 0 && r > 0) || (!wuF && wt <= 0))) out.push({ z: wt <= 0, c: +c, w: +w, id, id0, wt, r, rir: s.rir, d: s.d || '', e1: e1rm(wt, r), rest: s.rest > 0 ? s.rest : 0, tr: s.trans > 0 ? s.trans : 0, wd: s.workDuration > 0 ? s.workDuration : 0, wu: wuF });
      });
    });
    return out;
}

/* ---------- Недельный разбор: сводка недели по тренировкам, кардио, самочувствию и телу ---------- */
const exNames = st => { const m = {}; allDays(st).forEach(d => d.exercises.forEach(e => { m[e.id] = e.name; })); return m; };
const sgn = d => (d > 0 ? '+' : d < 0 ? '−' : '') + fmtN(Math.abs(d));
function weekReview(st, mon, T) {
  const end = addDays(mon, 6), pm = addDays(mon, -7), pe = addDays(mon, -1);
  const inR = (d, a, b) => !!d && d >= a && d <= b;
  const sets = collectSets(st), names = exNames(st);
  const nameOf = id => String(id).indexOf('sub|') === 0 ? String(id).slice(4) : (names[id] || i18t("Deleted exercise"));
  const agg = (a, b) => {
    const ws = sets.filter(s => inR(s.d, a, b)), work = ws.filter(s => !s.wu), rirs = work.filter(s => typeof s.rir === 'number');
    return { sets: work.length, ton: Math.round(ws.reduce((t, s) => t + s.wt * s.r, 0)), days: new Set(ws.map(s => s.d)).size, rir: rirs.length ? rirs.reduce((t, s) => t + s.rir, 0) / rirs.length : null };
  };
  const cur = agg(mon, end), prev = agg(pm, pe);
  const best = {}, wkBest = {};
  sets.forEach(s => {
    if (s.wu || s.z || !s.d || !(s.e1 > 0)) return;
    if (s.d < mon) best[s.id] = Math.max(best[s.id] || 0, s.e1);
    else if (s.d <= end) wkBest[s.id] = Math.max(wkBest[s.id] || 0, s.e1);
  });
  const records = Object.keys(wkBest).filter(id => best[id] > 0 && wkBest[id] > best[id] + 0.04).map(id => ({ id, name: nameOf(id), e1: wkBest[id], was: best[id], pct: (wkBest[id] / best[id] - 1) * 100 })).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const cw = completedWorkouts(st), wo = cw.filter(w => inR(w.date, mon, end)), wp = cw.filter(w => inR(w.date, pm, pe));
  const plan = (st.program || []).filter(d => d.exercises && d.exercises.length).length;
  const cks = Object.keys(st.checkins || {}).map(k => st.checkins[k]).filter(x => x && inR(x.date, mon, end));
  const avgOf = f => { const v = cks.map(f).filter(x => x > 0); return v.length ? { a: v.reduce((t, x) => t + x, 0) / v.length, n: v.length } : null; };
  const disc = [];
  Object.keys(st.logs || {}).forEach(k => {
    const lg = st.logs[k];
    if (!lg || !lg.discomfort || !(lg.sets || []).some(s => s && s.done && inR(s.d, mon, end))) return;
    disc.push({ name: lg.sub && lg.sub.name ? lg.sub.name : (names[k.split('|')[2]] || ''), note: typeof lg.sessionNote === 'string' ? lg.sessionNote : '' });
  });
  const g = st.cGoals || normGoals(null), cs = weekStats(st, mon), cp = weekStats(st, pm);
  const notes = {};
  (st.notes || []).forEach(n => { if (n && inR(n.date, mon, end)) notes[n.tag] = (notes[n.tag] || 0) + 1; });
  const lastIn = arr => { const a = (arr || []).filter(x => inR(x.date, mon, end)); return a.length ? a[a.length - 1] : null; };
  const kgN = lastIn(st.body), kgP = (st.body || []).filter(x => x.date < mon).pop() || null;
  const wsN = lastIn((st.girth || []).filter(x => x.waist > 0)), wsP = (st.girth || []).filter(x => x.waist > 0 && x.date < mon).pop() || null;
  const rec = T >= mon && T <= addDays(end, 7) ? deloadCheck(st, T) : null;
  return { mon, end, ended: T > end, isCur: T >= mon && T <= end, plan, wo, wpN: wp.length, cur, prev, records, rating: avgOf(x => x.workoutRating), well: avgOf(x => x.wellbeing), disc, g, cs, cp,
    cardioHit: goalHit(g, cs), notes, kg: kgN ? { now: kgN.kg, was: kgP ? kgP.kg : null } : null, waist: wsN ? { now: wsN.waist, was: wsP ? wsP.waist : null } : null, rec: rec && rec.enough ? rec : null };
}
const reviewHas = r => r.wo.length > 0 || r.cur.sets > 0 || r.cs.n > 0 || !!r.kg || !!r.waist || Object.keys(r.notes).length > 0;
const pctD = (a, b) => b > 0 ? Math.round((a / b - 1) * 100) : null;
function weekFocus(r) {
  const o = [];
  if (r.rec && !r.rec.suppress && (r.rec.level === 'high' || r.rec.level === 'suggest')) o.push(i18t("Fatigue signals are building: consider a deload week (see Recovery)."));
  if (r.ended && r.plan > 0 && r.wo.length + r.wpN > 0 && r.wo.length < r.plan) o.push(i18t("{{n}} of {{m}} planned workouts were done. Pick fixed days for the missing ones.", { n: r.wo.length, m: r.plan }));
  if (r.ended && r.cs.n + r.cp.n > 0 && (r.g.min > 0 || r.g.sessions > 0) && !r.cardioHit) {
    o.push(r.g.min > 0 && r.cs.min < r.g.min ? i18t("Cardio goal missed by {{n}} min: plan the sessions in advance.", { n: r.g.min - r.cs.min }) : i18t("Cardio goal missed: plan the sessions in advance."));
  }
  if (r.disc.length) o.push(i18t("Discomfort was marked ({{names}}): watch the technique and hold off on adding weight there. If pain persists, see a doctor.", { names: r.disc.map(d => d.name).filter(Boolean).join(', ') || '—' }));
  if (r.well && r.well.n >= 2 && r.well.a <= 2.5) o.push(i18t("Wellbeing after workouts averages {{a}} out of 5: check your sleep and rest days.", { a: fmtN(Math.round(r.well.a * 10) / 10) }));
  if (r.records.length && o.length < 3) o.push(i18t("Progression is working: keep the plan and don't rush the weights."));
  if (!o.length) o.push(i18t("No changes needed: keep going to plan."));
  return o.slice(0, 3);
}
function reviewLines(r) {
  const L = [], range = shortDay(r.mon) + ' – ' + shortDay(r.end);
  L.push(i18t("Weekly review") + ': ' + range + (r.ended ? '' : ' (' + i18t("in progress") + ')'));
  if (r.wo.length > 0 || r.cur.sets > 0 || r.wpN > 0) {
    L.push(i18t("Workouts") + ': ' + (r.plan > 0 ? i18t("{{n}} of {{m}}", { n: r.wo.length, m: r.plan }) : String(r.wo.length)));
    const dp = pctD(r.cur.ton, r.prev.ton);
    L.push(i18t("Sets") + ': ' + r.cur.sets + ' · ' + i18t("Volume") + ': ' + fmtKg(r.cur.ton) + ' ' + wLab() + (dp != null ? ' (' + (dp > 0 ? '+' : dp < 0 ? '−' : '') + Math.abs(dp) + '% ' + i18t("vs last week") + ')' : ''));
    if (r.cur.rir != null) L.push(i18t("Average RIR") + ': ' + fmtN(Math.round(r.cur.rir * 10) / 10));
  }
  if (r.records.length) L.push(i18t("New e1RM records") + ': ' + r.records.map(x => x.name + ' ' + fW(x.was) + ' → ' + fW(x.e1) + ' ' + wLab()).join('; '));
  if (r.cs.n > 0 || r.cp.n > 0) L.push(i18t("Cardio") + ': ' + i18t("{{n}} min", { n: r.cs.min }) + ', ' + i18t("sessions: {{n}}", { n: r.cs.n }) + (r.cs.km > 0 ? ', ' + fDist(r.cs.km) + ' ' + dLab() : '') + (r.cs.kcal > 0 ? ', ' + fmtN(r.cs.kcal) + ' ' + i18t("kcal") : '') + ((r.g.min > 0 || r.g.sessions > 0) ? ' · ' + (r.cardioHit ? i18t("goal met") : i18t("goal not met")) : ''));
  if (r.rating) L.push(i18t("Workout rating") + ': ' + fmtN(Math.round(r.rating.a * 10) / 10) + '/5');
  if (r.well) L.push(i18t("Well-being") + ': ' + fmtN(Math.round(r.well.a * 10) / 10) + '/5');
  if (r.disc.length) L.push(i18t("Discomfort") + ': ' + r.disc.map(d => (d.name || '—') + (d.note ? ' (' + d.note + ')' : '')).join('; '));
  if (r.kg) L.push(i18t("Weight") + ': ' + fW(r.kg.now) + ' ' + wLab() + (r.kg.was ? ' (' + sgn(Math.round((r.kg.now - r.kg.was) * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10) + ')' : ''));
  if (r.waist) L.push(i18t("Waist") + ': ' + fmtN(r1(cvId('waist', r.waist.now))) + ' ' + lenLab() + (r.waist.was ? ' (' + sgn(r1(cvId('waist', r.waist.now) - cvId('waist', r.waist.was))) + ')' : ''));
  const nt = Object.keys(r.notes);
  if (nt.length) L.push(i18t("Off-gym") + ': ' + nt.map(t => { const tg = TAGS.find(x => x.id === t); return (tg ? tg.name : t) + ' ×' + r.notes[t]; }).join(', '));
  if (r.rec) L.push(i18t("Recovery") + ': ' + levelLab(r.rec.level));
  if (reviewHas(r)) L.push(i18t("For next week") + ': ' + weekFocus(r).join(' '));
  else L.push(i18t("No entries for this week."));
  return L;
}
function WeeklyReview({ st }) {
  const T = today();
  const [off, setOff] = useState(() => { const m = mondayOf(T); return !reviewHas(weekReview(st, m, T)) && reviewHas(weekReview(st, addDays(m, -7), T)) ? -1 : 0; });
  const mon = addDays(mondayOf(T), off * 7);
  const r = useMemo(() => weekReview(st, mon, T), [st.logs, st.cardio, st.body, st.girth, st.notes, st.checkins, st.program, st.programs, st.cGoals, st.deloads, mon, T]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(reviewLines(r).join('\n')); notify(i18t("Review copied")); } catch (e) { notify(i18t("Couldn't copy")); }
  };
  const tile = (label, v, u, sub) => <div key={label} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[12px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div>{sub ? <div className="text-[11px] t-mut num">{sub}</div> : null}</div>;
  const dp = pctD(r.cur.ton, r.prev.ton), ds = r.prev.sets > 0 ? r.cur.sets - r.prev.sets : null;
  const strong = r.wo.length > 0 || r.cur.sets > 0 || r.wpN > 0, cardio = r.cs.n > 0 || r.cp.n > 0;
  const T1 = r.plan > 0 && r.wo.length <= r.plan ? i18t("{{n}} of {{m}}", { n: r.wo.length, m: r.plan }) : String(r.wo.length);
  const tiles = [];
  if (strong) {
    tiles.push(tile(i18t("Workouts"), T1, '', r.plan > 0 && r.wo.length > r.plan ? i18t("plan: {{n}}, above plan", { n: r.plan }) : r.wpN > 0 ? i18t("last week: {{n}}", { n: r.wpN }) : ''));
    if (cardio) tiles.push(tile(i18t("Volume"), fmtKg(r.cur.ton), wLab(), dp != null ? (dp > 0 ? '+' : dp < 0 ? '−' : '') + Math.abs(dp) + '% ' + i18t("vs last week") : ''));
    else tiles.push(tile(i18t("Sets"), String(r.cur.sets), '', ds != null ? sgn(ds) + ' ' + i18t("vs last week") : ''));
    if (!cardio) tiles.push(tile(i18t("Volume"), fmtKg(r.cur.ton), wLab(), dp != null ? (dp > 0 ? '+' : dp < 0 ? '−' : '') + Math.abs(dp) + '% ' + i18t("vs last week") : ''));
    if (!cardio && r.cur.rir != null) tiles.push(tile(i18t("Average RIR"), fmtN(Math.round(r.cur.rir * 10) / 10), '', ''));
    if (cardio) tiles.push(tile(i18t("Sets"), String(r.cur.sets), '', ds != null ? sgn(ds) + ' ' + i18t("vs last week") : ''));
  }
  if (cardio) {
    const cd = r.cp.min > 0 ? pctD(r.cs.min, r.cp.min) : null;
    tiles.push(tile(i18t("Cardio"), String(r.cs.min), i18t("min"), i18t("sessions: {{n}}", { n: r.cs.n }) + (cd != null ? ' · ' + (cd > 0 ? '+' : cd < 0 ? '−' : '') + Math.abs(cd) + '%' : '')));
    if (!strong || tiles.length < 4) tiles.push(r.cs.km > 0 ? tile(i18t("Distance"), fDist(r.cs.km), dLab(), '') : tile(i18t("Calories"), fmtN(r.cs.kcal), i18t("kcal"), ''));
  }
  const shownTiles = tiles.slice(0, 4);
  const nt = Object.keys(r.notes), focus = reviewHas(r) ? weekFocus(r) : [];
  const sec = (title, children) => <div className="mt-4"><div className="text-[13px] font-semibold t-sec mb-1.5">{title}</div>{children}</div>;
  const arrow = (dir, dis, label) => <button onClick={() => setOff(o => o + dir)} disabled={dis} aria-label={label} className="shrink-0 w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', opacity: dis ? 0.35 : 1 }}><Icon n={dir < 0 ? 'arrowl' : 'arrowr'} size={18} /></button>;
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Weekly review")}</h2>
      <div className="flex items-center gap-2 mt-3">
        {arrow(-1, off <= -52, i18t("Previous week"))}
        <div className="flex-1 min-w-0 text-center"><div className="num text-[15px] font-semibold">{shortDay(r.mon)} – {shortDay(r.end)}</div>{!r.ended && <div className="text-[12px]" style={{ color: 'var(--accent)' }}>{i18t("in progress")}</div>}</div>
        {arrow(1, off >= 0, i18t("Next week"))}
      </div>
      {!reviewHas(r) ? <div className="text-[14px] t-sec py-6 text-center">{i18t("No entries for this week.")}</div> : (
        <>
          {shownTiles.length > 0 && <div className="grid grid-cols-2 gap-2 mt-3">{shownTiles}</div>}
          {r.records.length > 0 && sec(i18t("New e1RM records"), (
            <div className="space-y-1.5">{r.records.map(x => <div key={x.id} className="flex items-baseline justify-between gap-3 text-[14px]"><span className="font-semibold min-w-0 truncate">{x.name}</span><span className="num t-sec shrink-0">{fW(x.was)} → <span style={{ color: 'var(--accent)' }} className="font-semibold">{fW(x.e1)}</span> {wLab()}</span></div>)}</div>
          ))}
          {(r.rating || r.well || r.disc.length > 0) && sec(i18t("How it went"), (
            <div className="space-y-1.5 text-[14px]">
              {r.rating && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Workout rating")}</span><span className="num font-semibold">{fmtN(Math.round(r.rating.a * 10) / 10)}/5</span></div>}
              {r.well && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Well-being")}</span><span className="num font-semibold">{fmtN(Math.round(r.well.a * 10) / 10)}/5</span></div>}
              {r.disc.length > 0 && <div className="flex justify-between gap-3"><span className="t-sec shrink-0">{i18t("Discomfort")}</span><span className="text-end min-w-0" style={{ overflowWrap: 'anywhere' }}>{r.disc.map(d => (d.name || '—') + (d.note ? ' (' + d.note + ')' : '')).join('; ')}</span></div>}
            </div>
          ))}
          {(r.kg || r.waist) && sec(i18t("Body"), (
            <div className="space-y-1.5 text-[14px]">
              {r.kg && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Weight")}</span><span className="num font-semibold">{fW(r.kg.now)} {wLab()}{r.kg.was ? <span className="t-sec font-normal"> · {sgn(Math.round((r.kg.now - r.kg.was) * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10)}</span> : null}</span></div>}
              {r.waist && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Waist")}</span><span className="num font-semibold">{fmtN(r1(cvId('waist', r.waist.now)))} {lenLab()}{r.waist.was ? <span className="t-sec font-normal"> · {sgn(r1(cvId('waist', r.waist.now) - cvId('waist', r.waist.was)))}</span> : null}</span></div>}
            </div>
          ))}
          {(nt.length > 0 || r.rec) && sec(i18t("Recovery"), (
            <div className="flex flex-wrap gap-1.5">
              {nt.map(t => { const tg = TAGS.find(x => x.id === t); return <span key={t} className="num text-[12px] font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-control)] t-sec">{(tg ? tg.name : t) + ' ×' + r.notes[t]}</span>; })}
              {r.rec && <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{levelLab(r.rec.level)}</span>}
            </div>
          ))}
          {focus.length > 0 && sec(i18t("For next week"), <ul className="space-y-2 text-[14px]">{focus.map((f, i) => <li key={i} className="flex gap-2"><span className="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} /><span className="min-w-0">{f}</span></li>)}</ul>)}
          <button onClick={copy} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px] t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>{i18t("Copy review")}</button>
        </>
      )}
    </section>
  );
}

function Acc({ id, title, icon, sum, open, onToggle, children }) {
  const rowRef = useRef(null), colRef = useRef(null), touched = useRef(false), boxRef = useRef(null), prevH = useRef(0);
  useEffect(() => {
    if (!touched.current) return;
    try { const el = open ? colRef.current : rowRef.current; if (el) el.focus({ preventScroll: true }); } catch (e) {}
  }, [open]);
  /* Высота блока плавно меняется между свёрнутым и раскрытым видом — так же, как у остальных раскрывающихся карточек */
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!touched.current || !box || reduceMotion()) return;
    animateHeight(box, prevH.current);
  }, [open]);
  const tog = () => { touched.current = true; try { prevH.current = boxRef.current ? boxRef.current.offsetHeight : 0; } catch (e) {} onToggle(); };
  if (!open) return (
    <section ref={boxRef} className={cardCls + (touched.current ? ' enter' : '')} data-acc={id}>
      <h2><button ref={rowRef} onClick={tog} aria-expanded={false} className="w-full min-h-14 px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        {icon && <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={17} /></span>}
        <span className="flex-1 min-w-0 text-[16px] font-semibold truncate">{title}</span>
        {sum ? <span className="shrink-0 text-[13px] t-sec num truncate" style={{ maxWidth: '42%' }}>{sum}</span> : null}
        <span className="shrink-0 flex t-mut"><Icon n="chevd" size={20} /></span>
      </button></h2>
    </section>
  );
  /* Открытый блок сворачивается нажатием на сам блок (заголовок, текст, пустое место), а не на элементы управления внутри */
  const onBlock = ev => tapClose(ev, tog);
  return (
    <div ref={boxRef} className="enter relative" data-acc={id} onClick={onBlock} style={{ cursor: 'default' }}>
      <button ref={colRef} onClick={tog} aria-expanded={true} aria-label={i18t("Collapse: {{t}}", { t: title })} className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:right-2 focus-visible:top-2 focus-visible:z-10 focus-visible:px-3 focus-visible:h-9 focus-visible:rounded-full focus-visible:bg-[var(--bg-control)] text-[13px] font-semibold">{i18t("Collapse: {{t}}", { t: title })}</button>
      {children}
      <div className="mt-1 h-6 flex items-center justify-center t-mut" aria-hidden="true"><span className="flex" style={{ transform: 'rotate(180deg)' }}><Icon n="chevd" size={16} /></span></div>
    </div>
  );
}

/* ---------- Мотивация: рекорды, серия недель, итоги месяца ---------- */
const bestE1Before = (logs, exId, skipKey) => {
  let b = 0;
  Object.keys(logs || {}).forEach(k => {
    if (k === skipKey || k.split('|')[2] !== exId) return;
    ((logs[k] && logs[k].sets) || []).forEach(x => { if (x && x.done && !isWarmupSet(x)) { const w = num(x.w), r = num(x.r); if (w > 0 && r > 0) b = Math.max(b, e1rm(w, r)); } });
  });
  return b;
};
const _wsMemo = { st: null, t: '', v: null };
function weekStreak(state, today0) {
  const m = _wsMemo, t = today0 || '';
  const n = countWorkouts(state);
  if (m.v && m.t === t && m.n === n && m.st && m.st.program === state.program && m.st.per === state.per && m.st.progId === state.progId) return m.v;
  const v = weekStreak0(state, today0); m.st = state; m.t = t; m.n = n; m.v = v; return v;
}
function weekStreak0(state, today0) {
  const plan = (state.program || []).filter(d => d.exercises && d.exercises.length).length;
  if (!plan) return { n: 0, curMet: false, cur: 0, plan: 0 };
  const per = {};
  completedWorkouts(state).forEach(w => { if (w.date) { const m = mondayOf(w.date); per[m] = (per[m] || 0) + 1; } });
  const T = today0 || today();
  let m = mondayOf(T);
  const cur = per[m] || 0, curMet = cur >= plan;
  if (!curMet) m = addDays(m, -7);
  let n = 0;
  while ((per[m] || 0) >= plan && n < 520) { n++; m = addDays(m, -7); }
  return { n, curMet, cur, plan };
}
function monthStats(state, ym) {
  const inM = d => typeof d === 'string' && d.slice(0, 7) === ym;
  const wo = completedWorkouts(state).filter(w => inM(w.date));
  const names = {};
  (state.program || []).forEach(d => d.exercises.forEach(e => { names[e.id] = e.name; }));
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; ((v && v.program) || []).forEach(d => d.exercises.forEach(e => { if (!names[e.id]) names[e.id] = e.name; })); });
  const inside = {}, top = {}, all = [];
  let sets = 0, ton = 0;
  Object.keys(state.logs || {}).forEach(k => {
    const id = k.split('|')[2];
    ((state.logs[k] && state.logs[k].sets) || []).forEach(x => {
      if (!x || !x.done || !x.d) return;
      const w = num(x.w), r = num(x.r);
      if (inM(x.d)) { ton += w * r; if (!isWarmupSet(x)) sets++; }
      if (inM(x.d) && !isWarmupSet(x) && w > 0 && r > 0) { const b = top[id]; if (!b || w > b.w || (w === b.w && r > b.r)) top[id] = { w, r }; }
      if (isWarmupSet(x) || !(w > 0 && r > 0)) return;
      all.push({ id, d: x.d, e: e1rm(w, r) });
    });
  });
  /* рекорд месяца: подход этого месяца превзошёл всё, что было раньше по этому упражнению (первая тренировка упражнения не в счёт) */
  all.sort((p1, p2) => (p1.d < p2.d ? -1 : p1.d > p2.d ? 1 : 0));
  const run = {}, first = {};
  all.forEach(x => {
    if (!first[x.id]) first[x.id] = x.d;
    const prev = run[x.id] || 0;
    if (inM(x.d) && x.d > first[x.id] && prev > 0 && x.e > prev + 0.01) {
      if (!inside[x.id]) inside[x.id] = { base: prev, e: x.e }; else inside[x.id].e = Math.max(inside[x.id].e, x.e);
    }
    if (x.e > prev) run[x.id] = x.e;
  });
  const prs = Object.keys(inside).map(id => ({ id, name: names[id] || (String(id).indexOf('sub|') === 0 ? String(id).slice(4) : id), e: inside[id].e, gain: inside[id].e - inside[id].base })).sort((a, b) => b.gain - a.gain);
  const cmin = (state.cardio || []).filter(c => inM(c.date)).reduce((t, c) => t + num(c.min), 0);
  const nm = id => names[id] || (String(id).indexOf('sub|') === 0 ? String(id).slice(4) : id);
  const best = Object.keys(top).map(id => ({ id, name: nm(id), w: top[id].w, r: top[id].r })).sort((a, b) => b.w - a.w);
  return { workouts: wo.length, sets, ton, prs, cardioMin: cmin, best };
}
const monthTitle = ym => { try { const [y, m] = ym.split('-').map(Number); const t = new Date(y, m - 1, 1).toLocaleDateString(LOC(), { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return ym; } };
const monthPicks = (ms, pick) => {
  const chosen = (Array.isArray(pick) ? pick : []).map(id => ms.best.find(b => b.id === id)).filter(Boolean);
  if (chosen.length) return chosen.slice(0, 3);
  return ms.best.slice(0, 3);
};
async function drawMonthCard(ms, ym, picks) {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const css = n => { try { return window.getComputedStyle(document.documentElement).getPropertyValue(n).trim(); } catch (e) { return ''; } };
  const acc = css('--accent') || '#b69df8';
  const ff = '"Inter", -apple-system, "Segoe UI", Roboto, sans-serif';
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
  g.fillStyle = '#09090b'; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 900);
  rg.addColorStop(0, acc + '66'); rg.addColorStop(1, 'rgba(9,9,11,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.fillStyle = acc; g.font = '600 34px ' + ff; g.fillText(i18t("Month summary").toUpperCase(), 80, 140);
  g.fillStyle = '#f5f3fa'; g.font = '800 84px ' + ff; g.fillText(monthTitle(ym), 80, 240);
  const tiles = [[String(ms.workouts), i18t("Workouts")], [String(ms.sets), i18t("Sets")], [fmtKg(ms.ton) + ' ' + wLab(), i18t("Volume")], [ms.cardioMin ? String(Math.round(ms.cardioMin)) + ' ' + i18t("min") : String(ms.prs.length), ms.cardioMin ? i18t("Cardio") : i18t("Records")]];
  tiles.forEach(([v, l], i) => {
    const x = 80 + (i % 2) * 470, y = 320 + Math.floor(i / 2) * 250;
    g.fillStyle = 'rgba(255,255,255,0.06)';
    if (g.roundRect) { g.beginPath(); g.roundRect(x, y, 450, 220, 36); g.fill(); } else g.fillRect(x, y, 450, 220);
    g.fillStyle = 'rgba(245,243,250,0.7)'; g.font = '500 32px ' + ff; g.fillText(l, x + 40, y + 70);
    g.fillStyle = '#f5f3fa'; g.font = '800 72px ' + ff; g.fillText(v, x + 40, y + 160, 380);
  });
  let y = 850;
  const fit = (t, mw) => { let x = t; while (g.measureText(x).width > mw && x.length > 4) x = x.slice(0, -2); return x === t ? t : x + '…'; };
  if (picks && picks.length) {
    g.fillStyle = '#f5f3fa'; g.font = '700 40px ' + ff; g.fillText(i18t("Best weights"), 80, y);
    picks.forEach((p, i) => {
      const yy = y + 76 + i * 74;
      g.fillStyle = 'rgba(255,255,255,0.06)';
      if (g.roundRect) { g.beginPath(); g.roundRect(80, yy - 50, W - 160, 64, 20); g.fill(); }
      const val = fW(p.w) + ' ' + wLab() + ' / ' + i18p("plural.reps", p.r);
      g.font = '800 34px ' + ff; const vw = g.measureText(val).width;
      g.fillStyle = 'rgba(245,243,250,0.9)'; g.font = '600 32px ' + ff; g.fillText(fit(p.name, Math.max(200, W - 216 - vw - 28)), 108, yy - 6);
      g.fillStyle = acc; g.font = '800 34px ' + ff; g.textAlign = 'right'; g.fillText(val, W - 108, yy - 6); g.textAlign = 'left';
    });
    y += 76 + picks.length * 74 + 30;
  }
  const prs = ms.prs.slice(0, picks && picks.length ? 2 : 4);
  if (y + 70 < H - 140 && (prs.length || !(picks && picks.length))) {
  g.fillStyle = '#f5f3fa'; g.font = '700 40px ' + ff;
  g.fillText(ms.prs.length ? i18t("New records") : i18t("Consistency is the record this month"), 80, y);
  g.font = '500 34px ' + ff;
  prs.forEach((p, i) => {
    const yy = y + 70 + i * 62;
    if (yy > H - 140) return;
    g.fillStyle = 'rgba(245,243,250,0.85)';
    let nm = p.name; while (g.measureText(nm).width > 640 && nm.length > 4) nm = nm.slice(0, -2);
    if (nm !== p.name) nm += '…';
    g.fillText(nm, 80, yy);
    g.fillStyle = acc; g.textAlign = 'right'; g.fillText('+' + fW(p.gain) + ' ' + wLab(), W - 80, yy); g.textAlign = 'left';
  });
  }
  g.fillStyle = 'rgba(245,243,250,0.55)'; g.font = '600 30px ' + ff; g.fillText("GymOtrYAd", 80, H - 80);
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}
function MonthCard({ st, setSt }) {
  const T = today();
  const thisYm = T.slice(0, 7);
  const prevYm = addDays(thisYm + '-01', -1).slice(0, 7);
  const [ym, setYm] = useState(Number(T.slice(8)) <= 5 ? prevYm : thisYm);
  const ms = useMemo(() => monthStats(st, ym), [st, ym]);
  const pick = Array.isArray(st.monthPick) ? st.monthPick : null;
  const picks = monthPicks(ms, pick);
  const [choose, setChoose] = useState(false);
  const toggle = id => setSt(p => {
    const cur = Array.isArray(p.monthPick) && p.monthPick.length ? p.monthPick.filter(x => ms.best.some(b => b.id === x)) : monthPicks(ms, null).map(b => b.id);
    if (cur.includes(id)) return { ...p, monthPick: cur.filter(x => x !== id) };
    if (cur.length >= 3) { notify(i18t("You can pick up to 3 exercises")); return p; }
    return { ...p, monthPick: [...cur, id] };
  });
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) {}
    return () => { off = true; };
  }, []);
  const share = async () => {
    setBusy(true); setMsg('');
    try {
      const blob = await drawMonthCard(ms, ym, picks);
      const name = 'training-' + ym + '.png';
      if (dl) { try { await dl.save({ filename: name, data: blob }); setMsg(i18t("Image saved")); setBusy(false); return; } catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); setBusy(false); return; } } }
      try {
        const file = new window.File([blob], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: i18t("Month summary") }); setBusy(false); return; }
      } catch (e) { if (e && e.name === 'AbortError') { setBusy(false); return; } }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg(i18t("Image saved"));
    } catch (e) { setMsg(i18t("Couldn't create the image here")); }
    setBusy(false);
  };
  const tiles = [[i18t("Workouts"), String(ms.workouts)], [i18t("Sets"), String(ms.sets)], [i18t("Volume"), fmtKg(ms.ton) + ' ' + wLab()], [i18t("Records"), String(ms.prs.length)]];
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[17px] font-semibold min-w-0">{i18t("Month summary")}</h2>
        <div className="seg p-0.5 flex gap-0.5 ms-auto" role="radiogroup" aria-label={i18t("Month")}>
          {[[prevYm, monthTitle(prevYm).split(' ')[0]], [thisYm, monthTitle(thisYm).split(' ')[0]]].map(([k, l]) => <button key={k} role="radio" aria-checked={ym === k} onClick={() => setYm(k)} className={'h-8 px-3 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (ym === k ? 'seg-on' : 't-sec')} style={tapStyle}>{l}</button>)}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        {tiles.map(([l, v]) => <div key={l} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3"><div className="text-[12px] t-sec">{l}</div><div className="num text-[22px] font-bold mt-0.5">{v}</div></div>)}
      </div>
      {ms.best.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold">{i18t("Best weights")}</h3>
            <button onClick={() => setChoose(o => !o)} aria-expanded={choose} className="h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, background: choose ? 'var(--accent-soft)' : 'var(--bg-control)', color: choose ? 'var(--accent)' : 'var(--text-secondary)' }}>{choose ? i18t("Done") : i18t("Choose exercises")}</button>
          </div>
          {!choose && (
            <div className="mt-2 space-y-1.5">
              {picks.map(p => (
                <div key={p.id} className="flex flex-col gap-0.5 py-2 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
                  <span className="min-w-0 truncate text-[14px] font-medium">{p.name}</span>
                  <span className="num text-[15px] font-bold" style={{ color: 'var(--accent)' }}>{fW(p.w)} {wLab()} / {i18p("plural.reps", p.r)}</span>
                </div>
              ))}
              {!picks.length && <div className="text-[13px] t-sec">{i18t("Pick up to three exercises to show here and on the image.")}</div>}
            </div>
          )}
          {choose && (
            <div className="mt-2 space-y-1.5" role="group" aria-label={i18t("Choose exercises")}>
              <div className="text-[12px] t-sec">{i18t("Up to 3. Only exercises done this month are listed.")}</div>
              {ms.best.map(b => {
                const on = picks.some(p => p.id === b.id);
                return (
                  <button key={b.id} role="checkbox" aria-checked={on} onClick={() => toggle(b.id)} className="w-full h-11 px-3 rounded-[var(--radius-control)] flex items-center gap-3 text-start" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'transparent') }}>
                    <span className="shrink-0 w-5 h-5 rounded-md flex items-center justify-center" style={{ background: on ? 'var(--accent)' : 'transparent', border: on ? 'none' : '2px solid var(--border-subtle)', color: 'var(--on-accent)' }}>{on && <Icon n="check" size={12} sw={3} />}</span>
                    <span className="flex-1 min-w-0 truncate text-[14px]">{b.name}</span>
                    <span className="num shrink-0 text-[13px] t-sec">{fW(b.w)} {wLab()} / {b.r}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
      {ms.prs.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {ms.prs.slice(0, 3).map(p => <div key={p.id} className="flex items-baseline justify-between gap-3 text-[14px]"><span className="min-w-0 truncate">{p.name}</span><span className="num font-semibold shrink-0" style={{ color: 'var(--accent)' }}>+{fW(p.gain)} {wLab()}</span></div>)}
        </div>
      )}
      <button onClick={share} disabled={busy || !(ms.workouts || ms.cardioMin)} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="upload" size={17} />{i18t("Share as image")}</button>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </section>
  );
}

/* Пустые экраны: бледный предпросмотр того, что появится, и одно действие */
const navBus = { go: null };
/* Повторное нажатие на активную вкладку: сначала к началу текущего раздела (тренировки, блока, дня), затем в самый верх */
function smartTop() {
  try {
    const y = window.scrollY || 0;
    if (y < 4) return;
    const main = document.getElementById('main');
    if (!main) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    let els = [...main.querySelectorAll('[data-sec]')];
    if (!els.length) els = [...main.querySelectorAll('section')].filter(e => !(e.parentElement && e.parentElement.closest('section')));
    const off = 12;
    let target = null;
    els.forEach(e => { const top = e.getBoundingClientRect().top + y; if (top <= y + off + 2 && (target === null || top > target)) target = top; });
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = top => window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    if (target !== null && y - (target - off) > 24) go(target - off); else go(0);
  } catch (e) { try { window.scrollTo(0, 0); } catch (x) {} }
}
function Ghost({ kind }) {
  const c = 'var(--accent)', m = 'var(--text-muted)';
  if (kind === 'trend') return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[20, 45, 70].map(y => <line key={y} x1="0" x2="240" y1={y} y2={y} stroke={m} strokeWidth="1" opacity=".25" />)}
      <path d="M6 30 C40 34 60 28 90 42 S150 52 180 58 S220 66 234 70" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      {[[6, 26], [48, 36], [92, 40], [130, 50], [176, 56], [234, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={c} opacity=".35" />)}
    </svg>
  );
  if (kind === 'bars') return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[28, 40, 34, 52, 46, 62, 58, 74].map((h, i) => <rect key={i} x={8 + i * 29} y={86 - h} width="20" height={h} rx="5" fill={c} opacity={0.18 + i * 0.06} />)}
    </svg>
  );
  return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[8, 38, 68].map((y, i) => <g key={y} opacity={0.5 - i * 0.12}><rect x="0" y={y} width="240" height="22" rx="8" fill={m} opacity=".25" /><rect x="10" y={y + 7} width={90 - i * 14} height="8" rx="4" fill={c} opacity=".6" /><rect x="190" y={y + 7} width="38" height="8" rx="4" fill={m} opacity=".6" /></g>)}
    </svg>
  );
}
function EmptyState({ icon, ghost, title, text, action, onAction, card }) {
  const body = (
    <div className="text-center py-2">
      {ghost && <div className="px-2 mb-4" style={{ maskImage: 'linear-gradient(180deg,#000 55%,transparent)', WebkitMaskImage: 'linear-gradient(180deg,#000 55%,transparent)' }}><Ghost kind={ghost} /></div>}
      {!ghost && icon && <span className="mx-auto mb-3 w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={22} /></span>}
      <div className="text-[16px] font-semibold">{title}</div>
      {text && <p className="text-[14px] t-sec mt-1 leading-snug max-w-[320px] mx-auto">{text}</p>}
      {action && <button onClick={onAction} className="mt-4 h-11 px-5 rounded-full text-[15px] font-semibold inline-flex items-center gap-2" style={btnPri}>{action}</button>}
    </div>
  );
  return card ? <section className={cardCls + " p-5"}>{body}</section> : body;
}

function StatsTab({ st, setSt }) {
  const [seg, setSegRaw] = useState(() => {
    try { const v = localStorage.getItem('diary-an-seg'); return v === 'body' || v === 'cardio' ? v : 'str'; } catch (e) { return 'str'; }
  });
  const setSeg = v => { setSegRaw(v); try { localStorage.setItem('diary-an-seg', v); } catch (e) {} };
  const segTabs = [['str', i18t("Strength")], ['body', i18t("Body")], ['cardio', i18t("Cardio")]];
  const [openA, setOpenA] = useState(() => { try { const a = JSON.parse(localStorage.getItem('diary-an-open') || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 20) : []; } catch (e) { return []; } });
  const isOpenA = k => Array.isArray(openA) && openA.includes(k);
  const togA = k => setOpenA(o => { o = Array.isArray(o) ? o : []; const n = o.includes(k) ? o.filter(x => x !== k) : [...o, k]; try { localStorage.setItem('diary-an-open', JSON.stringify(n)); } catch (e) {} return n; });
  const PRO_A = ['month', 'map', 'bal', 'rec', 'goals', 'cal', 'cyc', 'ai'];
  const A = (k, title, icon, sum, node) => (isSimple(st) && PRO_A.includes(k)) ? null : <Acc key={k} id={k} title={title} icon={icon} sum={sum} open={isOpenA(k)} onToggle={() => togA(k)}>{node}</Acc>;
  const [histK, setHistK] = useState(null);
  const [histAll, setHistAll] = useState(false);
  const wlist = useMemo(() => completedWorkouts(st), [st]);
  const [bk, setBk] = useState(readBk);
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  useEffect(() => {
    const f = () => setCanInstall(!!installBus.ev);
    installBus.subs.push(f); f();
    return () => { installBus.subs = installBus.subs.filter(x => x !== f); };
  }, []);
  const doInstall = async () => {
    const ev = installBus.ev;
    if (!ev) return;
    try { await ev.prompt(); await ev.userChoice; } catch (e) {}
    installBus.ev = null; setCanInstall(false);
  };
  const workoutsDone = useMemo(() => countWorkouts(st), [st]);
  const markBackup = () => {
    const at = Date.now(), count = countWorkouts(st);
    setBk({ at, count });
    try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) {}
  };
  const bkDays = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const bkAdded = bk ? Math.max(0, workoutsDone - bk.count) : workoutsDone;
  const bkDue = bk ? (bkDays >= 14 || bkAdded >= 5) : workoutsDone >= 3;
  const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 15) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
  const bkLine = !bk ? i18t("No backup saved yet")
    : i18t("Last backup: {{d}} · {{ago}}", { d: new Date(bk.at).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }), ago: bkDays === 0 ? i18t("today") : i18p("plural.daysAgo", bkDays) });
  const bkHint = !bkDue ? '' : !bk ? i18p("plural.hintDone", workoutsDone)
    : bkDays >= 14 ? i18t("More than two weeks have passed: update your backup.") : i18p("plural.hintAdded", bkAdded);
  const [selM, setSelM] = useState(null);
  const [mView, setMView] = useState(null);
  const [prOpen, setPrOpen] = useState(false);
  const [dl, setDl] = useState(null);
  const setBkMsg = m => { if (m) notify(m); };
  const [bkText, setBkText] = useState('');
  const [pending, setPending] = useState(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteVal, setPasteVal] = useState('');
  const fileRef = useRef(null);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) {}
    return () => { off = true; };
  }, []);
  const [period, setPeriod] = useState('week');
  const [chartEx, setChartEx] = useState(null);
  const [report, setReport] = useState('');
  const setMsg = m => { if (m) notify(m); };
  const taRef = useRef(null);
  const T = today();

  const exMap = useMemo(() => { const m = {}; allDays(st).forEach(d => d.exercises.forEach(e => { const rn = ssRunOf(d.exercises, e.id); m[e.id] = { name: e.name, day: d.name, note: e.note || '', ss: rn ? rn.filter(x => x.id !== e.id).map(x => x.name).join(' + ') : '' }; })); return m; }, [st.program, st.programs]);
  const exName = id => (exMap[id] ? exMap[id].name : String(id).indexOf('sub|') === 0 ? String(id).slice(4) : i18t("Deleted exercise"));
  const all = useMemo(() => collectSets(st), [st.logs]);

  const inRange = d => period === 'day' ? d === T : period === 'week' ? (d >= addDays(T, -6) && d <= T) : (d >= addDays(T, -29) && d <= T);
  const otherIds = new Set(); { const mine = new Set(st.program.flatMap(d => d.exercises.map(e => e.id))); allDays(st).forEach(d => d.exercises.forEach(e => { if (!mine.has(e.id)) otherIds.add(e.id); })); }
  const scope = all.filter(s => period === 'cycle' ? (s.c === st.cycle && !otherIds.has(s.id0)) : (s.d && inRange(s.d)));
  const ton = a => a.reduce((t, s) => t + s.wt * s.r, 0);
  const tonnage = ton(scope.filter(s => !s.wu));
  const wuTon = ton(scope.filter(s => s.wu));
  const work = scope.filter(s => !s.wu);
  const best = work.length ? Math.max(...work.map(s => s.e1)) : 0;
  const rirW = work.filter(s => typeof s.rir === 'number');
  const avgRir = rirW.length ? rirW.reduce((t, s) => t + s.rir, 0) / rirW.length : null;
  const rests = scope.filter(s => s.rest > 0);
  const avgRest = rests.length ? Math.round(rests.reduce((t, s) => t + s.rest, 0) / rests.length) : null;

  const byEx = {};
  scope.forEach(s => { (byEx[s.id] = byEx[s.id] || []).push(s); });
  const exRows = Object.keys(byEx).map(id => {
    const a = byEx[id], wa = a.filter(s => !s.wu), wz = wa.filter(s => !s.z), top = wz.length ? wz.reduce((m, s) => s.e1 > m.e1 ? s : m, wz[0]) : null;
    return { id, n: wa.length, wuN: a.length - wa.length, ton: ton(wa), top, w: a[0].w };
  }).sort((a, b) => b.ton - a.ton);
  const maxExTon = Math.max(1, ...exRows.map(r => r.ton));

  const cyc = c => {
    const a = all.filter(s => s.c === c);
    const wt = weekNums().map(w => ton(a.filter(s => s.w === w)));
    const be = {};
    a.filter(s => !s.wu && !s.z).forEach(s => { if (!be[s.id] || s.e1 > be[s.id]) be[s.id] = s.e1; });
    return { wt, total: wt.reduce((x, y) => x + y, 0), be, has: a.length > 0 };
  };
  const cur = cyc(st.cycle), prev = st.cycle > 1 ? cyc(st.cycle - 1) : null;
  const hasPrev = !!(prev && prev.has);
  const e1Deltas = hasPrev ? Object.keys(cur.be).filter(id => prev.be[id]).map(id => ({ id, p: pct(cur.be[id], prev.be[id]) })) : [];
  const e1Avg = e1Deltas.length ? e1Deltas.reduce((t, x) => t + x.p, 0) / e1Deltas.length : null;

  const chartIds = Array.from(new Set(all.filter(s => !s.wu && !s.z).map(s => s.id)));
  const selEx = chartEx && chartIds.includes(chartEx) ? chartEx : (chartIds[0] || null);
  const pts = useMemo(() => {
    if (!selEx) return [];
    const g = {};
    all.filter(s => s.id === selEx && !s.wu && !s.z).forEach(s => { const k = s.c * 10 + s.w; if (!g[k] || s.e1 > g[k].v) g[k] = { c: s.c, w: s.w, v: s.e1 }; });
    return Object.keys(g).map(Number).sort((a, b) => a - b).map(k => g[k]);
  }, [all, selEx]);

  const cycDates = scope.map(s => s.d).filter(Boolean).sort();
  const noteRange = period === 'cycle' ? (cycDates.length ? [cycDates[0], cycDates[cycDates.length - 1]] : null) : period === 'day' ? [T, T] : period === 'week' ? [addDays(T, -6), T] : [addDays(T, -29), T];
  const notesScope = noteRange ? st.notes.filter(n => n.date >= noteRange[0] && n.date <= noteRange[1]).sort((a, b) => a.date.localeCompare(b.date)) : [];
  const periodLabelOf = df => period === 'day' ? i18t("Day, ") + df(T) : period === 'week' ? i18t("Week, ") + df(addDays(T, -6)) + ' – ' + df(T) : period === 'month' ? i18t("Month, ") + df(addDays(T, -29)) + ' – ' + df(T) : i18t("Cycle ") + st.cycle;
  const periodLabel = periodLabelOf(fmtD);

  const buildReport = () => {
    const wk = WEEKS[st.week - 1];
    const L = [];
    const nDays = (st.program || []).filter(d => d.exercises.length).length;
    L.push(RQ('# Отчёт для AI-тренера (GymOtrYAd)', '# AI coach report (GymOtrYAd)'));
    L.push(RQ('Период анализа: ', 'Period: ') + periodLabelOf(repDate));
    L.push(RQ('Сейчас: цикл ' + st.cycle + ', неделя ' + st.week + ' (' + wk.name + ', цель ' + wk.lo + '–' + wk.hi + ' повт.)', 'Now: cycle ' + st.cycle + ', week ' + st.week + ' (' + wk.name + ', target ' + wk.lo + '–' + wk.hi + ' reps)'));
    const wl = (ru) => WEEKS.map(x => (ru ? 'неделя ' : 'week ') + x.n + ' — ' + (ru ? { light: 'лёгкая', medium: 'средняя', hard: 'тяжёлая', deload: 'разгрузочная' } : { light: 'light', medium: 'medium', hard: 'hard', deload: 'deload' })[x.type] + ' ' + x.lo + '–' + x.hi).join(', ');
    L.push(RQ('Схема: цикл из ' + NW() + ' нед. (' + wl(true) + ' повт.). Сплит из ' + nDays + ' тренировок. RIR = повторения в запасе. e1RM по формуле Эпли: вес × (1 + повт. / 30).',
      'Scheme: ' + NW() + '-week cycle (' + wl(false) + ' reps). Split of ' + nDays + ' workouts. RIR = reps in reserve. e1RM by the Epley formula: weight × (1 + reps / 30).'));
    L.push('');
    L.push(RQ('## Сводка за период', '## Period summary'));
    const wuN = scope.length - work.length;
    L.push(RQ('- Выполнено подходов: ' + work.length + ' рабочих' + (wuN ? ' и ' + wuN + ' разминочных (разминка входит в тоннаж, но не в e1RM и прогрессию)' : ''), '- Sets done: ' + work.length + ' working' + (wuN ? ' and ' + wuN + ' warm-up (warm-ups count in volume but not in e1RM or progression)' : '')));
    L.push(RQ('- Тоннаж: ', '- Volume: ') + fmtKg(tonnage) + ' ' + wLab());
    L.push(RQ('- Лучший e1RM: ', '- Best e1RM: ') + (best ? fW(best) + ' ' + wLab() : '—'));
    L.push(RQ('- Средний RIR: ', '- Average RIR: ') + (avgRir != null ? csvDec(avgRir.toFixed(1)) : '—'));
    L.push(RQ('- Средний отдых между подходами: ', '- Average rest between sets: ') + (avgRest != null ? fmtTime(avgRest) : '—'));
    L.push('');
    L.push(RQ('## Тренировки', '## Workouts'));
    if (!scope.length) L.push(RQ('Выполненных подходов за период нет.', 'No completed sets in this period.'));
    const byDate = {};
    const ND = '~';
    scope.forEach(s => { const k = (s.d || ND) + '|' + s.c + '|' + s.w; ((byDate[k] = byDate[k] || {})[s.id] = (byDate[k][s.id] || [])).push(s); });
    Object.keys(byDate).sort().forEach(k => {
      const [d, c, w] = k.split('|');
      L.push('### ' + (d === ND ? RQ('без даты', 'no date') : repDate(d)) + RQ(', цикл ' + c + ', неделя ' + w, ', cycle ' + c + ', week ' + w) + ' (' + i18t(WEEKS[w - 1].name) + ')');
      Object.keys(byDate[k]).forEach(id => {
        const a = byDate[k][id];
        L.push('- ' + exName(id) + (exMap[id] ? ' [' + exMap[id].day + (exMap[id].note ? RQ('; настройка: ', '; setup: ') + exMap[id].note : '') + (exMap[id].ss ? RQ('; суперсет с ', '; superset with ') + exMap[id].ss : '') + ']' : '') + ': ' + a.map(s => (s.wu ? 'W: ' : '') + fW(s.wt) + ' ' + wLab() + ' × ' + s.r + ' (' + (s.wu ? RQ('разминка', 'warm-up') : (typeof s.rir === 'number' ? 'RIR ' + s.rir : RQ('RIR не указан', 'no RIR'))) + (s.wd > 0 ? RQ(', время подхода ', ', set time ') + fmtTime(s.wd) : '') + (s.rest > 0 ? RQ(', отдых перед подходом ', ', rest before set ') + fmtTime(s.rest) : '') + (s.tr > 0 ? RQ(', переход в суперсете ', ', superset transition ') + fmtTime(s.tr) : '') + ')').join('; ') + RQ('. Тоннаж ', '. Volume ') + fmtKg(ton(a)) + ' ' + wLab() + RQ(', лучший e1RM ', ', best e1RM ') + (a.some(s => !s.wu) ? fmtN(Math.max(...a.filter(s => !s.wu).map(s => s.e1))) + ' ' + wLab() : '—'));
      });
    });
    L.push('');
    L.push(RQ('## Динамика циклов', '## Cycle trends'));
    L.push(RQ('Цикл ', 'Cycle ') + st.cycle + RQ(': общий тоннаж ', ': total volume ') + fmtKg(cur.total) + ' ' + wLab() + RQ(' (по неделям: ', ' (by week: ') + cur.wt.map(fmtKg).join(' / ') + ')');
    if (hasPrev) {
      L.push(RQ('Цикл ', 'Cycle ') + (st.cycle - 1) + RQ(': общий тоннаж ', ': total volume ') + fmtKg(prev.total) + ' ' + wLab() + RQ(' (по неделям: ', ' (by week: ') + prev.wt.map(fmtKg).join(' / ') + ')');
      L.push(RQ('Изменение тоннажа: ', 'Volume change: ') + fmtPct(pct(cur.total, prev.total)));
      cur.wt.forEach((_, i) => { if (cur.wt[i] > 0 && prev.wt[i] > 0) L.push(RQ('- Неделя ' + (i + 1) + ' к такой же неделе прошлого цикла: ', '- Week ' + (i + 1) + ' vs the same week of the previous cycle: ') + fmtPct(pct(cur.wt[i], prev.wt[i]))); });
      if (e1Deltas.length) { L.push(RQ('Изменение лучшего e1RM по упражнениям:', 'Best e1RM change by exercise:')); e1Deltas.forEach(x => L.push('- ' + exName(x.id) + ': ' + fW(prev.be[x.id]) + ' → ' + fW(cur.be[x.id]) + ' ' + wLab() + ' (' + fmtPct(x.p) + ')')); }
    } else L.push(RQ('Данных прошлого цикла для сравнения пока нет.', 'No previous cycle data to compare yet.'));
    L.push('');
    L.push(RQ('## Восстановление и разгрузка', '## Recovery and deload'));
    const dchk = deloadCheck(st, T);
    const LV = RQ({ ok: 'признаков перегрузки нет', watch: 'стоит присмотреться', suggest: 'стоит разгрузиться', high: 'нужна разгрузка' }, { ok: 'no signs of overload', watch: 'worth watching', suggest: 'a deload is advisable', high: 'deload needed' });
    L.push(RQ('Оценка: ', 'Assessment: ') + (dchk.level === 'ok' && !dchk.enough ? RQ('мало данных для оценки', 'not enough data') : LV[dchk.level]) + RQ('; недель подряд без разгрузки: ', '; weeks in a row without a deload: ') + dchk.streak + (dchk.lastAt ? RQ('; последняя разгрузка ', '; last deload ') + repDate(dchk.lastAt) : RQ('; разгрузок не было', '; no deloads yet')));
    if (dchk.current) L.push(RQ('Эта неделя разгрузочная (вес −15%, по 2 рабочих подхода).', 'This is a deload week (weights −15%, 2 working sets each).'));
    const SG = RQ({ e1: s => 'e1RM снизился в ' + s.n + ' из ' + s.m + ' упражнений (до −' + s.p + '%): ' + s.names, rir: s => 'запас повторений упал: RIR ' + s.a + ' против ' + s.b + ' раньше', miss: s => s.p + '% рабочих подходов не дотянули до нижней границы повторений', disc: s => 'дискомфорт в тренировочные дни за 2 недели: ' + s.n, well: s => 'самочувствие после тренировок в среднем ' + s.a + ' из 5', streak: s => 'недель подряд без разгрузки: ' + s.n },
      { e1: s => 'e1RM dropped in ' + s.n + ' of ' + s.m + ' exercises (down to −' + s.p + '%): ' + s.names, rir: s => 'reps in reserve fell: RIR ' + s.a + ' vs ' + s.b + ' before', miss: s => s.p + '% of working sets fell short of the rep range', disc: s => 'discomfort on training days in 2 weeks: ' + s.n, well: s => 'post-workout well-being averages ' + s.a + ' of 5', streak: s => 'weeks in a row without a deload: ' + s.n });
    dchk.signals.forEach(s => L.push('- ' + SG[s.id](s)));
    L.push('');
    L.push(RQ('## Цели по силовым', '## Strength goals'));
    const gl0 = (st.sGoals || []).filter(g => !g.done);
    if (!gl0.length) L.push(RQ('Активных целей нет.', 'No active goals.'));
    const GST = RQ({ ontrack: 'на курсе', close: 'почти успевает', behind: 'нужен темп выше', stalled: 'рост остановился', overdue: 'срок прошёл', pace: 'есть прогноз', nodata: 'мало данных для прогноза', done: 'достигнута' }, { ontrack: 'on track', close: 'almost on track', behind: 'needs a faster pace', stalled: 'progress stalled', overdue: 'past the deadline', pace: 'forecast available', nodata: 'not enough data for a forecast', done: 'reached' });
    gl0.forEach(g => { const c = goalCalc(st, g, T); L.push('- ' + g.name + ' (' + (g.kind === 'weight' ? RQ('рабочий вес', 'working weight') : 'e1RM') + '): ' + fW(c.cur) + ' → ' + fW(g.target) + ' ' + wLab() + ', ' + Math.round(c.progress * 100) + '%' + (g.due ? RQ(', срок ', ', due ') + repDate(g.due) : RQ(', без срока', ', no deadline')) + '; ' + GST[c.status] + (c.hasPace ? RQ(', темп +', ', pace +') + paceStr(c.slopeWk) + ' ' + wLab() + RQ('/нед.', '/wk') : '') + (c.forecast ? RQ(', прогноз ', ', forecast ') + repDate(c.forecast) : '') + (c.needWk != null ? RQ(', для срока нужно +', ', needed for the deadline +') + paceStr(c.needWk) + ' ' + wLab() + RQ('/нед.', '/wk') : '')); });
    const gd0 = (st.sGoals || []).filter(g => g.done);
    if (gd0.length) L.push(RQ('Достигнуто целей: ', 'Goals reached: ') + gd0.length + ' (' + gd0.slice(-3).map(g => g.name + ' ' + fW(g.target) + ' ' + wLab()).join('; ') + ')');
    L.push('');
    L.push(RQ('## Недельный разбор', '## Weekly review'));
    { const wk0 = mondayOf(T); [addDays(wk0, -7), wk0].forEach(m => { reviewLines(weekReview(st, m, T)).forEach(x => L.push(x)); L.push(''); }); }
    L.push(RQ('## Кардио и вес', '## Cardio and weight'));
    const cr = noteRange || [addDays(T, -29), T];
    const cl = (st.cardio || []).filter(x => x.date >= cr[0] && x.date <= cr[1]).sort((a, b) => a.date.localeCompare(b.date));
    if (!cl.length) L.push(RQ('Кардио за период нет.', 'No cardio in this period.'));
    cl.forEach(x => L.push('- ' + repDate(x.date) + ', ' + ctName(x.type) + ': ' + x.min + RQ(' мин', ' min') + (x.km > 0 ? ', ' + fDist(x.km) + ' ' + dLab() : '') + (x.hr > 0 ? RQ(', пульс ', ', HR ') + x.hr : '') + (x.kcal > 0 ? ', ' + (x.ko ? '' : '≈') + x.kcal + RQ(' ккал', ' kcal') : '') + (x.feel > 0 ? RQ(', ощущения ', ', feeling ') + x.feel + '/5' : '') + (x.note ? '. ' + x.note : '')));
    const bl = (st.body || []).filter(x => x.date >= cr[0] && x.date <= cr[1]);
    if (bl.length) L.push(RQ('Вес тела: ', 'Body weight: ') + bl.map(x => repDate(x.date) + ' ' + fW(x.kg) + ' ' + wLab()).join('; '));
    const gr = girthReport(st);
    if (gr.length) { L.push(RQ('Замеры тела (последние значения и изменение с первой записи):', 'Body measurements (latest values and change since the first entry):')); gr.forEach(x => L.push(x)); }
    if (st.cGoals && st.cGoals.target > 0) L.push(RQ('Целевой вес: ', 'Target weight: ') + fW(st.cGoals.target) + ' ' + wLab());
    if (st.cGoals && (st.cGoals.min > 0 || st.cGoals.sessions > 0)) L.push(RQ('Недельные цели по кардио: ', 'Weekly cardio goals: ') + [st.cGoals.min > 0 ? st.cGoals.min + RQ(' мин', ' min') : '', st.cGoals.sessions > 0 ? st.cGoals.sessions + RQ(' тренировок', ' sessions') : '', st.cGoals.kcal > 0 ? st.cGoals.kcal + RQ(' ккал', ' kcal') : ''].filter(Boolean).join(', '));
    L.push('');
    L.push(RQ('## Вне зала (восстановление и быт)', '## Off-gym (recovery and daily life)'));
    if (!notesScope.length) L.push(RQ('Заметок за период нет.', 'No notes in this period.'));
    notesScope.forEach(n => { const tg = TAGS.find(x => x.id === n.tag); L.push('- ' + repDate(n.date) + ', ' + (tg ? i18t(tg.name) : n.tag) + (n.amount ? ': ' + n.amount : '') + (n.text ? '. ' + n.text : '')); });
    L.push('');
    L.push(RQ('## Что хочу получить', '## What I want'));
    L.push(RQ('Разбери динамику, оцени прогрессию и усталость с учётом сна, сауны и домашнего турника, и предложи, как скорректировать нагрузку и веса на следующую неделю и цикл.', 'Analyse the trends, assess progression and fatigue taking sleep, sauna and home pull-ups into account, and suggest how to adjust the load and weights for the next week and cycle.'));
    return L.join('\n');
  };
  const copyReport = () => {
    const text = buildReport();
    setReport(text);
    const manual = () => { setMsg(i18t("Report selected below: copy it manually")); setTimeout(() => { if (taRef.current) { taRef.current.focus(); taRef.current.select(); } }, 60); };
    try {
      navigator.clipboard.writeText(text).then(() => { setMsg(i18t("Report copied. Paste it into the AI chat")); }).catch(manual);
    } catch (e) { manual(); }
  };

  const vols = {};
  work.forEach(s => {
    const w = exWeights(s.id, exName(s.id));
    if (!w) return;
    Object.keys(w).forEach(m => {
      const o = vols[m] || (vols[m] = { v: 0, dir: 0, ind: 0, items: {} });
      const it = o.items[s.id] || (o.items[s.id] = { id: s.id, sets: 0, pct: w[m], v: 0, ton: 0, bw: null });
      it.sets += 1; it.v += w[m] / 100; o.v += w[m] / 100;
      if (w[m] >= 100) o.dir += 1; else o.ind += w[m] / 100;
      it.ton += s.wt * s.r;
      if (!it.bw || s.e1 > it.bw.e1) it.bw = s;
    });
  });
  const viewV = v => Array.from(new Set(SHAPES[v].map(x => x[0]))).reduce((t, m) => t + (vols[m] ? vols[m].v : 0), 0);
  const mv = mView || (viewV('back') > viewV('front') ? 'back' : 'front');
  const unmapped = Array.from(new Set(work.filter(s => !exWeights(s.id, exName(s.id))).map(s => s.id)));
  const sumV = ids => ids.reduce((t, m) => t + (vols[m] ? vols[m].v : 0), 0);
  const pushV = sumV(['chest', 'fdelt', 'sdelt', 'triceps']), pullV = sumV(['lats', 'upback', 'rdelt', 'biceps']);
  const pushPct = pushV + pullV > 0 ? Math.round(pushV / (pushV + pullV) * 100) : null;
  const prRows = allDays(st).flatMap(d => d.exercises).filter(e => !otherIds.has(e.id) || all.some(s => s.id === e.id)).map(e => {
    const a = all.filter(s => s.id === e.id && !s.wu && !s.z);
    if (!a.length) return { id: e.id, name: e.name, none: true };
    const be = a.reduce((m, s) => s.e1 > m.e1 ? s : m, a[0]);
    const bw = a.reduce((m, s) => (s.wt > m.wt || (s.wt === m.wt && s.r > m.r)) ? s : m, a[0]);
    const ses = {};
    a.forEach(x => { const kk = x.c * 100 + x.w; ses[kk] = Math.max(ses[kk] || 0, x.e1); });
    const hist = Object.keys(ses).map(Number).sort((p, q) => p - q).map(kk => Math.round(ses[kk] * 10) / 10);
    return { id: e.id, name: e.name, be, bw, hist };
  });
  const noPrCount = prRows.filter(r => r.none).length;
  const trainSet = {};
  Object.keys(st.logs).forEach(k => ((st.logs[k] && st.logs[k].sets) || []).forEach(s => { if (s.done && s.d) trainSet[s.d] = true; }));
  const cardSet = {};
  (st.cardio || []).forEach(x => { cardSet[x.date] = true; });
  const outMap = {};
  st.notes.forEach(n => { (outMap[n.date] = outMap[n.date] || []).push((TAGS.find(x => x.id === n.tag) || { name: '' }).name); });
  const wdIdx = str => { const [y, m, d] = str.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; };
  const hmStart = addDays(addDays(T, -wdIdx(T)), -49);
  const hmWeeks = Array.from({ length: 8 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(hmStart, w * 7 + d)));
  const hmDays = hmWeeks.flat().filter(ds => ds <= T);
  const trainCount = hmDays.filter(ds => trainSet[ds]).length;
  const outCount = hmDays.filter(ds => outMap[ds]).length;
  const cardCount = hmDays.filter(ds => cardSet[ds]).length;
  const trainingDays = new Set(scope.map(s => s.d).filter(Boolean)).size;

  const backupJson = () => JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
  const exportBackup = async () => {
    const text = backupJson();
    setBkText('');
    if (dl) {
      try {
        const r = await dl.save({ filename: 'training-diary-' + today() + '.json', data: text });
        setBkMsg(r.status === 'saved' ? i18t("Backup saved") : i18t("Backup shared"));
        markBackup();
        return;
      } catch (e) {
        if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; }
      }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); markBackup(); setBkMsg(i18t("Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .json file")); }
  };
  const exportCsv = async () => {
    const text = buildCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { setBkMsg(i18t("No completed sets to export yet")); return; }
    setBkText('');
    if (dl) {
      try {
        await dl.save({ filename: 'training-history-' + today() + '.csv', data: text });
        setBkMsg(i18t("History saved as CSV"));
        return;
      } catch (e) {
        if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; }
      }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); setBkMsg(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const exportCardioCsv = async () => {
    const text = buildCardioCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { setBkMsg(i18t("No cardio or weight entries to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'cardio-history-' + today() + '.csv', data: text }); setBkMsg(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); setBkMsg(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const parseBackup = text => {
    try { setPending(parseBackupText(text)); setBkMsg(''); }
    catch (e) { setPending(null); setBkMsg(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
  };
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => parseBackup(String(rd.result));
    rd.onerror = () => setBkMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const countSets = s => Object.keys(s.logs).reduce((t, k) => t + (((s.logs[k] && s.logs[k].sets) || []).filter(x => x.done).length), 0);

  const tiles = [
    [i18t("Volume"), fmtKg(tonnage), wLab(), wuTon > 0 ? i18t("warm-up separately: ") + fmtKg(wuTon) + ' ' + wLab() : ''],
    [i18t("Sets"), String(work.length), ''],
    [i18t("Best e1RM"), best ? fW(best) : '—', best ? wLab() : ''],
    [i18t("Average RIR"), avgRir != null ? avgRir.toFixed(1).replace('.', ',') : '—', ''],
  ];
  const wkColor = ACCENT;
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <h1 className="h1">{i18t("Analytics")}</h1>
      </div>

      {anyDoneEver(st) && !isSimple(st) && <WeeklyReview st={st} />}

      <div className="seg p-1 flex gap-1" role="tablist" aria-label={i18t("Analytics")}>
        {segTabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={seg === id} onClick={() => setSeg(id)} className={'flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (seg === id ? 'seg-on' : 't-sec')}>{label}</button>
        ))}
      </div>

      {seg === 'str' && !anyDoneEver(st) && <EmptyState card ghost="bars" title={i18t("Your progress will show up here")} text={i18t("After the first workout: weekly review, volume, records, muscle load map and goals.")} action={<><Icon n="play" size={15} />{i18t("Start the first workout")}</>} onAction={() => navBus.go && navBus.go('log')} />}
      {seg === 'str' && anyDoneEver(st) && (<div className="space-y-2">
        {A('month', i18t("Month summary"), 'trophy', null, (<MonthCard st={st} setSt={setSt} />))}
        {A('sum', i18t("Period summary"), 'chart', null, (
          <div className="space-y-3">
            <h2 className="text-[17px] font-semibold px-1 pt-1">{i18t("Period summary")}</h2>
            <div className="text-[13px] t-sec px-1 -mt-2">{periodLabel} {' '}{i18t("· training days:")}{' '}{trainingDays}{avgRest != null ? i18t(" · avg rest ") + fmtTime(avgRest) : ''}</div>
            <div className="seg p-1 flex gap-1">
              {PERIODS.map(([id, label]) => (
                <button key={id} onClick={() => setPeriod(id)} className={'flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (period === id ? 'seg-on' : 'seg-off')}>{label}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {tiles.map(([l, v, u, sub]) => (
                <div key={l} className={cardCls + " p-4"}>
                  <div className="text-[12px] t-sec">{l}</div>
                  <div className="num text-[30px] font-bold leading-tight mt-1">{v}<span className="text-[15px] t-sec font-medium"> {u}</span></div>
                  {sub && <div className="num text-[11px] t-mut mt-0.5">{sub}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}
        {A('ex', i18t("Exercises for the period"), 'dumbbell', null, (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold mb-3">{i18t("Exercises for the period")}</h2>
            {exRows.length === 0 && <div className="text-[14px] t-sec py-3">{i18t("No completed sets in this period. Tick off sets in the diary.")}</div>}
            <div className="space-y-4">
              {exRows.map(r => (
                <div key={r.id}>
                  <div className="flex justify-between gap-3 items-baseline">
                    <span className="text-[15px] font-medium min-w-0 truncate">{exName(r.id)}</span>
                    <span className="num text-[14px] t-pri shrink-0">{fmtKg(r.ton)}<span className="u">{wLab()}</span></span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--border-subtle)] mt-1.5 overflow-hidden"><div className="h-full rounded-full" style={{ width: (r.ton / maxExTon * 100) + '%', background: ACCENT }} /></div>
                  <div className="num text-[12px] t-sec mt-1">{r.top ? i18t("Best set ") + fW(r.top.wt) + '×' + r.top.r + ' · e1RM ' + fW(r.top.e1) + ' ' + wLab() + ' · ' + i18t("{{n}} sets", { n: r.n }) : r.n > 0 ? r.n + i18t(" sets without weight: enter weight to calculate e1RM") : i18t("Warm-up only")}{r.wuN > 0 ? i18t(" · warm-up: ") + r.wuN : ''}</div>
                </div>
              ))}
            </div>
          </section>
        ))}
        {A('map', i18t("Load map"), 'activity', null, (
          <section className={cardCls + " p-4"}>
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div className="min-w-0" style={{ flex: '1 1 11rem' }}>
                <h2 className="text-[17px] font-semibold">{i18t("Load map")}</h2>
                <div className="text-[12px] t-sec">{i18t("Working sets per muscle for the period. Supporting work counts as a fraction of a set.")}</div>
              </div>
              <div className="seg p-0.5 flex shrink-0">
                {[['front', i18t("Front")], ['back', i18t("Rear")]].map(([id, l]) => (
                  <button key={id} onClick={() => setMView(id)} className={'h-9 px-3 rounded-[10px] text-[13px] font-semibold ' + (mv === id ? 'seg-on' : 'seg-off')}>{l}</button>
                ))}
              </div>
            </div>
            <div className="mt-3"><BodyMap view={mv} vols={vols} sel={selM} onSel={id => setSelM(p => p === id ? null : id)} /></div>
            {work.length === 0 && scope.some(x => x.wu) && <div className="text-[12px] t-sec text-center mt-2">{i18t("Only working sets are highlighted.")}</div>}
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2 text-[11px] t-sec">
              {[['var(--sil-fill)', '0'], ['var(--accent-low)', '1–4'], ['var(--accent-mid)', '5–12'], ['var(--accent)', '13–18'], ['var(--accent-peak)', '>18']].map(([c, l]) => (
                <span key={l} className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: c, boxShadow: 'inset 0 0 0 1px var(--sil-line)' }} />{l}</span>
              ))}
            </div>
            {selM ? (() => {
              const o = vols[selM], v = o ? o.v : 0;
              const items = o ? Object.values(o.items).sort((a, b) => b.v - a.v) : [];
              const f1 = n => n.toFixed(1).replace('.', ',');
              const seg = [['0', 'var(--sil-fill)'], ['1–4', 'var(--accent-low)'], ['5–12', 'var(--accent-mid)'], ['13–18', 'var(--accent)'], ['>18', 'var(--accent-peak)']];
              const ai = v <= 0 ? 0 : v < 5 ? 1 : v <= 12 ? 2 : v <= 18 ? 3 : 4;
              const tips = st.program.flatMap(d => d.exercises).map(x => ({ x, p: (exWeights(x.id, x.name) || {})[selM] || 0 })).filter(t => t.p > 0).sort((a, b) => b.p - a.p).slice(0, 2);
              return (
                <div key={selM} className="enter mt-3 rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4" style={{ border: '1px solid var(--border-accent)' }} role="region" aria-label={i18t("Muscle: ") + MUSCLES[selM]}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[18px] font-semibold truncate">{MUSCLES[selM]}</div>
                      <div className="num text-[13px] t-sec">{f1(o ? o.dir : 0)} {' '}{i18t("direct ·")}{' '}{f1(o ? o.ind : 0)} {' '}{i18t("indirect")}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="num text-[24px] font-bold leading-none">{fmtN(v)}<span className="u">{i18t("sets")}</span></div>
                      <button aria-label={i18t("Close muscle card")} onClick={() => setSelM(null)} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={17} /></button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1" role="img" aria-label={i18t("Volume: ") + loadLabel(v)}>
                    {seg.map(([l, c], k) => <div key={l} className="flex-1 h-1.5 rounded-full" style={{ background: c, opacity: k === ai ? 1 : 0.35, boxShadow: k === ai ? '0 0 8px var(--glow-accent)' : 'none', outline: k === 0 ? '1px solid var(--sil-line)' : 'none' }} />)}
                  </div>
                  <div className="flex gap-1 mt-1">
                    {seg.map(([l], k) => <span key={l} className="num flex-1 text-center text-[11px]" style={{ color: k === ai ? 'var(--accent)' : 'var(--text-muted)', fontWeight: k === ai ? 600 : 500 }}>{l}</span>)}
                  </div>
                  <div className="text-[12px] t-sec mt-1.5">{loadLabel(v)}</div>
                  {items.length > 0 ? (
                    <div className="mt-2 divide-y divide-[color:var(--border-subtle)]">
                      {items.map(it => (
                        <div key={it.id} className="py-2.5 text-[14px]">
                          <div className="flex justify-between items-baseline gap-3">
                            <span className="min-w-0 truncate font-medium">{exName(it.id)}</span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0" style={it.pct >= 100 ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--bg-control)', color: 'var(--text-secondary)' }}>{it.pct >= 100 ? i18t("Primary") : i18t("Supporting")}</span>
                          </div>
                          <div className="num text-[12px] t-sec mt-0.5">{it.sets} × {it.pct}% = {fmtN(it.v)} {' '}{i18t("sets · volume")}{' '}{fmtKg(it.ton)}<span className="u">{wLab()}</span></div>
                          {it.bw && <div className="num text-[12px] t-sec">{i18t("Best:")}{' '}{fW(it.bw.wt)}<span className="u">{wLab()}</span> × {it.bw.r} · e1RM {fW(it.bw.e1)}<span className="u">{wLab()}</span></div>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[13px] t-sec mt-3">
                  
                      {i18t("This muscle wasn't trained in the selected period.")}
                      {tips.length > 0 && <div className="mt-1">{i18t("In your program it's trained by:")}{' '}<span className="t-pri">{tips.map(t => t.x.name).join(', ')}</span>.</div>}
                    </div>
                  )}
                </div>
              );
            })() : <div className="mt-3 text-center text-[13px] t-sec">{i18t("Tap a muscle to see sets and exercises.")}</div>}
            {unmapped.length > 0 && <div className="text-[12px] t-sec mt-2 text-center">{i18t("Not linked to muscles:")}{' '}{unmapped.map(exName).join(', ')}</div>}
          </section>
        ))}
        {A('bal', i18t("Movement balance"), 'swap', null, (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Movement balance")}</h2>
            <div className="text-[12px] t-sec mb-3">{i18t("Push and pull by sets for the period")}</div>
            {pushPct == null ? <div className="text-[14px] t-sec py-2">{i18t("Not enough data for the period.")}</div> : (
              <>
                <div className="flex h-3 rounded-full overflow-hidden bg-[var(--border-subtle)]">
                  <div style={{ width: pushPct + '%', background: ACCENT }} />
                  <div style={{ width: (100 - pushPct) + '%', background: 'var(--accent-mid)' }} />
                </div>
                <div className="flex justify-between mt-2 text-[15px]">
                  <span className="num font-semibold" style={{ color: ACCENT }}>{i18t("Push")}{' '}{pushPct}%</span>
                  <span className="num font-semibold" style={{ color: 'var(--text-secondary)' }}>{i18t("Pull")}{' '}{100 - pushPct}%</span>
                </div>
                <div className="num text-[12px] t-sec mt-1">{i18t("Push")}{' '}{fmtN(pushV)} {' '}{i18t("· pull")}{' '}{fmtN(pullV)} {' '}{i18t("sets including supporting muscles")}</div>
              </>
            )}
          </section>
        ))}
        {A('rec', i18t("Recovery"), 'moon', null, (
          <RecoveryCard st={st} setSt={setSt} />
        ))}
        {A('goals', i18t("Goals"), 'trend', null, (
          <GoalsCard st={st} setSt={setSt} />
        ))}
        {A('pr', i18t("PR wall"), 'trophy', null, (
          <section className={cardCls + " p-4"}>
            <div className="flex items-center gap-2"><span style={{ color: ACCENT }}><Icon n="trophy" size={20} /></span><h2 className="text-[17px] font-semibold">{i18t("PR wall")}</h2></div>
            <div className="text-[12px] t-sec mb-1">{i18t("All time, working sets only")}</div>
            <div>
              {(() => {
                const row = r => (
                <div key={r.id} className={"py-3 flex items-center justify-between gap-3 border-t border-[color:var(--border-subtle)]" + (r.none ? "" : " first:border-t-0")}>
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium truncate">{r.name}</div>
                    {r.none ? <div className="text-[12px] t-mut">{i18t("No completed sets yet")}</div> : <div className="num text-[12px] t-sec">{i18t("Max weight")}{' '}{fW(r.bw.wt)} {wLab()} × {r.bw.r}{r.bw.d ? ' · ' + fmtD(r.bw.d) : ''}</div>}
                  </div>
                  {!r.none && <div className="flex items-center gap-3 shrink-0"><Spark v={r.hist} /><div className="text-end"><div className="num text-[22px] font-bold leading-none">{fW(r.be.e1)}</div><div className="text-[11px] t-sec mt-1">{'e1RM, ' + wLab()}</div></div></div>}
                </div>
                );
                return (<>
                  {prRows.filter(r => !r.none).map(row)}
                  <div className={'fold' + (prOpen ? ' open' : '')} aria-hidden={!prOpen}><div className="fold-in">{prRows.filter(r => r.none).map(row)}</div></div>
                </>);
              })()}
            </div>
            {noPrCount > 0 && (
              <button onClick={() => setPrOpen(o => !o)} className="w-full h-11 mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold t-sec flex items-center justify-center gap-1.5">
                {prOpen ? i18t("Hide exercises without records") : i18p("plural.noPr", noPrCount)}
                <span style={{ display: 'flex', transform: prOpen ? 'rotate(180deg)' : 'none' }}><Icon n="chevd" size={16} /></span>
              </button>
            )}
          </section>
        ))}
        {A('hist', i18t("Workout history"), 'history', null, (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Workout history")}</h2>
            <div className="text-[12px] t-sec mb-1">{wlist.length ? i18t("Completed workouts with survey results") : i18t("No completed workouts yet")}</div>
            {wlist.length === 0 ? <div className="text-[13px] t-mut py-2">{i18t("Once you complete all working sets of a day, the workout will appear here.")}</div> : (
              <div className="divide-y divide-[color:var(--border-subtle)]">
                {(histAll ? wlist : wlist.slice(0, 6)).map(w => {
                  const open = histK === w.key, c = w.ci, has = c && !c.skipped && (c.waterIntake || c.workoutRating || c.wellbeing);
                  return (
                    <div key={w.key}>
                      <button aria-expanded={open} onClick={() => setHistK(open ? null : w.key)} className="w-full text-start py-3 flex items-center gap-3 min-h-[44px]">
                        <div className="min-w-0 flex-1">
                          <div className="text-[15px] font-medium truncate">{w.name}</div>
                          <div className="text-[12px] t-sec num">{w.date ? fmtD(w.date) : '—'} {' '}{i18t("· C")}{w.c}{i18t("·W")}{w.w}{w.partial ? i18t(" · early") : ''}</div>
                        </div>
                        <div className="shrink-0 flex items-center gap-2 num text-[13px] t-sec">
                          {has && c.workoutRating ? <span className="flex items-center gap-0.5" style={{ color: 'var(--accent)' }}><StarGlyph on size={13} />{c.workoutRating}</span> : null}
                          {has && c.wellbeing ? <span style={{ color: 'var(--accent)' }} className="flex"><Face v={c.wellbeing} size={17} /></span> : null}
                          {has && c.waterIntake ? <span>{fmtWater(c.waterIntake)}</span> : null}
                          <span className="t-mut flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} sw={1.75} /></span>
                        </div>
                      </button>
                      <Reveal open={open}>{(
                        <div className="pb-3">
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[11px] t-sec">{i18t("Volume")}</div><div className="num text-[16px] font-bold">{fmtKg(w.ton)}<span className="u">{wLab()}</span></div></div>
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[11px] t-sec">{i18t("Sets")}</div><div className="num text-[16px] font-bold">{w.sets}</div></div>
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[11px] t-sec">{i18t("Time")}</div><div className="num text-[16px] font-bold">{w.mins > 0 ? w.mins : '—'}{w.mins > 0 ? <span className="u">{i18t("min")}</span> : null}</div></div>
                          </div>
                          {w.partial && <div className="mt-2 text-[12px] t-sec">{i18t("Finished early: some exercises or sets weren't done.")}</div>}
                          <div className="mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
                            {!c ? <div className="text-[13px] t-mut">{i18t("Survey not filled in")}</div> : c.skipped || !has ? <div className="text-[13px] t-mut">{i18t("Survey skipped")}</div> : (
                              <div className="grid gap-2 text-[13px]">
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Water")}</span><span className="num" style={{ color: c.waterIntake ? 'var(--text-primary)' : 'var(--text-muted)' }}>{c.waterIntake ? fmtWater(c.waterIntake) : '—'}</span></div>
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Workout rating")}</span>{c.workoutRating ? <span className="flex gap-0.5" style={{ color: 'var(--accent)' }} aria-label={c.workoutRating + ' из 5'}>{[1, 2, 3, 4, 5].map(n => <StarGlyph key={n} on={n <= c.workoutRating} size={15} />)}</span> : <span className="t-mut">—</span>}</div>
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Well-being")}</span>{c.wellbeing ? <span className="flex items-center gap-1.5" style={{ color: 'var(--accent)' }}><Face v={c.wellbeing} size={17} />{WELL[c.wellbeing - 1]}</span> : <span className="t-mut">—</span>}</div>
                              </div>
                            )}
                          </div>
                          {w.mks.map(m => (
                            <div key={m.id} className="mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 text-[13px]">
                              <div className="flex items-center justify-between"><span className="t-sec">{i18t("Make-up")}</span><span className="num">{m.date ? fmtD(m.date) : '—'}</span></div>
                              <div className="t-mut mt-1">{!m.ci ? i18t("Survey not filled in") : m.ci.skipped ? i18t("Survey skipped") : [m.ci.waterIntake ? fmtWater(m.ci.waterIntake) : '', m.ci.workoutRating ? i18t("rating ") + m.ci.workoutRating + '/5' : '', m.ci.wellbeing ? WELL[m.ci.wellbeing - 1] : ''].filter(Boolean).join(' · ') || i18t("Survey skipped")}</div>
                            </div>
                          ))}
                        </div>
                      )}</Reveal>
                    </div>
                  );
                })}
              </div>
            )}
            {wlist.length > 6 && <button onClick={() => setHistAll(a => !a)} className="mt-2 w-full h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec text-[13px] font-semibold">{histAll ? i18t("Collapse") : i18t("Show all (") + wlist.length + ')'}</button>}
          </section>
        ))}
        {A('cal', i18t("Activity calendar"), 'cal', null, (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Activity calendar")}</h2>
            <div className="text-[12px] t-sec mb-3">{i18t("Last 8 weeks, columns start on Monday")}</div>
            <div className="grid gap-1" style={{ gridTemplateColumns: '24px repeat(8, minmax(0, 1fr))' }}>
              <span />
              {hmWeeks.map((wk, w) => <span key={w} className="num text-[10px] t-mut text-center">{wk[0].slice(8) + '.' + wk[0].slice(5, 7)}</span>)}
              {[0, 1, 2, 3, 4, 5, 6].map(d => weekdayShort(d)).map((dn, d) => (
                <React.Fragment key={d}>
                  <span className="text-[11px] t-mut self-center">{dn}</span>
                  {hmWeeks.map((wk, w) => {
                    const ds = wk[d], fut = ds > T, tr = !!trainSet[ds], ot = outMap[ds], cd = !!cardSet[ds];
                    const bg = fut ? 'var(--bg-control)' : (tr && ot) ? 'var(--accent)' : tr ? 'var(--accent-mid)' : ot ? 'transparent' : 'var(--bg-control)';
                    const shadow = [tr && ot ? '0 0 12px var(--glow-accent)' : '', ds === T ? '0 0 0 1.5px var(--text-primary)' : ''].filter(Boolean).join(', ');
                    const bd = (ot && !tr && !fut) ? '1.5px solid var(--accent-mid)' : '1.5px solid transparent';
                    const label = fmtD(ds) + (tr ? i18t(", workout") : '') + (cd ? ', ' + i18t("cardio") : '') + (ot ? ', ' + ot.join(', ') : '');
                    return <div key={w} title={label} aria-label={label} className="aspect-square rounded-md" style={{ border: bd, background: bg, opacity: fut ? 0.25 : 1, boxShadow: shadow || 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cd && <span className="block w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-primary)' }} />}</div>;
                  })}
                </React.Fragment>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[12px] t-sec">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent-mid)' }} />{i18t("Workout ·")}{' '}{trainCount}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'transparent', border: '1.5px solid var(--accent-mid)' }} />{i18t("Off-gym ·")}{' '}{outCount}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent)', boxShadow: '0 0 12px var(--glow-accent)' }} />{i18t("Both")}</span>
              {(st.cardio || []).length > 0 && <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-primary)' }} />{i18t("Cardio ·")}{' '}{cardCount}</span>}
            </div>
          </section>
        ))}
        {A('cyc', i18t("Cycle volume"), 'chart', null, (
          <section className={cardCls + " p-4"}>
            <div className="flex items-start justify-between gap-3 mb-1">
              <div>
                <h2 className="text-[17px] font-semibold">{prev ? i18t("Cycle {{c}} vs cycle {{p}}", { c: st.cycle, p: st.cycle - 1 }) : i18t("Cycle") + ' ' + st.cycle}</h2>
                <div className="text-[12px] t-sec">{i18t("Weekly volume")}{hasPrev ? i18t(": gray — previous cycle") : ''}</div>
              </div>
              {hasPrev && <span className="num text-[22px] font-bold" style={{ color: pct(cur.total, prev.total) >= 0 ? ACCENT : 'var(--danger)' }}>{fmtPct(pct(cur.total, prev.total))}</span>}
            </div>
            {cur.has || hasPrev ? <BarsChart cur={cur.wt} prev={prev ? prev.wt : [0, 0, 0]} hasPrev={hasPrev} /> : <div className="text-[14px] t-sec py-6 text-center">{i18t("No data for this cycle yet.")}</div>}
            {hasPrev && (
              <div className="mt-2 divide-y divide-[color:var(--border-subtle)] border-t border-[color:var(--border-subtle)]">
                {cur.wt.map((_, i) => (cur.wt[i] > 0 && prev.wt[i] > 0) ? (
                  <div key={i} className="flex justify-between py-2.5 text-[14px]">
                    <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: WEEKS[i].color }} />{i18t("Week")}{' '}{i + 1}</span>
                    <span className="num t-sec">{fmtKg(prev.wt[i])} → {fmtKg(cur.wt[i])}<span className="u">{wLab()}</span> <b className="ms-1" style={{ color: pct(cur.wt[i], prev.wt[i]) >= 0 ? ACCENT : 'var(--danger)' }}>{fmtPct(pct(cur.wt[i], prev.wt[i]))}</b></span>
                  </div>
                ) : null)}
                {e1Avg != null && (
                  <div className="flex justify-between py-2.5 text-[14px]">
                    <span>{i18t("Average e1RM")}</span>
                    <b className="num" style={{ color: e1Avg >= 0 ? ACCENT : 'var(--danger)' }}>{fmtPct(e1Avg)}</b>
                  </div>
                )}
              </div>
            )}
            {!hasPrev && <div className="text-[13px] t-sec mt-2">{i18t("Comparison will appear once the previous cycle has completed sets.")}</div>}
          </section>
        ))}
      </div>)}

      {seg === 'cardio' && <CardioAnalytics st={st} range={noteRange || [addDays(T, -29), T]} compact />}

      {seg === 'body' && <BodyMeasures st={st} setSt={setSt} />}

      {A('ai', i18t("AI coach"), 'copy', null, (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("AI coach")}</h2>
            <p className="text-[13px] t-sec mt-1">{i18t("A structured summary of workouts, weights, cycle trends and off-gym notes for the selected period.")}</p>
            <button onClick={copyReport} className="mt-3 w-full h-13 py-3.5 rounded-[var(--radius-control)] font-semibold text-[16px] t-pri bg-[var(--bg-control)] ring-1 ring-[color:var(--border-accent)] flex items-center justify-center gap-2"><span style={{ color: ACCENT }} className="flex"><Icon n="copy" size={19} /></span>{i18t("Copy report for AI coach")}</button>
            {report && <textarea ref={taRef} id="report-text" readOnly aria-label={i18t("Report text")} className="mt-3 w-full h-56 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 text-[12px] leading-relaxed t-pri resize-none" value={report} onFocus={e => e.target.select()} />}
          </section>
      ))}
      {isSimple(st) && anyDoneEver(st) && <button onClick={() => navBus.go && navBus.go('more')} className="w-full text-start p-4 rounded-[var(--radius-card)] bg-[var(--bg-control)] flex items-center gap-3" style={tapStyle}><span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="chart" size={17} /></span><span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold">{i18t("More analytics")}</span><span className="block text-[13px] t-sec">{i18t("Load map, recovery, goals, weekly review and the AI coach are in advanced mode (More).")}</span></span><Icon n="right" size={18} /></button>}
    </div>
  );
}


function LangModal({ onClose }) {
  const [q, setQ] = useState('');
  useLang();
  const nq = norm(q.trim());
  const list = LANGS.filter(l => !nq || norm(l.native).includes(nq) || norm(l.en).includes(nq) || norm(l.code).includes(nq));
  useDialogFocus(onClose);
  const pick = code => { setLanguage(code).then(onClose, onClose); };
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={i18t("Language")} className="enter w-full max-w-md" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', padding: 16, paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))', maxHeight: '82%', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[17px] font-semibold">{i18t("Language")}</h2>
          <button aria-label={i18t("Close")} onClick={onClose} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={18} /></button>
        </div>
        <input id="lang-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={i18t("Search language")} aria-label={i18t("Search language")} autoComplete="off" autoCapitalize="off" spellCheck={false} className="h-11 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[15px] t-pri mb-2" />
        <div role="listbox" aria-label={i18t("Language")} className="overflow-y-auto" style={{ minHeight: 0, flex: 1, overscrollBehavior: 'contain' }}>
          {list.length === 0 && <div className="py-6 text-center text-[14px] t-mut">{i18t("No languages found")}</div>}
          {list.map(l => {
            const on = l.code === CUR.code;
            return (
              <button key={l.code} role="option" aria-selected={on} lang={l.code} onClick={() => pick(l.code)} className="w-full min-h-[52px] py-2 px-3 rounded-[var(--radius-control)] flex items-center justify-between gap-3 text-start" style={{ background: on ? 'var(--accent-soft)' : 'transparent', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold truncate" style={{ color: on ? 'var(--accent)' : 'var(--text-primary)' }}>{l.native}</span>
                  <span className="block text-[12px] t-mut truncate">{l.en}{READY_RES.has(l.res) ? '' : ' · ' + i18t("Translation in progress")}</span>
                </span>
                {on && <span style={{ color: 'var(--accent)' }}><Icon n="check" size={20} /></span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>, document.body);
}
function LangRow() {
  useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} aria-haspopup="dialog" className="w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 flex items-center justify-between text-[15px] font-semibold t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
        <span lang={CUR.code}>{CUR.native}</span>
        <span className="t-sec flex items-center gap-1 text-[13px] font-medium num">{CUR.code}<Icon n="right" size={16} /></span>
      </button>
      {open && <LangModal onClose={() => setOpen(false)} />}
    </>
  );
}

/* ---------- Приложение ---------- */
function Crash({ error }) {
  const [armed, setArmed] = useState(false);
  const [copied, setCopied] = useState('');
  const text = String(error && (error.stack || error.message || error)).slice(0, 1200);
  const [rep2, setRep2] = useState('');
  return (
    <div className="gutter mx-auto max-w-md" style={{ paddingTop: 48 }}>
      <h1 className="h1">{i18t("The diary failed to start")}</h1>
      <p className="t-sec mt-2 text-[15px]">{i18t("Your records in the browser are untouched. Error text:")}</p>
      <pre className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 text-[12px] t-sec" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</pre>
      <div className="mt-3 flex flex-col gap-2">
        <button onClick={async () => setRep2(await copyText(i18t("Error in GymOtrYAd") + ' ' + APP.version + '\n' + navigator.userAgent + '\n\n' + text) ? i18t("Error copied. Send it to {{e}}", { e: APP.email }) : APP.email)} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold">{i18t("Copy error for the developer")}</button>
        {rep2 && <div className="text-[13px] t-sec select-all" role="status">{rep2}</div>}
        <button onClick={() => window.__recover && window.__recover('cache')} className="h-12 rounded-[var(--radius-control)] font-semibold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("Clear cache and reload")}</button>
        <button onClick={() => { if (window.__copyData) window.__copyData().then(ok => setCopied(ok ? i18t("Data copied") : i18t("Couldn't copy"))); }} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold">{copied || i18t("Copy data")}</button>
        <button onClick={() => { if (!armed) { setArmed(true); return; } window.__recover && window.__recover('data'); }} className="h-12 rounded-[var(--radius-control)] font-semibold" style={armed ? { background: 'var(--danger)', color: 'var(--on-accent)' } : { background: 'var(--danger-soft)', color: 'var(--danger)' }}>{armed ? i18t("Tap again: delete diary") : i18t("Reset diary data")}</button>
      </div>
    </div>
  );
}
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch() { window.__booted = true; }
  render() { return this.state.err ? <Crash error={this.state.err} /> : this.props.children; }
}

/* ---------- Первый запуск: онбординг, пример данных ---------- */
function parseBackupText(text) {
  const j = JSON.parse(text);
  const d = j && j.data ? j.data : j;
  if (!d || !Array.isArray(d.program) || !d.program.length || !d.logs || typeof d.logs !== 'object') throw new Error('bad');
  const merged = migrate({ ...defaultState(), ...d, v: d.v || 1 });
  merged.maxCycle = Math.max(merged.maxCycle || 1, merged.cycle || 1);
  if (!merged.program.some(x => x.id === merged.day)) merged.day = merged.program[0].id;
  if (!Array.isArray(merged.notes)) merged.notes = [];
  return merged;
}
const ONB_KEY = 'smart-training-diary-onboarded';
function isFirstRun() {
  try { return !localStorage.getItem(KEY) && !localStorage.getItem(ONB_KEY); } catch (e) { return false; }
}
/* Пример: две недели первого цикла по текущей программе, кардио и вес. Помечается флагом demo. */
function buildDemo(p) {
  const T = today();
  const s = { ...p, logs: { ...(p.logs || {}) }, cardio: (p.cardio || []).slice(), body: (p.body || []).slice(), checkins: { ...(p.checkins || {}) }, demo: true };
  const at = (date, h, m) => { const [y, mo, d] = date.split('-').map(Number); return new Date(y, mo - 1, d, h, m).getTime(); };
  if (p.mode !== 'cardio') {
    const days = p.program.filter(d => d.exercises.length);
    const n = days.length * 2, dates = [];
    let off = 1;
    for (let i = 0; i < n; i++) { dates.unshift(addDays(T, -off)); off += i % 3 === 2 ? 3 : 2; }
    let k = 0;
    [1, 2].forEach(w => days.forEach(d => {
      const date = dates[k++];
      let t = at(date, 18, 30);
      d.exercises.forEach((e, ei) => {
        const step = num(e.step) > 0 ? num(e.step) : 2.5;
        const raw = step >= 2.5 ? 40 + (ei % 4) * 10 : 12 + (ei % 4) * 3;
        const base = Math.max(step * 4, Math.round(raw / step) * step);
        const W = w === 1 ? base : Math.round(base * 1.12 / step) * step;
        const reps = w === 1 ? [12, 12, 11, 10] : [9, 9, 8, 8];
        const sets = [];
        [[0.5, 10], [0.75, 5]].forEach(([f, r]) => { t += 90000; sets.push({ w: String(Math.max(step, Math.round(W * f / step) * step)), r: String(r), rir: null, done: true, d: date, wu: true, t }); });
        reps.forEach((r, i) => { t += 150000; sets.push({ w: String(W), r: String(r), rir: 2, done: true, d: date, wu: false, t, rest: i === 0 ? null : 110, workDuration: 40 }); });
        s.logs[lk(1, w, e.id)] = { sets };
      });
      s.checkins['1|' + w + '|' + d.id] = { waterIntake: 1000, workoutRating: 4, wellbeing: 4, skipped: false, date, savedAt: t };
    }));
    s.cycle = 1; s.maxCycle = Math.max(1, p.maxCycle || 1); s.week = 3; s.day = days[0] ? days[0].id : p.day;
  }
  if (p.mode !== 'strength') {
    [[20, 'walk', 45, 4.2, 112, 2, 190], [17, 'run', 30, 4.8, 151, 3, 330], [13, 'bike', 40, 14, 128, 3, 300], [10, 'walk', 50, 4.8, 110, 2, 210], [6, 'run', 32, 5.2, 149, 4, 350], [3, 'elliptical', 35, 0, 135, 3, 290], [1, 'walk', 40, 3.9, 108, 2, 170]]
      .forEach(([ago, type, min, km, hr, feel, kcal]) => { const date = addDays(T, -ago); s.cardio.push({ id: uid(), date, type, min, km, hr, feel, kcal, ko: false, note: '', kg: 0, t: at(date, 8, 0) }); });
  }
  [[21, 82.6], [14, 82.1], [7, 81.7], [1, 81.2]].forEach(([ago, kg]) => s.body.push({ date: addDays(T, -ago), kg }));
  return s;
}
function clearDemo(p) {
  return { ...p, logs: {}, cardio: [], body: [], girth: [], checkins: {}, notes: [], plan: {}, makeups: [], mkActive: null, sGoals: [], deloads: [], dlSkip: '', cycle: 1, maxCycle: 1, week: 1, day: p.program[0] ? p.program[0].id : p.day, demo: false };
}

function OnbChoice({ on, title, sub, onPick, role = 'radio' }) {
  return (
    <button role={role} aria-checked={role === 'radio' ? on : undefined} onClick={onPick} className="w-full text-start p-3.5 rounded-[var(--radius-control)] flex items-center gap-3" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'transparent') }}>
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-semibold">{title}</span>
        {sub && <span className="block text-[13px] t-sec mt-0.5 leading-snug">{sub}</span>}
      </span>
      {role !== 'radio' && <span className="shrink-0 flex t-mut"><Icon n="right" size={18} /></span>}
      {role === 'radio' && <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center" style={{ border: '2px solid ' + (on ? 'var(--accent)' : 'var(--border-subtle)'), background: on ? 'var(--accent)' : 'transparent', color: 'var(--on-accent)' }}>{on && <Icon n="check" size={14} sw={3} />}</span>}
    </button>
  );
}

function Onboarding({ st, setSt, onDone }) {
  useLang();
  const [step, setStep] = useState(0);
  const [prog, setProg] = useState(PROG_TPL[0] ? PROG_TPL[0].id : (st.progId || 'main'));
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);
  useDialogFocus(null);
  const mode = st.mode || 'strength';
  useEffect(() => { if (!st.level) setSt(p => (p.level ? p : { ...p, level: 'simple' })); }, []);
  const g = normGoals(st.cGoals);
  const setG = patch => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), ...patch } }));
  const progs = PROG_TPL.map(t => t.id).map(id => progInfo(id, st));
  const next = () => {
    if (step === 1 && mode !== 'cardio' && prog !== (st.progId || 'main')) setSt(p => switchProgram(p, prog));
    setStep(x => Math.min(2, x + 1));
  };
  const finish = f => { if (f) setSt(f); try { localStorage.setItem(ONB_KEY, '1'); } catch (e) {} onDone(); };
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try { const m = parseBackupText(String(rd.result)); finish(() => sane(m)); notify(i18t("Backup loaded")); }
      catch (e) { setMsg(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
    };
    rd.onerror = () => setMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const h2 = 'text-[13px] font-semibold t-sec uppercase tracking-wide mb-2';
  const titles = [i18t("Welcome"), mode === 'cardio' ? i18t("Weekly goal") : i18t("Choose a program"), i18t("How do you want to start?")];
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="onb-title" className="fixed inset-0 z-50 overflow-y-auto" style={{ background: 'var(--bg-app)' }}>
      <div className="gutter mx-auto w-full max-w-md flex flex-col" style={{ minHeight: '100%', paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}>
        <div className="flex items-center justify-between h-10">
          <div className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} className="h-1.5 rounded-full" style={{ width: i === step ? 22 : 8, background: i <= step ? 'var(--accent)' : 'var(--border-subtle)', transition: 'width var(--t-data) var(--ease)' }} />)}</div>
          <button onClick={() => finish(null)} className="h-10 px-2 text-[14px] font-semibold t-sec" style={tapStyle}>{i18t("Skip")}</button>
        </div>
        <div className="text-[13px] t-sec mt-4 num">{i18t("Step {{n}} of {{t}}", { n: step + 1, t: 3 })}</div>
        <h1 id="onb-title" className="h1">{titles[step]}</h1>
        <div key={step} className="enter flex-1 mt-4 space-y-5">
          {step === 0 && (<>
            <p className="text-[15px] t-sec leading-relaxed">{i18t("Three short steps and you can train. Everything can be changed later in “More”.")}</p>
            <div>
              <div className={h2}>{i18t("What will you log?")}</div>
              <div className="space-y-2" role="radiogroup" aria-label={i18t("Mode")}>
                <OnbChoice on={mode === 'strength'} title={i18t("Strength")} sub={i18t("Sets, weights and progression by cycles")} onPick={() => setSt(p => ({ ...p, mode: 'strength' }))} />
                <OnbChoice on={mode === 'cardio'} title={i18t("Cardio")} sub={i18t("Walking, running, cycling, body weight and weekly goals")} onPick={() => setSt(p => ({ ...p, mode: 'cardio' }))} />
                <OnbChoice on={mode === 'both'} title={i18t("Both")} sub={i18t("Strength workouts and cardio in one diary")} onPick={() => setSt(p => ({ ...p, mode: 'both' }))} />
              </div>
            </div>
            <div>
              <div className={h2}>{i18t("How much to show")}</div>
              <div className="space-y-2" role="radiogroup" aria-label={i18t("App mode")}>
                <OnbChoice on={st.level !== 'pro'} title={RQ('Простой', 'Simple')} sub={i18t("Recommended to start: diary, program, history and records without extra settings. Everything else opens with one tap later.")} onPick={() => setSt(p => ({ ...p, level: 'simple' }))} />
                <OnbChoice on={st.level === 'pro'} title={RQ('Продвинутый', 'Advanced')} sub={i18t("All features at once: planning, periodization, recovery, AI coach.")} onPick={() => setSt(p => ({ ...p, level: 'pro' }))} />
              </div>
            </div>
            <div>
              <div className={h2}>{i18t("Measurement units")}</div>
              <UnitsSwitch st={st} setSt={setSt} />
            </div>
            <div>
              <div className={h2}>{i18t("Language")}</div>
              <LangRow />
            </div>
          </>)}
          {step === 1 && mode === 'cardio' && (<>
            <p className="text-[15px] t-sec leading-relaxed">{i18t("Set a target for the week. Progress rings in the diary follow it.")}</p>
            <div>
              <div className={h2}>{i18t("Minutes per week")}</div>
              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={i18t("Minutes per week")}>
                {[90, 150, 200, 300].map(v => <button key={v} role="radio" aria-checked={g.min === v} onClick={() => setG({ min: v })} className={'h-12 rounded-[var(--radius-control)] num text-[16px] font-semibold ' + (g.min === v ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>{v}</button>)}
              </div>
              <div className="text-[13px] t-sec mt-2">{i18t("WHO suggests 150 or more")}</div>
            </div>
            <div>
              <div className={h2}>{i18t("Sessions per week")}</div>
              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={i18t("Sessions per week")}>
                {[2, 3, 4, 5].map(v => <button key={v} role="radio" aria-checked={g.sessions === v} onClick={() => setG({ sessions: v })} className={'h-12 rounded-[var(--radius-control)] num text-[16px] font-semibold ' + (g.sessions === v ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>{v}</button>)}
              </div>
            </div>
          </>)}
          {step === 1 && mode !== 'cardio' && (<>
            <p className="text-[15px] t-sec leading-relaxed">{i18t("Start from a ready program. You can edit it, switch it, or build your own in the “Program” tab.")}</p>
            <div className="space-y-2" role="radiogroup" aria-label={i18t("Program")}>
              {progs.map(info => <OnbChoice key={info.id} on={prog === info.id} title={info.name} sub={i18t("{{d}} days a week · ~{{m}} min", { d: info.days, m: info.mins }) + (info.tag ? ' · ' + info.tag : '')} onPick={() => setProg(info.id)} />)}
            </div>
          </>)}
          {step === 2 && (<>
            <p className="text-[15px] t-sec leading-relaxed">{i18t("Data stays on this device. Save a backup from time to time in “More”.")}</p>
            <div className="space-y-2">
              <OnbChoice role="button" title={i18t("Start from scratch")} sub={i18t("An empty diary with your settings")} onPick={() => finish(null)} />
              <OnbChoice role="button" title={i18t("Load a backup")} sub={i18t("A JSON file saved from this app on another device")} onPick={() => { setMsg(''); try { fileRef.current && fileRef.current.click(); } catch (e) {} }} />
              <OnbChoice role="button" title={i18t("See it with sample data")} sub={i18t("Two weeks of made-up workouts to explore the app. You can clear them with one tap.")} onPick={() => finish(p => buildDemo(p))} />
              <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} aria-hidden="true" tabIndex={-1} />
              <p className="text-[12px] t-mut leading-snug pt-2">{i18t("The app gives general training guidance and is not medical advice. If you have health conditions, pain or injuries, talk to a doctor before training.")}</p>
              {msg && <div className="text-[14px] p-3 rounded-[var(--radius-control)]" role="alert" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>{msg}</div>}
            </div>
          </>)}
        </div>
        <div className="sticky bottom-0 flex gap-2 mt-6 pt-4 pb-1" style={{ background: 'linear-gradient(to bottom, transparent, var(--bg-app) 40%)' }}>
          {step > 0 && <button onClick={() => setStep(x => x - 1)} className="h-12 px-5 rounded-[var(--radius-control)] text-[15px] font-semibold bg-[var(--bg-control)]" style={tapStyle}>{i18t("Back")}</button>}
          {step < 2 && <button onClick={next} className="flex-1 h-12 rounded-[var(--radius-control)] text-[15px] font-semibold" style={{ ...tapStyle, ...btnPri }}>{i18t("Next")}</button>}
        </div>
      </div>
    </div>
  );
}

function DemoBanner({ setSt }) {
  return (
    <div className="mb-3 p-3 rounded-[var(--radius-control)] flex items-center gap-3" role="note" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-accent)' }}>
      <span className="flex-1 min-w-0 text-[13px] leading-snug">{i18t("Sample data: made-up workouts to show how the app works.")}</span>
      <button onClick={() => { setSt(p => clearDemo(p)); notify(i18t("Sample data cleared")); try { window.scrollTo(0, 0); } catch (e) {} }} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, ...btnPri }}>{i18t("Clear and start")}</button>
    </div>
  );
}

function App() {
  useLang();
  useEffect(() => { installExitGhosts(); installSegGlide(); }, []);
  const [st, setSt] = useState(load);
  UNIT.sys = st.units === 'imperial' ? 'imperial' : 'metric';
  applyPer(st.per);
  DLX.set = dlKeys(st); DLX.ids = new Set(st.program.flatMap(d => d.exercises.map(e => e.id)));
  const [tab, setTab] = useState('log');
  const [onb, setOnb] = useState(isFirstRun);
  const sw = useStopwatch();
  const cyc = useSetCycle();
  const [last, setLast] = useState(null);
  useEffect(() => { window.__booted = true; }, []);
  const hadSaved = useRef(hasSaved());
  /* Запись с короткой задержкой (быстрее отклик на нажатия), при сворачивании или закрытии — сразу */
  const saveT = useRef(0), stSave = useRef(st);
  stSave.current = st;
  const flushSave = useRef(() => { clearTimeout(saveT.current); saveT.current = 0; try { localStorage.setItem(KEY, JSON.stringify(stSave.current)); } catch (e) {} });
  useEffect(() => { clearTimeout(saveT.current); saveT.current = setTimeout(flushSave.current, 350); }, [st]);
  useEffect(() => {
    const f = () => { if (saveT.current) flushSave.current(); };
    const v = () => { if (document.visibilityState === 'hidden') f(); };
    window.addEventListener('pagehide', f); document.addEventListener('visibilitychange', v); window.addEventListener('beforeunload', f);
    return () => { window.removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', v); window.removeEventListener('beforeunload', f); };
  }, []);
  const mirrorT = useRef(0), restoreDone = useRef(hadSaved.current);
  const wDone = useRef(null), autoT = useRef(0);
  useEffect(() => {
    let n = 0; try { n = countWorkouts(st); } catch (e) {}
    if (wDone.current === null) { wDone.current = n; return; }
    if (n > wDone.current) { clearTimeout(autoT.current); const snap = st; autoT.current = setTimeout(() => { autoBackup(snap); }, 1500); }
    wDone.current = n;
  }, [st]);
  const [mirrorTick, setMirrorTick] = useState(0);
  useEffect(() => {
    if (!restoreDone.current) return;
    clearTimeout(mirrorT.current);
    mirrorT.current = setTimeout(() => { IDB.set('state', JSON.stringify(st)).then(() => { STORE.mirror = true; }).catch(() => {}); }, 800);
    return () => clearTimeout(mirrorT.current);
  }, [st, mirrorTick]);
  useEffect(() => {
    try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(v => { STORE.persisted = v; if (!v && navigator.storage.persist) navigator.storage.persist().then(x => { STORE.persisted = x; }).catch(() => {}); }).catch(() => {}); } catch (e) {}
    if (hadSaved.current) return;
    let off = false;
    const done = () => { restoreDone.current = true; setMirrorTick(x => x + 1); };
    IDB.get('state').then(raw => {
      if (off) return;
      if (!raw) return done();
      try {
        const p = JSON.parse(raw);
        if (!(p && Array.isArray(p.program) && p.program.length && p.logs)) return done();
        const anyData = Object.keys(p.logs).length || (p.cardio || []).length || (p.body || []).length;
        if (!anyData) return done();
        restoreDone.current = true;
        setSt(sane(renameOld(migrate({ ...defaultState(), ...p, v: p.v || 1 }))));
        setOnb(false);
        try { localStorage.setItem(ONB_KEY, '1'); } catch (e) {}
        notify(i18t("Your data was restored from the browser's backup storage"));
      } catch (e) { done(); }
    }).catch(() => done());
    return () => { off = true; };
  }, []);
  const color = ACCENT;
  const [toast, setToast] = useState(null);
  const tRef = useRef(0);
  const stRef = useRef(st);
  stRef.current = st;
  useEffect(() => {
    toastBus.fn = m => { clearTimeout(tRef.current); setToast({ m, k: Date.now() }); tRef.current = setTimeout(() => setToast(null), 2000); };
    toastBus.undo = m => { const prev = stRef.current; clearTimeout(tRef.current); setToast({ m, k: Date.now(), undo: () => { setSt(prev); clearTimeout(tRef.current); setToast(null); } }); tRef.current = setTimeout(() => setToast(null), 5000); };
    return () => { toastBus.fn = null; toastBus.undo = null; clearTimeout(tRef.current); };
  }, []);
  const [online, setOnline] = useState(() => { try { return navigator.onLine !== false; } catch (e) { return true; } });
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    try { const f = document.querySelector('[role="menu"] [role="menuitem"]'); if (f) f.focus(); } catch (err) {}
    const k = e => { if (e.key === 'Escape') { setMenuOpen(false); try { if (menuBtn.current) menuBtn.current.focus(); } catch (err) {} } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [menuOpen]);
  const cardioMode = st.mode === 'cardio', bothMode = st.mode === 'both';
  const t = tab === 'more' ? 'more'
    : cardioMode ? (tab.indexOf('c-') === 0 ? tab : 'c-log')
    : bothMode ? (tab === 'c-log' ? 'log' : tab === 'c-stats' ? 'stats' : tab)
    : (tab.indexOf('c-') === 0 ? 'log' : tab);
  const [todaySeg, setTodaySegRaw] = useState(() => { try { return localStorage.getItem('diary-today-seg') === 'cardio' ? 'cardio' : 'str'; } catch (e) { return 'str'; } });
  const setTodaySeg = v => { setTodaySegRaw(v); try { localStorage.setItem('diary-today-seg', v); } catch (e) {} };
  const todayCardio = bothMode && t === 'log' && todaySeg === 'cardio';
  const gymLog = t === 'log' && !todayCardio;
  const setMode = m => { setSt(p => ({ ...p, mode: m })); setTab(tab === 'more' ? 'more' : (m === 'cardio' ? 'c-log' : 'log')); try { window.scrollTo(0, 0); } catch (e) {} };
  const tabs = cardioMode ? [['c-log', i18t("Cardio"), 'activity'], ['c-weight', i18t("Weight"), 'trend'], ['c-stats', i18t("Analytics"), 'chart']]
    : bothMode ? [['log', i18t("Today"), 'dumbbell'], ['program', i18t("Program"), 'list'], ['stats', i18t("Analytics"), 'chart']]
    : [['log', i18t("Diary"), 'dumbbell'], ['program', i18t("Program"), 'list'], ['stats', i18t("Analytics"), 'chart']];
  const menuItems = cardioMode ? [['c-prog', i18t("Program"), 'list'], ['more', i18t("More"), 'sliders']]
    : bothMode ? [['c-weight', i18t("Weight"), 'trend'], ['c-prog', i18t("Cardio goals"), 'activity'], ['out', i18t("Off-gym"), 'heart'], ['more', i18t("More"), 'sliders']]
    : [['out', i18t("Off-gym"), 'heart'], ['more', i18t("More"), 'sliders']];
  if (isSimple(st)) { const k = menuItems.findIndex(m => m[0] === 'out'); if (k >= 0) menuItems.splice(k, 1); }
  const menuOn = menuItems.some(m => m[0] === t);
  const ui = st.ui || normUi(null);
  useEffect(() => {
    try {
      const gs = st.sGoals || [];
      if (!gs.some(g => !g.done)) return;
      const T = today(), hit = [];
      gs.forEach(g => { if (g.done) return; const c = goalCalc(st, g, T); if (c.reached) hit.push({ id: g.id, at: c.reachedAt || T, g }); });
      if (!hit.length) return;
      setSt(p => ({ ...p, sGoals: (p.sGoals || []).map(g => { const h = hit.find(x => x.id === g.id); return h && !g.done ? { ...g, done: true, doneAt: h.at } : g; }) }));
      notify(i18t("Goal reached: {{n}}, {{t}} {{u}}", { n: hit[0].g.name, t: fW(hit[0].g.target), u: wLab() }));
    } catch (e) {}
  }, [st.logs, st.sGoals]);
  const wrapRef = useRef(null);
  const [edit, setEdit] = useState(false);
  const [kids, setKids] = useState({ list: [], fm: [] });
  const kidsSig = useRef('');
  const arrangeable = ARR_TABS.includes(t);
  const lay = ui.layout[t] || null;
  useEffect(() => { applyTheme(ui); }, [ui]);
  useEffect(() => { if (edit && !arrangeable) setEdit(false); }, [edit, arrangeable]);
  useEffect(() => {
    let mo = null;
    const run = () => {
      try {
        const res = arrangeable ? applyArrange(wrapRef.current, t, lay, edit) : (applyArrange(wrapRef.current, t, null, false), []);
        const sig = t + '|' + edit + '|' + res.map(k => [k.key, k.rank, k.w, k.s, k.h ? 1 : 0, k.host ? 1 : 0].join(':')).join(',');
        if (sig !== kidsSig.current) { kidsSig.current = sig; setKids(edit ? { list: res.filter(k => k.host), fm: res.fm || [] } : { list: [], fm: [] }); }
      } catch (e) {}
    };
    run();
    try { if (window.MutationObserver && wrapRef.current) { mo = new window.MutationObserver(run); mo.observe(wrapRef.current, { childList: true }); if (wrapRef.current.firstElementChild) mo.observe(wrapRef.current.firstElementChild, { childList: true }); } } catch (e) {}
    return () => { if (mo) mo.disconnect(); };
  });
  const patchLay = f => setSt(p => { const u = normUi(p.ui); const cur = u.layout[t] || { order: [], cfg: {} }; const nx = f({ order: cur.order.slice(), cfg: { ...cur.cfg } }); return { ...p, ui: normUi({ ...u, layout: { ...u.layout, [t]: nx } }) }; });
  const moveBlock = (key, dir) => patchLay(l => { const a = kids.fm.slice(), i = a.indexOf(key), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return l; [a[i], a[j]] = [a[j], a[i]]; return { ...l, order: a }; });
  const cfgBlock = (key, patch) => patchLay(l => ({ ...l, cfg: { ...l.cfg, [key]: { ...(l.cfg[key] || {}), ...patch } } }));
  const startArrange = id => { setTab(id); setEdit(true); try { window.scrollTo(0, 0); } catch (e) {} };
  navBus.go = id => { setTab(id); try { window.scrollTo(0, 0); } catch (e) {} };
  return (
    <div>
      <a href="#main" className="skip" onClick={e => { e.preventDefault(); try { const m = document.getElementById('main'); if (m) { m.focus({ preventScroll: true }); m.scrollIntoView(); } } catch (err) {} }}>{i18t("Skip to content")}</a>
      <main id="main" tabIndex={-1} aria-hidden={onb ? true : undefined} className="gutter mx-auto w-full max-w-md" style={{ paddingTop: 20, paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' }}>
        {gymLog && <RestPill cyc={cyc} sw={sw} />}
        {st.demo && t !== 'more' && <DemoBanner setSt={setSt} />}
        {(t === 'log' || t === 'c-log') && (() => {
          const view = bothMode ? (todaySeg === 'cardio' ? 'cardio' : 'strength') : (cardioMode ? 'cardio' : 'strength');
          const pick = v => {
            if (v === view) return;
            if (bothMode) { setTodaySeg(v === 'cardio' ? 'cardio' : 'str'); try { window.scrollTo(0, 0); } catch (e) {} }
            else setMode(v);
          };
          const toggleBoth = () => {
            if (bothMode) setMode(todaySeg === 'cardio' ? 'cardio' : 'strength');
            else { setTodaySeg(cardioMode ? 'cardio' : 'str'); setMode('both'); }
          };
          return (
            <div className="flex items-center gap-2 mb-3">
              <div className="seg p-1 flex gap-1 flex-1 min-w-0" role="radiogroup" aria-label={i18t("Mode")}>
                {[['strength', i18t("Strength"), 'dumbbell'], ['cardio', i18t("Cardio"), 'activity']].map(([id, label, icon]) => (
                  <button key={id} role="radio" aria-checked={view === id} onClick={() => pick(id)} className={'flex-1 min-w-0 h-10 px-1 rounded-[var(--radius-control)] font-semibold flex items-center justify-center gap-1 ' + (view === id ? 'seg-on' : 't-sec')} style={{ ...tapStyle, fontSize: 'clamp(13px,4vw,14px)' }}>{(typeof window === 'undefined' || window.innerWidth >= 360) && <span className="shrink-0 flex"><Icon n={icon} size={16} /></span>}<span className="truncate">{label}</span></button>
                ))}
              </div>
              <button role="switch" aria-checked={bothMode} onClick={toggleBoth} aria-label={i18t("Strength and cardio together")} className="shrink-0 h-12 ps-3 pe-2 rounded-[var(--radius-control)] flex items-center gap-2 text-[14px] font-semibold" style={{ ...tapStyle, background: bothMode ? 'var(--accent-soft)' : 'var(--bg-card)', border: '1px solid ' + (bothMode ? 'var(--border-accent)' : 'var(--border-subtle)'), color: bothMode ? 'var(--accent)' : 'var(--text-secondary)' }}>
                {i18t("Both")}
                <span className="relative w-9 h-5 rounded-full" style={{ background: bothMode ? 'var(--accent)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)' }} aria-hidden="true">
                  <span className="absolute top-0.5 w-4 h-4 rounded-full" style={{ left: bothMode ? 18 : 2, background: bothMode ? 'var(--on-accent)' : 'var(--text-muted)', transition: 'left var(--dur) var(--ease)' }} />
                </span>
              </button>
            </div>
          );
        })()}
        <div ref={wrapRef}><div key={t + (gymLog ? '|s' : '') + (todayCardio ? '|c' : '')} className="page">
        {gymLog && <LogTab st={st} setSt={setSt} sw={sw} cyc={cyc} last={last} setLast={setLast} />}
        {todayCardio && <CardioLog st={st} setSt={setSt} />}
        {t === 'program' && <ProgramTab st={st} setSt={setSt} onMode={setMode} />}
        {t === 'out' && <OutTab st={st} setSt={setSt} />}
        {t === 'stats' && <StatsTab st={st} setSt={setSt} />}
        {t === 'c-log' && <CardioLog st={st} setSt={setSt} />}
        {t === 'c-weight' && <WeightTab st={st} setSt={setSt} />}
        {t === 'c-prog' && <GoalsTab st={st} setSt={setSt} onMode={setMode} />}
        {t === 'c-stats' && <CardioStats st={st} setSt={setSt} />}
        {t === 'more' && <OtherTab st={st} setSt={setSt} onMode={setMode} onArrange={startArrange} />}
        </div></div>
      </main>
      <div className="fixed left-0 right-0 z-40 flex flex-col items-center gap-2 pointer-events-none gutter" style={{ bottom: 'calc(88px + env(safe-area-inset-bottom, 0px))' }} role="status" aria-live="polite">
        {!online && <div className="enter rounded-full px-3 py-1.5 text-[12px] font-medium" style={{ color: 'var(--text-muted)', background: 'var(--bg-glass)', border: '1px solid var(--border-subtle)', WebkitBackdropFilter: 'blur(20px)', backdropFilter: 'blur(20px)' }}>{i18t("Offline · data is saved on this device")}</div>}
        {toast && (toast.undo
          ? <div key={toast.k} data-exit="" className="enter glass pointer-events-auto rounded-full ps-4 pe-1.5 py-1.5 text-[14px] font-medium flex items-center gap-3 shadow-[0_8px_30px_var(--shadow)]" style={{ border: '1px solid var(--border-accent)', maxWidth: 'min(28rem, 100%)' }}><span className="min-w-0 truncate">{toast.m}</span><button onClick={toast.undo} className="shrink-0 h-9 px-4 rounded-full text-[14px] font-semibold" style={btnPri}>{i18t("Undo")}</button></div>
          : <div key={toast.k} data-exit="" className="enter glass rounded-[var(--radius-control)] px-4 py-2.5 text-[14px] font-medium text-center" style={{ border: '1px solid var(--border-accent)', maxWidth: 'min(28rem, 100%)' }}>{toast.m}</div>)}
      </div>
      {edit && arrangeable && (
        <div className="fixed left-0 right-0 z-40 flex justify-center gutter pointer-events-none" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
          <div className="enter pointer-events-auto glass rounded-full flex items-center gap-2 ps-4 pe-2 py-2 shadow-[0_8px_30px_var(--shadow)]" style={{ border: '1px solid var(--border-accent)' }} role="status">
            <span className="text-[13px] font-semibold">{i18t("Layout mode")}</span>
            {lay && <button onClick={() => patchLay(() => ({ order: [], cfg: {} }))} className="h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, background: 'var(--bg-control)' }}>{i18t("Reset screen")}</button>}
            <button onClick={() => setEdit(false)} className="h-9 px-4 rounded-full text-[13px] font-semibold" style={btnPri}>{i18t("Done")}</button>
          </div>
        </div>
      )}
      {edit && kids.list.map(k => k.host ? ReactDOM.createPortal(<ArrangeBar info={k} fm={kids.fm} onMove={moveBlock} onCfg={cfgBlock} />, k.host, k.key) : null)}
      {menuOpen && <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      {onb && <Onboarding st={st} setSt={setSt} onDone={() => { setOnb(false); setTab(st.mode === 'cardio' ? 'c-log' : 'log'); try { window.scrollTo(0, 0); } catch (e) {} }} />}
      <nav className="fixed bottom-0 left-0 right-0 z-30 glass gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', borderWidth: '1px 0 0 0' }} aria-label={i18t("Sections")}>
        <div className="mx-auto max-w-md grid grid-cols-4 pt-2 relative">
          {tabs.map(([id, label, icon]) => {
            const on = t === id;
            return (
              <button key={id} onClick={() => { setMenuOpen(false); if (id === t) { smartTop(); return; } setTab(id); window.scrollTo(0, 0); }} aria-current={on ? 'page' : undefined} className="flex flex-col items-center gap-1 py-1.5 rounded-[var(--radius-control)]" style={{ color: on ? color : 'var(--text-muted)' }}>
                <Icon n={icon} size={26} sw={on ? 2.4 : 1.9} />
                <span className="text-[11px] font-semibold whitespace-nowrap">{label}</span>
              </button>
            );
          })}
          <button ref={menuBtn} onClick={() => setMenuOpen(o => !o)} aria-haspopup="menu" aria-expanded={menuOpen} className="flex flex-col items-center gap-1 py-1.5 rounded-[var(--radius-control)]" style={{ color: menuOn || menuOpen ? color : 'var(--text-muted)' }}>
            <Icon n="dots" size={26} sw={menuOn ? 2.4 : 1.9} />
            <span className="text-[11px] font-semibold whitespace-nowrap">{i18t("Extras")}</span>
          </button>
          {menuOpen && (
            <div role="menu" aria-label={i18t("Extras")} className="enter absolute right-0 bottom-full mb-2 w-56 p-1.5" style={{ borderRadius: 'var(--radius-card)', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', boxShadow: '0 10px 30px rgba(0,0,0,.35)' }}>
              {menuItems.map(([id, label, icon]) => {
                const on = t === id;
                return (
                  <button key={id} role="menuitem" onClick={() => { setMenuOpen(false); if (id === t) { smartTop(); return; } setTab(id); try { window.scrollTo(0, 0); } catch (e) {} }} aria-current={on ? 'page' : undefined} className="w-full h-12 px-3 rounded-[var(--radius-control)] flex items-center gap-3 text-[15px] font-semibold text-start" style={{ color: on ? color : 'var(--text-primary)', background: on ? 'var(--accent-soft)' : 'transparent', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
                    <Icon n={icon} size={20} />{label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
(async () => {
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  const code = detectLang();
  try { await Promise.race([setLanguage(code, false), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  try { if (!localStorage.getItem(LANG_KEY)) localStorage.setItem(LANG_KEY, code); } catch (e) {}
  ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>);
})();
