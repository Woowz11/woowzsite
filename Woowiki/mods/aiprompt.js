const WW_AI_FENCE     = "`".repeat(3);
const WW_AI_FENCE_BIG = "`".repeat(5);

const WW_AI_DEFAULTS = {
	AiExamples : [ "elements", "inline" ],
	AiExtra    : "",
	AiButton   : true
};

const WW_AI_FLAGS     = { Pages: true, Full: false, Options: true, Api: true, Style: false };
const WW_AI_FLAG_KEYS = [ "Pages", "Full", "Options", "Api", "Style" ];

const WW_AI_TEXT = {
	AiTitle         : "Промпт для ИИ",
	AiButtonLabel   : "ИИ",
	AiTask          : "Задача для ИИ",
	AiTaskHint      : "Например: напиши 5 страниц про планеты и добавь элемент для таблицы характеристик",
	AiFlagPages     : "Список страниц",
	AiFlagFull      : "Тексты страниц целиком",
	AiFlagOptions   : "Опции этой вики",
	AiFlagApi       : "Справка для модов и своих элементов",
	AiFlagStyle     : "Стиль кода автора",
	AiCopy          : "Скопировать промпт",
	AiDownload      : "Скачать .txt",
	AiSize          : "Символов",
	AiTokens        : "примерно токенов"
};

const WW_AI_DOCS = {
	note      : ':::note … ::: — выноска-заметка',
	tip       : ':::tip … ::: — выноска-совет',
	warn      : ':::warn … ::: — выноска-предупреждение',
	danger    : ':::danger … ::: — выноска об опасности',
	callout   : 'общая выноска (формат смотри в примерах)',
	infobox   : 'карточка со сводкой о статье (формат смотри в примерах)',
	spoiler   : 'скрытый текст под раскрывающимся заголовком (формат смотри в примерах)',
	toc       : 'оглавление страницы (формат смотри в примерах)',
	pagelist  : 'список страниц, например по тегу (формат смотри в примерах)',
	include   : 'вставка содержимого другой страницы (формат смотри в примерах)',
	youtube   : 'видео YouTube (формат смотри в примерах)',
	popup     : 'своё всплывающее окно (формат смотри в примерах)',
	columns   : ':::columns … ::: — колонки, разделяются строкой |||',
	copy      : '{{copy "текст" label="Копировать"}} — поле с кнопкой копирования; :::copy label="..." — многострочный текст',
	iframe    : '{{iframe src="https://..." height=300 ratio=16:9 title="..."}} — внешний сайт; {{iframe page=id}} — другая страница этой вики (не саму себя); :::iframe height=120 с HTML внутри',
	video     : '{{video src=... poster=... controls=true autoplay=true muted=true loop=true width=...}}',
	audio     : '{{audio src=... controls=true loop=true width=...}}',
	vimeo     : '{{vimeo 76979871 ratio=16:9}}',
	map       : '{{map lat=55.7558 lon=37.6173 zoom=12 height=300 marker=true}}',
	figure    : '{{figure src=url caption="Подпись" align=right width=300 alt="Описание"}}',
	gallery   : ':::gallery cols=3 — каждая строка "url | подпись"',
	button    : '{{button page=id text="Текст" kind=ghost}} или {{button href="https://..." text="Текст"}}',
	badge     : '{{badge "текст" color=green icon=star}} — цвета gray blue green red yellow purple orange или любой CSS-цвет; иконки ok no warn info star heart new fire bolt lock gear pin bug book link flag clock plus minus up down arrow user tag, символ или адрес картинки; iconright=... — иконка справа',
	kbd       : '{{kbd Ctrl+Shift+P}} — клавиши; мышь: LMB RMB MMB Wheel Mouse4 Mouse5; геймпад: pad:A pad:LB (Xbox), ps:Cross ps:L1 (PlayStation)',
	mark      : '{{mark "текст"}} — выделение маркером',
	sup       : '{{sup "2"}} — верхний индекс',
	sub       : '{{sub "2"}} — нижний индекс',
	abbr      : '{{abbr "HTML" tip="HyperText Markup Language"}}',
	progress  : '{{progress 70 "Готовность"}} (или value= max= label=)',
	quote     : ':::quote author="Имя" source="Источник" … :::',
	color     : '{{color #ff8800}} или {{color "rgb(0 0 0 / 50%)" "Подпись"}} — любой CSS-цвет, в том числе с прозрачностью; bg=true красит фон',
	steps     : ':::steps … ::: — каждая строка один шаг',
	cards     : ':::cards … ::: — карточки разделяются строкой |||',
	timeline  : ':::timeline — строки "дата | событие"; ветки: "ветка | дата | событие", "ветка from родитель | дата | событие", "ветка into цель | дата | событие"',
	tabs      : ':::tabs … ::: — разделы начинаются со строки "@@ Заголовок"',
	accordion : ':::accordion exclusive=true open=true — разделы начинаются со строки "@@ Заголовок"',
	csv       : ':::csv header=true sep=tab — таблица из CSV (по умолчанию разделитель запятая)',
	chart     : ':::chart unit=% max=100 — строки "метка: число"',
	checklist : ':::checklist — строки "[x] готово" и "[ ] не готово" (только показ)',
	align     : ':::align right … ::: — выравнивание блока (left, right, center)',
	center    : ':::center … ::: — блок по центру',
	clear     : '{{clear}} — сбросить обтекание после figure align=right',
	backlinks : ':::backlinks — список страниц, которые ссылаются на эту',
	tagcloud  : '{{tagcloud}} — облако тегов',
	pagecount : '{{pagecount tag=...}} — число страниц (с тегом или всех)',
	random    : '{{random "Случайная страница" tag=...}} — ссылка на случайную страницу',
	define    : '::::define имя … :::: — свой шаблон; параметры {Имя}, {Имя|по умолчанию}, {1}, {Body}; использование :::имя арг=значение … :::',
	code      : ':::code lang=cs title="Player.cs" lines=true start=10 … ::: или :::code cs; инлайн {{code lang=cs "int X = 5;"}}; языки c cpp cs java javascript python lua markdown html css',
	dice      : '{{dice sides=20}} — бросок кубика'
};

