/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Types for the Spanish Imperative learning application

export interface ConjugationTable {
  pronoun: string;
  armenianDesc: string;
  arForm: string;
  erForm: string;
  irForm: string;
  arExample: string;
  erExample: string;
  irExample: string;
}

export interface IrregularVerb {
  infinitive: string;
  translation: string;
  imperativeTu: string;
  exampleSp: string;
  exampleArm: string;
}

export interface DialogueNode {
  character: string;
  dialogueArm: string;
  dialogueSpTemplate: string; // "Carlos, _____ aquí, por favor."
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface TrainerQuestion {
  id: number;
  prompt: string;        // Armenian instruction / phrase
  hint?: string;         // Explanatory hint
  verb?: string;         // Spanish infinitive (e.g. "comer")
  pronounType?: string;  // e.g. "tú", "Usted", "vosotros", "Ustedes"
  correctAnswer: string; // Correct Spanish Imperative form or phrase
  options: string[];     // Multi-choice options
  explanation: string;   // Why this is correct (in Armenian)
}

// --------------------------------------------------------------------------
// Theory Content data
// --------------------------------------------------------------------------

export const regularConjugations: ConjugationTable[] = [
  {
    pronoun: "tú",
    armenianDesc: "դու (ոչ պաշտոնական)",
    arForm: "-a",
    erForm: "-e",
    irForm: "-e",
    arExample: "habla (խոսի՛ր)",
    erExample: "come (կե՛ր)",
    irExample: "vive (ապրի՛ր)",
  },
  {
    pronoun: "vosotros/as",
    armenianDesc: "դուք (ոչ պաշտոնական, Իսպանիայում)",
    arForm: "-ad",
    erForm: "-ed",
    irForm: "-id",
    arExample: "hablad (խոսե՛ք)",
    erExample: "comed (կերե՛ք)",
    irExample: "vivid (ապրե՛ք)",
  },
  {
    pronoun: "Usted",
    armenianDesc: "Դուք (հարգալից, 1 հոգու)",
    arForm: "-e",
    erForm: "-a",
    irForm: "-a",
    arExample: "hable (խոսե՛ք)",
    erExample: "coma (կերե՛ք)",
    irExample: "viva (ապրե՛ք)",
  },
  {
    pronoun: "Ustedes",
    armenianDesc: "Դուք / դուք (մի քանի հոգու)",
    arForm: "-en",
    erForm: "-an",
    irForm: "-an",
    arExample: "hablen (խոսե՛ք)",
    erExample: "coman (կերե՛ք)",
    irExample: "vivan (ապրե՛ք)",
  }
];

export const irregularVerbs: IrregularVerb[] = [
  { infinitive: "decir", translation: "ասել", imperativeTu: "di", exampleSp: "Di la verdad.", exampleArm: "Ասա՛ ճշմարտությունը։" },
  { infinitive: "hacer", translation: "անել", imperativeTu: "haz", exampleSp: "Haz la tarea.", exampleArm: "Արա՛ առաջադրանքը։" },
  { infinitive: "ir", translation: "գնալ", imperativeTu: "ve", exampleSp: "Ve a casa.", exampleArm: "Գնա՛ տուն։" },
  { infinitive: "poner", translation: "դնել", imperativeTu: "pon", exampleSp: "Pon el libro en la mesa.", exampleArm: "Դի՛ր գիրքը սեղանի վրա։" },
  { infinitive: "salir", translation: "դուրս գալ", imperativeTu: "sal", exampleSp: "Sal de aquí.", exampleArm: "Դուրս արի՛ այստեղից։" },
  { infinitive: "ser", translation: "լինել", imperativeTu: "sé", exampleSp: "Sé feliz.", exampleArm: "Երջանիկ եղի՛ր։" },
  { infinitive: "tener", translation: "ունենալ / պահել", imperativeTu: "ten", exampleSp: "Ten cuidado.", exampleArm: "Զգույշ եղի՛ր։" },
  { infinitive: "venir", translation: "գալ", imperativeTu: "ven", exampleSp: "Ven aquí.", exampleArm: "Արի՛ այստեղ։" }
];

export const regularExamples = [
  { verb: "hablar (խոսել)", ar: "Habla español. (Խոսի՛ր իսպաներեն։) / Habla más despacio. (Խոսի՛ր ավելի դանդաղ։)" },
  { verb: "comer (ուտել)", ar: "Come la sopa. (Կե՛ր ապուրը։) / Come más frutas. (Ավելի շատ միրգ կե՛ր։)" },
  { verb: "vivir (ապրել)", ar: "Vive tranquilo. (Ապրի՛ր հանգիստ։) / Vive feliz. (Ապրի՛ր երջանիկ։)" }
];

// Reflexive rules
export const reflexiveConjugation = [
  { pronoun: "tú", form: "lávate", translation: "լվացվի՛ր", details: "lava + te = lávate (ավելանում է մեխանիկական շեշտ á)" },
  { pronoun: "vosotros/as", form: "lavaos", translation: "լվացվե՛ք", details: "lavad - d + os = lavaos (առանց d-ի Իսպանիայում)" },
  { pronoun: "Usted", form: "lávese", translation: "լվացվե՛ք", details: "lave + se = lávese (հարգալից մեկ հոգի)" },
  { pronoun: "Ustedes", form: "lávense", translation: "լվացվե՛ք", details: "laven + se = lávense (հոգնակի հարգալից)" }
];

// Dialogue sequence based on Section 22
export const dialogueLessons: DialogueNode[] = [
  {
    character: "Lucía",
    dialogueArm: "Կառլոս, արի այստեղ, խնդրում եմ։",
    dialogueSpTemplate: "Carlos, _____ aquí, por favor.",
    options: ["ven", "venga", "ve"],
    correctAnswer: "ven",
    explanation: "«Արի՛» - venir բայի tú (ոչ պաշտոնական) անկանոն ձևն է ven-ը։"
  },
  {
    character: "Carlos",
    dialogueArm: "Այո, ասա՛։",
    dialogueSpTemplate: "Sí, _____.",
    options: ["hable", "di", "dime"],
    correctAnswer: "dime",
    explanation: "«Ասա՛ ինձ» - decir (ասել) + me (ինձ) = dime: Դերանունը միանում է վերջում:"
  },
  {
    character: "Lucía",
    dialogueArm: "Կարդա՛ այս տեքստը և կրկնի՛ր նախադասությունները։",
    dialogueSpTemplate: "_____ este texto y repite las frases.",
    options: ["Lee", "Lea", "Leed"],
    correctAnswer: "Lee",
    explanation: "leer (կարդալ) բայի tú ձևն է lee (կարդա՛)։"
  },
  {
    character: "Carlos",
    dialogueArm: "Լավ։ Հետո գրո՞ւմ եմ պատասխանները։",
    dialogueSpTemplate: "Vale. ¿Después escribo las respuestas?",
    options: ["Vale. ¿Después escribo las respuestas?"],
    correctAnswer: "Vale. ¿Después escribo las respuestas?",
    explanation: "Կառլոսը հարցնում է ներկա ժամանակով:"
  },
  {
    character: "Lucía",
    dialogueArm: "Այո, գրի՛ր դրանք քո տետրում։",
    dialogueSpTemplate: "Sí, _____ en tu cuaderno.",
    options: ["escríbelas", "no las escribas", "escríbela"],
    correctAnswer: "escríbelas",
    explanation: "escribe (գրիր) + las (դրանք - հոգնակի, իգական) = escríbelas (գրի՛ր դրանք):"
  }
];

// --------------------------------------------------------------------------
// 6 GAME TRAINERS QUESTIONS DATA
// --------------------------------------------------------------------------

export const trainer1Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Խոսի՛ր դանդաղ։ (hablar, դիմելաձև՝ tú)",
    verb: "hablar",
    pronounType: "tú",
    correctAnswer: "Habla despacio.",
    options: ["Habla despacio.", "Hable despacio.", "No hables despacio.", "Hablad despacio."],
    explanation: "hablar (-AR) բայի tú ձևը վերջանում է -a-ով՝ habla:"
  },
  {
    id: 2,
    prompt: "Կե՛ր ապուրը։ (comer, դիմելաձև՝ tú)",
    verb: "comer",
    pronounType: "tú",
    correctAnswer: "Come la sopa.",
    options: ["Coma la sopa.", "Come la sopa.", "Comed la sopa.", "No comas la sopa."],
    explanation: "comer (-ER) բայի tú ձևը վերջանում է -e-ով՝ come:"
  },
  {
    id: 3,
    prompt: "Ապրի՛ր երջանիկ։ (vivir, դիմելաձև՝ tú)",
    verb: "vivir",
    pronounType: "tú",
    correctAnswer: "Vive feliz.",
    options: ["Viva feliz.", "Vive feliz.", "Vivid feliz.", "Vivan felices."],
    explanation: "vivir (-IR) բայի tú ձևը ստանում է -e վերջավորությունը՝ vive:"
  },
  {
    id: 4,
    prompt: "Խոսե՛ք ավելի դանդաղ, խնդրում եմ։ (hablar, դիմելաձև՝ Usted - հարգալից, 1 հոգի)",
    verb: "hablar",
    pronounType: "Usted",
    correctAnswer: "Hable más despacio, por favor.",
    options: ["Habla más despacio, por favor.", "Hable más despacio, por favor.", "Hablan más despacio, por favor.", "Hablad más despacio, por favor."],
    explanation: "Usted ձևում -AR բայերը ստանում են հակառակ վերջավորությունը (-e)՝ hable:"
  },
  {
    id: 5,
    prompt: "Մի բան կերե՛ք, խնդրում եմ։ (comer, դիմելաձև՝ Usted)",
    verb: "comer",
    pronounType: "Usted",
    correctAnswer: "Coma algo, por favor.",
    options: ["Come algo, por favor.", "Coma algo, por favor.", "Coman algo, por favor.", "Comed algo, por favor."],
    explanation: "Usted հարգալից ձևում -ER բայերը ստանում են -a վերջավորությունը՝ coma:"
  },
  {
    id: 6,
    prompt: "Ապրե՛ք հանգիստ։ (vivir, դիմելաձև՝ Usted)",
    verb: "vivir",
    pronounType: "Usted",
    correctAnswer: "Viva tranquilo.",
    options: ["Vive tranquilo.", "Vivid tranquilo.", "Viva tranquilo.", "Vivan tranquilos."],
    explanation: "Usted ձևում -IR բայերը ստանում են -a վերջավորությունը՝ viva:"
  },
  {
    id: 7,
    prompt: "Խոսե՛ք իսպաներեն։ (hablar, դիմելաձև՝ vosotros - ոչ պաշտոնական դուք Իսպանիայում)",
    verb: "hablar",
    pronounType: "vosotros",
    correctAnswer: "Hablad en español.",
    options: ["Hablad en español.", "Hable en español.", "Hablan en español.", "No habléis en español."],
    explanation: "vosotros ձևում բայի r-ն փոխարինվում է d-ով (-ad)՝ hablad:"
  },
  {
    id: 8,
    prompt: "Ավելի շատ միրգ կերե՛ք։ (comer, դիմելաձև՝ Ustedes - հոգնակի դուք)",
    verb: "comer",
    pronounType: "Ustedes",
    correctAnswer: "Coman más frutas.",
    options: ["Coman más frutas.", "Comed más frutas.", "Come más frutas.", "No comáis más frutas."],
    explanation: "Ustedes ձևում -ER բայերը ստանում են -an վերջավորությունը՝ coman:"
  }
];

