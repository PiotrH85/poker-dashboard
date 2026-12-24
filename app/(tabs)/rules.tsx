import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, styles } from '../../src/components/ui';
import { Cards } from '../../src/components/PlayingCard';
import { colors, radius } from '../../src/theme';

// ---------- Dane samouczka ----------

const HANDS: { name: string; cards: string; text: string }[] = [
  { name: 'Poker królewski', cards: 'A♠ K♠ Q♠ J♠ 10♠', text: 'Strit od dziesiątki do asa w jednym kolorze. Najwyższy możliwy układ.' },
  { name: 'Poker (strit w kolorze)', cards: '9♥ 8♥ 7♥ 6♥ 5♥', text: 'Pięć kolejnych kart w tym samym kolorze.' },
  { name: 'Kareta', cards: 'K♣ K♦ K♥ K♠ ~7♦', text: 'Cztery karty tej samej wartości.' },
  { name: 'Full', cards: 'Q♠ Q♥ Q♦ 8♣ 8♠', text: 'Trójka i para jednocześnie. Między fullami decyduje wysokość trójki.' },
  { name: 'Kolor', cards: 'A♦ J♦ 8♦ 5♦ 2♦', text: 'Pięć kart w jednym kolorze, nie po kolei. Wygrywa wyższa najwyższa karta.' },
  { name: 'Strit', cards: '10♣ 9♦ 8♠ 7♥ 6♣', text: 'Pięć kolejnych kart w różnych kolorach. As może być najwyższy (10–A) albo najniższy (A–5).' },
  { name: 'Trójka', cards: '7♠ 7♥ 7♦ ~K♣ ~2♠', text: 'Trzy karty tej samej wartości.' },
  { name: 'Dwie pary', cards: 'J♣ J♦ 4♠ 4♥ ~A♣', text: 'Dwie różne pary. Najpierw liczy się wyższa para, potem niższa, potem piąta karta.' },
  { name: 'Para', cards: '10♠ 10♥ ~A♦ ~8♣ ~3♠', text: 'Dwie karty tej samej wartości.' },
  { name: 'Wysoka karta', cards: 'A♣ ~J♥ ~9♠ ~6♦ ~3♣', text: 'Brak układu – liczy się najwyższa karta, potem kolejne.' },
];

const STREETS: { name: string; cards: string; text: string }[] = [
  {
    name: '1. Blindy i rozdanie',
    cards: 'A♠ K♥ | ?? ?? ?? ?? ??',
    text: 'Dwaj gracze na lewo od dealera wpłacają obowiązkowe stawki: mały blind i duży blind. Każdy dostaje 2 zakryte karty – widzi je tylko on.',
  },
  {
    name: '2. Preflop',
    cards: 'A♠ K♥ | ?? ?? ?? ?? ??',
    text: 'Pierwsza runda licytacji. Zaczyna gracz na lewo od dużego blinda. Każdy decyduje: pas, sprawdzenie albo podbicie.',
  },
  {
    name: '3. Flop',
    cards: 'A♠ K♥ | K♠ 9♦ 4♣ ?? ??',
    text: 'Na stół trafiają 3 wspólne, odkryte karty. Druga runda licytacji – od teraz zaczyna pierwszy aktywny gracz na lewo od dealera.',
  },
  {
    name: '4. Turn',
    cards: 'A♠ K♥ | K♠ 9♦ 4♣ 2♥ ??',
    text: 'Czwarta wspólna karta i trzecia runda licytacji.',
  },
  {
    name: '5. River',
    cards: 'A♠ K♥ | K♠ 9♦ 4♣ 2♥ J♠',
    text: 'Piąta, ostatnia wspólna karta i ostatnia runda licytacji.',
  },
  {
    name: '6. Odkrycie kart (showdown)',
    cards: 'A♠ K♥ | K♠ 9♦ 4♣ 2♥ J♠',
    text: 'Gracze, którzy zostali, pokazują karty. Każdy składa najlepszy układ z 5 kart, wybierając dowolnie spośród swoich 2 i 5 wspólnych. Tu: para króli z asem – K K A J 9.',
  },
];