const WW_AI_CSS = `
.ww-ai{ display:block; }
.ww-ai-flags{ display:flex; flex-wrap:wrap; gap:.4em 1.2em; margin:.6em 0 1em; }
.ww-ai-flags label{ cursor:pointer; user-select:none; }
.ww-ai-label{ display:block; margin:.8em 0 .3em; font-weight:600; }
.ww-ai textarea{ display:block; width:100%; box-sizing:border-box; padding:.6em .8em; font:13px/1.5 ui-monospace, Consolas, monospace; color:var(--ww-fg); background:var(--ww-code); border:1px solid var(--ww-border); border-radius:var(--ww-radius); resize:vertical; }
.ww-ai-task{ height:6em; }
.ww-ai-out{ height:60vh; }
.ww-ai-bar{ display:flex; flex-wrap:wrap; align-items:center; gap:.6em; margin:.8em 0; }
.ww-ai-bar button{ padding:.4em 1em; font:inherit; color:var(--ww-fg); background:var(--ww-panel); border:1px solid var(--ww-border); border-radius:var(--ww-radius); cursor:pointer; }
.ww-ai-bar button:hover{ border-color:var(--ww-accent); }
.ww-ai-size{ color:var(--ww-muted); }
`;

class WoowikiAi{
	constructor(Wiki){
		this.Wiki = Wiki;
		this.Docs = {};
		for(const Name in WW_AI_DOCS){ this.Docs[Name] = WW_AI_DOCS[Name]; }
	}

	// ----------------------------------------------------------------------