export const trainer2Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Ասա՛ ճշմարտությունը։ (decir, tú)",
    correctAnswer: "Di la verdad.",
    options: ["Di la verdad.", "Hace la verdad.", "Diga la verdad.", "No digas la verdad."],
    explanation: "decir բայի անկանոն tú ձևն է di:"
  },
  {
    id: 2,
    prompt: "Արա՛ առաջադրանքը։ (hacer, tú)",
    correctAnswer: "Haz la tarea.",
    options: ["Has la tarea.", "Haz la tarea.", "Haga la tarea.", "Hace la tarea."],
    explanation: "hacer բայի անկանոն tú ձևն է haz:"
  },
  {
    id: 3,
    prompt: "Գնա՛ տուն։ (ir, tú)",
    correctAnswer: "Ve a casa.",
    options: ["Va a casa.", "Id a casa.", "Ve a casa.", "Vete a casa."],
    explanation: "ir (գնալ) բայի անկանոն tú ձևն է ve:"
  },
  {
    id: 4,
    prompt: "Դի՛ր գիրքը սեղանի վրա։ (poner, tú)",
    correctAnswer: "Pon el libro en la mesa.",
    options: ["Pone el libro en la mesa.", "Pon el libro en la mesa.", "Ponga el libro en la mesa.", "Pones el libro en la mesa."],
    explanation: "poner (դնել) բայի անկանոն tú ձևն է pon:"
  },
  {
    id: 5,
    prompt: "Դուրս արի՛ այստեղից։ (salir, tú)",
    correctAnswer: "Sal de aquí.",
    options: ["Sale de aquí.", "Sal de aquí.", "Salga de aquí.", "Sales de aquí."],
    explanation: "salir (դուրս գալ) բայի անկանոն tú ձևն է sal:"
  },
  {
    id: 6,
    prompt: "Երջանիկ եղի՛ր։ (ser, tú)",
    correctAnswer: "Sé feliz.",
    options: ["Sé feliz.", "Eres feliz.", "Se feliz.", "Sea feliz."],
    explanation: "ser (լինել) բայի անկանոն tú ձևն է sé (շեշտով, որ տարբերվի վերադարձական se-ից):"
  },
  {
    id: 7,
    prompt: "Զգույշ եղի՛ր։ (tener cuidado, tú)",
    correctAnswer: "Ten cuidado.",
    options: ["Tiene cuidado.", "Tenga cuidado.", "Ten cuidado.", "Tened cuidado."],
    explanation: "tener (ունենալ) բայի անկանոն tú ձևն է ten:"
  },
  {
    id: 8,
    prompt: "Արի՛ այստեղ։ (venir, tú)",
    correctAnswer: "Ven aquí.",
    options: ["Viene aquí.", "Ven aquí.", "Venga aquí.", "Vete aquí."],
    explanation: "venir (գալ) բայի անկանոն tú ձևն է ven:"
  }
];

