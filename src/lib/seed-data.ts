import type { DatabaseSync } from "node:sqlite";

type SeedExample = {
  title_en: string;
  title_hi: string;
  code?: string;
  explanation_en: string;
  explanation_hi: string;
};

type SeedQuiz = {
  id: string;
  prompt_en: string;
  prompt_hi: string;
  options_en: string[];
  options_hi: string[];
  correct_index: number;
  explanation_en: string;
  explanation_hi: string;
};

type SeedLesson = {
  id: string;
  title_en: string;
  title_hi: string;
  objective_en: string;
  objective_hi: string;
  explanation_en: string;
  explanation_hi: string;
  examples: SeedExample[];
  summary_en: string;
  summary_hi: string;
  estimated_minutes: number;
  activity: {
    id: string;
    title_en: string;
    title_hi: string;
    instructions_en: string;
    instructions_hi: string;
    starter_code?: string;
    activity_type: "code" | "practice" | "reflection";
  };
  quizzes: SeedQuiz[];
};

type SeedRoadmap = {
  id: string;
  slug: string;
  title_en: string;
  title_hi: string;
  category: string;
  summary_en: string;
  summary_hi: string;
  level: string;
  estimated_hours: number;
  stages: Array<{
    id: string;
    title_en: string;
    title_hi: string;
    description_en: string;
    description_hi: string;
    modules: Array<{
      id: string;
      title_en: string;
      title_hi: string;
      lessons: SeedLesson[];
    }>;
  }>;
  project: {
    id: string;
    slug: string;
    title_en: string;
    title_hi: string;
    description_en: string;
    description_hi: string;
    expected_outcome_en: string;
    expected_outcome_hi: string;
    instructions: Array<{ en: string; hi: string }>;
    checklist: Array<{ id: string; en: string; hi: string }>;
    criteria: Array<{ en: string; hi: string }>;
  };
};