	/** Описание элемента для промпта. Пример: Wiki.AiPrompt.Describe("hello", "{{hello name=мир}} — приветствие") */
	Describe(Name, Text){
		this.Docs[Name] = Text;
	}

	ReadFlags(){
		try{
			const Flags = {};
			for(const Key in WW_AI_FLAGS){ Flags[Key] = WW_AI_FLAGS[Key]; }

			const Raw = this.Wiki.__StorageGet("aiprompt-flags");
			if(typeof Raw !== "string"){ return Flags; }

			const Parts = Raw.split(";");
			for(const Part of Parts){
				const Pair = Part.split("=");
				if(Pair.length !== 2){ continue; }
				if(Flags[Pair[0]] !== true && Flags[Pair[0]] !== false){ continue; }
				Flags[Pair[0]] = Pair[1] === "1";
			}

			return Flags;
		}catch(e){
			throw new ExceptionWW("Не удалось прочитать настройки промпта!", e);
		}
	}

	WriteFlags(Flags){
		try{
			const Parts = [];
			for(const Key of WW_AI_FLAG_KEYS){
				if(Flags[Key]){ Parts.push(`${Key}=1`); }else{ Parts.push(`${Key}=0`); }
			}
			this.Wiki.__StorageSet("aiprompt-flags", Parts.join(";"));
		}catch(e){
			throw new ExceptionWW("Не удалось записать настройки промпта!", e);
		}
	}

	Build(Task, Flags){
		try{
			const Parts = [];
			Parts.push(this.SectionRole());
			Parts.push(this.SectionLibrary());
			Parts.push(this.SectionFiles());
			Parts.push(this.SectionPageFormat());
			Parts.push(this.SectionSyntax());
			Parts.push(this.SectionElements());
			Parts.push(this.SectionSpecials());
			Parts.push(this.SectionThemes());
			if(Flags.Api){ Parts.push(this.SectionApi()); }
			if(Flags.Options){ Parts.push(this.SectionOptions()); }
			if(Flags.Pages){ Parts.push(this.SectionPages(Flags.Full)); }
			Parts.push(this.SectionExamples());
			if(Flags.Style){ Parts.push(this.SectionStyle()); }
			Parts.push(this.SectionRules());
			if(this.Wiki.Options.AiExtra !== ""){ Parts.push(`## Дополнительно от автора вики\n${this.Wiki.Options.AiExtra}`); }
			Parts.push(this.SectionTask(Task));

			return Parts.join("\n\n");
		}catch(e){
			throw new ExceptionWW(`Не удалось собрать промпт! Задача: ${Task.length} символов, настройки: ${JSON.stringify(Flags)}`, e);
		}
	}

	// ----------------------------------------------------------------------

	SectionRole(){
		return [
			"## Роль",
			"Ты помогаешь автору делать вики на библиотеке Woowiki. Ниже описано всё, что в этой вики есть: структура проекта, формат страниц, синтаксис, элементы и опции.",
			"Используй только то, что описано в этом тексте. Не выдумывай элементы, опции, методы и синтаксис. Если не уверен, как записывается элемент, посмотри примеры ниже или спроси."
		].join("\n");
	}

	SectionLibrary(){
		return [
			"## Что такое Woowiki",
			`Woowiki ${Woowiki.Version} — библиотека-конструктор википедий на чистом JavaScript. Без зависимостей и сборки, работает как статический сайт (в том числе на GitHub Pages).`,
			"- woowiki.js — база: каркас страницы, роутинг по hash (#/id, #/id/раздел, #/special:имя/аргумент), хранилище страниц, markdown, элементы, события, моды.",
			"- woowiki_standard.js — необязательный стандарт: темы, поиск, всплывающие окна, панели, большинство элементов. Без него вики пустая, нужные элементы автор добавляет сам.",
			"- Посетитель вики ничего не создаёт и не правит. Всё содержимое задаёт автор в .js-файлах. Файлов .md нет, страницы только в JS."
		].join("\n");
	}