export const trainer3Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Լվացվի՛ր (lavarse, tú). Ուշադրություն դարձրու մեխանիկական շեշտին, որը պահպանում է ճիշտ արտասանությունը:",
    correctAnswer: "Lávate",
    options: ["Lávate", "lavate", "Te lava", "No te laves"],
    explanation: "lava + te = lávate։ Քանի որ բառը դառնում է եռավանկ և շեշտը պետք է մնա առաջին վանկի վրա, դրվում է գրավոր շեշտ (á)։"
  },
  {
    id: 2,
    prompt: "Շուտ արթնացի՛ր / վեր կաց (levantarse, tú)։",
    correctAnswer: "Levántate temprano.",
    options: ["Levantate temprano.", "Levántate temprano.", "Te levanta temprano.", "No te levantes temprano."],
    explanation: "levanta + te = levántate (շեշտը դրվում է á-ի վրա, քանի որ վերջից երրորդ վանկն է)։"
  },
  {
    id: 3,
    prompt: "Նստի՛ր այստեղ (sentarse, tú)։ Ուշադիր, սա ձայնավորի փոփոխություն ունեցող բայ է (e -> ie)։",
    correctAnswer: "Siéntate aquí.",
    options: ["Sentate aquí.", "Se sienta aquí.", "Siéntate aquí.", "Sientate aquí."],
    explanation: "sentarse բայը tú ձևում դառնում է sienta, իսկ te-ն միանալիս՝ siéntate (՛)։"
  },
  {
    id: 4,
    prompt: "Պատրաստվի՛ր քննությանը (prepararse, tú)։",
    correctAnswer: "Prepárate para el examen.",
    options: ["Preparate para el examen.", "Prepárate para el examen.", "Te prepara para el examen.", "Prepárese para el examen."],
    explanation: "prepara + te = prepárate (շեշտով á-ի վրա)։"
  },
  {
    id: 5,
    prompt: "Շուտ պառկի՛ր քնելու (acostarse, tú)։ (o -> ue փոփոխություն)",
    correctAnswer: "Acuéstate temprano.",
    options: ["Acóstate temprano.", "Acuéstate temprano.", "Te acuesta temprano.", "Aquestate temprano."],
    explanation: "acostarse բայը tú ձևում ունի o -> ue փոփոխություն (acuesta), դերանունով՝ acuéstate։"
  },
  {
    id: 6,
    prompt: "Լվացվե՛ք (lavarse, vosotros - դուք Իսպանիայում)։",
    correctAnswer: "Lavaos",
    options: ["Lavaos", "Lavadose", "Lavadte", "Lavados"],
    explanation: "vosotros-ի դեպքում r-ն փոխարինվում է d-ով (lavad), բայց -os վերադարձական մասնիկը միանալիս d-ն ընկնում է՝ lavaos (բացառություն է միայն irse -> idos բայը)։"
  },
  {
    id: 7,
    prompt: "Նստե՛ք, խնդրում եմ (sentarse, Usted - հարգալից 1 հոգի)։",
    correctAnswer: "Siéntese, por favor.",
    options: ["Siéntate, por favor.", "Sientese, por favor.", "Siéntese, por favor.", "Se siente, por favor."],
    explanation: "Usted ձևում sentarse դառնում է siente, իսկ se-ն կպնում է վերջից՝ siéntese։"
  }
];