export const CURATED_ROADMAPS: SeedRoadmap[] = [
  {
    id: "rm-python",
    slug: "python-programming",
    title_en: "Python Programming",
    title_hi: "पायथन प्रोग्रामिंग",
    category: "Programming",
    summary_en:
      "Learn Python from scratch by writing small programs, solving logic puzzles, and building your first interactive quiz or calculator.",
    summary_hi:
      "शुरुआत से पायथन सीखें — छोटे प्रोग्राम लिखें, लॉजिक समझें और अपना पहला क्विज़ या कैलकुलेटर ऐप बनाएं।",
    level: "beginner",
    estimated_hours: 6,
    stages: [
      {
        id: "st-py-1",
        title_en: "Stage 1: Foundations",
        title_hi: "चरण 1: बुनियादी बातें",
        description_en: "Store information in variables and teach your program to make decisions.",
        description_hi: "वेरिएबल में जानकारी सेव करना और प्रोग्राम से निर्णय लेना सीखें।",
        modules: [
          {
            id: "mod-py-1",
            title_en: "Core Building Blocks",
            title_hi: "मुख्य बिल्डिंग ब्लॉक्स",
            lessons: [
              {
                id: "les-py-vars",
                title_en: "Variables & Data Types",
                title_hi: "वेरिएबल और डेटा टाइप्स",
                objective_en: "Create variables for text, numbers, and True/False values, and display them with print().",
                objective_hi: "टेक्स्ट, संख्या और True/False मानों के लिए वेरिएबल बनाएं और print() से दिखाएं।",
                explanation_en:
                  "Think of a variable as a labelled box that holds a value you want to use later. In Python, you give the box a clear name, write `=`, and put a value inside.\n\nThe four beginner data types are:\n• **str (text)**: wrapped in quotes like `\"Asha\"`\n• **int (whole number)**: like `14`\n• **float (decimal number)**: like `92.5`\n• **bool (True/False)**: for yes/no facts like `is_ready = True`",
                explanation_hi:
                  "वेरिएबल को एक लेबल वाले डिब्बे की तरह समझें जिसमें आप कोई मान रखते हैं ताकि बाद में उपयोग कर सकें। पायथन में नाम लिखकर `=` लगाएं और मान दें।\n\nचार मुख्य डेटा टाइप:\n• **str (टेक्स्ट)**: कोट्स में, जैसे `\"आशा\"`\n• **int (पूर्ण संख्या)**: जैसे `14`\n• **float (दशमलव संख्या)**: जैसे `92.5`\n• **bool (सही/गलत)**: जैसे `is_ready = True`",
                examples: [
                  {
                    title_en: "Student card variables",
                    title_hi: "स्टूडेंट कार्ड वेरिएबल",
                    code: `name = "Rohan"\ngrade = 9\nscore = 88.5\npassed = True\n\nprint(f"{name} (Class {grade}) scored {score}% - Passed: {passed}")`,
                    explanation_en: "f-strings let you place variables directly inside curly braces `{}` inside text.",
                    explanation_hi: "f-string की मदद से आप `{}` के अंदर सीधे वेरिएबल का मान टेक्स्ट में जोड़ सकते हैं।",
                  },
                  {
                    title_en: "Simple arithmetic",
                    title_hi: "साधारण जोड़-घटाना",
                    code: `notebooks = 4\nprice_each = 35\ntotal = notebooks * price_each\nprint("Total cost:", total)`,
                    explanation_en: "You can calculate new variables from existing ones using `+`, `-`, `*`, and `/`.",
                    explanation_hi: "आप `+`, `-`, `*`, `/` का उपयोग करके पुराने वेरिएबल से नया मान निकाल सकते हैं।",
                  },
                ],
                summary_en: "Variables name and store values; Python automatically recognizes strings, ints, floats, and booleans.",
                summary_hi: "वेरिएबल मान को नाम देकर रखते हैं; पायथन खुद समझ जाता है कि डेटा टेक्स्ट है, संख्या है या सही/गलत।",
                estimated_minutes: 12,
                activity: {
                  id: "act-py-vars",
                  title_en: "Build your Learner Card",
                  title_hi: "अपना लर्नर कार्ड बनाएं",
                  instructions_en:
                    "Write 3 variables: your learning goal (text), how many minutes per day you will study (number), and `ready = True`. Print one friendly sentence using them. Run it in the browser Python runner or write your code below.",
                  instructions_hi:
                    "3 वेरिएबल लिखें: आपका लक्ष्य (टेक्स्ट), रोज़ पढ़ने के मिनट (संख्या), और `ready = True`। फिर उन्हें मिलाकर एक वाक्य print करें।",
                  starter_code: `goal = "Build my first quiz app"\nminutes_per_day = 25\nready = True\n\nprint(f"Goal: {goal} | Daily: {minutes_per_day} mins | Ready: {ready}")`,
                  activity_type: "code",
                },
                quizzes: [
                  {
                    id: "qz-py-vars-1",
                    prompt_en: "Which line creates a valid string variable in Python?",
                    prompt_hi: "पायथन में सही स्ट्रिंग वेरिएबल कौन-सा है?",
                    options_en: [`city = Jaipur`, `city = "Jaipur"`, `"Jaipur" = city`, `string city == "Jaipur"`],
                    options_hi: [`city = Jaipur`, `city = "Jaipur"`, `"Jaipur" = city`, `string city == "Jaipur"`],
                    correct_index: 1,
                    explanation_en: `Text values must be wrapped in quotes, and the variable name goes on the left of \`=\`.`,
                    explanation_hi: `टेक्स्ट मान हमेशा कोट्स में होते हैं और वेरिएबल का नाम \`=\` के बाईं ओर लिखा जाता है।`,
                  },
                  {
                    id: "qz-py-vars-2",
                    prompt_en: "What data type is `height = 5.4`?",
                    prompt_hi: "`height = 5.4` किस डेटा टाइप का है?",
                    options_en: ["int", "str", "float", "bool"],
                    options_hi: ["int", "str", "float", "bool"],
                    correct_index: 2,
                    explanation_en: "Numbers with a decimal point are stored as `float` in Python.",
                    explanation_hi: "दशमलव वाली संख्याओं को पायथन में `float` कहते हैं।",
                  },
                ],
              },
              {
                id: "les-py-if",
                title_en: "Conditions & Decisions",
                title_hi: "शर्तें और निर्णय (if/else)",
                objective_en: "Use if, elif, and else to make your program react differently to different values.",
                objective_hi: "अलग-अलग मानों के लिए प्रोग्राम का व्यवहार बदलने हेतु if, elif और else का उपयोग करें।",
                explanation_en:
                  "Programs become smart when they make decisions. With `if`, Python checks a condition that evaluates to `True` or `False`.\n\n• Use `if` for the first check.\n• Use `elif` for extra conditions.\n• Use `else` as the fallback when none of the above match.\n\nRemember: **indentation (4 spaces)** tells Python which lines belong inside each block.",
                explanation_hi:
                  "निर्णय लेने पर प्रोग्राम स्मार्ट बनते हैं। `if` किसी शर्त की जांच करता है जो `True` या `False` होती है।\n\n• पहली जांच के लिए `if`\n• अतिरिक्त शर्तों के लिए `elif`\n• बाकी सभी मामलों के लिए `else`\n\nयाद रखें: **इंडेंटेशन (4 स्पेस)** बताता है कि कौन-सी लाइन किस ब्लॉक के अंदर है।",
                examples: [
                  {
                    title_en: "Score feedback message",
                    title_hi: "स्कोर के अनुसार संदेश",
                    code: `score = 72\nif score >= 80:\n    print("Great mastery!")\nelif score >= 50:\n    print("Good start — revise the tricky parts.")\nelse:\n    print("Let's review this lesson again.")`,
                    explanation_en: "Python checks from top to bottom and runs ONLY the first branch whose condition is True.",
                    explanation_hi: "पायथन ऊपर से नीचे जांचता है और केवल पहली सही शर्त का ब्लॉक चलाता है।",
                  },
                  {
                    title_en: "Comparing with ==",
                    title_hi: "== से तुलना करना",
                    code: `answer = "python"\nif answer == "python":\n    print("Correct!")`,
                    explanation_en: "Use single `=` to assign a value, and double `==` to compare two values.",
                    explanation_hi: "मान रखने के लिए `=` और तुलना करने के लिए `==` का प्रयोग करें।",
                  },
                ],
                summary_en: "if/elif/else control program flow using indented blocks and comparison operators like ==, >, and <.",
                summary_hi: "if/elif/else और ==, >, < जैसे ऑपरेटर प्रोग्राम को निर्णय लेने की शक्ति देते हैं।",
                estimated_minutes: 15,
                activity: {
                  id: "act-py-if",
                  title_en: "Write a Study Streak Check",
                  title_hi: "स्टडी स्ट्रीक चेक लिखें",
                  instructions_en:
                    "Create a variable `minutes = 20`. Write an if/elif/else block that prints:\n- 'Deep Focus!' if minutes >= 30\n- 'Solid Session!' if minutes >= 15\n- 'Quick Warmup!' otherwise.\nTry changing `minutes` and running it again.",
                  instructions_hi:
                    "`minutes = 20` बनाएं और if/elif/else लिखें:\n- 30 या अधिक पर 'Deep Focus!'\n- 15 या अधिक पर 'Solid Session!'\n- वरना 'Quick Warmup!' प्रिंट हो।",
                  starter_code: `minutes = 20\n\nif minutes >= 30:\n    print("Deep Focus!")\nelif minutes >= 15:\n    print("Solid Session!")\nelse:\n    print("Quick Warmup!")`,
                  activity_type: "code",
                },
                quizzes: [
                  {
                    id: "qz-py-if-1",
                    prompt_en: "Which symbol checks if two values are equal in Python?",
                    prompt_hi: "पायथन में दो मान बराबर हैं या नहीं, यह जांचने के लिए कौन-सा चिन्ह है?",
                    options_en: ["=", "==", "!=", "=>"],
                    options_hi: ["=", "==", "!=", "=>"],
                    correct_index: 1,
                    explanation_en: "`==` compares equality; single `=` assigns a value to a variable.",
                    explanation_hi: "`==` बराबरी जांचता है, जबकि `=` वेरिएबल में मान रखता है।",
                  },
                  {
                    id: "qz-py-if-2",
                    prompt_en: "Why does Python require indentation after `if x > 5:`?",
                    prompt_hi: "`if x > 5:` के बाद पायथन में इंडेंटेशन क्यों ज़रूरी है?",
                    options_en: [
                      "It makes code colourful",
                      "It tells Python which lines run inside the if block",
                      "It runs the code twice",
                      "It is only optional",
                    ],
                    options_hi: [
                      "कोड रंगीन दिखाने के लिए",
                      "यह बताने के लिए कि कौन-सी लाइनें if ब्लॉक के अंदर हैं",
                      "कोड दो बार चलाने के लिए",
                      "यह ज़रूरी नहीं है",
                    ],
                    correct_index: 1,
                    explanation_en: "Python uses indentation instead of curly braces to group code blocks.",
                    explanation_hi: "पायथन में ब्लॉक को समूहित करने के लिए इंडेंटेशन का उपयोग होता है।",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "st-py-2",
        title_en: "Stage 2: Logic & Building",
        title_hi: "चरण 2: लॉजिक और निर्माण",
        description_en: "Repeat tasks with loops and organize reusable logic inside functions.",
        description_hi: "लूप से काम दोहराएं और फ़ंक्शन से दोबारा उपयोग होने वाला कोड लिखें।",
        modules: [
          {
            id: "mod-py-2",
            title_en: "Loops & Functions",
            title_hi: "लूप और फ़ंक्शन",
            lessons: [
              {
                id: "les-py-loops",
                title_en: "Loops & Lists",
                title_hi: "लूप और लिस्ट",
                objective_en: "Store multiple items in a list and process every item cleanly with a for loop.",
                objective_hi: "लिस्ट में कई आइटम रखें और for लूप से हर आइटम पर काम करें।",
                explanation_en:
                  "A **list** holds multiple items in order: `skills = [\"Python\", \"HTML\", \"AI\"]`.\nA **for loop** visits each item one by one without copying and pasting code.",
                explanation_hi:
                  "**लिस्ट** कई चीजों को क्रम में रखती है: `skills = [\"Python\", \"HTML\", \"AI\"]`।\n**for लूप** बिना बार-बार कोड लिखे हर आइटम को एक-एक कर जांचता है।",
                examples: [
                  {
                    title_en: "Looping through tasks",
                    title_hi: "टास्क लिस्ट पर लूप",
                    code: `tasks = ["Read lesson", "Run code", "Take quiz"]\nfor task in tasks:\n    print("☐", task)`,
                    explanation_en: "Each cycle puts the next list item into `task` and prints it.",
                    explanation_hi: "हर बार लिस्ट का अगला आइटम `task` में आता है और प्रिंट होता है।",
                  },
                  {
                    title_en: "Counting with range()",
                    title_hi: "range() से गिनती",
                    code: `for day in range(1, 4):\n    print(f"Day {day}: Keep building!")`,
                    explanation_en: "`range(1, 4)` generates `1, 2, 3` (it stops right before 4).",
                    explanation_hi: "`range(1, 4)` केवल `1, 2, 3` देता है (4 से पहले रुक जाता है)।",
                  },
                ],
                summary_en: "Lists group related values; for loops automate repeating actions across every item or number range.",
                summary_hi: "लिस्ट संबंधित मानों को जोड़ती है और for लूप हर मान पर एक जैसा काम आसान बनाता है।",
                estimated_minutes: 15,
                activity: {
                  id: "act-py-loops",
                  title_en: "Calculate Total Quiz Points",
                  title_hi: "कुल क्विज़ अंक निकालें",
                  instructions_en:
                    "Given a list `points = [10, 20, 15, 25]`, use a `for` loop to add them into a `total` variable and print the total.",
                  instructions_hi:
                    "`points = [10, 20, 15, 25]` लिस्ट के लिए `for` लूप चलाकर `total` निकालें और प्रिंट करें।",
                  starter_code: `points = [10, 20, 15, 25]\ntotal = 0\n\nfor p in points:\n    total = total + p\n\nprint("Total points:", total)`,
                  activity_type: "code",
                },
                quizzes: [
                  {
                    id: "qz-py-loops-1",
                    prompt_en: "Which numbers does `range(1, 5)` produce?",
                    prompt_hi: "`range(1, 5)` कौन-सी संख्याएं देता है?",
                    options_en: ["1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5"],
                    options_hi: ["1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5"],
                    correct_index: 1,
                    explanation_en: "`range(start, stop)` includes `start` and excludes `stop`.",
                    explanation_hi: "`range(start, stop)` में `start` शामिल होता है, `stop` नहीं।",
                  },
                  {
                    id: "qz-py-loops-2",
                    prompt_en: "Why are loops useful?",
                    prompt_hi: "लूप क्यों उपयोगी होते हैं?",
                    options_en: [
                      "They make files bigger",
                      "They repeat logic cleanly without duplicating code",
                      "They replace all variables",
                      "They only work with text",
                    ],
                    options_hi: [
                      "फ़ाइल बड़ी करने के लिए",
                      "कोड दोहराए बिना काम आसानी से दोहराने के लिए",
                      "सभी वेरिएबल हटाने के लिए",
                      "सिर्फ टेक्स्ट के लिए",
                    ],
                    correct_index: 1,
                    explanation_en: "Loops keep programs concise, readable, and easy to update.",
                    explanation_hi: "लूप कोड को छोटा, साफ और बदलने में आसान बनाते हैं।",
                  },
                ],
              },
              {
                id: "les-py-funcs",
                title_en: "Functions & Reuse",
                title_hi: "फ़ंक्शन और पुन: उपयोग",
                objective_en: "Define a function with parameters and return a useful result.",
                objective_hi: "पैरामीटर वाला फ़ंक्शन बनाएं और उससे परिणाम return करें।",
                explanation_en:
                  "A **function** is a named recipe you can call anytime. Define it once with `def`, pass inputs inside parentheses, and send back a result using `return`.",
                explanation_hi:
                  "**फ़ंक्शन** एक नाम वाली रेसिपी है जिसे कभी भी कॉल किया जा सकता है। `def` से बनाएं और `return` से उत्तर लौटाएं।",
                examples: [
                  {
                    title_en: "Greeting function",
                    title_hi: "शुभकामना फ़ंक्शन",
                    code: `def greet(name):\n    return f"Welcome to SkillX, {name}!"\n\nprint(greet("Meera"))`,
                    explanation_en: "`name` is a parameter; `\"Meera\"` is the argument passed in.",
                    explanation_hi: "`name` पैरामीटर है और `\"Meera\"` दिया गया आर्ग्यूमेंट है।",
                  },
                  {
                    title_en: "Calculator helper",
                    title_hi: "कैलकुलेटर फ़ंक्शन",
                    code: `def percentage(score, total):\n    return round((score / total) * 100, 1)\n\nprint(percentage(17, 20), "%")`,
                    explanation_en: "Returning values lets you reuse the calculation anywhere in your app.",
                    explanation_hi: "`return` करने पर आप गणना को कहीं भी दोबारा उपयोग कर सकते हैं।",
                  },
                ],
                summary_en: "Functions package logic into reusable, testable pieces with `def` and `return`.",
                summary_hi: "फ़ंक्शन `def` और `return` से कोड को व्यवस्थित और दोबारा उपयोग करने योग्य बनाते हैं।",
                estimated_minutes: 15,
                activity: {
                  id: "act-py-funcs",
                  title_en: "Build a Quiz Score Checker",
                  title_hi: "क्विज़ स्कोर चेकर फ़ंक्शन बनाएं",
                  instructions_en:
                    "Write a function `check_answer(user_ans, correct_ans)` that returns `1` if they match (case-insensitive) and `0` otherwise. Test it with two print statements.",
                  instructions_hi:
                    "`check_answer(user_ans, correct_ans)` फ़ंक्शन लिखें जो सही मिलान पर `1` और अन्यथा `0` लौटाए। दो बार टेस्ट करके प्रिंट करें।",
                  starter_code: `def check_answer(user_ans, correct_ans):\n    if user_ans.strip().lower() == correct_ans.strip().lower():\n        return 1\n    return 0\n\nscore = check_answer("Python", "python") + check_answer("4", "5")\nprint("Quiz score:", score, "/ 2")`,
                  activity_type: "code",
                },
                quizzes: [
                  {
                    id: "qz-py-funcs-1",
                    prompt_en: "Which keyword starts a function definition in Python?",
                    prompt_hi: "पायथन में फ़ंक्शन बनाने की शुरुआत किस कीवर्ड से होती है?",
                    options_en: ["func", "define", "def", "lambda"],
                    options_hi: ["func", "define", "def", "lambda"],
                    correct_index: 2,
                    explanation_en: "`def` is used to define named functions in Python.",
                    explanation_hi: "पायथन में नाम वाला फ़ंक्शन `def` से बनाया जाता है।",
                  },
                  {
                    id: "qz-py-funcs-2",
                    prompt_en: "What does `return` do inside a function?",
                    prompt_hi: "फ़ंक्शन के अंदर `return` क्या करता है?",
                    options_en: [
                      "Deletes the function",
                      "Sends a value back to the caller and exits the function",
                      "Restarts the computer",
                      "Creates a loop",
                    ],
                    options_hi: [
                      "फ़ंक्शन हटाता है",
                      "कॉल करने वाली जगह पर मान लौटाता है और फ़ंक्शन रोकता है",
                      "कंप्यूटर रीस्टार्ट करता है",
                      "लूप बनाता है",
                    ],
                    correct_index: 1,
                    explanation_en: "`return` hands the computed result back so the rest of your program can use it.",
                    explanation_hi: "`return` परिणाम वापस भेजता है ताकि आगे का कोड उसे इस्तेमाल कर सके।",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    project: {
      id: "prj-py-quiz",
      slug: "python-quiz-or-calculator",
      title_en: "Mini Quiz App or Smart Calculator",
      title_hi: "मिनी क्विज़ ऐप या स्मार्ट कैलकुलेटर",
      description_en:
        "Combine variables, conditions, loops, and functions to build a working console Quiz App (3+ questions) or Smart Calculator.",
      description_hi:
        "वेरिएबल, if/else, लूप और फ़ंक्शन को मिलाकर एक चलता-फिरता क्विज़ ऐप (3+ सवाल) या स्मार्ट कैलकुलेटर बनाएं।",
      expected_outcome_en:
        "A Python script you wrote and ran yourself that takes input (or test data), computes answers accurately, handles invalid input gracefully, and displays a clear final result.",
      expected_outcome_hi:
        "एक पायथन स्क्रिप्ट जिसे आपने खुद लिखकर चलाया है, जो सही गणना/स्कोर दिखाती है और गलत इनपुट को भी संभालती है।",
      instructions: [
        {
          en: "Decide whether to build a 3-question Quiz App or a 4-operation Calculator.",
          hi: "तय करें कि आप 3 सवालों वाला क्विज़ ऐप बनाएंगे या 4 ऑपरेशन वाला कैलकुलेटर।",
        },
        {
          en: "Use at least one list (for quiz questions or history) and one function with `return`.",
          hi: "कम से कम एक लिस्ट और `return` वाला एक फ़ंक्शन ज़रूर इस्तेमाल करें।",
        },
        {
          en: "Test both right and wrong inputs (for example: dividing by zero or a wrong quiz answer).",
          hi: "सही और गलत दोनों इनपुट पर टेस्ट करें (जैसे 0 से भाग देना या गलत उत्तर)।",
        },
        {
          en: "Write a short explanation below of what your program does and one bug you fixed.",
          hi: "नीचे संक्षेप में लिखें कि आपका प्रोग्राम क्या करता है और आपने कौन-सी गलती सुधारी।",
        },
      ],
      checklist: [
        { id: "chk-py-1", en: "Uses clear variable names and at least one function", hi: "साफ वेरिएबल नाम और कम से कम एक फ़ंक्शन का उपयोग" },
        { id: "chk-py-2", en: "Uses if/elif/else to handle different choices or answers", hi: "अलग-अलग विकल्पों के लिए if/elif/else का उपयोग" },
        { id: "chk-py-3", en: "Uses a loop to process multiple questions or calculations", hi: "कई सवालों या गणनाओं के लिए लूप का उपयोग" },
        { id: "chk-py-4", en: "Prints a clear final score or calculated output", hi: "अंत में स्पष्ट स्कोर या उत्तर प्रिंट होता है" },
        { id: "chk-py-5", en: "I ran and tested at least one edge/wrong-input case", hi: "मैंने कम से कम एक गलत/विशेष इनपुट केस टेस्ट किया है" },
      ],
      criteria: [
        { en: "Readability: someone else can follow your variable and function names.", hi: "पठनीयता: दूसरा व्यक्ति आपके वेरिएबल और फ़ंक्शन समझ सके।" },
        { en: "Correctness: logic produces expected answers on normal inputs.", hi: "सटीकता: सामान्य इनपुट पर सही परिणाम आए।" },
        { en: "Honesty check: this MVP uses self-verified checklist feedback — it does not automatically execute or grade external files.", hi: "पारदर्शिता: यह MVP स्व-सत्यापित चेकलिस्ट फीडबैक देता है — बाहरी फाइल की ऑटो-ग्रेडिंग नहीं करता।" },
      ],
    },
  },
  {
    id: "rm-web",
    slug: "web-development",
    title_en: "Web Development",
    title_hi: "वेब डेवलपमेंट",
    category: "Web Development",
    summary_en:
      "Understand how websites actually work using semantic HTML, clean CSS layout, and beginner JavaScript to ship your personal profile page.",
    summary_hi:
      "HTML, CSS और शुरुआती JavaScript सीखकर अपनी खुद की पर्सनल प्रोफ़ाइल वेबसाइट बनाना सीखें।",
    level: "beginner",
    estimated_hours: 6,
    stages: [
      {
        id: "st-web-1",
        title_en: "Stage 1: Structure with HTML",
        title_hi: "चरण 1: HTML से ढांचा",
        description_en: "Build clean, accessible page structure that browsers and screen readers understand.",
        description_hi: "साफ और एक्सेसिबल पेज संरचना बनाएं जिसे ब्राउज़र और स्क्रीन रीडर समझ सकें।",
        modules: [
          {
            id: "mod-web-1",
            title_en: "Semantic HTML",
            title_hi: "सीमैंटिक HTML",
            lessons: [
              {
                id: "les-web-html",
                title_en: "HTML Page Structure & Tags",
                title_hi: "HTML पेज स्ट्रक्चर और टैग्स",
                objective_en: "Structure a page using header, main, section, headings, paragraphs, and footer.",
                objective_hi: "header, main, section, हेडिंग, पैराग्राफ और footer से एक पेज बनाएं।",
                explanation_en:
                  "HTML is the skeleton of every website. Semantic tags describe *meaning*, not just looks — `<header>` is the top bar, `<main>` is the core content, and `<footer>` closes the page.\n\nUsing one `<h1>` per page and logical `<h2>`/`<h3>` levels helps both accessibility and search engines.",
                explanation_hi:
                  "HTML हर वेबसाइट का ढांचा है। सीमैंटिक टैग बताते हैं कि किसी हिस्से का *अर्थ* क्या है — `<header>` ऊपर का हिस्सा, `<main>` मुख्य सामग्री, और `<footer>` निचला हिस्सा।",
                examples: [
                  {
                    title_en: "Minimal semantic skeleton",
                    title_hi: "साधारण सीमैंटिक ढांचा",
                    code: `<header>\n  <h1>Ananya Verma</h1>\n</header>\n<main>\n  <section>\n    <h2>About Me</h2>\n    <p>I am learning to build practical apps.</p>\n  </section>\n</main>\n<footer>Built with SkillX</footer>`,
                    explanation_en: "Every element has a clear opening and closing tag matching its role.",
                    explanation_hi: "हर टैग अपने काम के हिसाब से साफ ओपनिंग और क्लोज़िंग टैग के साथ आता है।",
                  },
                  {
                    title_en: "Links & accessible images",
                    title_hi: "लिंक और alt टेक्स्ट वाली इमेज",
                    code: `<a href="https://developer.mozilla.org">Learn HTML</a>\n<img src="photo.jpg" alt="Notebook and laptop on a desk" />`,
                    explanation_en: "Always add a helpful `alt` attribute so learners using screen readers understand the image.",
                    explanation_hi: "इमेज के लिए हमेशा साफ `alt` विवरण लिखें।",
                  },
                ],
                summary_en: "Semantic HTML organizes content clearly for browsers, accessibility tools, and CSS styling.",
                summary_hi: "सीमैंटिक HTML ब्राउज़र, एक्सेसिबिलिटी और CSS के लिए पेज को साफ व्यवस्थित करता है।",
                estimated_minutes: 12,
                activity: {
                  id: "act-web-html",
                  title_en: "Draft your Bio HTML",
                  title_hi: "अपना बायो HTML लिखें",
                  instructions_en:
                    "Write a small HTML snippet containing `<header>` with your display name inside `<h1>`, a `<section>` with one `<h2>` ('My Skills'), and a `<ul>` list of 3 skills you want to learn.",
                  instructions_hi:
                    "एक छोटा HTML स्निपेट लिखें जिसमें `<header>` में `<h1>` के साथ नाम, `<section>` में `<h2>` और `<ul>` में 3 स्किल्स की लिस्ट हो।",
                  starter_code: `<header>\n  <h1>Your Name</h1>\n</header>\n<section>\n  <h2>My Skills</h2>\n  <ul>\n    <li>HTML</li>\n    <li>CSS</li>\n    <li>Problem Solving</li>\n  </ul>\n</section>`,
                  activity_type: "practice",
                },
                quizzes: [
                  {
                    id: "qz-web-html-1",
                    prompt_en: "Which tag represents the main content of a webpage?",
                    prompt_hi: "वेबपेज की मुख्य सामग्री के लिए कौन-सा टैग सही है?",
                    options_en: ["<div>", "<main>", "<bold>", "<title>"],
                    options_hi: ["<div>", "<main>", "<bold>", "<title>"],
                    correct_index: 1,
                    explanation_en: "`<main>` tells browsers and assistive tech where the primary content lives.",
                    explanation_hi: "`<main>` ब्राउज़र और स्क्रीन रीडर को मुख्य सामग्री बताता है।",
                  },
                  {
                    id: "qz-web-html-2",
                    prompt_en: "Why should every content image have an `alt` attribute?",
                    prompt_hi: "हर महत्वपूर्ण इमेज में `alt` क्यों होना चाहिए?",
                    options_en: [
                      "To make images spin",
                      "For accessibility and fallback text if the image fails to load",
                      "To change image resolution",
                      "It is required by CSS",
                    ],
                    options_hi: [
                      "इमेज घुमाने के लिए",
                      "एक्सेसिबिलिटी और इमेज लोड न होने पर टेक्स्ट दिखाने के लिए",
                      "इमेज का आकार बदलने के लिए",
                      "CSS के लिए ज़रूरी है",
                    ],
                    correct_index: 1,
                    explanation_en: "`alt` text keeps content understandable for everyone.",
                    explanation_hi: "`alt` टेक्स्ट से सामग्री सभी उपयोगकर्ताओं के लिए समझ में आती है।",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "st-web-2",
        title_en: "Stage 2: Style & Interactivity",
        title_hi: "चरण 2: स्टाइल और इंटरएक्टिविटी",
        description_en: "Make pages responsive with CSS Flexbox and add interactivity with JavaScript events.",
        description_hi: "CSS Flexbox से पेज को रिस्पॉन्सिव बनाएं और JavaScript से इंटरएक्टिव बनाएं।",
        modules: [
          {
            id: "mod-web-2",
            title_en: "CSS & JS Essentials",
            title_hi: "CSS और JS की बुनियादी बातें",
            lessons: [
              {
                id: "les-web-css",
                title_en: "CSS Colors, Spacing & Flexbox",
                title_hi: "CSS रंग, स्पेसिंग और Flexbox",
                objective_en: "Use margin, padding, readable contrast, and Flexbox to align elements on mobile and desktop.",
                objective_hi: "margin, padding, अच्छे कंट्रास्ट और Flexbox से मोबाइल व डेस्कटॉप पर लेआउट बनाएं।",
                explanation_en:
                  "CSS controls how your HTML looks. Three rules instantly make sites feel polished:\n• Give text breathing room with **padding** (inside a box) and **margin** (outside a box).\n• Pick high-contrast text/background colours.\n• Use **Flexbox** (`display: flex; gap: 16px; flex-wrap: wrap;`) so cards arrange neatly on any screen size.",
                explanation_hi:
                  "CSS तय करता है कि आपका पेज कैसा दिखेगा। तीन आसान नियम:\n• **padding** (डिब्बे के अंदर) और **margin** (बाहर) से साफ जगह दें।\n• साफ कंट्रास्ट वाले रंग चुनें।\n• **Flexbox** से कार्ड हर स्क्रीन पर सही दिखते हैं।",
                examples: [
                  {
                    title_en: "Responsive card row",
                    title_hi: "रिस्पॉन्सिव कार्ड पंक्ति",
                    code: `.card-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n.card {\n  padding: 20px;\n  border-radius: 12px;\n  background: #fdfbf7;\n}`,
                    explanation_en: "`flex-wrap: wrap` lets cards drop smoothly onto the next line on narrow phones.",
                    explanation_hi: "`flex-wrap: wrap` छोटे मोबाइल स्क्रीन पर कार्ड को अपने आप अगली लाइन में ले जाता है।",
                  },
                ],
                summary_en: "Consistent spacing, strong contrast, and Flexbox form the foundation of modern responsive UI.",
                summary_hi: "अच्छी स्पेसिंग, कंट्रास्ट और Flexbox रिस्पॉन्सिव डिज़ाइन की नींव हैं।",
                estimated_minutes: 15,
                activity: {
                  id: "act-web-css",
                  title_en: "Design your Color & Layout Plan",
                  title_hi: "अपनी वेबसाइट का रंग और लेआउट तय करें",
                  instructions_en:
                    "Write a short CSS snippet choosing one background color, one high-contrast text color, and a `.cards` Flexbox rule with `gap`.",
                  instructions_hi:
                    "एक छोटा CSS स्निपेट लिखें जिसमें बैकग्राउंड रंग, साफ टेक्स्ट रंग और `gap` के साथ `.cards` Flexbox नियम हो।",
                  starter_code: `body {\n  background: #f4f0e8;\n  color: #1f2d27;\n}\n.cards {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}`,
                  activity_type: "practice",
                },
                quizzes: [
                  {
                    id: "qz-web-css-1",
                    prompt_en: "What is the difference between `padding` and `margin`?",
                    prompt_hi: "`padding` और `margin` में क्या अंतर है?",
                    options_en: [
                      "Padding is inside the border; margin is outside the border",
                      "Margin is inside the border; padding is outside",
                      "They are identical",
                      "Padding only works on text",
                    ],
                    options_hi: [
                      "Padding बॉर्डर के अंदर जगह है; margin बाहर",
                      "Margin अंदर और padding बाहर है",
                      "दोनों एक जैसे हैं",
                      "Padding सिर्फ टेक्स्ट पर चलता है",
                    ],
                    correct_index: 0,
                    explanation_en: "Think: padding cushions content inside a card; margin pushes cards apart from each other.",
                    explanation_hi: "padding कार्ड के अंदर की दूरी है और margin दो कार्ड के बीच की दूरी।",
                  },
                ],
              },
              {
                id: "les-web-js",
                title_en: "Intro to JavaScript Events",
                title_hi: "JavaScript इवेंट्स का परिचय",
                objective_en: "Respond to button clicks and update text dynamically on a page.",
                objective_hi: "बटन क्लिक पर प्रतिक्रिया दें और पेज का टेक्स्ट बदलें।",
                explanation_en:
                  "JavaScript brings pages to life. By selecting an element with `document.querySelector()` and listening with `addEventListener('click', ...)`, your site can react immediately when a user taps a button.",
                explanation_hi:
                  "JavaScript वेबसाइट को इंटरएक्टिव बनाती है। `document.querySelector()` और `addEventListener('click', ...)` से आप बटन क्लिक पर पेज बदल सकते हैं।",
                examples: [
                  {
                    title_en: "Theme toggle greeting",
                    title_hi: "क्लिक पर टेक्स्ट बदलना",
                    code: `const btn = document.querySelector("#helloBtn");\nconst msg = document.querySelector("#msg");\nbtn.addEventListener("click", () => {\n  msg.textContent = "Nice! Your first JS event worked.";\n});`,
                    explanation_en: "Event listeners wait quietly until the user acts, then run your function.",
                    explanation_hi: "इवेंट लिसनर उपयोगकर्ता की क्रिया का इंतज़ार करता है और फिर कोड चलाता है।",
                  },
                ],
                summary_en: "Select elements and attach event listeners to turn static HTML/CSS into interactive apps.",
                summary_hi: "एलिमेंट चुनकर इवेंट लिसनर लगाने से स्थिर पेज एक इंटरएक्टिव ऐप बन जाता है।",
                estimated_minutes: 15,
                activity: {
                  id: "act-web-js",
                  title_en: "Plan one Interactive Button",
                  title_hi: "एक इंटरएक्टिव बटन प्लान करें",
                  instructions_en:
                    "Describe or write JavaScript for one button on your personal profile website (for example: toggle dark/light theme, show a fun fact, or reveal contact info).",
                  instructions_hi:
                    "अपनी प्रोफ़ाइल वेबसाइट के लिए एक बटन का आइडिया या छोटा JavaScript कोड लिखें।",
                  starter_code: `const factBtn = document.querySelector("#factBtn");\nfactBtn.addEventListener("click", () => {\n  alert("I built this site from scratch!");\n});`,
                  activity_type: "practice",
                },
                quizzes: [
                  {
                    id: "qz-web-js-1",
                    prompt_en: "Which method runs code when a user clicks a button?",
                    prompt_hi: "बटन क्लिक होने पर कोड चलाने के लिए कौन-सा मेथड उपयोग होता है?",
                    options_en: [
                      "addEventListener('click', fn)",
                      "console.click(fn)",
                      "style.click = fn",
                      "html.button(fn)",
                    ],
                    options_hi: [
                      "addEventListener('click', fn)",
                      "console.click(fn)",
                      "style.click = fn",
                      "html.button(fn)",
                    ],
                    correct_index: 0,
                    explanation_en: "`addEventListener` attaches a handler for clicks, typing, submitting, and more.",
                    explanation_hi: "`addEventListener` क्लिक, टाइपिंग आदि के लिए हैंडलर जोड़ता है।",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    project: {
      id: "prj-web-profile",
      slug: "personal-profile-website",
      title_en: "Personal Profile Website",
      title_hi: "पर्सनल प्रोफ़ाइल वेबसाइट",
      description_en:
        "Create a responsive one-page personal profile website using semantic HTML, Flexbox CSS, and one interactive JavaScript button.",
      description_hi:
        "सीमैंटिक HTML, Flexbox CSS और एक JavaScript बटन की मदद से अपनी रिस्पॉन्सिव प्रोफ़ाइल वेबसाइट बनाएं।",
      expected_outcome_en:
        "A clean mobile-friendly webpage introducing yourself, your skills/interests, and a sample project goal (never publish sensitive info like home address or phone number).",
      expected_outcome_hi:
        "एक साफ, मोबाइल-फ्रेंडली वेबपेज जो आपका परिचय और स्किल्स दिखाता है (निजी पता या फ़ोन नंबर न डालें)।",
      instructions: [
        { en: "Create `index.html` with `<header>`, `<main>`, `<section>`, and `<footer>`.", hi: "`index.html` में `<header>`, `<main>`, `<section>`, और `<footer>` जोड़ें।" },
        { en: "Style your page in `styles.css` with good contrast, padding, and Flexbox cards.", hi: "`styles.css` में साफ रंग, पैडिंग और Flexbox कार्ड जोड़ें।" },
        { en: "Add one JavaScript button (e.g., show a learning quote or switch accent theme).", hi: "एक JavaScript बटन जोड़ें (जैसे सीखने का विचार दिखाना या थीम बदलना)।" },
        { en: "Resize your browser narrow and wide to verify mobile responsiveness.", hi: "ब्राउज़र को छोटा-बड़ा करके मोबाइल रिस्पॉन्सिवनेस जांचें।" },
      ],
      checklist: [
        { id: "chk-web-1", en: "Uses semantic HTML tags and a single clear `<h1>`", hi: "सीमैंटिक HTML टैग और एक साफ `<h1>` है" },
        { id: "chk-web-2", en: "Responsive Flexbox layout works on phone-width screens", hi: "Flexbox लेआउट मोबाइल चौड़ाई पर सही दिखता है" },
        { id: "chk-web-3", en: "Includes at least one working JavaScript interaction", hi: "कम से कम एक काम करने वाला JavaScript इंटरैक्शन है" },
        { id: "chk-web-4", en: "No sensitive personal info (address, phone, school ID) exposed", hi: "कोई संवेदनशील निजी जानकारी साझा नहीं की गई है" },
      ],
      criteria: [
        { en: "Accessibility: strong contrast and `alt` text on images.", hi: "एक्सेसिबिलिटी: अच्छा कंट्रास्ट और इमेज पर `alt` टेक्स्ट।" },
        { en: "Layout polish: comfortable spacing on both mobile and desktop.", hi: "लेआउट: मोबाइल और डेस्कटॉप दोनों पर साफ स्पेसिंग।" },
      ],
    },
  },
  {
    id: "rm-ai",
    slug: "ai-literacy",
    title_en: "AI Literacy",
    title_hi: "एआई साक्षरता (AI Literacy)",
    category: "AI Literacy",
    summary_en:
      "Learn how modern AI actually works, how to write clear prompts, how to verify facts critically, and how to design a responsible AI-assisted study workflow.",
    summary_hi:
      "समझें कि आधुनिक AI कैसे काम करता है, बेहतर प्रॉम्प्ट कैसे लिखें, तथ्यों की जांच कैसे करें और जिम्मेदारी से AI का उपयोग कैसे करें।",
    level: "beginner",
    estimated_hours: 4,
    stages: [
      {
        id: "st-ai-1",
        title_en: "Stage 1: Understanding AI",
        title_hi: "चरण 1: AI को समझना",
        description_en: "Separate real AI capabilities from hype and master clear prompting.",
        description_hi: "AI की वास्तविक क्षमताओं को समझें और साफ प्रॉम्प्ट लिखना सीखें।",
        modules: [
          {
            id: "mod-ai-1",
            title_en: "How AI Thinks & Prompts",
            title_hi: "AI कैसे काम करता है",
            lessons: [
              {
                id: "les-ai-how",
                title_en: "How Language AI Actually Works",
                title_hi: "लैंग्वेज AI असल में कैसे काम करता है",
                objective_en: "Explain in simple words how LLMs predict text and why they can still make confident mistakes.",
                objective_hi: "सरल शब्दों में समझें कि LLM कैसे जवाब बनाते हैं और वे गलतियां क्यों कर सकते हैं।",
                explanation_en:
                  "Modern text AI (Large Language Models) does not \"think\" like a human or look up absolute truth in a vault. It predicts the most likely next word/token based on patterns learned during training.\n\nThat is why AI can write clear explanations quickly **and** still occasionally invent fake citations or wrong math (called **hallucinations**).",
                explanation_hi:
                  "आधुनिक टेक्स्ट AI (LLM) इंसान की तरह नहीं सोचता। यह सीखे गए पैटर्न के आधार पर अगले सबसे संभावित शब्द का अनुमान लगाता है।\n\nइसीलिए यह शानदार मदद कर सकता है **पर** कभी-कभी आत्मविश्वास के साथ गलत जानकारी भी दे सकता है (जिसे **हैलूसिनेशन** कहते हैं)।",
                examples: [
                  {
                    title_en: "Good use vs. risky use",
                    title_hi: "सही उपयोग बनाम जोखिमपूर्ण उपयोग",
                    explanation_en: "Great: explaining a concept with analogies or brainstorming quiz practice. Risky: copying medical/legal claims or historical dates without checking a trusted source.",
                    explanation_hi: "सही: कॉन्सेप्ट आसान भाषा में समझना या अभ्यास सवाल मांगना। जोखिम: बिना जांचे तारीख, नियम या तथ्यों को कॉपी करना।",
                  },
                ],
                summary_en: "LLMs predict patterns — treat them as helpful assistants, never unquestioned authorities.",
                summary_hi: "LLM पैटर्न का अनुमान लगाते हैं — इन्हें सहायक मानें, अंतिम सच नहीं।",
                estimated_minutes: 10,
                activity: {
                  id: "act-ai-how",
                  title_en: "Spot the Risk",
                  title_hi: "जोखिम पहचानें",
                  instructions_en:
                    "Write 2 tasks where AI is very helpful for your studies, and 2 tasks where you should double-check against a textbook or trusted source.",
                  instructions_hi:
                    "अपनी पढ़ाई के 2 ऐसे काम लिखें जिनमें AI बहुत मददगार है और 2 ऐसे काम जहां आपको किताब या भरोसेमंद स्रोत से जांच करनी चाहिए।",
                  activity_type: "reflection",
                },
                quizzes: [
                  {
                    id: "qz-ai-how-1",
                    prompt_en: "Why can an AI model sound very confident while still being wrong?",
                    prompt_hi: "AI गलत होते हुए भी बहुत आत्मविश्वास से क्यों बोलता है?",
                    options_en: [
                      "It always verifies facts live in a lab",
                      "It predicts likely text patterns, not guaranteed truth",
                      "It only makes mistakes on purpose",
                      "It cannot read English or Hindi",
                    ],
                    options_hi: [
                      "यह हर तथ्य लैब में जांचता है",
                      "यह गारंटीड सच के बजाय संभावित शब्द पैटर्न का अनुमान लगाता है",
                      "यह जानबूझकर गलती करता है",
                      "यह भाषा नहीं पढ़ सकता",
                    ],
                    correct_index: 1,
                    explanation_en: "Confidence in tone does not equal factual accuracy in LLMs.",
                    explanation_hi: "LLM की आत्मविश्वासी भाषा का मतलब हमेशा सही तथ्य नहीं होता।",
                  },
                ],
              },
              {
                id: "les-ai-prompts",
                title_en: "Writing Clear Prompts (C-T-F)",
                title_hi: "साफ प्रॉम्प्ट लिखना (C-T-F)",
                objective_en: "Use Context, Task, and Format to get clearer, safer learning responses.",
                objective_hi: "Context, Task और Format का उपयोग करके बेहतर और सटीक उत्तर पाएं।",
                explanation_en:
                  "A clear prompt follows **C-T-F**:\n• **Context**: who you are / what level (e.g. \"I am a beginner learning Python\").\n• **Task**: exactly what help you want (e.g. \"Give me a hint, not the final answer\").\n• **Format**: how to reply (e.g. \"in 3 bullet points + 1 short example\").",
                explanation_hi:
                  "एक अच्छे प्रॉम्प्ट के 3 हिस्से (**C-T-F**):\n• **Context**: आपका स्तर (जैसे \"मैं पायथन में नया हूं\")।\n• **Task**: आपको क्या मदद चाहिए (जैसे \"सीधा उत्तर नहीं, पहले हिंट दो\")।\n• **Format**: उत्तर कैसा हो (जैसे \"3 बुलेट पॉइंट्स और 1 उदाहरण में\")।",
                examples: [
                  {
                    title_en: "Weak vs. strong prompt",
                    title_hi: "कमज़ोर बनाम मजबूत प्रॉम्प्ट",
                    explanation_en: "Weak: \"Explain loops.\"\nStrong: \"I am a Class 9 beginner learning Python. Explain for loops using a real-life example in 4 short lines, then give me 1 tiny practice question.\"",
                    explanation_hi: "कमज़ोर: \"लूप समझाओ।\"\nमजबूत: \"मैं कक्षा 9 का शुरुआती छात्र हूं। एक रोज़मर्रा के उदाहरण से 4 छोटी लाइनों में for लूप समझाओ और 1 छोटा अभ्यास सवाल दो।\"",
                  },
                ],
                summary_en: "Adding Context, Task, and Format dramatically improves AI usefulness while keeping you in charge of learning.",
                summary_hi: "Context, Task और Format जोड़ने से AI के उत्तर बहुत स्पष्ट और उपयोगी हो जाते हैं।",
                estimated_minutes: 12,
                activity: {
                  id: "act-ai-prompts",
                  title_en: "Rewrite a Weak Prompt",
                  title_hi: "एक कमज़ोर प्रॉम्प्ट को बेहतर बनाएं",
                  instructions_en:
                    "Take the weak prompt `Help me with science` and rewrite it using Context, Task, and Format. Ask for hints or practice questions instead of copy-paste answers.",
                  instructions_hi:
                    "`मेरी साइंस में मदद करो` जैसे कमज़ोर प्रॉम्प्ट को Context, Task और Format के साथ दोबारा लिखें।",
                  activity_type: "practice",
                },
                quizzes: [
                  {
                    id: "qz-ai-prompts-1",
                    prompt_en: "Which element in a learning prompt prevents you from passively copying answers?",
                    prompt_hi: "प्रॉम्प्ट में कौन-सी बात आपको सिर्फ नकल करने से बचाती है?",
                    options_en: [
                      "Asking for hints first and trying the problem yourself",
                      "Typing in all capital letters",
                      "Using only 1 word",
                      "Never mentioning your level",
                    ],
                    options_hi: [
                      "सीधा उत्तर मांगने के बजाय पहले हिंट मांगना और खुद प्रयास करना",
                      "सारे अक्षर बड़े लिखना",
                      "सिर्फ 1 शब्द लिखना",
                      "अपना स्तर न बताना",
                    ],
                    correct_index: 0,
                    explanation_en: "Asking for hints, steps, and checks builds genuine understanding.",
                    explanation_hi: "हिंट और छोटे कदम मांगने से असली समझ विकसित होती है।",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "st-ai-2",
        title_en: "Stage 2: Thinking Critically",
        title_hi: "चरण 2: आलोचनात्मक सोच",
        description_en: "Verify outputs, protect privacy, and build responsible AI study workflows.",
        description_hi: "उत्तरों की जांच करें, गोपनीयता बचाएं और जिम्मेदारी से AI का इस्तेमाल करें।",
        modules: [
          {
            id: "mod-ai-2",
            title_en: "Verification & Privacy",
            title_hi: "सत्यापन और गोपनीयता",
            lessons: [
              {
                id: "les-ai-verify",
                title_en: "Fact-Checking, Bias & Privacy",
                title_hi: "तथ्य जांच, पूर्वाग्रह और गोपनीयता",
                objective_en: "Apply a 3-step verification check and know what personal info never to paste into public AI tools.",
                objective_hi: "3-चरणीय तथ्य जांच सीखें और जानें कि कौन-सी निजी जानकारी AI में कभी नहीं डालनी चाहिए।",
                explanation_en:
                  "Before trusting an AI response, run the **S-C-P check**:\n• **S — Source**: Does it cite a checkable textbook, official doc, or experiment?\n• **C — Cross-check**: Confirm numbers, dates, and code by testing or reading a second reliable source.\n• **P — Privacy**: Never share passwords, full address, phone numbers, school IDs, or private family data.",
                explanation_hi:
                  "किसी भी AI उत्तर पर भरोसा करने से पहले **S-C-P जांच** करें:\n• **S — Source (स्रोत)**: क्या यह भरोसेमंद किताब या आधिकारिक डॉक्यूमेंट से मेल खाता है?\n• **C — Cross-check (पुनः जांच)**: संख्या, तारीख और कोड खुद जांचें।\n• **P — Privacy (गोपनीयता)**: पासवर्ड, पता, फ़ोन नंबर या पहचान पत्र कभी साझा न करें।",
                examples: [
                  {
                    title_en: "Safe privacy habit",
                    title_hi: "सुरक्षित गोपनीयता आदत",
                    explanation_en: "Instead of pasting a friend's real name and phone number when asking for an email draft, use placeholders like `[Name]` and `[Contact]`.",
                    explanation_hi: "ईमेल ड्राफ्ट बनवाते समय असली नाम या फ़ोन नंबर की जगह `[नाम]` और `[संपर्क]` लिखें।",
                  },
                ],
                summary_en: "Check sources, cross-verify claims, and never paste sensitive personal information into AI tools.",
                summary_hi: "स्रोत जांचें, जानकारी सत्यापित करें और निजी डेटा AI से दूर रखें।",
                estimated_minutes: 12,
                activity: {
                  id: "act-ai-verify",
                  title_en: "Build Your Personal Safety Checklist",
                  title_hi: "अपनी सुरक्षित AI चेकलिस्ट बनाएं",
                  instructions_en:
                    "List 3 personal items you will NEVER paste into an AI chat, and 1 way you will verify an AI explanation before using it in school or a project.",
                  instructions_hi:
                    "3 ऐसी निजी बातें लिखें जो आप AI में कभी पेस्ट नहीं करेंगे और 1 तरीका जिससे आप उत्तर की जांच करेंगे।",
                  activity_type: "reflection",
                },
                quizzes: [
                  {
                    id: "qz-ai-verify-1",
                    prompt_en: "Which of these is safe to paste into an AI Mentor chat?",
                    prompt_hi: "इनमें से क्या AI मेंटर चैट में लिखना सुरक्षित है?",
                    options_en: [
                      "Your home password",
                      "A practice coding problem with placeholder names",
                      "Your phone number and home address",
                      "Your school ID card photo",
                    ],
                    options_hi: [
                      "आपका पासवर्ड",
                      "काल्पनिक नामों वाला अभ्यास कोडिंग सवाल",
                      "आपका फ़ोन नंबर और पता",
                      "स्कूल आईडी कार्ड की फोटो",
                    ],
                    correct_index: 1,
                    explanation_en: "Use abstract questions and placeholders — never sensitive personal data.",
                    explanation_hi: "सिर्फ सवाल और काल्पनिक नाम उपयोग करें, संवेदनशील निजी डेटा नहीं।",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    project: {
      id: "prj-ai-workflow",
      slug: "ai-study-workflow",
      title_en: "AI-Assisted Study Workflow & Use-Case Analysis",
      title_hi: "AI-सहायक स्टडी वर्कफ़्लो और केस विश्लेषण",
      description_en:
        "Design a safe, honest 4-step workflow for using AI to understand a topic you find hard — including how you verify its answers.",
      description_hi:
        "किसी कठिन विषय को सीखने के लिए 4-चरण वाला सुरक्षित और ईमानदार AI स्टडी वर्कफ़्लो बनाएं, जिसमें सत्यापन भी शामिल हो।",
      expected_outcome_en:
        "A written mini-plan documenting the problem, your C-T-F prompt, how you verify accuracy, and what personal information you keep out.",
      expected_outcome_hi:
        "एक छोटा लिखित प्लान जिसमें समस्या, आपका C-T-F प्रॉम्प्ट, जांच का तरीका और गोपनीयता नियम शामिल हों।",
      instructions: [
        { en: "Pick one topic from school, coding, or everyday life that feels confusing.", hi: "पढ़ाई, कोडिंग या जीवन का कोई एक कठिन विषय चुनें।" },
        { en: "Write one C-T-F prompt that asks for a simple explanation + 1 hint-based exercise.", hi: "एक C-T-F प्रॉम्प्ट लिखें जो सरल व्याख्या और 1 अभ्यास सवाल मांगे।" },
        { en: "Describe how you will verify the AI output with a textbook, test, or official site.", hi: "लिखें कि आप उत्तर को किताब, टेस्ट या आधिकारिक साइट से कैसे जांचेंगे।" },
        { en: "Confirm how you protect privacy (no real names, IDs, or passwords).", hi: "पुष्टि करें कि आपने निजी जानकारी सुरक्षित रखी है।" },
      ],
      checklist: [
        { id: "chk-ai-1", en: "Chosen topic clearly described", hi: "चुना गया विषय साफ लिखा है" },
        { id: "chk-ai-2", en: "Prompt includes Context, Task, and Format", hi: "प्रॉम्प्ट में Context, Task और Format तीनों हैं" },
        { id: "chk-ai-3", en: "Includes a concrete fact-checking / verification step", hi: "स्पष्ट तथ्य जांच/सत्यापन का चरण शामिल है" },
        { id: "chk-ai-4", en: "Includes a clear privacy rule (no sensitive data shared)", hi: "स्पष्ट गोपनीयता नियम शामिल है" },
      ],
      criteria: [
        { en: "Clarity: another student could copy your workflow and use it safely.", hi: "स्पष्टता: कोई दूसरा छात्र आपका वर्कफ़्लो सुरक्षित रूप से इस्तेमाल कर सके।" },
        { en: "Critical thinking: acknowledges at least one limit where AI might be wrong.", hi: "आलोचनात्मक सोच: कम से कम एक सीमा बताता है जहाँ AI गलत हो सकता है।" },
      ],
    },
  },
];

export function seedCuratedContent(db: DatabaseSync): void {
  const upsertRoadmap = db.prepare(`
    INSERT INTO roadmaps (id, slug, title_en, title_hi, category, summary_en, summary_hi, level, estimated_hours)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi,
      summary_en = excluded.summary_en,
      summary_hi = excluded.summary_hi,
      estimated_hours = excluded.estimated_hours
  `);

  const upsertStage = db.prepare(`
    INSERT INTO roadmap_stages (id, roadmap_id, order_index, title_en, title_hi, description_en, description_hi)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi,
      description_en = excluded.description_en,
      description_hi = excluded.description_hi
  `);

  const upsertModule = db.prepare(`
    INSERT INTO modules (id, stage_id, order_index, title_en, title_hi)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi
  `);

  const upsertLesson = db.prepare(`
    INSERT INTO lessons (
      id, module_id, order_index, title_en, title_hi, objective_en, objective_hi,
      explanation_en, explanation_hi, examples_json, summary_en, summary_hi, estimated_minutes
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi,
      objective_en = excluded.objective_en,
      objective_hi = excluded.objective_hi,
      explanation_en = excluded.explanation_en,
      explanation_hi = excluded.explanation_hi,
      examples_json = excluded.examples_json,
      summary_en = excluded.summary_en,
      summary_hi = excluded.summary_hi,
      estimated_minutes = excluded.estimated_minutes
  `);

  const upsertActivity = db.prepare(`
    INSERT INTO activities (id, lesson_id, order_index, title_en, title_hi, instructions_en, instructions_hi, starter_code, activity_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi,
      instructions_en = excluded.instructions_en,
      instructions_hi = excluded.instructions_hi,
      starter_code = excluded.starter_code,
      activity_type = excluded.activity_type
  `);

  const upsertQuiz = db.prepare(`
    INSERT INTO quiz_questions (id, lesson_id, order_index, prompt_en, prompt_hi, options_json, correct_index, explanation_en, explanation_hi)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      prompt_en = excluded.prompt_en,
      prompt_hi = excluded.prompt_hi,
      options_json = excluded.options_json,
      correct_index = excluded.correct_index,
      explanation_en = excluded.explanation_en,
      explanation_hi = excluded.explanation_hi
  `);

  const upsertProject = db.prepare(`
    INSERT INTO projects (
      id, roadmap_id, slug, title_en, title_hi, description_en, description_hi,
      expected_outcome_en, expected_outcome_hi, instructions_json, checklist_json, criteria_json
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title_en = excluded.title_en,
      title_hi = excluded.title_hi,
      description_en = excluded.description_en,
      description_hi = excluded.description_hi,
      expected_outcome_en = excluded.expected_outcome_en,
      expected_outcome_hi = excluded.expected_outcome_hi,
      instructions_json = excluded.instructions_json,
      checklist_json = excluded.checklist_json,
      criteria_json = excluded.criteria_json
  `);

  for (const rm of CURATED_ROADMAPS) {
    upsertRoadmap.run(
      rm.id,
      rm.slug,
      rm.title_en,
      rm.title_hi,
      rm.category,
      rm.summary_en,
      rm.summary_hi,
      rm.level,
      rm.estimated_hours
    );

    rm.stages.forEach((st, stIdx) => {
      upsertStage.run(
        st.id,
        rm.id,
        stIdx,
        st.title_en,
        st.title_hi,
        st.description_en,
        st.description_hi
      );

      st.modules.forEach((mod, modIdx) => {
        upsertModule.run(mod.id, st.id, modIdx, mod.title_en, mod.title_hi);

        mod.lessons.forEach((les, lesIdx) => {
          upsertLesson.run(
            les.id,
            mod.id,
            lesIdx,
            les.title_en,
            les.title_hi,
            les.objective_en,
            les.objective_hi,
            les.explanation_en,
            les.explanation_hi,
            JSON.stringify(les.examples),
            les.summary_en,
            les.summary_hi,
            les.estimated_minutes
          );

          upsertActivity.run(
            les.activity.id,
            les.id,
            0,
            les.activity.title_en,
            les.activity.title_hi,
            les.activity.instructions_en,
            les.activity.instructions_hi,
            les.activity.starter_code ?? null,
            les.activity.activity_type
          );

          les.quizzes.forEach((qz, qIdx) => {
            upsertQuiz.run(
              qz.id,
              les.id,
              qIdx,
              qz.prompt_en,
              qz.prompt_hi,
              JSON.stringify({ en: qz.options_en, hi: qz.options_hi }),
              qz.correct_index,
              qz.explanation_en,
              qz.explanation_hi
            );
          });
        });
      });
    });

    upsertProject.run(
      rm.project.id,
      rm.id,
      rm.project.slug,
      rm.project.title_en,
      rm.project.title_hi,
      rm.project.description_en,
      rm.project.description_hi,
      rm.project.expected_outcome_en,
      rm.project.expected_outcome_hi,
      JSON.stringify(rm.project.instructions),
      JSON.stringify(rm.project.checklist),
      JSON.stringify(rm.project.criteria)
    );
  }
}