	SectionFiles(){
		const Lines = [
			"## Структура проекта",
			WW_AI_FENCE,
			"my-wiki/",
			"\tindex.html            (контейнер, подключение скриптов, new Woowiki)",
			"\twoowiki.js            (база)",
			"\twoowiki_standard.js   (стандарт, необязательно)",
			"\tmods/                 (необязательные моды: code.js, preview.js, ...)",
			"\tpages/                (страницы автора: pages/имя.js)",
			WW_AI_FENCE,
			"",
			"Подключение в index.html (обычные script, не type=module; все файлы страниц и модов до new Woowiki; стандарт первым, свои моды после него, они перекрывают стандарт):",
			`${WW_AI_FENCE}html`,
			'<div id="wiki"></div>',
			'<script src="woowiki.js"></script>',
			'<script src="woowiki_standard.js"></script>',
			'<script src="mods/code.js"></script>',
			'<script src="pages/my.js"></script>',
			"<script>",
			'\tconst Wiki = new Woowiki({ Title: "Моя вики", Start: "home", Pages: MY_PAGES });',
			"\tWiki.Start();",
			"</script>",
			WW_AI_FENCE,
			"Pages принимает один объект. Несколько файлов страниц объединяются так: Object.assign(PAGES, A_PAGES, B_PAGES), либо добавляются позже через Wiki.AddPages(B_PAGES).",
			"",
			`Моды, подключённые в этой вики: ${this.Wiki.ModNames.join(", ")}.`
		];

		return Lines.join("\n");
	}

	SectionPageFormat(){
		return [
			"## Формат файла со страницами",
			"Страница — объект { Title, Tags, Content }. Ключ в объекте — id страницы (строчные латинские буквы, цифры и дефис, например solar-system).",
			`${WW_AI_FENCE}js`,
			"const MY_PAGES = {",
			'\t"home": {',
			'\t\tTitle: "Главная",',
			'\t\tTags: [ "главная" ],',
			"\t\tContent: `",
			"# Добро пожаловать",
			"Текст со ссылкой на [[about|страницу о проекте]].",
			"`",
			"\t},",
			'\t"about": {',
			'\t\tTitle: "О проекте",',
			"\t\tTags: [],",
			"\t\tContent: `Текст страницы.`",
			"\t}",
			"};",
			WW_AI_FENCE
		].join("\n");
	}

	SectionSyntax(){
		const Lines = [
			"## Синтаксис Content",
			"- Markdown: заголовки #, ##, ###; **жирный**, *курсив*, ~~зачёркнутый~~, `код`; списки с вложенностью; цитаты >; линия ---; таблицы с выравниванием (:---, :---:, ---:); блоки кода в тройных обратных кавычках с языком.",
			"- Ссылки на страницы вики: [[id]], [[id|текст]], [[id#раздел|текст]]. Ссылка на несуществующий id становится красной.",
			'- Внешние ссылки и картинки: [текст](https://адрес "подсказка"), ![описание](адрес).',
			"- Ссылка на спецстраницу: [текст](#/special:имя).",
			'- Инлайн-элемент в строке: {{имя арг=значение арг2="значение с пробелами" позиционный}}',
			"- Блочный элемент: строка :::имя арг=значение, затем тело, затем строка :::",
			"- Вложенность блоков: внешний блок пишется с большим числом двоеточий (:::: снаружи, ::: внутри).",
			"- Чтобы показать пример разметки как текст, положи его в блок кода (тройные обратные кавычки). Внутри блока кода элементы не выполняются."
		];

		if(this.Wiki.Options.AllowHtml){
			Lines.push("- HTML в тексте разрешён.");
		}else{
			Lines.push("- HTML в тексте запрещён: используй markdown и элементы.");
		}

		return Lines.join("\n");
	}