export const trainer4Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Գնի՛ր ինձ այն (գիրքը - լրացումը արական, եզակի՝ lo): (ում՝ me + ինչ՝ lo)",
    correctAnswer: "Cómpramelo.",
    options: ["Cómpramelo.", "No me lo compres.", "Cómpralome.", "Me lo compra."],
    explanation: "Դրական հրամայականում դերանունների դասավորությունն է՝ [Ում] + [Ինչ] և գրվում է միասին բայի հետ՝ compra + me + lo = cómpramelo:"
  },
  {
    id: 2,
    prompt: "Տո՛ւր ինձ այն (da + me + lo)։",
    correctAnswer: "Dámelo.",
    options: ["Damelo.", "Dámelo.", "No me lo des.", "Damelos."],
    explanation: "da + me + lo = dámelo: Շեշտն ընկնում է առաջին վանկի վրա՝ á:"
  },
  {
    id: 3,
    prompt: "Ցո՛ւյց տուր ինձ այն (enseñar + me + lo)։",
    correctAnswer: "Enséñamelo.",
    options: ["Enseñamelo.", "Enséñamelo.", "No me lo enseñes.", "Enseňamelo."],
    explanation: "Enseñar (ցույց տալ) -> enseña + me + lo = enséñamelo:"
  },
  {
    id: 4,
    prompt: "Բացատրի՛ր ինձ դա (explicar + me + lo)։",
    correctAnswer: "Explícamelo.",
    options: ["Explicamelo.", "Explícamelo.", "Explícalo me.", "No me lo expliques."],
    explanation: "explicar (բացատրել) -> explica + me + lo = explícamelo:"
  },
  {
    id: 5,
    prompt: "Տո՛ւր գիրքը Կառլոսին: (Տո՛ւր այն նրան: da + Carlos-ին (le) + գիրքը (lo). Հիշիր, որ le + lo դառնում է se lo!)",
    correctAnswer: "Dáselo.",
    options: ["Dálelo.", "Dáselo.", "No se lo des.", "Daselo."],
    explanation: "Երբ le-ն և lo-ն հայտնվում են կողք կողքի, le-ն դառնում է se: da + le + lo = dáselo (Տո՛ւր այն նրան)։"
  },
  {
    id: 6,
    prompt: "Գնի՛ր ծաղիկներ Անայի համար։ (Գնի՛ր դրանք նրան: compra + Անային (le) + ծաղիկները (las) -> le + las = se las)",
    correctAnswer: "Cómpraselas.",
    options: ["Cómpraselas.", "Cómpralelas.", "No se las compres.", "Compraselas."],
    explanation: "compra + le + las = cómpraselas: le-ն փոխվել է se-ի, քանի որ հաջորդում է l-ով սկսվող դերանուն:"
  },
  {
    id: 7,
    prompt: "Գրի՛ր նամակ Կառլոսին։ (Գրի՛ր այն նրան: escribe + le + la -> se la)։",
    correctAnswer: "Escríbesela.",
    options: ["Escríbelela.", "Escríbesela.", "Escribesela.", "No se la escribas."],
    explanation: "escribe + le + la = escríbesela (Գրի՛ր այն նրան)։"
  }
];

