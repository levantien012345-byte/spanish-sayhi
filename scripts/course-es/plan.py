# Spanish SayHi plan: ~2000 most frequent Spanish lemmas (OpenSubtitles 2018 frequency list, lemmatised with Wiktionary/kaikki)
# -> 3 levels grouped by topic, same structure as English SayHi:
# Level 1 = 40 topics (~15 words), Level 2 = 35 topics (~20), Level 3 = 28 topics (~25).
# Meanings / UI languages: en (USA), pt (Brazil), fr (France). Glosses keep the engine's `vi` slot = English fallback.
LEVELS = [
 {"level": 1, "ranks": (1, 600), "title": {"en": "Getting started", "pt": "Primeiros passos", "fr": "Premiers pas"}},
 {"level": 2, "ranks": (601, 1300), "title": {"en": "Everyday conversation", "pt": "Conversa do dia a dia", "fr": "Conversation quotidienne"}},
 {"level": 3, "ranks": (1301, 2000), "title": {"en": "Confident use", "pt": "Uso com confiança", "fr": "Utilisation en confiance"}},
]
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