	SectionElements(){
		try{
			const Lines   = [ "## Элементы, доступные в этой вики" ];
			const Unknown = [];

			for(const Name in this.Wiki.Elements){
				const Doc = this.Docs[Name];
				if(Doc === undefined){ Unknown.push(Name); continue; }
				Lines.push(`- ${Name}: ${Doc}`);
			}

			if(Unknown.length > 0){
				Lines.push(`- Свои элементы автора (описания нет, формат смотри в примерах или в коде мода): ${Unknown.join(", ")}`);
			}
			Lines.push("Элементов, которых нет в этом списке, в вики нет. Не используй их.");

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW("Не удалось собрать список элементов!", e);
		}
	}

	SectionSpecials(){
		try{
			const Lines = [ "## Спецстраницы" ];

			for(const Name in this.Wiki.Specials){
				Lines.push(`- #/special:${Name}`);
			}

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW("Не удалось собрать список спецстраниц!", e);
		}
	}

	SectionThemes(){
		try{
			const Names = [];
			for(const Name in this.Wiki.Themes){ Names.push(Name); }

			return [
				"## Темы и оформление",
				`Темы: ${Names.join(", ")}. Текущая: ${this.Wiki.Theme}. Выбирается опцией Theme: "имя" или Wiki.SetTheme("имя").`,
				"Ключи темы: Bg, Panel, Fg, Muted, Link, Missing, Border, Accent, Code, а также Font, Width, Radius. В CSS это переменные --ww-bg, --ww-panel, --ww-fg, --ww-muted, --ww-link, --ww-missing, --ww-border, --ww-accent, --ww-code, --ww-font, --ww-width, --ww-radius.",
				'Новая тема: Wiki.AddTheme("night", { Bg: "#000000", Fg: "#ffffff", ... }). Размеры: Wiki.SetVars({ Width: "1800px" }).',
				"Классы каркаса: ww-header, ww-brand, ww-buttons, ww-body, ww-side, ww-article, ww-footer. Свои стили: опция Css или Wiki.AddCss(Css, Id)."
			].join("\n");
		}catch(e){
			throw new ExceptionWW("Не удалось собрать список тем!", e);
		}
	}

	SectionApi(){
		return [
			"## Справка для написания модов и своих элементов",
			"Мод — функция, которая получает вики. Подключается обычным script до new Woowiki.",
			`${WW_AI_FENCE}js`,
			'Woowiki.AddMod("hello", function(Wiki){',
			'\tWiki.AddElement("hello", function(Props, Ctx){',
			'\t\tlet Name = "мир";',
			"\t\tif(Props.Name !== undefined){ Name = Props.Name; }",
			"\t\treturn `<b>Привет, ${Woowiki.Esc(Name)}!</b>`;",
			"\t});",
			"});",
			WW_AI_FENCE,
			"Использование на странице: {{hello name=Вася}}",
			"",
			"Методы Wiki:",
			"- AddElement(Name, Render(Props, Ctx)) — Render возвращает HTML-строку. Для логики после вставки в DOM: { Html: \"...\", Mount(Box, Props, Ctx){ ... } }.",
			"- Props: ключи с заглавной буквы (src=... читается как Props.Src), позиционные значения в Props.List, все значения строки.",
			"- Ctx: Wiki, Id (текущая страница), Preview, Name, Body (тело блока), IsBlock, Md(Text) (разобрать markdown), Inline(Text) (разобрать строку).",
			"- AddInline(Regex, Render(Match)) — свой синтаксис прямо в тексте.",
			"- AddSpecial(Name, Title, Render(Arg, Wiki)) — спецстраница #/special:имя, Render возвращает HTML.",
			"- AddTheme(Name, Vars), SetTheme(Name), SetVars(Vars).",
			"- AddPanel({ Id, Title, Order, Render }) — панель в боковой колонке. AddButton({ Id, Order, Label, Title, OnClick }) — кнопка в шапке.",
			"- AddCss(Css, Id) — добавить стили.",
			"- AddPage(Id, { Title, Tags, Content }), AddPages(Object), SortedIds(), GetTags(), GetBacklinks(Id), PageLink(Id, Label).",
			"- Go(Id, Arg) — перейти на страницу. Search(Query, Limit), GetSummary(Id, Length).",
			"- On(Event, Function) — события: Ready, PageBefore { Id }, PageAfter { Id, Article }, MarkdownBefore { Text, Context }, HtmlAfter { Html, Context }, Render { Target, Context }, Theme { Name }.",
			"- Статика: Woowiki.Esc(Text) — экранировать HTML, Woowiki.Slug, Woowiki.SafeUrl, Woowiki.Href(Id, Arg).",
			"- Если подключён стандарт: Wiki.Popups.Add(Selector, Render(Anchor, Wiki)) — свои всплывающие окна, Wiki.Clipboard.Copy(Text, Button) — копирование.",
			"",
			"Заменить элемент стандарта: зарегистрировать элемент с тем же именем после стандарта. Удалить: delete Wiki.Elements.имя. Отключить мод стандарта: опция SkipMods: [ \"std-media\" ].",
			"Ошибка внутри элемента показывается красной пометкой [имя: сообщение] и не ломает страницу."
		].join("\n");
	}

