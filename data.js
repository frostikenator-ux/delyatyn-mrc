// === ДАНІ, ПЕРЕНЕСЕНІ ЗІ СТАРОГО САЙТУ (ОФЛАЙН-ЛОКАЛЬНІ РЕСУРСИ) ===
const DMRC_DOCS = [
    {
        "title": "Звіт директора 2025–2026 н.р.",
        "subtitle": "Наталія Морозова (актуальний звіт і фінансовий звіт за 2025 р.)",
        "file": "docs/zvit-dyrektora-2025-2026.pdf",
        "size": "433 КБ",
        "badge": "Новий • 2026",
        "highlight": true
    },
    {
        "title": "Статут закладу",
        "subtitle": "Офіційна редакція (архівна назва в документі: Делятинський МНВК)",
        "file": "docs/statut-dmnvk.pdf",
        "size": "3,3 МБ",
        "badge": "Статут"
    },
    {
        "title": "Виписка з ЄДР",
        "subtitle": "Єдиний державний реєстр юридичних осіб (архівна назва: МНВК)",
        "file": "docs/vypyska-yedr.pdf",
        "size": "283 КБ",
        "badge": "Реєстр"
    },
    {
        "title": "Сертифікат про державну акредитацію",
        "subtitle": "Підготовка водіїв транспортних засобів",
        "file": "docs/sertyfikat-akredytatsii.pdf",
        "size": "1,9 МБ",
        "badge": "Акредитація"
    },
    {
        "title": "Свідоцтво про атестацію",
        "subtitle": "Міністерство освіти і науки України",
        "file": "docs/svidotstvo-atestatsii.pdf",
        "size": "451 КБ",
        "badge": "Атестація"
    },
    {
        "title": "Ліцензія та додаток до ліцензії",
        "subtitle": "МОН України, молоді та спорту України",
        "file": "docs/litsenziia-dodatok.pdf",
        "size": "643 КБ",
        "badge": "Ліцензія"
    }
];
const BULLYING_DOCS_2026 = [
    {
        "title": "Положення про запобігання та протидію насильству",
        "file": "docs/polozhennia-zapobihannia-nasylstvu.pdf",
        "size": "311 КБ"
    },
    {
        "title": "Додаток 1: План заходів із запобігання насильству",
        "file": "docs/nasylstvo-dodatok-1-plan.pdf",
        "size": "70 КБ"
    },
    {
        "title": "Додаток 3: Алгоритм дій при повідомленні про булінг",
        "file": "docs/nasylstvo-dodatok-3-alhorytm.pdf",
        "size": "43 КБ"
    },
    {
        "title": "Додаток 4: Первинне повідомлення про випадок насильства/булінгу",
        "file": "docs/nasylstvo-dodatok-4-povidomlennia.pdf",
        "size": "60 КБ"
    },
    {
        "title": "Про заборону куріння та вживання тютюнових виробів",
        "file": "docs/zaborona-kurinnia.pdf",
        "size": "391 КБ"
    }
];
const BULLYING_DOCS_ARCHIVE = [
    {
        "title": "Діяльність комісії закладу освіти з розгляду випадків булінгу",
        "file": "docs/bulinh-diialnist-komisii.pdf",
        "size": "233 КБ"
    },
    {
        "title": "Порядок застосування заходів виховного впливу",
        "file": "docs/bulinh-zakhody-vp.pdf",
        "size": "346 КБ"
    },
    {
        "title": "Порядок подання та розгляду заяв про випадки булінгу",
        "file": "docs/bulinh-podannia-zaiav.pdf",
        "size": "497 КБ"
    },
    {
        "title": "Порядок реагування на доведені випадки булінгу",
        "file": "docs/bulinh-reahuvannia.pdf",
        "size": "271 КБ"
    },
    {
        "title": "Правила поведінки учнів (архівна назва: ДМНВК)",
        "file": "docs/pravyla-povedinky-uchniv.pdf",
        "size": "180 КБ"
    }
];
const BULLYING_PLAN = [
    {
        "num": "1",
        "title": "Діагностика стану психологічного клімату класу",
        "aud": "10–11 кл.",
        "term": "Вересень / Березень",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "2",
        "title": "Консультаційна робота з учасниками освітнього процесу",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "3",
        "title": "Профілактично-просвітницька та корекційно-розвивальна робота",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Практичний психолог, класні керівники"
    },
    {
        "num": "4",
        "title": "Створення морально безпечного освітнього простору",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Класні керівники"
    },
    {
        "num": "5",
        "title": "Круглий стіл «Стоп булінг!»",
        "aud": "10–11 кл.",
        "term": "Грудень",
        "resp": "Заступник директора з НВР, психолог"
    },
    {
        "num": "6",
        "title": "Тренінг «Толерантне спілкування»",
        "aud": "10–11 кл.",
        "term": "Квітень",
        "resp": "Заступник директора з НВР, психолог"
    },
    {
        "num": "7",
        "title": "Зустрічі з представниками поліції («Школа і поліція»)",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Адміністрація закладу"
    },
    {
        "num": "8",
        "title": "Зустрічі зі спеціалістами ЦСССДМ",
        "aud": "10–11 кл.",
        "term": "Протягом року",
        "resp": "Адміністрація закладу"
    }
];
const BULLYING_LINKS = [
    {
        "title": "Вебсайт «Булінг» (StopBullying)",
        "url": "https://www.stopbullying.com.ua/"
    },
    {
        "title": "Безкоштовний онлайн-курс (Дія.Освіта): Кібербулінг для підлітків",
        "url": "https://osvita.diia.gov.ua/courses/cyberbullying"
    },
    {
        "title": "Статистичні дані UNICEF щодо булінгу в Україні",
        "url": "https://www.unicef.org/ukraine/bullying-cyberbylling-teens-Ukraine"
    },
    {
        "title": "Корисні посилання МОН щодо теми антибулінгу",
        "url": "https://mon.gov.ua/ua/osvita/zagalna-serednya-osvita/protidiya-bulingu/korisni-posilannya-shodo-temi-antibulingu"
    },
    {
        "title": "Методичні рекомендації МОН (лист від 18.05.2018 № 1/11-5480)",
        "url": "https://zakon.rada.gov.ua/rada/show/v5480729-18"
    },
    {
        "title": "Посібник «Кодекс безпечного освітнього середовища»",
        "url": "https://drive.google.com/file/d/1XI9gWRNnStvCk7m6cOSLVsrwS51e9_ff/view"
    },
    {
        "title": "Інформаційний довідник «Про булінг для дітей»",
        "url": "https://drive.google.com/file/d/12ndgxyZSeilwN1WKSUtdQzbLWcXb86Sd/view"
    },
    {
        "title": "Інформаційний довідник «Про кібербулінг для дітей»",
        "url": "https://drive.google.com/file/d/18m6PsfUwTVTjF4rk3dNdqXnyvWGt1P3D/view"
    },
    {
        "title": "Плакати для друку «Розпізнай! Розкажи! Розрули!»",
        "url": "https://drive.google.com/drive/folders/1pPMT0Q_WWmVclLtZH8dOAaihsdpx4HEG?usp=drive_link"
    },
    {
        "title": "Безпечна школа — Нік Вуйчич (відео, МОН)",
        "url": "https://mon.gov.ua/ua/osvita/zagalna-serednya-osvita/protidiya-bulingu/bezpechna-shkola-nik-vujchich-video"
    },
    {
        "title": "Відео «Як зупинити булінг: поради для батьків»",
        "url": "https://www.youtube.com/watch?v=pNCvFAOAQco"
    },
    {
        "title": "Відео «Як боротися з булінгом: поради для дітей»",
        "url": "https://www.youtube.com/watch?v=espwzDTLVkE"
    },
    {
        "title": "Відео «Твоє право. Відповідальність за булінг»",
        "url": "https://www.youtube.com/watch?v=e5EMaU3XDng"
    },
    {
        "title": "alyona alyona — відеокліп «Булінг»",
        "url": "https://www.youtube.com/watch?v=aqi0mQOOh50"
    },
    {
        "title": "Pianoбой — «Все що тебе не вбиває»",
        "url": "https://youtu.be/SrPBNOlPmKg"
    }
];
const EDU_TESTS = {
    "pdr": [
        {
            "title": "1. Контрольна робота з ПДР за п.п 1 і 2",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSddS36X7T6GsgBRqkMPLkv_kj8KTe3JWPM1nL_IhrvGXglfbA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSde2jtO9oW7VfxNpOZCxnGKNt0LlpOniwnThtzLDCis6HxKVw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSddS36X7T6GsgBRqkMPLkv_kj8KTe3JWPM1nL_IhrvGXglfbA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSde2jtO9oW7VfxNpOZCxnGKNt0LlpOniwnThtzLDCis6HxKVw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "2. Контрольна робота з ПДР за п.п 3 - 7",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://goo.gl/forms/garXpWWOOZg4Iwt12"
                }
            ]
        },
        {
            "title": "3. Контрольна робота з ПДР за П.П. 1-7",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdxz6a7JQHLfa2ePH69m3ufspmuX00G-MLDR0utmhH3V_Z6gg/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "4. Контрольна робота з ПДР \"Попереджувальні знаки\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1WJxhEwwJtx8mCJa2Lv3sNlGGJxf6Ies0_sdkcSCloIk"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1Nfah7EUgrXKjEUDjlXYFiDn35VZ7wLwCo8NSrXYFF8s"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1-_nbnm_7Te4HciAkjrPRxUHJ5zTQp4FjnUy1UFfL3iE"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1KLcb0quD0hxjQPRAAzj7-UtN9hs48G6V4lWFhmnzB2c"
                }
            ]
        },
        {
            "title": "5. Контрольна робота \"Заборонні, наказові, інформаційно-вказівні дорожні знаки\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1J0HhPsAlu57at2co9fCTDu1EiZZxc1QUIrBuiQU6_MA"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1jcMzPST78zcwdv0a9XvGiwWL5Dar6fBQffiM9gQTZjU"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1J0HhPsAlu57at2co9fCTDu1EiZZxc1QUIrBuiQU6_MA"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1jcMzPST78zcwdv0a9XvGiwWL5Dar6fBQffiM9gQTZjU"
                }
            ]
        },
        {
            "title": "6. Контрольна робота \"Дорожня розмітка\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1LYr1rGbXaYPTmKGHd1yjEYthFtFvOXY9bem3-G-F8Cc"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1cEGRGE5YwyDvr8qyR-wFic7op2uMEPrhE8-7QgkQUsA"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1LYr1rGbXaYPTmKGHd1yjEYthFtFvOXY9bem3-G-F8Cc"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1cEGRGE5YwyDvr8qyR-wFic7op2uMEPrhE8-7QgkQUsA"
                }
            ]
        },
        {
            "title": "7. Контрольна робота \"Регулювання дорожнього руху\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1fuZK50EA96R2Rjgt7i3ihkr4V9GIBWGSqWbTx9apiwY"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1h9EvlAGwYSCjIfMHSKV7YEhsCG4ACDVGcvGpHAT_zhE"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1fuZK50EA96R2Rjgt7i3ihkr4V9GIBWGSqWbTx9apiwY"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1h9EvlAGwYSCjIfMHSKV7YEhsCG4ACDVGcvGpHAT_zhE"
                }
            ]
        },
        {
            "title": "8. Контрольна робота пп. 9-11",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfXLadDJ5T-yUKbP54fDQl3_4sOGl9VxlgVhR2llGZSALUT9g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScoABgct7A6zDGpXrUwokJSOCJb9CKQ6nBcXiaCY1Ui8Fao3g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfXLadDJ5T-yUKbP54fDQl3_4sOGl9VxlgVhR2llGZSALUT9g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScoABgct7A6zDGpXrUwokJSOCJb9CKQ6nBcXiaCY1Ui8Fao3g/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "9. Контрольна робота пп. 12-14",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe4TP377j3ux9EZr5m3gMrGhVNadfzs_CllRJxXEnFG9-qp5w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd7dUQY5x4BYuTfMgNW-WA01JCTixSlQWksyHcOfSpp5qhBxg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe4TP377j3ux9EZr5m3gMrGhVNadfzs_CllRJxXEnFG9-qp5w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd7dUQY5x4BYuTfMgNW-WA01JCTixSlQWksyHcOfSpp5qhBxg/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "10. Контрольна робота п. 15",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScKIULocN9WQ34jQqGPixJynuBEjtiPyO7UEvBotlew6Sm5VA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScAKlcBklKi17QQXtjhWfkNHD-95HRUuW6ifA_p2MigXbQttQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScKIULocN9WQ34jQqGPixJynuBEjtiPyO7UEvBotlew6Sm5VA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScAKlcBklKi17QQXtjhWfkNHD-95HRUuW6ifA_p2MigXbQttQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "11. Контрольна робота п. 17-20",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJebIrnHb9otrDkosPCS9KDJEOU_5QpPLq73F_EWxIuqrKaQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJebIrnHb9otrDkosPCS9KDJEOU_5QpPLq73F_EWxIuqrKaQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "12. Контрольна робота П.П. 21-24",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd4skfAFGh-fHlzzgPexecZPBA6QmkqAuXZGdKLrurdS8RV2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeXw9PFvnvLLgOfuN3wpZGWdFBBNSl84DatUzz8j70YwdmGRA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd4skfAFGh-fHlzzgPexecZPBA6QmkqAuXZGdKLrurdS8RV2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeXw9PFvnvLLgOfuN3wpZGWdFBBNSl84DatUzz8j70YwdmGRA/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "13. Контрольна робота П.П. 25-32",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe9e41SxLHq-3xJtORnjPgTtNsdj26DD1LU-Daqdp15a2z-PQ/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "14. Контрольна робота за білетами 1-15",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScE1sP0jw7QKbUYwaeLBaS0dyjH4j8OwbIjCYwyhIRgo4a6xw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScXTPP9Ic4y3uLtMntDtd078YPB8WQT6A6EHArTfTStCoMM-Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeh5B6z3M3_UucchajxLZh9KgG1E_iZ_JCnTzKJOWdz42f60g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdlRslHJAboy7BaopgyhFJfBXYt-FEXJZgeebOw-iWEALwbDg/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "ohrana": [
        {
            "title": "Тести за темою \"Правові та організаційні основи охорони праці\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://goo.gl/forms/j5hwsBQnhMu93wD92"
                }
            ]
        },
        {
            "title": "Тести за темою \"електробезпека та пожежна безпека\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://drive.google.com/open?id=1oqnaKOmysBm7KuJG-SQcE4xzADqLemEkKP6EM5B7boI"
                }
            ]
        },
        {
            "title": "Підсумкові контрольні тести з навчального предмету \"Охорона праці\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScUyJIEPaVApDMXtTmXfvf9zi32gF3bUIfFpI9zMCnUUsj1qA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdDm9p-0LC4A6F4CcSS_SEpKVKPfm8nDVMd1pj3qcU6In2QAw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScUyJIEPaVApDMXtTmXfvf9zi32gF3bUIfFpI9zMCnUUsj1qA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdDm9p-0LC4A6F4CcSS_SEpKVKPfm8nDVMd1pj3qcU6In2QAw/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "obdr": [
        {
            "title": "ОСНОВИ БЕЗПЕКИ ДОРОЖНЬОГО РУХУ",
            "links": [
                {
                    "label": "ПРИЙОМИ БЕЗПЕЧНОГО ГАЛЬМУВАННЯ",
                    "url": "http://ncpn.net.ua/priyomi-galmuvannya-avtomoblem.html"
                },
                {
                    "label": "ДИНАМІЧНИЙ ГАБАРИТ АВТОМОБІЛЯ",
                    "url": "http://ncpn.net.ua/ponyattya-pro-dinamchniy-gabarit-avtomoblya.html"
                }
            ]
        }
    ],
    "budova": [
        {
            "title": "Тести з тем \"КШМ і ГРМ\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeyN1mDGImnKqk3zqnio-OfFbI9uZ4EqwKkeeuvLhEdGmyvfw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeyN1mDGImnKqk3zqnio-OfFbI9uZ4EqwKkeeuvLhEdGmyvfw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "ТЕсти з теми \"Електрообладнання\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfzsnS8M10l78EzpgkqtHknbGr_g-5WkdfYqYvvKLDJaACf2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScfk0Mra5P1AX8mEEr5dqjKQAlwVGYsTc-dVjXWbLJzAmcx6Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfzsnS8M10l78EzpgkqtHknbGr_g-5WkdfYqYvvKLDJaACf2w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScfk0Mra5P1AX8mEEr5dqjKQAlwVGYsTc-dVjXWbLJzAmcx6Q/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Тести з теми СИстеми ДВЗ",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSemDsGJw4YPfFB4IdWZHiF8eSdOmUp7NdF_pHVH0Nz64vRCsA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdRlbpwXoyQJ0jDwckGQIIojJxPmxeuXljfuByIOiFZd_QkGw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSemDsGJw4YPfFB4IdWZHiF8eSdOmUp7NdF_pHVH0Nz64vRCsA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdRlbpwXoyQJ0jDwckGQIIojJxPmxeuXljfuByIOiFZd_QkGw/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "zakon": [
        {
            "title": "Контрольна робота з \"Основ законодавства\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd9job7Df76etFQupb5D-tlhnAsD5TVyhPN50_B0ihk6jMmqA/viewform?usp=sf_link"
                }
            ]
        }
    ],
    "contest": [
        {
            "title": "Професія водій ТЗ \"категорія \"C\"\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeG6p1z-CinqXfVn_d5rwN1Reu8L0k5Wep-tqtWveBZ90ITvQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfkJUYbLCwjYo1GWG5ZTKqDu9nxnHRKNyWdK0L8QelXAqujqw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd8Ws9K-dIhTN5r92F2KOHXJK7FK4YruRYWnD3LoIEmGyXIkg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSc_z-ALohi3tWETJqDcd1VR4PcSA4DECTjWsjR5BKzSkeepsw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSed2GuW6_BIJPOp8iRuWWEekUEzWSt6BIaRDbPuo479D2dDXg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeBtjUUJEI2h46dTQQ8kRAl82pXKRhpLi-SsAUfq8v5KciVUw/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Професія водій ТЗ \"категорія \"В\"\"",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfp4VbIdXesgGSniX7J0Tnbpp2VjS1UwqCoGirHhFPHFkRdjA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScLc8OC4z-BVB19xbirXo3LWaloqC2xM5iEZfqcjz55M4l2Rg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSem1ja1amUUnTPdTsohkLGACoqJy3qgAiKXmgtTkG1dTAjohw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdYySOSEgJraKTYUlFN5IqTTD7-6f00EefLXlqWSEfF457pgA/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSd67_MilB2oLNEgduf9NpjDQIdbd3yn8tSWlljqHylO1F-j8A/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSf5S5q11ZuBOUGezr5PxaPMWVMugv8PaF9BHPYsFa7BFj8R4w/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 7",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSfCBS8Qn8LEtAIt11aBBIGo5S5argiasGFtEk9N85X0EDI64w/viewform?usp=sf_link"
                }
            ]
        },
        {
            "title": "Професія тракторист",
            "links": [
                {
                    "label": "Варіант 1",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScIgf0bMMr4RpNKbp7NUcy7t6OCVjGh5g-UKV8kO5fdtkaUFQ/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 2",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe2ve4Qz66JmklQrgW6nNFyh6Mdpnbr_ruiBd-MdvVgepkE3Q/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 3",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSdw1JUJrURTb-KuEuSRoPKccUX8TJ0s-60ySiwtZYNUGj-CYg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 4",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSf4MAf71tnRJulTtgJexB0K2rNmZlE9XgRnkNt-eMuPGI9Ptw/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 5",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSeaj-on2nbFYOEAYmZzuDlrxY66EEwLVk6j6Yr9KRI_aXEf0g/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 6",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLSe8Qp2PoBZ1tIeG3zVEZxVY_ozu7Uu1I150d6Ke3_TdEGj0Xg/viewform?usp=sf_link"
                },
                {
                    "label": "Варіант 7",
                    "url": "https://docs.google.com/forms/d/e/1FAIpQLScJXdEb5DfWkzWqVjFItP1SqkXh6v2L_tKKxWyRPZ6t6XqWHw/viewform?usp=sf_link"
                }
            ]
        }
    ]
};
const JIMDO_RESOURCE_PHOTOS = [
    {
        "url": "images/jimdo/resources/res_01.jpg",
        "alt": "Шкільні автобуси Делятинського МРЦ"
    },
    {
        "url": "images/jimdo/resources/res_02.jpg",
        "alt": "Навчальний автотранспорт центру"
    },
    {
        "url": "images/jimdo/resources/res_03.jpg",
        "alt": "Вантажні навчальні автомобілі"
    },
    {
        "url": "images/jimdo/resources/res_04.jpg",
        "alt": "Навчально-практична база автосправи"
    },
    {
        "url": "images/jimdo/resources/res_05.jpg",
        "alt": "Навчальні автомобілі для категорій «В», «С», «С1»"
    },
    {
        "url": "images/jimdo/resources/res_06.jpg",
        "alt": "Матеріально-технічна база ресурсного центру"
    },
    {
        "url": "images/jimdo/resources/res_07.jpg",
        "alt": "Кабінет та навчальне обладнання"
    },
    {
        "url": "images/jimdo/resources/res_08.jpg",
        "alt": "Тракторна справа — навчальна техніка"
    },
    {
        "url": "images/jimdo/resources/res_09.jpg",
        "alt": "Навчальна майстерня та техніка"
    },
    {
        "url": "images/jimdo/resources/res_10.jpg",
        "alt": "Кабінети професійно-теоретичної підготовки"
    },
    {
        "url": "images/jimdo/resources/res_11.jpg",
        "alt": "Навчальна база для майбутніх водіїв"
    },
    {
        "url": "images/jimdo/resources/res_12.jpg",
        "alt": "Техніка для практичних занять"
    },
    {
        "url": "images/jimdo/resources/res_13.jpg",
        "alt": "Комп’ютерні та навчальні ресурси"
    },
    {
        "url": "images/jimdo/resources/res_14.jpg",
        "alt": "Шкільний транспорт громади"
    },
    {
        "url": "images/jimdo/resources/res_15.jpg",
        "alt": "Матеріальна база центру"
    }
];
const JIMDO_HISTORY_PHOTOS = [
    {
        "url": "images/jimdo/history/sergeyev_1982.jpg",
        "alt": "Директор майстерні Сергєєв В.Л."
    },
    {
        "url": "images/jimdo/history/trade_lesson.jpg",
        "alt": "Урок торгівельної справи (1990-ті роки)"
    },
    {
        "url": "images/jimdo/history/sadjawka_2007.jpg",
        "alt": "Кабінет тракторної справи в Саджавській філії комбінату, 2007 рік"
    },
    {
        "url": "images/jimdo/history/history_4.jpg",
        "alt": "Додаток до ліцензії МОН України (2009 рік)"
    },
    {
        "url": "images/jimdo/history/history_5.jpg",
        "alt": "Динаміка кількості учнів у 2003–2017 роках (архів МНВК)"
    }
];