const ACTIONS: [string, string][] = [
  ['Czek (check)', 'Nie dokładasz nic, ale zostajesz w grze. Można tylko, gdy w tej rundzie nikt jeszcze nie postawił.'],
  ['Zakład (bet)', 'Pierwszy w rundzie stawiasz żetony.'],
  ['Sprawdzenie (call)', 'Dokładasz tyle, ile wynosi aktualny zakład.'],
  ['Podbicie (raise)', 'Dokładasz więcej niż aktualny zakład – pozostali muszą wyrównać, spasować albo podbić dalej.'],
  ['Pas (fold)', 'Rezygnujesz z rozdania i oddajesz karty. Tracisz to, co już wpłaciłeś do puli.'],
  ['Va banque (all-in)', 'Stawiasz wszystkie swoje żetony. Jeśli inni mają więcej, powstaje pula boczna, o którą grają tylko oni.'],
];

const TIPS = [
  'Graj mniej rąk, ale zdecydowanie. Na początek wystarczą pary, asy z wysoką kartą i dwie wysokie karty.',
  'Pozycja ma znaczenie – im później mówisz w rundzie, tym więcej wiesz o rękach rywali.',
  'Liczy się układ z 5 kart, nie z 7. Jeśli najlepszy układ leży na stole, wszyscy mogą go użyć.',
  'Sprawdź, czy na stole nie da się ułożyć koloru albo strita – łatwo to przeoczyć.',
  'Nie goń każdej karty. Jeśli brakuje Ci jednej do strita lub koloru, a stawka jest wysoka, często lepiej spasować.',
  'Ustalcie limit wpłat przed grą i trzymajcie się go – w aplikacji widać każdą dokupkę.',
];

const GLOSSARY: [string, string][] = [
  ['Dealer (button)', 'Krążek wskazujący rozdającego. Po każdym rozdaniu przesuwa się o jedno miejsce w lewo.'],
  ['Blindy', 'Obowiązkowe stawki przed rozdaniem kart: mały (SB) i duży (BB), zwykle duży = 2× mały.'],
  ['Pula (pot)', 'Wszystkie żetony postawione w rozdaniu.'],
  ['Karty własne', 'Twoje 2 zakryte karty (hole cards).'],
  ['Board', 'Wspólne karty na stole – flop, turn i river.'],
  ['Kicker', 'Najwyższa karta poza układem; rozstrzyga, gdy gracze mają ten sam układ.'],
  ['Split pot', 'Podział puli po równo, gdy kilku graczy ma identyczny najlepszy układ.'],
  ['Nuts', 'Najlepszy możliwy układ przy danych kartach na stole.'],
  ['Bluff', 'Zakład lub podbicie słabą ręką, żeby rywale spasowali.'],
  ['Re-buy', 'Dokupienie żetonów po ich utracie – w aplikacji „Dokup”.'],
];

type Answer = 'A' | 'B' | 'remis';
const QUIZ: { board: string; a: string; b: string; answer: Answer; why: string }[] = [
  {
    board: 'K♠ 9♦ 5♣ 2♥ J♠',
    a: 'A♥ K♦',
    b: 'K♣ Q♥',
    answer: 'A',
    why: 'Obaj mają parę króli. Rozstrzyga kicker: as gracza A jest wyższy niż dama gracza B.',
  },
  {
    board: '7♥ 8♥ 2♥ K♣ 4♥',
    a: 'A♥ Q♣',
    b: '5♠ 6♠',
    answer: 'A',
    why: 'A ma kolor kierowy (A-8-7-4-2), B ma strita 4–8. Kolor bije strita.',
  },
  {
    board: 'A♠ A♦ K♣ K♥ Q♠',
    a: '2♣ 3♦',
    b: '7♣ 8♦',
    answer: 'remis',
    why: 'Najlepszy układ leży na stole: A A K K Q. Karty graczy nic nie poprawiają – pula dzielona.',
  },
  {
    board: '9♣ 9♥ 4♣ J♣ 2♦',
    a: '4♦ 4♠',
    b: 'A♣ 6♣',
    answer: 'A',
    why: 'A ma fulla (trzy czwórki i para dziewiątek), B ma kolor treflowy. Full jest wyżej.',
  },
  {
    board: 'Q♦ 7♠ 3♣ 10♥ 5♦',
    a: 'Q♠ 7♦',
    b: '3♥ 3♦',
    answer: 'B',
    why: 'A ma dwie pary (damy i siódemki), B trójkę z trójek. Trójka bije dwie pary.',
  },
];

// ---------- Ekran ----------