	SectionOptions(){
		let Current = "";

		try{
			const Lines = [ "## Опции этой вики (new Woowiki({ ... }))" ];

			for(const Key in this.Wiki.Options){
				Current = Key;
				if(Key === "Pages"){ continue; }

				const Value = this.Wiki.Options[Key];
				if(typeof Value === "function"){ continue; }

				let Text = JSON.stringify(Value);
				if(Text === undefined){ continue; }
				if(Text.length > 200){ Text = `${Text.slice(0, 200)}…`; }

				Lines.push(`- ${Key}: ${Text}`);
			}

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW(`Не удалось собрать опции! Опция: ${Current}`, e);
		}
	}

	SectionPages(Full){
		let Current = "";

		try{
			const Ids   = this.Wiki.SortedIds();
			const Lines = [ `## Страницы этой вики (${Ids.length})` ];

			for(const Id of Ids){
				Current = Id;
				const Page = this.Wiki.Pages[Id];

				let TagText = "";
				if(Page.Tags.length > 0){ TagText = ` [${Page.Tags.join(", ")}]`; }

				Lines.push(`- ${Id} — ${Page.Title}${TagText}`);
			}

			if(!Full){ return Lines.join("\n"); }

			Lines.push("");
			Lines.push("### Тексты страниц");
			for(const Id of Ids){
				Current = Id;
				Lines.push(`#### ${Id}`);
				Lines.push(`${WW_AI_FENCE_BIG}text`);
				Lines.push(this.Wiki.Pages[Id].Content);
				Lines.push(WW_AI_FENCE_BIG);
			}

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW(`Не удалось собрать список страниц! Страница: ${Current}, целиком: ${Full}`, e);
		}
	}

	SectionExamples(){
		let Current = "";

		try{
			const Lines = [ "## Примеры: исходный текст страниц этой вики" ];
			let   Found = 0;

			for(const Id of this.Wiki.Options.AiExamples){
				Current = Id;
				const Page = this.Wiki.Pages[Id];
				if(Page === undefined){ continue; }

				Lines.push(`### ${Id}`);
				Lines.push(`${WW_AI_FENCE_BIG}text`);
				Lines.push(Page.Content);
				Lines.push(WW_AI_FENCE_BIG);
				Found++;
			}

			if(Found === 0){ return "## Примеры\nПримеров страниц нет. Если не уверен в синтаксисе элемента, спроси."; }

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW(`Не удалось собрать примеры! Страница: ${Current}`, e);
		}
	}