const JIMDO_HISTORY_SECTIONS = [
    {
        period: "1982–1989",
        title: "Делятинська міжшкільна навчально-виробнича майстерня",
        photoIdx: 0,
        fit: "cover",
        pos: "50% 0%",
        imgClass: "max-w-[280px] mx-auto",
        paragraphs: [
            "Делятинська міжшкільна навчально-виробнича майстерня (МНВМ) була організована 1 вересня 1982 року згідно рішення №420 виконавчого комітету Івано-Франківської обласної Ради народних депутатів від 14 листопада 1980 року «Про створення міжшкільної навчально-виробничої майстерні з автосправи на базі Делятинської середньої школи №2».",
            "Міжшкільна навчально-виробнича майстерня організувалась на базі профілю автосправа при Делятинській СШ №2. У травні 1982 року відбувся перший випуск у кількості 29 учнів, які отримали посвідчення водія транспортних засобів категорії «С». Завідувачем майстернею був призначений молодий педагог Сергєєв Валерій Леонідович, який у подальшому став багаторічним директором Делятинського МНВК (1982–2025).",
            "Зі створенням Делятинської МНВМ для учнів шкіл селища Делятин відкривалася можливість опановувати робітничі професії в процесі трудового навчання. Учні 7–10 класів Делятинської середньої школи №1, Делятинської середньої школи №2 та Делятинської восьмирічної школи у кількості 480 учнів навчалися за профілями: автосправа, меблеве виробництво, столярна справа, виробництво харчових продуктів.",
            "У той час у смт. Делятин потужно працювали Делятинський лісокомбінат (директор п. І. Школяр), Делятинська деревообробна фабрика (директор п. В. Мигалюк) та Делятинська харчосмакова фабрика (директор п. М. Зінич). Тісна співпраця з цими підприємствами дозволила створити навчальні класи й дільниці для практичних занять безпосередньо на виробництві. За час функціонування міжшкільної майстерні було підготовлено 350 водіїв транспортних засобів категорії «С» та 155 столярів."
        ]
    },
    {
        period: "1990-ті роки",
        title: "Делятинський міжшкільний навчально-виробничий комбінат",
        photoIdx: 1,
        fit: "cover",
        pos: "50% 25%",
        imgClass: "max-w-[340px] mx-auto",
        paragraphs: [
            "З переходом держави на нові засади політико-економічного устрою делятинські підприємства у важких умовах ринкових відносин занепали. Оскільки навчальна база комбінату (усі профілі, крім автосправи) була розміщена на їх території, дирекція взяла курс на створення власної навчально-матеріальної бази.",
            "Першим кроком стало перепрофілювання: з 1 вересня 1989 року в навчальний план вводиться предмет «Інформатика і обчислювальна техніка», на базі комбінату встановлюється 26 персональних комп'ютерів. Впроваджуються нові профілі: продавець продовольчих товарів, кравець, столяр будівельний, водій транспортних засобів категорії «В» та «ВС», оператор ЕОМ, електрозварник, кухар.",
            "У 1989–1992 роках у комбінаті навчалися учні Делятинських ЗОШ І–ІІІ ст. №1, №2 та ЗОШ І–ІІ ст. Через брак фінансування майстерень трудового навчання в школах саме Делятинський МНВК став єдиною міжшкільною базою для початкових технічних дисциплін.",
            "Починаючи з 1992 року до мережі закладу приєдналися: Делятинська ЗОШ І–ІІІ ст. №3 (1992), Зарічанська ЗОШ І–ІІІ ст. (1999), Чорнопотоківська ЗОШ І–ІІІ ст. (2000) та Чорноославська ЗОШ І–ІІІ ст. (2001). З 2000 року, після отримання автобуса ПАЗ 3201, організовано підвезення учнів сільських шкіл до комбінату і назад."
        ]
    },
    {
        period: "2000-ні роки",
        title: "Філії комбінату",
        photoIdx: 2,
        fit: "cover",
        pos: "50% 50%",
        imgClass: "max-w-[440px] mx-auto",
        paragraphs: [
            "У 2001 році комбінат створює філію з автосправи в селищі Ланчин на базі ЗОШ І–ІІІ ст., де навчалися учні Ланчинської, Краснянської і Саджавської ЗОШ І–ІІІ ст.",
            "У 2003–2004 навчальному році на виконання наказів МОН України від 20 травня 2003 року №317 «Про затвердження типових навчальних планів для організації профільного навчання у загальноосвітніх навчальних закладах» та від 26 травня 2003 року №317, з метою ефективного використання наявної бази шкіл району, Делятинський МНВК з 1 вересня 2004 року відкрив філії на базі Краснянської ЗОШ І–ІІІ ст. (тракторна справа) та Білоославської ЗОШ І–ІІІ ст. (швейна справа та автосправа).",
            "У цьому ж навчальному році на базі Ланчинської ЗОШ І–ІІІ ст. розпочато професійну підготовку за спеціальністю «тракторист» та допрофесійну підготовку за спеціальністю «лісник», а в с. Красна і с. Саджавка — водій транспортних засобів категорії «В». У 2008 році на базі Ланчинської філії розпочалася підготовка «Операторів комп'ютерного набору»."
        ]
    },
    {
        period: "2002–2017",
        title: "Ліцензування і атестація",
        photoIdx: 3,
        fit: "contain",
        pos: "50% 50%",
        imgClass: "max-w-[380px] mx-auto bg-white",
        paragraphs: [
            "У 2002 році Делятинський МНВК отримав першу ліцензію на здійснення професійної підготовки за спеціальностями: водій транспортних засобів категорії «В», водій транспортних засобів категорії «С», оператор комп'ютерного набору.",
            "У 2005 році отримано ліцензії за спеціальностями: водій транспортних засобів категорій «В» і «С», тракторист, екскурсовод, продавець продовольчих товарів, оператор комп'ютерного набору.",
            "У 2008 році комбінат атестований як заклад професійно-технічної освіти. У 2012 році заклад акредитований органами МВС на право підготовки, перепідготовки та підвищення кваліфікації водіїв: категорія «В» — до 150 осіб, «С1» — до 150 осіб, «С» — до 150 осіб. У 2017 році повторно пройшов акредитацію."
        ]
    }
];
const JIMDO_TRAFFICKING_POSTERS = [
    {
        "url": "images/jimdo/trafficking/trafficking_01.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (1)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_02.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (2)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_03.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (3)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_04.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (4)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_05.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (5)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_06.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (6)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_07.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (7)"
    },
    {
        "url": "images/jimdo/trafficking/trafficking_08.png",
        "alt": "Інформаційний плакат з протидії торгівлі людьми та насильству (8)"
    }
];
const JIMDO_MENTAL_PHOTOS = [
    {
        "url": "images/jimdo/mental/mental_01.jpg",
        "alt": "Всеукраїнська програма ментального здоров’я «Ти як?»"
    },
    {
        "url": "images/jimdo/mental/mental_02.jpg",
        "alt": "Заняття з ментального здоров’я з психологом Уляною Янцюк у Делятинському МРЦ"
    }
];
const JIMDO_CAREER_ITEMS = [
    {
        "title": "Після школи",
        "desc": "Профорієнтація та навчання впродовж життя.",
        "img": "images/jimdo/career/career_01.jpg",
        "url": "https://www.youtube.com/watch?v=ThiauHuqQs8",
        "btn": "Дивитися відео"
    },
    {
        "title": "Твоя професія — твій вибір",
        "desc": "Пройди тестування Державної служби зайнятості і дізнайся, що тобі підходить.",
        "img": "images/jimdo/career/career_02.jpg",
        "url": "http://profi.dcz.gov.ua/profession-test-info/c4340202-3ae1-4f61-af67-1243f828f016/",
        "btn": "Пройти тест"
    },
    {
        "title": "Заклади вищої освіти України",
        "desc": "Каталог університетів і спеціальностей допоможе докладніше обрати подальший шлях.",
        "img": "images/jimdo/career/career_03.jpg",
        "url": "https://www.education.ua/ua/universities/",
        "btn": "Відкрити каталог"
    },
    {
        "title": "Стресостійкість та адаптація",
        "desc": "Дізнайся, як зберігати спокій у складних ситуаціях та адаптуватися до нових умов.",
        "img": "images/jimdo/career/career_04.jpg",
        "url": "http://profi.dcz.gov.ua/adaptability-test-info/ca7d3b8f-caf6-4b15-9d81-df74cf1b67b8/",
        "btn": "Пройти тест"
    }
];
const JIMDO_TEACHER_EXTRAS = {
    "Сергєєв Валерій Леонідович": {
        "subject": "Автосправа",
        "education": "Тернопільський державний педагогічний інститут (1988), Івано-Франківський автотранспортний технікум (1982)",
        "motto": "Вчитись, вчитись і ще раз вчитись",
        "method": "Новітні технології викладання правил дорожнього руху"
    },
    "Морозова Наталія Романівна": {
        "subject": "Водій автотранспортних засобів категорії «В»",
        "education": "ІФНТУНГ (2010), ТНПУ ім. В. Гнатюка (2014)",
        "motto": "Навчати та виховувати так, щоб у кожному дитячому серці запалити вогник пізнання, мислення та добра",
        "method": "Розвиток критичного мислення школярів в умовах компетентнісного навчання"
    },
    "Сергєєва Мар'яна Валеріївна": {
        "subject": "Охорона праці, виробниче навчання («Продавець продовольчих товарів»)",
        "education": "ТДПУ ім. В. Гнатюка (2003)",
        "motto": "Навчу кожного, хто хоче вчитися",
        "method": "Уроки трудового навчання як метод соціалізації дітей з особливими освітніми потребами"
    },
    "Бублик Назар Іванович": {
        "subject": "Основи правових знань, будова тракторів, інформаційні технології",
        "education": "ПНУ ім. В. Стефаника (2015)",
        "motto": "Без минулого немає майбутнього. Працюй сьогодні на завтра",
        "method": "Організація та вдосконалення комплексно-методичного забезпечення на уроках"
    },
    "Поліщук Наталія Юріївна": {
        "subject": "Побудова кар’єри",
        "education": "ПНУ ім. В. Стефаника (2004)",
        "motto": "Вік живи — вік учись! Роби добро, і добро тобі вернеться!",
        "method": "Професії майбутнього: тренди та вимоги"
    },
    "Мойсяк Петро Ігорович": {
        "subject": "Фінансова грамотність, Оператор ЕОМ",
        "education": "Надвірнянський коледж (2000), ТАНГ (2003), УКУ (2011), ЛДС (2012), Поморська академія в Слупську (2017)",
        "motto": "Постійно вчись та вдосконалюйся сам та навчи інших це робити",
        "method": "Розвиток інтелектуально-пізнавальних та творчих здібностей учнів"
    },
    "Паневник Христина Євгеніана": {
        "subject": "Забезпечення безпеки дорожнього руху",
        "education": "Івано-Франківський державний медичний інститут (1985)",
        "motto": "Здоровий водій — запорука безпеки на дорозі",
        "method": "Здоровий спосіб життя"
    },
    "Дикан Василь Васильович": {
        "subject": "Водій категорії «В», будова автомобіля",
        "education": "Івано-Франківський автотранспортний технікум (1984)",
        "motto": "Допомогти дитині знайти себе в світі та світ у собі",
        "method": "Формування компетентного фахівця"
    },
    "Мисюк Богдан Васильович": {
        "subject": "Водій категорії «В», фахівець із публічних закупівель",
        "education": "ІФНТУНГ (2019, автомобільний транспорт)",
        "motto": "Не в усіх знаннях розвивається освіта, а в повному розумінні того, що знаєш",
        "method": "Практична підготовка водіїв"
    },
    "Дунець Ігор Романович": {
        "subject": "Практичне водіння",
        "education": "Надвірнянський коледж (2003)",
        "motto": "Щоб мати право вчити інших, потрібно вчитися самому",
        "method": "Практичне навчання водіння"
    },
    "Пліщук Микола Михайлович": {
        "subject": "Водіння автомобіля",
        "education": "Надвірнянське СПТУ №11 (1985)",
        "motto": "Найбільша радість для інструктора — коли похвалять його учня",
        "method": "Водіння автомобіля на дорогах з малою інтенсивністю руху"
    },
    "Кухтарук Володимир Юрійович": {
        "subject": "Водій категорії «В»",
        "education": "Івано-Франківська філія Надвірнянського коледжу НТУ (2009)",
        "motto": "Людина, що нічого не знає, завжди може навчитися",
        "method": "Удосконалення техніки керування автомобілем"
    }
};
const PROCUREMENT_URL = 'https://smarttender.biz/publichni-zakupivli-prozorro/?o=535915';
const PROCUREMENT_SHEET_EMBED = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTbrhB6FkdG0L5FR7186ameEyHrRz8pz310f4LaUKB7oGY7VFBBxecBTtrV8xWf_FZXb_G9Z8BdKeDV/pubhtml?widget=true&headers=false';
const CYBER_PRESENTATION_PDF = 'docs/kiber-brama-prezentatsiia.pdf';
const CYBER_QR_IMG = 'images/jimdo/cyber/cyber_01.jpg';
const ANON_BULLYING_EMAIL = 'stopbulling.dmnvk@gmail.com';
const DIRECTOR_REPORT_SUMMARY = {
    year: '2025–2026 н.р.',
    director: 'Наталія Морозова',
    studentsTotal: 295,
    grade10: 139,
    grade11: 156,
    inclusive: 6,
    teachersTotal: 18,
    budgetGeneral: '6 397 000,95 грн',
    budgetSpecial: '817 366,52 грн',
    schoolBusFund: '1 805 269,00 грн',
    acquired: 'Учбовий автомобіль Volkswagen Golf (185 600 грн), ноутбук Asus Vivobook (25 000 грн)',
    repairs: 'Поточні ремонти кабінетів ПДР, будови автомобіля, автотракторної справи та майстерні перукарської справи'
};
const JIMDO_NEWS_ARCHIVE = [
    {
        "id": "jimdo-26",
        "title": "Урок з ментального здоров'я",
        "excerpt": "У межах Всеукраїнської програми психічного здоров’я «Ти як?», ініціативи Першої леді України Олени Зеленської, у співпраці з Координаційним центром психічного здоров’я при Кабінеті...",
        "content": "У межах Всеукраїнської програми психічного здоров’я «Ти як?», ініціативи Першої леді України Олени Зеленської, у співпраці з Координаційним центром психічного здоров’я при Кабінеті Міністрів України, Міністерством освіти і науки України, Міністерством цифрової трансформації України та Національною освітньою освітою. платформою Дія Освіта. У Делятинському МРЦ психологом Уляною Янцюк проведено захід з питань психічного здоров'я з учнями. Під час заняття був використаний запропонований інтегрований анімований комікс \"День і Рора проти корпорації\". В ньому розповідається важливість піклування про психічне здоров'я. А також учні з психологом проробляють практики в реальному часі, які повністю дбати про свій внутрішній стан, якщо виникли непередбачувані ситуації та навчалися розпізнавати свої емо і, що робити, якщо вони не можуть впоратися з ними; Піклуймося про власне психічне здоров'я!",
        "date": "2024-05-28",
        "imgUrl": "images/jimdo/news/n_026.jpg"
    },
    {
        "id": "jimdo-27",
        "title": "Конкурс професійної майстерності \"Найкращий водій\"",
        "excerpt": "30 березня в #Делятинському_МРЦ🛣️ відбувся конкурс професійної майстерності серед учнів, які навчаються на професії 🚗\"Водій транспортного засобу категорії \"В\" та 🚚Водій транспортного...",
        "content": "30 березня в #Делятинському_МРЦ🛣️ відбувся конкурс професійної майстерності серед учнів, які навчаються на професії 🚗\"Водій транспортного засобу категорії \"В\" та 🚚Водій транспортного засобу категорії \"С\". 🔶У конкурсі взяли участь учні навчальних груп 11-х класів з Делятинського ліцею н.1, Делятинського ліцею н.2, Зарічанського ліцею ім. В.Яворського та Чорноославського ліцею. 🔶Демонстрували знання з правил дорожнього руху 🚦, навички і професійні вміння керувати транспортними засобами🛻🚛 🔷 🏆Результати конкурсу!🏆 Серед учнів, які навчаються на водіїв легкового автомобіля: 🥇І місце - учениця #Делятинського_ліцею 1 Довбенюк Анастасія 🥈ІІ місце - учениця Делятинського ліцею 2 Якуб'як Богдана 🥉ІІІ місце - учениця Зарічанського ліцею ім. В. Яворського Вольвин Надія Серед учнів, які навчаються на водіїв вантажного автомобіля: 🥇І місце - учень Чорноославського ліцею Жолобчук Василь 🥈ІІ місце - учень Чорноославського ліцею Данилюк Валентин 🥉ІІІ місце - учень Делятинського ліцею 2 Білей Олександр Також слід відзначити ученицю Чорноославського ліцею - Козловську Христину, учня Делятинського ліцею 2 - Юська Артура та учня Чорноославського ліцею - Вадюка Михайла. Всі учні отримали від адміністрації ресурсного центру цінні призи, грамоти і подяки.",
        "date": "2023-03-30",
        "imgUrl": "images/jimdo/news/n_027.jpg"
    },
    {
        "id": "jimdo-28",
        "title": "Всеукраїнський урок з профорієнтації",
        "excerpt": "15 березня 2023 року учні #Делятинського_МРЦ приєдналися до Всеукраїнського уроку з профорієнтації, який реалізується в межах Всеукраїнського проєкту з профорієнтації та побудови кар'єри...",
        "content": "15 березня 2023 року учні #Делятинського_МРЦ приєдналися до Всеукраїнського уроку з профорієнтації, який реалізується в межах Всеукраїнського проєкту з профорієнтації та побудови кар'єри \"Обери професію своєї мрії\" https://hryoutest.in.ua",
        "date": "2023-03-15",
        "imgUrl": "images/jimdo/news/n_028.jpg"
    },
    {
        "id": "jimdo-29",
        "title": "Презентація брендбуку Кафедри готельно-ресторанної та курортної справи ПНУ",
        "excerpt": "28 лютого учні #Делятинського_МРЦ взяли участь у презентації брендбуку Кафедри готельно-ресторанної та курортної справи #Прикарпатського_національного_університету_імені_Василя_Стефаника.",
        "content": "28 лютого учні #Делятинського_МРЦ взяли участь у презентації брендбуку Кафедри готельно-ресторанної та курортної справи #Прикарпатського_національного_університету_імені_Василя_Стефаника.",
        "date": "2023-02-28",
        "imgUrl": "images/jimdo/news/n_029.jpg"
    },
    {
        "id": "jimdo-30",
        "title": "Майстер-клас \"Виготовлення виробів з епоксидної смоли\"",
        "excerpt": "20 лютого в #Делятинському_МРЦ був проведений майстер-клас \"Виготовлення виробів з епоксидної смоли\". Наша майстриня, вчителька спецкурсу \"Художня обробка матеріалів\" Олександра...",
        "content": "20 лютого в #Делятинському_МРЦ був проведений майстер-клас \"Виготовлення виробів з епоксидної смоли\". Наша майстриня, вчителька спецкурсу \"Художня обробка матеріалів\" Олександра Дем'янчук, 🎓навчила учнів 10-х класів, вчителів та заступника начальника відділу культури, молоді та спорту Делятинської ТГ Дідик Р. В., виготовляти вироби з епоксидної смоли. Учасники цікаво і творчо провели час!",
        "date": "2023-02-20",
        "imgUrl": "images/jimdo/news/n_030.jpg"
    },
    {
        "id": "jimdo-32",
        "title": "Спецкурс \"Фінансова грамотність\"",
        "excerpt": "Що таке гроші? ✏️ Фінансове планування. ✏️ Складання та ведення сімейного бюджету. ✏️ Банки та банківські послуги. Це тема спецкурсу \"Фінансова грамотність\", яка викладається в...",
        "content": "Що таке гроші? ✏️ Фінансове планування. ✏️ Складання та ведення сімейного бюджету. ✏️ Банки та банківські послуги. Це тема спецкурсу \"Фінансова грамотність\", яка викладається в Делятинському МРЦ (вчитель Мойсяк П. І.). Учні вчаться раціонально розподіляти свої витрати, складати сімейний бюджет і досягати цілей.",
        "date": "2023-02-14",
        "imgUrl": "images/jimdo/news/n_032.jpg"
    },
    {
        "id": "jimdo-34",
        "title": "Хочу, можу, треба",
        "excerpt": "Якщо ви не знаєте, чого хочете, то не знайдете, що вам потрібно. Психолог Є. О. Клімов розробив схему вибору професії \"Хочу - можу - треба\". Суть в тому, щоб знайти підходящий для себе...",
        "content": "Якщо ви не знаєте, чого хочете, то не знайдете, що вам потрібно. Психолог Є. О. Клімов розробив схему вибору професії \"Хочу - можу - треба\". Суть в тому, щоб знайти підходящий для себе кар'єрний шлях на перетині трьох сфер. Для цього слід дати відповіді на три, здавалося б, простих запитання:\"Чого я хочу?, Що я можу?, Що потрібно ринку? Якщо ви геть розгублені і зовсім не знаєте, чим займатися, спробуйте почати від зворотнього : розберіться з тим, чого ви точно не хочете робити.",
        "date": "2023-01-16",
        "imgUrl": "images/jimdo/news/n_034.jpg"
    },
    {
        "id": "jimdo-35",
        "title": "Навіщо потрібна профорієнтація для підлітків?",
        "excerpt": "Вона дає можливість підлітку: - дослідити існуючі варіанти саморозвитку, - ознайомитися з професіями та напрямками професійної діяльності, - глибше пізнати себе, виявити власні інтереси,...",
        "content": "Вона дає можливість підлітку: - дослідити існуючі варіанти саморозвитку, - ознайомитися з професіями та напрямками професійної діяльності, - глибше пізнати себе, виявити власні інтереси, сильні сторони і таланти, - зрозуміти мету свого життя, мрії, плани на майбутнє, - визначитися з майбутньою професією, - знайти міцне підгрунтя для саморозкриття та самореалізації, - сформувати бажання вчитися та вступати до навчальних закладів.",
        "date": "2023-01-10",
        "imgUrl": "images/jimdo/news/n_035.jpg"
    },
    {
        "id": "jimdo-37",
        "title": "Конкурс \"Знавці професій\"",
        "excerpt": "В Делятинському МРЦ 14-15 листопада відбувся конкурс \"Знавці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання у світі професій. Цікаво...",
        "content": "В Делятинському МРЦ 14-15 листопада відбувся конкурс \"Знавці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання у світі професій. Цікаво та весело провели час. Всі учасники отримали призи. Переможцями стали: 14 листопада група ТС-122( продавці продовольчих товарів), 15 листопада група Т-322 (технології - фінансова грамотність).",
        "date": "2022-11-16",
        "imgUrl": "images/jimdo/news/n_037.jpg"
    },
    {
        "id": "jimdo-38",
        "title": "Радіодиктант національної єдності 2022",
        "excerpt": "#радіодиктант 2022",
        "content": "#радіодиктант 2022",
        "date": "2022-11-09",
        "imgUrl": "images/jimdo/news/n_038.jpg"
    },
    {
        "id": "jimdo-39",
        "title": "Екскурсія в краєзнавчий музей Делятина",
        "excerpt": "Фотозвіт події «Екскурсія в краєзнавчий музей Делятина» (2022-10-11), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Екскурсія в краєзнавчий музей Делятина» (2022-10-11), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-10-11",
        "imgUrl": "images/jimdo/news/n_039.jpg"
    },
    {
        "id": "jimdo-41",
        "title": "Міжнародний день миру!",
        "excerpt": "Міжнародний день миру відзначається щорічно 21 вересня. Для України це свято має особливе значення. Протягом усієї історії українська держава боролася за своє мирне існування. І в 2022...",
        "content": "Міжнародний день миру відзначається щорічно 21 вересня. Для України це свято має особливе значення. Протягом усієї історії українська держава боролася за своє мирне існування. І в 2022 році Україна величезною ціною бореться проти російської агресії, щоб наші нащадки ніколи не знали війни.",
        "date": "2022-09-21",
        "imgUrl": "images/jimdo/news/n_041.jpg"
    },
    {
        "id": "jimdo-42",
        "title": "Випуск 2022",
        "excerpt": "Учні Делятинського МРЦ отримали свідоцтва про присвоєння робітничої кваліфікації. Цього року в ресурсному центрі підготували кваліфікованих водіїв транспортних засобів категорії \"В\" і...",
        "content": "Учні Делятинського МРЦ отримали свідоцтва про присвоєння робітничої кваліфікації. Цього року в ресурсному центрі підготували кваліфікованих водіїв транспортних засобів категорії \"В\" і \"С\", продавців продовольчих товарів і трактористів. Успіхів нашим випускникам!",
        "date": "2022-08-01",
        "imgUrl": "images/jimdo/news/n_042.jpg"
    },
    {
        "id": "jimdo-43",
        "title": "Кваліфікаційні іспити",
        "excerpt": "Фотозвіт події «Кваліфікаційні іспити» (2022-05-27), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Кваліфікаційні іспити» (2022-05-27), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-05-27",
        "imgUrl": "images/jimdo/news/n_043.jpg"
    },
    {
        "id": "jimdo-45",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "Фотозвіт події «Тиждень спецкурсів \"Професійні проби\"» (2022-02-22), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Тиждень спецкурсів \"Професійні проби\"» (2022-02-22), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2022-02-22",
        "imgUrl": "images/jimdo/news/n_045.jpg"
    },
    {
        "id": "jimdo-47",
        "title": "Всеукраїнський онлайн-флешмоб \"Разом для найкращого Інтернету!\"",
        "excerpt": "У рамках Всеукраїнського онлайн-флешмобу освітян до Дня безпечного інтернету, сьогодні було проведено відкритий захід \"Разом для найкращого Інтернету\" за підтримки Міністерства освіти і...",
        "content": "У рамках Всеукраїнського онлайн-флешмобу освітян до Дня безпечного інтернету, сьогодні було проведено відкритий захід \"Разом для найкращого Інтернету\" за підтримки Міністерства освіти і науки України та Google Ukraine. Дялятинський МРЦ також долучився до цього заходу, задля безпеки дітей в мережевому просторі.",
        "date": "2022-02-08",
        "imgUrl": "images/jimdo/news/n_047.jpg"
    },
    {
        "id": "jimdo-49",
        "title": "Конкурс \"Знавці професій\"",
        "excerpt": "В Делятинському МРЦ 13-14 грудня відбувся конкурс \"Знавчці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання в світі професій. Цікаво...",
        "content": "В Делятинському МРЦ 13-14 грудня відбувся конкурс \"Знавчці професій\" серед учнів 10-х класів. Учні представляли свої професії, демонстрували ерудицію та знання в світі професій. Цікаво та весело провели час. Всі учасники отримали призи. Переможцями стали: 13 грудня - група ТС-121 (професія - продавець продовольчих товарів), 14 грудня - група В-221 (професія - водій автотранспортних засобів категорії \"В\").",
        "date": "2021-12-14",
        "imgUrl": "images/jimdo/news/n_049.jpg"
    },
    {
        "id": "jimdo-51",
        "title": "Тімбілдінг – ресурс згуртованого колективу",
        "excerpt": "23 листопада відбулася перша онлайн-зустріч учнівських самоврядувань ЗЗСО Делятинської громади. Зустріч відбулася у формі онлайн-тренінгу «Тімбілдінг – ресурс згуртованого колективу»....",
        "content": "23 листопада відбулася перша онлайн-зустріч учнівських самоврядувань ЗЗСО Делятинської громади. Зустріч відбулася у формі онлайн-тренінгу «Тімбілдінг – ресурс згуртованого колективу». Проводила зустріч психолог Делятинського МРЦ Янцюк Уляна Михайлівна. Попри те, що лідери учнівських самоврядувань формують біля себе учнівську команду, наповнюють її сенсами, ставлять перед командою цілі та досягають їх, вони й самі повинні зростати, отримувати нові знання та емоції, щоб приносити їх у свій колектив. Дякуємо всім учасникам тренінгу за ініціативність, відкритість та вміння працювати у команді! Щиро віримо, що невдовзі учні із різних закладів освіти зможуть стати єдиною командою і брати участь у спільних проєктах, акціях чи флешмобах.",
        "date": "2021-11-23",
        "imgUrl": "images/jimdo/news/n_051.jpg"
    },
    {
        "id": "jimdo-53",
        "title": "Всеукраїнський урок з профорієнтації \"Обери професію своєї мрії\"",
        "excerpt": "12 жовтня, з метою сприяння учнів старших класів закладів загальної середньої освіти свідомо обрати професію своєї мрії, стати успішним у житті та реалізувати себе в Україні, був...",
        "content": "12 жовтня, з метою сприяння учнів старших класів закладів загальної середньої освіти свідомо обрати професію своєї мрії, стати успішним у житті та реалізувати себе в Україні, був проведений Всеукраїнський онлайн урок \"Обери професію своєї мрії\". Учні ресурсного центру долучилися до даного заходу. Під час уроку відомі українці поділилися історіями свого успіху.",
        "date": "2021-10-12",
        "imgUrl": "images/jimdo/news/n_053.jpg"
    },
    {
        "id": "jimdo-55",
        "title": "80 років трагедії Бабиного Яру",
        "excerpt": "29 вересня до 80-х роковин трагедії Бабиного Яру в Делятинському МРЦ було проведено Національний урок пам'яті.",
        "content": "29 вересня до 80-х роковин трагедії Бабиного Яру в Делятинському МРЦ було проведено Національний урок пам'яті.",
        "date": "2021-09-29",
        "imgUrl": "images/jimdo/news/n_055.jpg"
    },
    {
        "id": "jimdo-56",
        "title": "Ярмарок у Делятині",
        "excerpt": "Делятинський міжшкільний навчально - виробничий ресурсний центр взяв участь у фестивалі \"Ярмарок у Делятині\", який вже вдруге проводився в нашій територіальній громаді.",
        "content": "Делятинський міжшкільний навчально - виробничий ресурсний центр взяв участь у фестивалі \"Ярмарок у Делятині\", який вже вдруге проводився в нашій територіальній громаді.",
        "date": "2021-09-19",
        "imgUrl": "images/jimdo/news/n_056.jpg"
    },
    {
        "id": "jimdo-57",
        "title": "Батьківські збори",
        "excerpt": "В Делятинському МРЦ протягом вересня проводилися батьківські збори з батьками учнів 10 - х класів, які розпочали навчання в ресурсному центрі.",
        "content": "В Делятинському МРЦ протягом вересня проводилися батьківські збори з батьками учнів 10 - х класів, які розпочали навчання в ресурсному центрі.",
        "date": "2021-09-15",
        "imgUrl": "images/jimdo/news/n_057.jpg"
    },
    {
        "id": "jimdo-58",
        "title": "Випуск 2020-2021",
        "excerpt": "В Делятинському МРЦ 30 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному...",
        "content": "В Делятинському МРЦ 30 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному центрі, бажали успіхів в майбутньому життєвому шляху. Директор ресурсного центру Сергєєв Валерій Леонідович вітаючи випускників зазначив що, здобута ними, в стінах ресурсного центру, професія- це лише перша сходинка в їх професійній кар'єрі, побажав їм постійно вдосконалюватися, не стояти на місці, досягнути професійних вершин, а також знайти для себе таку професію, щоб вони з бажанням працювати, йшли зранку на роботу, із задоволенням від виконаної роботи поверталися до дому.",
        "date": "2021-06-30",
        "imgUrl": "images/jimdo/news/n_058.jpg"
    },
    {
        "id": "jimdo-60",
        "title": "Геоборди своїми руками",
        "excerpt": "В Делятинському МРЦ на уроках спецкурсу \"Художня обробка матеріалів\" (вчитель Савро О. В.), за ініціативи заступника директора Морозової Н. Р., учні 10 - х класів Делятинського ліцею №1,...",
        "content": "В Делятинському МРЦ на уроках спецкурсу \"Художня обробка матеріалів\" (вчитель Савро О. В.), за ініціативи заступника директора Морозової Н. Р., учні 10 - х класів Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3 виготовили геоборди. Вони вирішили їх подарувати в заклади освіти Делятинської ОТГ для занять з дітками інклюзивної форми навчання.",
        "date": "2021-04-27",
        "imgUrl": "images/jimdo/news/n_060.jpg"
    },
    {
        "id": "jimdo-61",
        "title": "Безпека і статева культура",
        "excerpt": "20 та 26 квітня в Делятинському МРЦ сімейні лікарі КНП \"Делятинського центру первинної медико-санітарної допомоги\" провели лекції на тему: \"Безпека і статева культура\" для учнів 10 класів.",
        "content": "20 та 26 квітня в Делятинському МРЦ сімейні лікарі КНП \"Делятинського центру первинної медико-санітарної допомоги\" провели лекції на тему: \"Безпека і статева культура\" для учнів 10 класів.",
        "date": "2021-04-26",
        "imgUrl": "images/jimdo/news/n_061.jpg"
    },
    {
        "id": "jimdo-62",
        "title": "Зустріч з працівниками ювенальної превенції",
        "excerpt": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського районного відділу поліції Нагорняк Михайло Васильович та Остап'юк Роксолана Анатоліївна провели бесіду з учнями 10-х...",
        "content": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського районного відділу поліції Нагорняк Михайло Васильович та Остап'юк Роксолана Анатоліївна провели бесіду з учнями 10-х класів про відповідальність за порушення правил безпеки дорожнього руху та їх наслідки, а також про види відповідальності неповнолітніх та їх батьків або осіб що їх замінюють.",
        "date": "2021-04-13",
        "imgUrl": "images/jimdo/news/n_062.jpg"
    },
    {
        "id": "jimdo-63",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "з 25 по 28 січня в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на тканині, камені а також...",
        "content": "з 25 по 28 січня в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на тканині, камені а також малювання в техніці Ебру (малюнок на воді). Учні демонстрували свої роботи.",
        "date": "2021-01-29",
        "imgUrl": "images/jimdo/news/n_063.jpg"
    },
    {
        "id": "jimdo-64",
        "title": "Конкурс стінгазет \"Моя професія\"",
        "excerpt": "В Делятинському МРЦ методистом з профорієнтації Наталією Поліщук був проведений профорієнтаційний конкурс стінгазет \"Моя професія\".",
        "content": "В Делятинському МРЦ методистом з профорієнтації Наталією Поліщук був проведений профорієнтаційний конкурс стінгазет \"Моя професія\".",
        "date": "2020-12-23",
        "imgUrl": "images/jimdo/news/n_064.jpg"
    },
    {
        "id": "jimdo-65",
        "title": "Щорічна Всесвітня акція \"16 днів проти насильства\"",
        "excerpt": "В Делятинському МРЦ в період з 25 листопада по 10 грудня 2020 року проводиться щорічна Всесвітня акція «16 днів проти насильства» щодо запобігання та протидії домашньому насильства, в...",
        "content": "В Делятинському МРЦ в період з 25 листопада по 10 грудня 2020 року проводиться щорічна Всесвітня акція «16 днів проти насильства» щодо запобігання та протидії домашньому насильства, в рамках якої психологом ресурсного центру Уляною Янцюк проводилися бесіди з учнями, лекції, тренінги та конкурс стінгазет про запобігання насиллю.",
        "date": "2020-12-10",
        "imgUrl": "images/jimdo/news/n_065.jpg"
    },
    {
        "id": "jimdo-66",
        "title": "Оновлення майданчика для навчального водіння",
        "excerpt": "В Делятинському МРЦ тривають роботи з оновлення майданчика для початкового навчання водінню автомобіля відповідно до нових вимог його облаштування. Адміністрація ресурсного центру дякує...",
        "content": "В Делятинському МРЦ тривають роботи з оновлення майданчика для початкового навчання водінню автомобіля відповідно до нових вимог його облаштування. Адміністрація ресурсного центру дякує всім працівникам за активну участь в роботах.",
        "date": "2020-11-15",
        "imgUrl": "images/jimdo/news/n_066.jpg"
    },
    {
        "id": "jimdo-69",
        "title": "Онлайн конкурс професійної майстерності \"Найкращий водій\"",
        "excerpt": "В Делятинському МРЦ вміють не тільки дистанційно вчитися, але й розважатися. 14 травня у нас відбувся онлайн конкурс професійної майстерності \"Найкращий водій\" серед учнів 11-х класів. В...",
        "content": "В Делятинському МРЦ вміють не тільки дистанційно вчитися, але й розважатися. 14 травня у нас відбувся онлайн конкурс професійної майстерності \"Найкращий водій\" серед учнів 11-х класів. В конкурсі взяли участь учні всіх ліцеїв Делятинського ОТГ. Вони розв'язували тематичні онлайн тести, кросворди. За результатми конкусу перемогу здобули наступні учні: Серед учнів, які навчаються на водіїв легкового автомобіля - І місце зайняв учень Делятинського ліцею №2 Бігун Михайло; - ІІ місце - учениця Чорнопотоківського ліцею Палійчук Марія та Делятинського ліцею №3 Гурська Юлія; - ІІІ місце - учень Делятиського ліцею №2 Боднарук Олексій та учениця Делятинського ліцею №3 Чоботар Неля. Серед учнів, які навчаються на водіїв вантажного автомобіля: - І місце зайняв учень Чорнопотоківського ліцею Ткачук Віталій; - ІІ місце - учень Чорнопотоківського ліцею Шовгенюк Микола; - ІІІ місце - учень Делятиньского ліцею №1 Дзем'юк Андрій та Чорнопотоківського ліцею Ткачук Ігор. Також слід відзначити учениць Чорнославського ліцею Щербюк Соломію і Вяхіреву Ліду та ученицю Зарічанського ліцею ім. В. Яворського Дмитрук Марію, яким трішки не вистачило балів до призових місць. Всі призери отримали від ресурсного центру онлайн призи. Всі учасники цікаво провели час в період карантину.",
        "date": "2020-05-14",
        "imgUrl": "images/jimdo/news/n_069.jpg"
    },
    {
        "id": "jimdo-70",
        "title": "Запобігання правопорушень",
        "excerpt": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського району провели з учнями ресурсного центру профілактичні бесіди, щодо запобігання правопорушень. Інспектор з ювенальної...",
        "content": "В Делятинському МРЦ працівники ювенальної превенції Надвірнянського району провели з учнями ресурсного центру профілактичні бесіди, щодо запобігання правопорушень. Інспектор з ювенальної превенції сектору превенції Надвірнянського ВП ГУНП в Івано-Франківській області Михайло Нагорняк розповів учням про наслідки скоєння правопорушень та відповів на запитання учнів. Найбільше учнів цікавили питання відповідальності за скоєння правопорушень водіями транспортних засобів.",
        "date": "2020-01-29",
        "imgUrl": "images/jimdo/news/n_070.jpg"
    },
    {
        "id": "jimdo-71",
        "title": "Навчальна екскурсія у \"Приватбанк\"",
        "excerpt": "Вчителем курсу за вибором \"Фінасова грамотність\" Петром Мойсяком разом із працівниками \"Приватбанку\" була організована та проведена навчальна екскурсія у районне відділення банку в м....",
        "content": "Вчителем курсу за вибором \"Фінасова грамотність\" Петром Мойсяком разом із працівниками \"Приватбанку\" була організована та проведена навчальна екскурсія у районне відділення банку в м. Надвірна. Учні ознайомилися з роботою відділення банку, пройшли тренінги та отримали сертифікати.",
        "date": "2019-12-18",
        "imgUrl": "images/jimdo/news/n_071.jpg"
    },
    {
        "id": "jimdo-72",
        "title": "Профорієнтаційне тестування",
        "excerpt": "Протягом листопада місяця провідний фахівець Надвірнянського центру зайнятості Іроденко І.В. проводила з учнями 11 класів Делятинського МРЦ профорієнтаційні тестування на платформі...",
        "content": "Протягом листопада місяця провідний фахівець Надвірнянського центру зайнятості Іроденко І.В. проводила з учнями 11 класів Делятинського МРЦ профорієнтаційні тестування на платформі профрієнтації та розвитку кар'єри Держаної служби зайнятості https://test.myprofession.com.ua/",
        "date": "2019-12-05",
        "imgUrl": "images/jimdo/news/n_072.jpg"
    },
    {
        "id": "jimdo-73",
        "title": "Всесвітня акція \"16 днів проти насилля\"",
        "excerpt": "Делелятинський МРЦ долучився до всесвітньої акції \"16 днів проти насилля\", в рамках якої психологом ресурсного центру Янцюк Уляною були проведені тренінгові заняття з учнями, щодо...",
        "content": "Делелятинський МРЦ долучився до всесвітньої акції \"16 днів проти насилля\", в рамках якої психологом ресурсного центру Янцюк Уляною були проведені тренінгові заняття з учнями, щодо протидії булінгу. Також представник \"Надвірнянського бюро правової допомоги\" Людмила Туєшин провела з учнями бесіду \"Твої права-твій надійний захист\".",
        "date": "2019-12-02",
        "imgUrl": "images/jimdo/news/n_073.jpg"
    },
    {
        "id": "jimdo-76",
        "title": "Тиждень знань з основ безпеки життєдіяльності",
        "excerpt": "В Делятинському МРЦ пройшов \"Тиждень знань з основ безпеки життєдіяльності\". Протягом цього тижня учні відвідали Делятинську пожежну частину, де були ознайомленні з основними причинами...",
        "content": "В Делятинському МРЦ пройшов \"Тиждень знань з основ безпеки життєдіяльності\". Протягом цього тижня учні відвідали Делятинську пожежну частину, де були ознайомленні з основними причинами пожеж, їх статистикою в нашому регіоні. Працівники ДСНС продемонстрували учням пожену техніку, засоби та спорядження. З учнями 11 класів був проведений конкурс \"Брейншторм - Безпека життєдіяльності\". Також учні відвідали Делятинську військову частину, де їм провели екскурсію. Під час екскурсії учні ознайомилися з основними правилами безпеки та відвідали обладнаний кабінет \"Охорони праці\". екскурсія до пожежної частини конкурс \"Брейншторм-безпека життєдіяльності\" Екскурсія у військову частину",
        "date": "2019-10-25",
        "imgUrl": "images/jimdo/news/n_076.jpg"
    },
    {
        "id": "jimdo-84",
        "title": "МІЖШКІЛЬНИЙ РЕСУРСНИЙ ЦЕНТР – ЗАКЛАД ОСВІТИ ДЛЯ ПРОФІЛЬНОГО, ПРОФЕСІЙНОГО НАВЧАННЯ І ГУРТКОВОЇ РОБОТИ В ОТГ",
        "excerpt": "Замість міжшкільних навчально-виробничих комбінатів тепер утворюватимуть міжшкільні ресурсні центри (МРЦ). Положення про міжшкільний ресурсний центр затверджене Міністерством освіти і...",
        "content": "Замість міжшкільних навчально-виробничих комбінатів тепер утворюватимуть міжшкільні ресурсні центри (МРЦ). Положення про міжшкільний ресурсний центр затверджене Міністерством освіти і науки України від 09.11.2018р. № 1221 (чинне з 15.02. 2019р.). Із набрання чинності Положення про МРЦ, втратив чинність наказ МОН від 30.11. 1993р. № 430 «Про затвердження Положення про міжшкільний навчально-виробничий комбінат» з 28.09.2022р. Тобто міжшкільні навчально-виробничі комбінати (МНВК) до 28. 09. 2022р. мають реорганізуватись в МРЦ. Міжшкільним ресурсним центром визначається юридична особа, яка здійснює ресурсне забезпечення освітнього процесу в шкільних закладах. МРЦ, який має ліцензію на провадження освітньої діяльності у сфері професійної (професійно-технічної) освіти, має право надавати відповідні освітні послуги, на договірній основі, за кошти фізичних, або юридичних осіб. Заклади освіти, які направляють учнів до ресурсного центру, передають останньому педагогічне навантаження з предметів навчального плану, в тому обсязі, що забезпечує якісне оволодіння обраного напрямку навчання. І як пояснила Міністр освіти і науки Лілія Гриневич: «Багатьом закладам на разі бракує ресурсів, обладнання, лабораторій, де учні могли б навчатися застосовувати набуті теоретичні знання на практиці. У міжшкільному ресурсному центрі можуть створювати умови для навчання учнів одразу з кількох закладів, проводити як шкільні, так і позашкільні заняття. Йдеться про обладнання стаціонарних та пересувних лабораторій, учнівських теплиць, зимових садів, виробничих майстерень, басейнів, спортивних майданчиків. Такий підхід дає можливість сконцентрувати ресурси та забезпечити кращі умови одразу для великої кількості дітей». Такий підхід МОН для створення МНЦ взятий з досвіду створення і роботи МНВК – де ще у 70-80-их роках ХХ ст. була створена міжшкільна навчальна база професійної підготовки учнів для подальшого працевлаштування їх на базових підприємствах. У 90 роки ХХ ст. і на початку ХХІ ст. також на базі комбінатів була створена база комп’ютерної техніки для вивчення предмету інформатика у загальноосвітніх школах. За новим освітнім законом, нова українська школа має бути профільною і її мають запустити не пізніше 2027 року, але закон також допускає, що 10-12 класи за новим стандартом можуть запустити раніше. І створення профільних класів в старшій школі спрямоване, перш за все на те, щоб якомога правильніше спрямувати школярів в майбутню професію. Вказати учневі правильний освітній шлях, та зорієнтувати на усвідомлений і відповідальний вибір свого майбутнього. Мета профільного навчання: забезпечення можливостей для рівного доступу учнівської молоді до здобуття загальноосвітньої профільної та початкової допрофесійної підготовки; гарантування неперервної освіти впродовж усього життя; виховання особистості, здатної до самореалізації, професійного зростання й мобільності в умовах реформування сучасного суспільства. Основними завданнями профільного навчання є: створення умов для врахування й розвитку навчально-пізнавальних і професійних інтересів, нахилів, здібностей і потреб учнів старшої школи в процесі їхньої загальної підготовки; виховання в учнів любові до праці, забезпечення умов для їхнього життєвого і професійного самовизначення, формування готовності до свідомого вибору й оволодіння майбутньою професією; формування соціальної, комунікативної, інформаційно-технічної, технологічної, компетенцій учнів на допрофільному рівні, спрямування підлітків щодо майбутньої професійної діяльності; забезпечення наступно-перспективних зв’язків між загальною середньою і професійною освітою відповідно до обраного профілю. Структура профільного навчання у новій українській школі передбачає п’ять основних напрямків профілізації: суспільно гуманітарний, природничо-математичний, технологічний, художньо-естетичний, спортивний. Для того, щоб старшокласники обрали у профільній школі потрібний їм предмет для поглибленого вивчення, школа має мати достатню кількість учнів для 3-4 паралельних класів. Про це розповів заступник міністра освіти і науки Павло Хобзей, а також він зазначив: «Найбільша проблема в тому, що мережа шкіл, яка є зараз, не дає нам можливість організувати профільне навчання. У більш ніж третини шкіл у сільській місцевості є один 10-ий клас, і в ньому навчаються не більше десяти учнів. Якщо кожен учень захоче вивчати інший предмет поглиблено, ми не зможем це зробити з фінансових причин. Ми думаємо прописати закон «Про загальну середню освіту,» що в профільній школі повинно бути не менше 100 учнів які навчаються у 10 класі. Тому, коли перейдемо до НУШ, мережа академічних ліцеїв повинна забезпечити мінімум 3-4 класи на паралелі». У комплексі заходів модернізації освіти в Україні велике значення надається розв’язанню проблем загальноосвітньої школи сільської місцевості, що завжди залишається важливою складовою освітньої системи, та покликана сприяти збереженню й розвитку національних традицій, моральних цінностей, зростанню унікального потенціалу вітчизняної культури. Основне завдання кожної сільської школи повинне базуватись на принципі – допомогти реалізувати кожному учневі його особистий вибір. Але якщо ми розглянемо профільне навчання як створення того чи іншого профільного класу, то сама ідея профільності старшої школи у сільській місцевості, а також і в селищі стає нереальною. В Делятинському ОТГ сільська (школа) ліцей – єдиний освітній заклад у селі. Крім того усі ліцеї ОТГ включаючи навіть селищні є малокомплектні, що не дає можливості створити декілька профільних класів. Базуючись на особливостях ліцеїв Делятинського ОТГ і досвіду роботи Делятинського МНВК з професійної підготовки учнів – для профільного навчання учнів закладів освіти ОТГ, найкраще підходить міжшкільний ресурсний центр, як модель опорної старшої школи. Ця модель навчання комбінатом застосовується вже понад тридцять років для професійного навчання учнів загальноосвітніх шкіл. Модель «Міжшкільний ресурсний центр», це єдиний освітній простір – який створюється шляхом об’єднання в єдиний освітній МРЦ з структурними підрозділами (школами) ліцеями філіалами. Години варіативної складової (шкіл) ліцеїв філіалів делегуються ресурсному центру, так як до тепер передаються МНВК. Таким чином МРЦ забезпечить профільний рівень виробничих предметів у повному обсязі, а також дасть можливість отримати одну із первинних професій усім бажаючим учням. Переваги цієї моделі: забезпечено освітній вибір учнів; розширено коло спілкування школярів; усунено негативну дію соціального та інформаційного чинників сільського середовища; зробить учнів більш самостійними і впевненими. З затвердженням Положення «Про міжшкільний ресурсний центр» місцева влада і відділ освіти отримали нові можливості для розбудови оптимальної сучасної інфраструктури навчальних закладів – природничих лабораторій, майстерень, комп’ютерних класів, спортивних майданчиків та інших можливостей для поглибленого вивчення предметів, професійного навчання та гурткової роботи. На даний час досвід природничих лабораторій має тільки Мала академія наук України. На базі МАН діє лабораторний комплекс природничого напрямку МанЛаб, покликаний допомагати талановитим українським учням у наукових та навчальних дослідженнях в дистанційному інтернетному та очному режимі. На жаль МанЛаб діють лише в кількох областях України, але вони мають дуже хороші результати з досконалення наукової освіти і в контексті шкільної освіти, і також позашкільної роботи. З відкриттям МРЦ появиться широкий спектр можливостей створити кращі умови для учнів не тільки для старшої профільної школи, але й для початкової і базової середньої. 15 серпня 2018р. у Житомирській області організовано Баранівський міжшкільний ресурсний центр, який є пілотним проектом для опробації спільно з МОН України нового підходу шкільної програми трудового навчання. Аналогів цього проекту ще не має в Україні, його інноваційність є мультьдоступність по принципу – «відкритий для усіх», тобто до обладнання, майстерень і класів матимуть доступ не тільки учні, а й будь-хто з мешканців ОТГ. В рамках проекту для учнів Баранівського міського ОТГ обладнані майстерні і комп’ютерний клас з 3D принтером, а також планується будівництво парника. Майстерні обладнані швейними машинами та іншим обладнанням, сучасними деревообробними і металообробними станками та іншими інструментами. Діти під керівництвом вчителів навчаються працювати у цих майстернях, а також на 3D принтері та оргтехніці, виробляють різні сувеніри та побутові речі і швейні вироби. Таким чином МРЦ дозволив створити умови для набуття досвіду роботи із різною технікою. Крім того, у вільний від навчання час техніку за невеликі кошти можуть брати в оренду місцеві мешканці, для виробництва різних товарів та виробів. Пілотний проект Баранівського МРЦ опробовується МОН у зв’язку з тим, що вже у 2022-2023 навчальному році учні 5 класів будуть навчатись за програмою трудового навчання нової української школи, і до 2022 року такі майстерні і класи мали би бути обладнанні у всіх ОТГ України бо це є вимога часу. Міжшкільні ресурсні центри (міжшкільні навчально-виробничі комбінати) крім профільного і професійного навчання мають право забезпечувати здобуття загальної середньої освіти - згідно розділу ІІ, частини третьої, статті 9 із змінами, внесеними згідно Закону України «Про загальну середню освіту» №2442-VI від 06.07.2010р; в редакції Закону № 2145-VIII від 05.09.2017р. Новітній навчальний заклад МРЦ для нової української школи просто необхідний, який в перспективі об’єднає: міжшкільний навчально-виробничий комбінат, центр дитячої творчості, станцію юних техніків, натуралістичний центр, та спортивну школу в єдиний ресурсний центр відділу освіти ОТГ.",
        "date": "2019-07-07",
        "imgUrl": "images/jimdo/news/n_084.jpg"
    },
    {
        "id": "jimdo-85",
        "title": "Каскадні навчання \"Протидія та попередження булінгу в закладах освіти\"",
        "excerpt": "12 квітня на базі Делятинського МРЦ психолог ресурсного центру Янцюк Уляна провела каскадне навчання «Протидія та попередження булінгу в закладах освіти» для працівників психологічної...",
        "content": "12 квітня на базі Делятинського МРЦ психолог ресурсного центру Янцюк Уляна провела каскадне навчання «Протидія та попередження булінгу в закладах освіти» для працівників психологічної служби закладів освіти Делятинської ОТГ.",
        "date": "2019-04-12",
        "imgUrl": "images/jimdo/news/n_085.jpg"
    },
    {
        "id": "jimdo-86",
        "title": "Конкурс \"Найкращий з професії\"",
        "excerpt": "28 березня в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються для професії \"Водій транспортних засобів\" та \"Тракторист\". У конкурсі взяли учасників...",
        "content": "28 березня в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються для професії \"Водій транспортних засобів\" та \"Тракторист\". У конкурсі взяли учасників навчальних груп 11- х класів, з Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3 та Чорнопотоківського ліцею. Укорочені між собою між собою знаки правил дорожнього руху, будови та технічної експлуатації автомобілів та тракторів і демонструють свої навички та професійні вміння керувати транспортними засобами. Всі учні продемонстрували відмінні результати. За підсумками конкурсу переможців у категорії \"Водій транспортних засобів категорії\" (вантажний автомобіль) здобуваємо Чорнопотоківського ліцею Остап'юк Василь, друзів місцевості зайнятих Чорнопотоківського ліцею Дячук Володимир. В категорії \"Категорія транспортних засобів\" (легковий автомобіль) перемогу здобула учениця Чорнопотоківського ліцею Василишин Ганна І місце, ІІ місце - учениця Делятинського ліцею №3 Степанюк Мар'яна, ІІІ місце - учениця Делятинського ліцею №2 Подольська Анастасія. В категорії \"Тракторист\" перемогу здобули учні Чорнопотоківського ліцею Колопенко Василь І місце, ІІ - місце - Тимінський Іван. Всі переможці отримали від адміністрації ресурсного центру цінні призи та грамоти. Завантажити фото",
        "date": "2019-03-28",
        "imgUrl": "images/jimdo/news/n_086.jpg"
    },
    {
        "id": "jimdo-87",
        "title": "Ярмарок професій",
        "excerpt": "22 березня Делятинський МРЦ взяв участь у профорієнтаційному заході \"Ярмарок професій\", який організував Надвірнянський центр зайнятості на базі Делятинського ліцею №2. На ярмарок були...",
        "content": "22 березня Делятинський МРЦ взяв участь у профорієнтаційному заході \"Ярмарок професій\", який організував Надвірнянський центр зайнятості на базі Делятинського ліцею №2. На ярмарок були запрошені представники вищих та професійно-технічних навчальних закладів Івано-Франківської області. В рамках заходу проводилися майстер-класи та профорієнтаційні бесіди. Працівники профорієнтаційної служби Делятинського МРЦ провели з учнями 9-х класів екскурсію по ресурсного центру.",
        "date": "2019-03-22",
        "imgUrl": "images/jimdo/news/n_087.jpg"
    },
    {
        "id": "jimdo-89",
        "title": "Тиждень спецкурсів \"Професійні проби\"",
        "excerpt": "з 11 по 15 лютого в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на склі, камені тощо. Учні...",
        "content": "з 11 по 15 лютого в ресурсному центрі проходив тиждень спецкурсів \"Професійні проби\". Вчителі проводили майстер класи з художньої оброки матеріалів, розпису на склі, камені тощо. Учні демонстрували свої роботи.",
        "date": "2019-02-17",
        "imgUrl": "images/jimdo/news/n_089.jpg"
    },
    {
        "id": "jimdo-91",
        "title": "Святкування 30-річчя комбінату",
        "excerpt": "Фотозвіт події «Святкування 30-річчя комбінату» (2018-10-28), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «Святкування 30-річчя комбінату» (2018-10-28), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2018-10-28",
        "imgUrl": "images/jimdo/news/n_091.jpg"
    },
    {
        "id": "jimdo-92",
        "title": "30 - річчя Делятинського МНВК",
        "excerpt": "Фотозвіт події «30 - річчя Делятинського МНВК» (2018-10-19), архів Делятинського МРЦ (зі старого сайту закладу).",
        "content": "Фотозвіт події «30 - річчя Делятинського МНВК» (2018-10-19), архів Делятинського МРЦ (зі старого сайту закладу).",
        "date": "2018-10-19",
        "imgUrl": "images/jimdo/news/n_092.jpg"
    },
    {
        "id": "jimdo-95",
        "title": "Випуск 2018!",
        "excerpt": "В Делятинському МРЦ 20 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному...",
        "content": "В Делятинському МРЦ 20 червня відбулося вручення випускникам ресурсного центру свідоцтв про присвоєння робітничої кваліфікації. Вчителі вітали учнів з закінченням навчання в ресурсному центрі, бажали успіхів в майбутньому життєвому шляху. Директор ресурсного центру Сергєєв Валерій Леонідович вітаючи випускників зазначив що, здобута ними, в стінах ресурсного центру, професія- це лише перша сходинка в їх професійній кар'єрі, побажав їм постійно вдосконалюватися, не стояти на місці, досягнути професійних вершин, а також знайти для себе таку професію, щоб вони з бажанням працювати, йшли зранку на роботу, із задоволенням від виконаної роботи поверталися до дому. У 2018 році Делятинський міжшкільний ресурсний центр підготував і випустив 179 кваліфікованих робітників з таких професій: Водій автотранспортних засобів категорії \"В\" - 49 чоловік. Водій автотранспортних засобів категорії \"С\" - 44 чоловіка. Тракторист - 34 чоловіка. Оператор комп'ютерного набору - 28 чоловік. Продавець продовольчих товарів - 17 чоловік. Екскурсовод - 7 чоловік.",
        "date": "2018-06-20",
        "imgUrl": "images/jimdo/news/n_095.jpg"
    },
    {
        "id": "jimdo-102",
        "title": "Конкурс \"Найкращий водій\"",
        "excerpt": "28.03.2018 в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються за професією \"водій транспортних засобів\". В конкурсі взяли участь учні навчальних...",
        "content": "28.03.2018 в Делятинському МРЦ відбувся конкурс професійної майстерності серед учнів, які навчаються за професією \"водій транспортних засобів\". В конкурсі взяли участь учні навчальних груп 11- х ресурсного центру класів, з Делятинського ліцею №1, Делятинського ліцею №2, Делятинського ліцею №3, Зарічанського та Чорнопотоківського ліцеїв, а також Білоославської ЗОШ І-ІІІ ст. Учні змагалися між собою в знанні правил дорожнього руху, будови та технічної експлуатації автомобіля та демонстрували свої навички та професійні вміння керування вантажним та легковим автомобілями. Всі учні продемонстрували відмінні результати. За підсумками конкурсу перемогу в категорії \"Водій транспортних засобів категорії С\" (вантажний автомобіль) здобув учень Делятинського ліцею №2 Станіщук Василь, друге місце зайняв учень Білоославської ЗОШ І-ІІІ ступенів Юрик Василь, третє - учень Зарічанського ліцею - Маковійчук Денис. В категорії \"Водій транспортних засобів категорії В\" (легковий автомобіль) перемогу здобули учениці Чорнопотоківського ліцею: Шовгенюк Марія - І місце, Тимінська Василина - ІІ місце, Шовгенюк Людмила - ІІІ місце. Всі переможці отримали від адміністрації ресурсного центру цінні призи та грамоти.",
        "date": "2018-04-06",
        "imgUrl": "images/jimdo/news/n_102.jpg"
    }
];
