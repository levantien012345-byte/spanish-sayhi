# Spanish SayHi plan: exactly 3,999 Spanish words in total across all levels (owner requirement, 2026-12-09), most frequent lemmas first (OpenSubtitles 2018 frequency list, lemmatised with Wiktionary/kaikki)
# -> 3 levels grouped by topic, same structure as English SayHi:
# Owner's level plan (2026-12-09): 5 levels only, exactly 3,999 words in total:
#   L1 ~600 (= whatever L1-1..40 ends at), L2 700, L3 800, L4 900, L5 = 3,999 - (L1 + 2,400) (~999).
# LEVELS below still lists only the levels the app currently shows (L1 built; L2/L3 topic lists in plan-l23.json are
# placeholders from the first plan and will be re-planned to fit 700/800 words; L4/L5 are added when their topics are planned).
# Meanings / UI languages: en (USA), pt (Brazil), fr (France). Glosses keep the engine's `vi` slot = English fallback.
LEVELS = [
 {"level": 1, "ranks": (1, 600), "title": {"en": "Getting started", "pt": "Primeiros passos", "fr": "Premiers pas"}},
 {"level": 2, "ranks": (601, 1300), "title": {"en": "Everyday conversation", "pt": "Conversa do dia a dia", "fr": "Conversation quotidienne"}},
 {"level": 3, "ranks": (1301, 2100), "title": {"en": "Confident use", "pt": "Uso com confiança", "fr": "Utilisation en confiance"}},
]
TOTAL_WORDS = 3999
LEVEL_COUNT = 5
L1_WORDS = 600   # set to the exact Level 1 total once L1-1..40 are done
WORD_TARGETS = {1: L1_WORDS, 2: 700, 3: 800, 4: 900}
WORD_TARGETS[5] = TOTAL_WORDS - sum(WORD_TARGETS.values())   # remainder, ~999
assert sum(WORD_TARGETS.values()) == TOTAL_WORDS and len(WORD_TARGETS) == LEVEL_COUNT
L1 = """👋|Greetings and introductions|Cumprimentos e apresentações|Salutations et présentations
👨‍👩‍👧|Family|Família|La famille
🔢|Numbers and counting|Números e contagem|Les nombres et compter
⏰|Time of day|As horas do dia|L'heure de la journée
📅|Days, weeks, months, years|Dias, semanas, meses, anos|Jours, semaines, mois, années
🏫|At school|Na escola|À l'école
🧸|Things around us|Coisas ao nosso redor|Les objets autour de nous
🏠|At home|Em casa|À la maison
🍜|Food and drink|Comida e bebida|Manger et boire
🛒|Shopping and money|Compras e dinheiro|Achats et argent
💼|Work|Trabalho|Le travail
🚌|Getting around|Deslocamentos|Se déplacer
🏙️|The city and places|A cidade e os lugares|La ville et les lieux
✋|The body|O corpo|Le corps
🩺|Health|Saúde|La santé
😊|Feelings|Sentimentos|Les émotions
💡|Thoughts and opinions|Pensamentos e opiniões|Pensées et opinions
💬|Speaking and asking|Falar e perguntar|Parler et demander
🔨|Everyday tasks|Tarefas do dia a dia|Les tâches quotidiennes
🏃|Moving around|Movimento|Bouger
🎨|Colors and shapes|Cores e formas|Couleurs et formes
🧑|Describing people|Descrever pessoas|Décrire les gens
📏|Size and quantity|Tamanho e quantidade|Taille et quantité
🧑‍🤝‍🧑|Friends and people|Amigos e pessoas|Amis et gens
⚽|Fun and sports|Lazer e esportes|Loisirs et sports
🎵|Music and movies|Música e filmes|Musique et films
📱|Phones and computers|Celulares e computadores|Téléphones et ordinateurs
🌳|Nature|Natureza|La nature
🌍|The world and countries|O mundo e os países|Le monde et les pays
📰|News and stories|Notícias e histórias|Actualités et histoires
🏛️|Society|Sociedade|La société
📍|Position and direction|Posição e direção|Position et direction
❓|Question words|Palavras interrogativas|Les mots interrogatifs
👉|Pronouns and pointing words|Pronomes e demonstrativos|Pronoms et démonstratifs
🔗|Linking words|Conectivos|Les mots de liaison
💪|Can, must, want…|Poder, dever, querer…|Pouvoir, devoir, vouloir…
🔁|How often|Com que frequência|À quelle fréquence
🗒️|Plans and decisions|Planos e decisões|Projets et décisions
🏁|Starting and finishing|Começar e terminar|Commencer et finir
🌞|My day|Meu dia|Ma journée"""
L2 = ["Family and relatives","Home and household things","Cooking and dishes","Restaurants and cafés","Markets and supermarkets","Clothes and fashion","Health and hospital","Sports","Travel and hotels","Airports and transport","Weather and seasons","Animals","Plants and nature","School and subjects","Work and the office","Jobs","Money and banks","Buying, selling and business","Technology","Social media and news","Entertainment and the arts","Friendship and love","Personality","Feelings and moods","Daily habits","The city and traffic","Government and rules","The environment","Festivals and events","Messages and letters","Comparing and describing","Change and growth","Problems and solutions","Opinions and debate","Telling past stories"]
L3 = ["Study and research","Science","Medicine","The economy","Business and management","Markets and products","Law and justice","Politics and society","Culture and history","Art and media","Technology and inventions","Environment and energy","Farming and food","Cities and architecture","Education and careers","Mind and emotions","Human relationships","Debating and persuading","Reports and figures","Cause and effect","Time and progress","Ability and limits","Risk and safety","Sport and endurance","Travel and discovery","Creativity and design","The modern world","Review and speaking with confidence"]

# Narrator voice rotation (Latin American Spanish, Edge neural voices), one per topic by overall topic number:
# topic 1 Dalia (es-MX), topic 2 Paloma (es-US), topic 3 Jorge (es-MX), topic 4 Dalia ...
NARRATOR_VOICES = ["es-MX-DaliaNeural", "es-US-PalomaNeural", "es-MX-JorgeNeural"]
LEVEL_TOPIC_COUNTS = {1: len(L1.strip().split("\n")), 2: len(L2), 3: len(L3)}

def topic_number(level, index):
    return sum(LEVEL_TOPIC_COUNTS[l] for l in range(1, level)) + index

def narrator_voice(level, index):
    return NARRATOR_VOICES[(topic_number(level, index) - 1) % len(NARRATOR_VOICES)]