	SectionStyle(){
		return [
			"## Стиль кода автора (для всего JavaScript, который ты пишешь)",
			"- Скобка { на той же строке: class A{, }else{, }catch(e){. Без пробела между if/for/while/switch/catch и скобкой: if(X){.",
			"- Фигурные скобки всегда. Короткое тело в одну строку с пробелами внутри: if(X === null){ return; }.",
			"- Отступы только табами. Пробелы вокруг операторов. Выравнивание пробелами в столбик для подряд идущих однотипных присваиваний и объявлений.",
			"- Имена в PascalCase везде: классы, методы, поля, параметры, локальные переменные. Исключения: i в for и e в catch.",
			"- Имя полностью описывает поведение, включая побочное.",
			"- Приватное и техническое помечается префиксом __. Всё остальное публичное.",
			"- const для неизменяемого, let для изменяемого, только ===. Не использовать var.",
			"- Без map, filter, reduce: for, for...of, while. Без хитрых конструкций.",
			"- Для методов класса не использовать =>: static X(A){ return ...; }.",
			"- Ранние return и проверки в начале метода, быстрый путь первым.",
			"- Тело метода оборачивать в try, а в catch(e) бросать new ExceptionWW(`Сообщение на русском с значениями аргументов!`, e).",
			"- Конкатенацию через + не использовать, только шаблонные строки.",
			"- Комментариев по умолчанию нет. Если нужен: /// одной строкой по-русски."
		].join("\n");
	}

	SectionRules(){
		return [
			"## Правила ответа",
			"1. Отвечай по-русски. Код выдавай целиком, готовым к вставке в файл.",
			`2. Оборачивай код в блок из пяти обратных кавычек (${WW_AI_FENCE_BIG}), потому что внутри Content бывают тройные.`,
			"3. Используй только перечисленные элементы, опции и методы. Формат элемента, которого нет в описании или примерах, не угадывай, а спроси.",
			"4. Content пиши шаблонной строкой в обратных кавычках. Внутри Content обратная кавычка пишется как \\`, последовательность ${ как \\${, обратная косая черта как \\\\.",
			"5. У каждой страницы есть Title, Tags и Content. Id — строчные латинские буквы, цифры и дефис.",
			"6. Ссылки [[id]] ставь только на существующие страницы или на те, что создаёшь в этом же ответе. В конце проверь, что красных ссылок не осталось.",
			"7. Новые страницы клади в отдельный файл pages/имя.js с константой ИМЯ_PAGES (заглавными). Сразу скажи, какую строку script добавить в index.html и как добавить константу в Pages.",
			"8. Не меняй woowiki.js и woowiki_standard.js. Расширяй модом или через AddElement.",
			"9. Если задача неоднозначна, задай не больше трёх уточняющих вопросов до начала работы."
		].join("\n");
	}

	SectionTask(Task){
		const Text = Task.trim();
		if(Text === ""){ return "## Задача\n(автор не указал задачу: спроси, что нужно сделать)"; }
		return `## Задача\n${Text}`;
	}

	// ----------------------------------------------------------------------

	static Install(Wiki){
		try{
			Woowiki.FillMissingKeys(Wiki.Options, WW_AI_DEFAULTS);
			Woowiki.FillMissingKeys(Wiki.Text, WW_AI_TEXT);
			Wiki.AiPrompt = new WoowikiAi(Wiki);

			if(Wiki.Options.BaseCss){ Wiki.AddCss(WW_AI_CSS, "aiprompt"); }

			Wiki.AddSpecial("prompt", Wiki.Text.AiTitle, function(Arg, Wiki){ return WoowikiAi.Html(Wiki); });

			if(Wiki.Options.AiButton){
				Wiki.AddButton({
					Id      : "aiprompt",
					Order   : 85,
					Label   : Wiki.Text.AiButtonLabel,
					Title   : Wiki.Text.AiTitle,
					OnClick : function(){ Wiki.Go("special:prompt"); }
				});
			}

			Wiki.On("PageAfter", function(Data){ WoowikiAi.Mount(Wiki, Data.Article); });
		}catch(e){
			throw new ExceptionWW("Не удалось установить мод aiprompt!", e);
		}
	}