export default function RulesScreen() {
  const [open, setOpen] = useState<string | null>('intro');
  const toggle = (k: string) => setOpen(open === k ? null : k);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={{ backgroundColor: colors.felt, borderColor: colors.feltLight }}>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>Texas Hold'em</Text>
        <Text style={{ color: '#d6f5e3', marginTop: 4, lineHeight: 20 }}>
          Najpopularniejsza odmiana pokera. Od 2 do 10 graczy, talia 52 kart. Krótki samouczek od zera.
        </Text>
      </Card>

      <Section id="intro" title="Cel gry" icon="flag" open={open} onToggle={toggle}>
        <P>
          Celem jest wygranie żetonów z puli. Możesz to zrobić na dwa sposoby: mieć najlepszy układ 5 kart przy
          odkryciu albo sprawić zakładami, że wszyscy pozostali spasują.
        </P>
        <P>
          Każdy gracz ma 2 własne karty, a na stole pojawia się 5 kart wspólnych. Z tych 7 kart wybierasz
          najlepsze 5.
        </P>
      </Section>

      <Section id="flow" title="Przebieg rozdania" icon="git-commit" open={open} onToggle={toggle}>
        {STREETS.map((s) => (
          <View key={s.name} style={{ marginBottom: 16 }}>
            <Text style={[styles.text, { fontWeight: '800', marginBottom: 6 }]}>{s.name}</Text>
            <Cards hand={s.cards} size={30} />
            <P style={{ marginTop: 6 }}>{s.text}</P>
          </View>
        ))}
        <P muted>
          Rozdanie kończy się wcześniej, jeśli wszyscy poza jednym graczem spasują – wtedy on zabiera pulę bez
          pokazywania kart.
        </P>
      </Section>

      <Section id="actions" title="Twoje ruchy" icon="hand-left" open={open} onToggle={toggle}>
        {ACTIONS.map(([name, text]) => (
          <Def key={name} term={name} text={text} />
        ))}
        <P muted>Runda licytacji kończy się, gdy wszyscy aktywni gracze wpłacili tyle samo.</P>
      </Section>

      <Section id="hands" title="Układy kart – od najsilniejszego" icon="trophy" open={open} onToggle={toggle}>
        {HANDS.map((h, i) => (
          <View
            key={h.name}
            style={[{ paddingVertical: 10 }, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
          >
            <View style={[styles.row, { marginBottom: 6 }]}>
              <Text style={{ color: colors.gold, fontWeight: '800', width: 28 }}>{i + 1}.</Text>
              <Text style={[styles.text, { fontWeight: '800' }]}>{h.name}</Text>
            </View>
            <Cards hand={h.cards} size={30} />
            <P style={{ marginTop: 6 }}>{h.text}</P>
          </View>
        ))}
        <P muted>Kolory (♠ ♥ ♦ ♣) są równe – żaden nie jest starszy. Kolejność wartości: 2, 3 … 10, J, Q, K, A.</P>
      </Section>

      <Section id="positions" title="Dealer i blindy" icon="ellipse" open={open} onToggle={toggle}>
        <P>
          Przed każdym rozdaniem krążek dealera (button) przesuwa się o jedno miejsce w lewo. Gracz na lewo od niego
          wpłaca mały blind, następny – duży blind. Dzięki temu w każdym rozdaniu jest już coś do wygrania.
        </P>
        <P>
          Przed flopem pierwszy mówi gracz za dużym blindem, a duży blind mówi ostatni. Od flopu zaczyna pierwszy
          aktywny gracz na lewo od dealera, a dealer mówi ostatni – to najlepsza pozycja przy stole.
        </P>
        <P muted>Przy dwóch graczach dealer wpłaca mały blind i mówi pierwszy przed flopem.</P>
      </Section>

      <Section id="ties" title="Remisy i pule boczne" icon="git-branch" open={open} onToggle={toggle}>
        <P>
          Przy takim samym układzie porównuje się kolejne karty z pięciu (kickery). Jeśli wszystkie 5 kart jest
          równych, pula jest dzielona po równo.
        </P>
        <P>
          Gdy ktoś gra va banque za mniej niż inni, może wygrać tylko tyle, ile sam postawił od każdego rywala.
          Reszta zakładów trafia do puli bocznej, o którą grają pozostali.
        </P>
      </Section>

      <Section id="tips" title="Wskazówki dla początkujących" icon="bulb" open={open} onToggle={toggle}>
        {TIPS.map((t, i) => (
          <View key={i} style={[styles.row, { alignItems: 'flex-start', marginBottom: 8 }]}>
            <Text style={{ color: colors.gold, marginRight: 8 }}>♦</Text>
            <P style={{ flex: 1, marginBottom: 0 }}>{t}</P>
          </View>
        ))}
      </Section>

      <Section id="glossary" title="Słowniczek" icon="book" open={open} onToggle={toggle}>
        {GLOSSARY.map(([term, text]) => (
          <Def key={term} term={term} text={text} />
        ))}
      </Section>

      <Section id="quiz" title="Sprawdź się – kto wygrywa?" icon="help-circle" open={open} onToggle={toggle}>
        <Quiz />
      </Section>
    </ScrollView>
  );
}

// ---------- Elementy ----------

function Section({
  id,
  title,
  icon,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  open: string | null;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  const isOpen = open === id;
  return (
    <Card style={{ paddingVertical: 0 }}>
      <Pressable onPress={() => onToggle(id)} style={[styles.row, { paddingVertical: 14, gap: 10 }]}>
        <Ionicons name={icon} size={18} color={colors.gold} />
        <Text style={[styles.text, { fontWeight: '700', flex: 1 }]}>{title}</Text>
        <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
      {isOpen ? <View style={{ paddingBottom: 14 }}>{children}</View> : null}
    </Card>
  );
}

function P({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: object }) {
  return (
    <Text
      style={[
        { color: muted ? colors.muted : colors.text, fontSize: muted ? 13 : 15, lineHeight: muted ? 19 : 22, marginBottom: 8 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

function Def({ term, text }: { term: string; text: string }) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={[styles.text, { fontWeight: '700' }]}>{term}</Text>
      <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20 }}>{text}</Text>
    </View>
  );
}

function Quiz() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Answer | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= QUIZ.length;

  if (done)
    return (
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Text style={{ fontSize: 34 }}>{score === QUIZ.length ? '🏆' : '🃏'}</Text>
        <Text style={[styles.text, { fontWeight: '800', fontSize: 18, marginTop: 6 }]}>
          Wynik: {score} / {QUIZ.length}
        </Text>
        <Pressable
          onPress={() => {
            setI(0);
            setScore(0);
            setPicked(null);
          }}
          style={{ marginTop: 12 }}
        >
          <Text style={{ color: colors.gold, fontWeight: '700' }}>Zagraj jeszcze raz</Text>
        </Pressable>
      </View>
    );

  const q = QUIZ[i];
  const choose = (a: Answer) => {
    if (picked) return;
    setPicked(a);
    if (a === q.answer) setScore((s) => s + 1);
  };

  return (
    <View>
      <Text style={[styles.muted, { marginBottom: 8 }]}>
        Pytanie {i + 1} z {QUIZ.length}
      </Text>
      <Text style={[styles.section, { marginBottom: 6 }]}>Stół</Text>
      <Cards hand={q.board} size={32} />
      <View style={[styles.row, { marginTop: 12, gap: 16, flexWrap: 'wrap' }]}>
        <View>
          <Text style={[styles.section, { marginBottom: 6 }]}>Gracz A</Text>
          <Cards hand={q.a} size={32} />
        </View>
        <View>
          <Text style={[styles.section, { marginBottom: 6 }]}>Gracz B</Text>
          <Cards hand={q.b} size={32} />
        </View>
      </View>
      <View style={[styles.row, { gap: 8, marginTop: 14 }]}>
        {(['A', 'B', 'remis'] as Answer[]).map((a) => {
          const isRight = picked && a === q.answer;
          const isWrong = picked === a && a !== q.answer;
          return (
            <Pressable
              key={a}
              onPress={() => choose(a)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: radius.md,
                alignItems: 'center',
                backgroundColor: isRight ? colors.felt : isWrong ? '#5a2422' : colors.surface2,
              }}
            >
              <Text style={{ color: colors.text, fontWeight: '700' }}>{a === 'remis' ? 'Remis' : `Gracz ${a}`}</Text>
            </Pressable>
          );
        })}
      </View>
      {picked ? (
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: picked === q.answer ? colors.green : colors.red, fontWeight: '800', marginBottom: 4 }}>
            {picked === q.answer ? 'Dobrze!' : 'Niestety nie.'}
          </Text>
          <P>{q.why}</P>
          <Pressable
            onPress={() => {
              setI(i + 1);
              setPicked(null);
            }}
          >
            <Text style={{ color: colors.gold, fontWeight: '700' }}>
              {i + 1 < QUIZ.length ? 'Następne pytanie →' : 'Zobacz wynik →'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
