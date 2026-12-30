import { GameId } from '../types/game';

export interface HelpInfo {
  title: string;
  summary: string;
  rules: string[];
}

export const HELP_CONTENT: Record<GameId, HelpInfo> = {
  home: {
    title: 'Benvenuto in Parolario',
    summary: 'Una raccolta morbida e infinita di giochi linguistici in italiano, ispirata a Wordle e alle sue varianti più amate.',
    rules: [
      'Scegli una delle due modalità principali: Scaletta Misteriosa (228 temi + infinita) o Serpente di Lettere (176 temi + libero infinito).',
      'Apri la categoria Parole dalla barra laterale per passare tra tutti i 10 flavor italiani di Wordle (Classico, Parola500, Multi-Parola fino a 16×, Assurdle, Bugiardle, Contrario, Catena, Lampo, Cialda e Calcolando).',
      'Puoi cambiare palette Material You dai cerchietti in alto e attivare l’alto contrasto nelle Impostazioni.',
    ],
  },
  classic: {
    title: 'Parola Classica',
    summary: 'Indovina la parola segreta italiana in 6 tentativi.',
    rules: [
      'Verde: lettera giusta nella posizione giusta.',
      'Giallo: lettera presente nella parola ma in un’altra posizione.',
      'Grigio: lettera non presente.',
      'Puoi scegliere 4, 5, 6 o 7 lettere, giocare all’infinito oppure affrontare la Sfida del Giorno.',
    ],
  },
  word500: {
    title: 'Parola500 (Word500)',
    summary: 'La variante logica stile Mastermind: non ti dice dove sono le lettere giuste, ma solo quante!',
    rules: [
      'Hai 8 tentativi per scoprire la parola segreta italiana di 5 lettere.',
      'A destra di ogni riga compaiono 3 numeri: Verde (al posto giusto), Giallo (presente altrove), Rosso (assente).',
      'Tocca qualsiasi tessera già giocata per annotare le tue deduzioni personali: Verde → Giallo → Esclusa → Vuota.',
      'Anche la tastiera segue i tuoi appunti per aiutarti a ragionare senza mai svelare la soluzione!',
    ],
  },
  multi: {
    title: 'Multi-Parola (Dordle / Quordle / Octordle)',
    summary: 'Ogni parola che scrivi viene inserita contemporaneamente su 2, 4 o 8 griglie.',
    rules: [
      'Dordle: 2 parole in 7 tentativi.',
      'Quordle: 4 parole in 9 tentativi.',
      'Octordle: 8 parole in 13 tentativi.',
      'Sedecordle: 16 parole in 21 tentativi.',
      'La tastiera si divide in quadranti colorati per mostrarti lo stato di ciascuna lettera su tutte le griglie.',
    ],
  },
  absurdle: {
    title: 'Assurdle (Absurdle)',
    summary: 'La versione avversariale di Wordle: il computer non sceglie la parola prima che tu inizi.',
    rules: [
      'Ad ogni tentativo sceglie il gruppo di indizi che lascia ancora vive più parole italiane possibili.',
      'Il contatore ti mostra quante parole candidate restano.',
      'Mettilo all’angolo finché resta solo una parola e costringilo ad arrendersi!',
    ],
  },
  fibble: {
    title: 'Bugiardle (Fibble)',
    summary: 'Ogni riga contiene esattamente una bugia nei colori.',
    rules: [
      'Hai già una parola iniziale rivelata gratuitamente (con una bugia nascosta!).',
      'Fai clic su qualsiasi tessera giocata per marcarla con ? (sospetta bugia) o ✓ (sicura).',
      'Hai 8 tentativi per scoprire la parola da 5 lettere. Alla fine scoprirai quali caselle hanno mentito!',
    ],
  },
  antiwordle: {
    title: 'Contrario (Antiwordle)',
    summary: 'L’opposto di Wordle: resisti il più a lungo possibile senza indovinare la parola segreta!',
    rules: [
      'Le lettere grigie vengono bloccate: non puoi più riusarle.',
      'Le lettere gialle devono comparire in tutti i tentativi successivi.',
      'Le lettere verdi restano inchiodate nella stessa posizione.',
      'Più turni riesci a sopravvivere, migliore è il tuo punteggio.',
    ],
  },
  weaver: {
    title: 'Catena (Weaver)',
    summary: 'Collega la parola di partenza a quella finale cambiando esattamente una sola lettera alla volta.',
    rules: [
      'Ogni passaggio deve essere una parola italiana valida di 4 lettere.',
      'Le lettere verdi coincidono già con la parola traguardo.',
      'Ogni puzzle è garantito risolvibile in 3–5 passi; usa Indizio se resti bloccato!',
    ],
  },
  speed: {
    title: 'Lampo (Wordle a Tempo)',
    summary: 'Sfida veloce contro il cronometro: quante parole da 5 lettere trovi prima che scada il tempo?',
    rules: [
      'Inizi con 90 secondi sul cronometro.',
      'Ogni parola trovata regala +20 secondi e punti bonus per i tentativi risparmiati.',
      'Puoi saltare una parola difficile pagando una penalità di 5 secondi.',
    ],
  },
  waffle: {
    title: 'Cialda (Waffle)',
    summary: 'Sei parole italiane incrociate in una griglia 5×5 a forma di cialda, ma le lettere sono mescolate.',
    rules: [
      'Fai clic su una tessera mobile e poi su un’altra per scambiarle.',
      'Le lettere verdi sono già al posto giusto; quelle gialle appartengono a una delle parole che passano da quella riga o colonna.',
      'Ricomponi tutte le 6 parole entro 15 scambi per conquistare il massimo delle stelle.',
    ],
  },
  nerdle: {
    title: 'Calcolando (Nerdle / 906)',
    summary: 'Indovina l’equazione matematica nascosta di 8 simboli in 6 tentativi.',
    rules: [
      'Ogni tentativo deve essere un calcolo matematicamente valido (es. 12+34=46).',
      'Si applica la precedenza standard (* e / prima di + e -) e le divisioni devono essere esatte.',
      'Verde = simbolo al posto giusto, Giallo = simbolo presente altrove, Grigio = assente.',
    ],
  },
  ladder: {
    title: 'Scaletta Misteriosa',
    summary: 'Scala 5 parole collegate da un tema segreto: si parte da 4 lettere e si arriva fino a 8.',
    rules: [
      'Risolvi ogni gradino (4 → 5 → 6 → 7 → 8 lettere) come un piccolo Wordle da 6 tentativi.',
      'In qualsiasi momento puoi premere "Indovina il Tema" (scelta multipla oppure scrittura libera).',
      'Prima indovini il tema, più alto sarà il Bonus Intuito!',
      'Modalità infinita con 228 temi italiani curati più generatore casuale illimitato.',
    ],
  },
  snake: {
    title: 'Serpente di Lettere',
    summary: 'Collega le lettere adiacenti in tutte e 8 le direzioni per scoprire tutte le parole nascoste.',
    rules: [
      'Puoi trascinare il dito/mouse lungo il percorso oppure cliccare le caselle una dopo l’altra.',
      'Nessuna casella resta vuota: tutte appartengono alle parole del tema o alla Parola Regina (dorata).',
      'Le parole italiane valide fuori tema ricaricano la barra Indizio (0/3): sblocca un suggerimento visivo sulla griglia!',
    ],
  },
};