export const trainer5Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Փոխիր ժխտականի. «Habla» (Խոսի՛ր) -> «Մի՛ խոսիր»",
    correctAnswer: "No hables.",
    options: ["No hablas.", "No hables.", "No hable.", "No habléis."],
    explanation: "Ժխտական հրամայականում -AR բայերի tú ձևը վերջանում է -es-ով՝ No hables։"
  },
  {
    id: 2,
    prompt: "Փոխիր ժխտականի. «Come» (Կե՛ր) -> «Մի՛ կեր»",
    correctAnswer: "No comas.",
    options: ["No comes.", "No comas.", "No coma.", "No comáis."],
    explanation: "Ժխտական հրամայականում -ER բայերի tú ձևը վերջանում է -as-ով՝ No comas։"
  },
  {
    id: 3,
    prompt: "«Cómpralo» (Գնի՛ր այն) -> «Մի՛ գնիր այն»։ Ուշադրություն դերանունների դիրքին և ձևին։",
    correctAnswer: "No lo compres.",
    options: ["No lo compres.", "No cómpralo.", "No lo compra.", "No le compres."],
    explanation: "Ժխտական հրամայականում դերանունն անջատվում է և գրվում բայից առաջ՝ No + lo + compres:"
  },
  {
    id: 4,
    prompt: "«Dámelo» (Տո՛ւր ինձ այն) -> «Մի՛ տուր ինձ այն»։ (da -> des ժխտականում)",
    correctAnswer: "No me lo des.",
    options: ["No dámelo.", "No me lo des.", "No me lo das.", "No desmelo."],
    explanation: "Դպրական «Dámelo»-ի ժխտականն է «No me lo des» («ում + ինչ» դասավորությունը պահպանվում է բայից առաջ, իսկ da-ն դառնում է des)։"
  },
  {
    id: 5,
    prompt: "«Lávate» (Լվացվի՛ր) -> «Հիմա մի՛ լվացվիր»։ (lava -> laves)",
    correctAnswer: "No te laves ahora.",
    options: ["No te lava ahora.", "No te laves ahora.", "No lávate ahora.", "No laveste ahora."],
    explanation: "լվացվել (lavarse) բայի ժխտական հրամայականն է՝ No te laves (դերանունը բայից առաջ)։"
  },
  {
    id: 6,
    prompt: "«Llámame» (Զգացի՛ր/Զանգի՛ր ինձ) -> «Ուշ մի՛ զանգիր ինձ»։ (llama -> llames)",
    correctAnswer: "No me llames tarde.",
    options: ["No llámame tarde.", "No me llama tarde.", "No me llames tarde.", "No te llames tarde."],
    explanation: "llamar բայի ժխտական tú ձևն է No me llames։"
  }
];