	static Html(Wiki){
		try{
			const Text  = Wiki.Text;
			const Lines = [];

			Lines.push('<div class="ww-ai" data-ww-aiprompt>');
			Lines.push('<div class="ww-ai-flags">');
			for(const Key of WW_AI_FLAG_KEYS){
				Lines.push(`<label><input type="checkbox" data-ai-flag="${Key}"> ${Woowiki.Esc(Text[`AiFlag${Key}`])}</label>`);
			}
			Lines.push("</div>");
			Lines.push(`<label class="ww-ai-label">${Woowiki.Esc(Text.AiTask)}</label>`);
			Lines.push(`<textarea class="ww-ai-task" placeholder="${Woowiki.Esc(Text.AiTaskHint)}"></textarea>`);
			Lines.push('<div class="ww-ai-bar">');
			Lines.push(`<button type="button" data-ai="copy">${Woowiki.Esc(Text.AiCopy)}</button>`);
			Lines.push(`<button type="button" data-ai="download">${Woowiki.Esc(Text.AiDownload)}</button>`);
			Lines.push('<span class="ww-ai-size"></span>');
			Lines.push("</div>");
			Lines.push('<textarea class="ww-ai-out" readonly></textarea>');
			Lines.push("</div>");

			return Lines.join("\n");
		}catch(e){
			throw new ExceptionWW("Не удалось собрать страницу промпта!", e);
		}
	}

	static Mount(Wiki, Article){
		try{
			const Root = Article.querySelector("[data-ww-aiprompt]");
			if(Root === null){ return; }

			const Ai       = Wiki.AiPrompt;
			const Task     = Root.querySelector(".ww-ai-task");
			const Out      = Root.querySelector(".ww-ai-out");
			const SizeBox  = Root.querySelector(".ww-ai-size");
			const Copy     = Root.querySelector("[data-ai=copy]");
			const Download = Root.querySelector("[data-ai=download]");
			const Boxes    = Root.querySelectorAll("[data-ai-flag]");
			const Flags    = Ai.ReadFlags();
			let   Timer    = 0;

			const SavedTask = Wiki.__StorageGet("aiprompt-task");
			if(typeof SavedTask === "string"){ Task.value = SavedTask; }
			for(const Box of Boxes){ Box.checked = Flags[Box.dataset.aiFlag]; }

			const Update = function(){
				try{
					for(const Box of Boxes){ Flags[Box.dataset.aiFlag] = Box.checked; }
					Ai.WriteFlags(Flags);
					Wiki.__StorageSet("aiprompt-task", Task.value);

					Out.value = Ai.Build(Task.value, Flags);
					SizeBox.textContent = `${Wiki.Text.AiSize}: ${Out.value.length}, ${Wiki.Text.AiTokens} ${Math.round(Out.value.length / 3)}`;
				}catch(e){
					console.error(new ExceptionWW("Не удалось обновить промпт!", e));
				}
			};

			for(const Box of Boxes){ Box.addEventListener("change", Update); }

			Task.addEventListener("input", function(){
				clearTimeout(Timer);
				Timer = setTimeout(Update, 200);
			});

			Copy.addEventListener("click", function(){
				if(Wiki.Clipboard){ Wiki.Clipboard.Copy(Out.value, Copy); return; }
				Out.select();
				document.execCommand("copy");
			});

			Download.addEventListener("click", function(){
				const TextBlob = new Blob([ Out.value ], { type: "text/plain;charset=utf-8" });
				const Url      = URL.createObjectURL(TextBlob);
				const Link     = document.createElement("a");

				Link.href     = Url;
				Link.download = "woowiki-prompt.txt";
				Link.click();
				URL.revokeObjectURL(Url);
			});

			Update();
		}catch(e){
			throw new ExceptionWW("Не удалось подключить страницу промпта!", e);
		}
	}
}

Woowiki.AddMod("aiprompt", WoowikiAi.Install);