export const trainer6Questions: TrainerQuestion[] = [
  {
    id: 1,
    prompt: "Փոխիր իսպաներենի՝ «Լսի՛ր և կրկնի՛ր» (tú ձևով):",
    correctAnswer: "Escucha y repite.",
    options: ["Escucha y repite.", "Escuche y repita.", "No escuches y repitas.", "Escuchad y repetid."],
    explanation: "escuchar -> escucha, repetir -> repite: «Escucha y repite»"
  },
  {
    id: 2,
    prompt: "Փոխիր իսպաներենի՝ «Մի՛ գնա այսօր» (tú, ir բայի ժխտական ձևն է vayas):",
    correctAnswer: "No vayas hoy.",
    options: ["No ve hoy.", "No ir hoy.", "No vayas hoy.", "No vaya hoy."],
    explanation: "ir բայի ժխտական tú ձևն է no vayas: «No vayas hoy»"
  },
  {
    id: 3,
    prompt: "Բացի՛ր դուռը (abrir, tú)։",
    correctAnswer: "Abre la puerta.",
    options: ["Abre la puerta.", "Abra la puerta.", "No abras la puerta.", "Abrid la puerta."],
    explanation: "abrir բայի tú ձևն է abre: «Abre la puerta»"
  },
  {
    id: 4,
    prompt: "Փակի՛ր պատուհանը (cerrar, tú)։ (e -> ie փոփոխություն)",
    correctAnswer: "Cierra la ventana.",
    options: ["Cierra la ventana.", "Cerra la ventana.", "Cierre la ventana.", "No cierres la ventana."],
    explanation: "cerrar բայը ստանում է ie փոփոխություն՝ cierra: «Cierra la ventana»"
  },
  {
    id: 5,
    prompt: "Սպասի՛ր մի պահ (esperar, tú)։",
    correctAnswer: "Espera un momento.",
    options: ["Espera un momento.", "Espere un momento.", "Esperad un momento.", "No esperes un momento."],
    explanation: "esperar բայի tú ձևն է espera: «Espera un momento»"
  }
];
